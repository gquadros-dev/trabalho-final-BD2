import { CreatePostDTO, UpdatePostDTO } from '@/lib/dtos/post.dto'
import { PostWithAuthor } from '@/lib/models/post.model'
import { PostRepository } from '@/lib/repositories/post.repository'
import { RelationshipRepository } from '@/lib/repositories/relationship.repository'
import { AppError } from '@/lib/utils/error-handler.util'
import { CacheService } from './cache.service'
import { NotificationService } from './notification.service'

export class PostService {
    private postRepo = new PostRepository()
    private relationshipRepo = new RelationshipRepository()

    /**
     * Cria um novo post
     */
    async createPost(userId: string, data: CreatePostDTO): Promise<PostWithAuthor> {
        // 1. Cria o post
        const post = await this.postRepo.create(userId, data)

        // 2. Invalida cache dos feeds dos seguidores
        await CacheService.invalidateUserFeedsCache(userId)

        // 3. Retorna post com dados do autor
        const fullPost = await this.postRepo.findById(post.id, userId)

        if (!fullPost) {
            throw new Error('Post criado mas não encontrado')
        }

        // 4. Notifica seguidores (em background)
        const followers = await this.relationshipRepo.getFollowers(userId, 1000)
        const followerIds = followers.map(f => f.id)
        if (followerIds.length > 0) {
            NotificationService.notifyNewPost(userId, post.id, followerIds).catch(() => {
                // Ignora erros de notificação
            })
        }

        return fullPost
    }

    /**
     * Busca um post por ID
     */
    async getPost(postId: string, currentUserId?: string): Promise<PostWithAuthor | null> {
        // Tenta buscar no cache
        const cacheKey = `post:${postId}:user:${currentUserId || 'guest'}`
        const cached = await CacheService.get<PostWithAuthor>(cacheKey)

        if (cached) {
            return cached
        }

        // Busca no banco
        const post = await this.postRepo.findById(postId, currentUserId)

        if (post) {
            // Cacheia por 10min
            await CacheService.set(cacheKey, post, 600)
        }

        return post
    }

    /**
     * Atualiza um post
     */
    async updatePost(
        postId: string,
        userId: string,
        data: UpdatePostDTO
    ): Promise<PostWithAuthor | null> {
        // 1. Atualiza no banco
        const updated = await this.postRepo.update(postId, userId, data)

        if (!updated) {
            return null
        }

        // 2. Invalida caches relacionados
        await CacheService.invalidatePostCache(postId)
        await CacheService.invalidateUserFeedsCache(userId)

        // 3. Retorna post atualizado
        return this.postRepo.findById(postId, userId)
    }

    /**
     * Deleta um post
     */
    async deletePost(postId: string, userId: string): Promise<boolean> {
        // 1. Busca o post antes de deletar (para invalidar cache)
        const post = await this.postRepo.findById(postId)

        // 2. Deleta do banco
        const deleted = await this.postRepo.delete(postId, userId)

        if (!deleted) {
            return false
        }

        // 3. Limpa caches
        await CacheService.invalidatePostCache(postId)
        if (post) {
            await CacheService.invalidateUserFeedsCache(userId)
        }

        return true
    }

    /**
     * Curtir um post
     */
    async likePost(userId: string, postId: string): Promise<boolean> {
        // 1. Verifica se o post existe
        const post = await this.postRepo.findById(postId)
        if (!post) {
            throw new AppError('Post não encontrado', 404)
        }

        // 2. Curtir
        const liked = await this.postRepo.like(userId, postId)

        if (liked) {
            // 3. Invalida cache do post
            await CacheService.invalidatePostCache(postId)
            await CacheService.invalidateUserFeedsCache()

            // 4. Incrementa stat no Redis
            await CacheService.incrementStat(`stats:post:${postId}`, 'likes')

            // 5. Notifica autor do post
            NotificationService.notifyLike(postId, userId, post.author.id).catch(() => {
                // Ignora erros de notificação
            })
        }

        return liked
    }

    /**
     * Descurtir um post
     */
    async unlikePost(userId: string, postId: string): Promise<boolean> {
        // 1. Descurtir
        const unliked = await this.postRepo.unlike(userId, postId)

        if (unliked) {
            // 2. Invalida cache do post
            await CacheService.invalidatePostCache(postId)
            await CacheService.invalidateUserFeedsCache()

            // 3. Decrementa stat no Redis
            await CacheService.incrementStat(`stats:post:${postId}`, 'likes', -1)
        }

        return unliked
    }

    /**
     * Comentar em um post
     */
    async commentPost(userId: string, postId: string, text: string) {
        // 1. Verifica se o post existe
        const post = await this.postRepo.findById(postId)
        if (!post) {
            throw new AppError('Post não encontrado', 404)
        }

        // 2. Cria comentário
        const comment = await this.postRepo.createComment(userId, postId, text)

        // 3. Invalida cache do post
        await CacheService.invalidatePostCache(postId)

        // 4. Incrementa stat no Redis
        await CacheService.incrementStat(`stats:post:${postId}`, 'comments')

        // 5. Notifica autor do post
        NotificationService.notifyComment(postId, userId, post.author.id, text).catch(() => {
            // Ignora erros de notificação
        })

        return comment
    }

    /**
     * Busca comentários de um post
     */
    async getComments(postId: string, limit: number = 50) {
        return await this.postRepo.getComments(postId, limit)
    }

    /**
     * Busca posts de um usuário
     */
    async getUserPosts(userId: string, currentUserId?: string, limit: number = 20): Promise<PostWithAuthor[]> {
        return await this.postRepo.findByUserId(userId, currentUserId, limit)
    }
}

