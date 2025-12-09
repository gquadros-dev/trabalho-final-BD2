import { PostWithAuthor } from '@/lib/models/post.model'
import { PostRepository } from '@/lib/repositories/post.repository'
import { RelationshipRepository } from '@/lib/repositories/relationship.repository'
import neo4j from 'neo4j-driver'
import { CacheService } from './cache.service'

export class FeedService {
    private postRepo = new PostRepository()
    private relationshipRepo = new RelationshipRepository()

    /**
     * Busca feed do usuário (posts dos usuários que ele segue)
     */
    async getFeed(userId: string, page: number = 1, limit: number = 20): Promise<PostWithAuthor[]> {
        // Tenta buscar no cache
        const cacheKey = `feed:user:${userId}:page:${page}`
        const cached = await CacheService.get<PostWithAuthor[]>(cacheKey)

        if (cached) {
            return cached
        }

        // Calcula offset
        const offset = (page - 1) * limit

        // Busca IDs dos usuários que o usuário segue
        const following = await this.relationshipRepo.getFollowing(userId, 1000) // Limite alto para pegar todos
        const followingIds = following.map(u => u.id)

        // Busca posts dos usuários seguidos (ou todos se não seguir ninguém)
        const session = this.postRepo['getSession']()

        try {
            // Se não segue ninguém, mostra feed global (posts de todos)
            // Se segue alguém, mostra apenas posts dos seguidos
            let query: string
            let params: any

            if (followingIds.length === 0) {
                // Feed global - todos os posts
                query = `
                    MATCH (p:Post)<-[:POSTED]-(author:User)
                    OPTIONAL MATCH (p)<-[like:LIKES]-()
                    OPTIONAL MATCH (p)<-[:ON_POST]-(comment:Comment)
                    WITH p, author, 
                         COUNT(DISTINCT like) as likesCount,
                         COUNT(DISTINCT comment) as commentsCount
                    OPTIONAL MATCH (currentUser:User {id: $userId})-[userLike:LIKES]->(p)
                    RETURN p, author, likesCount, commentsCount, 
                           CASE WHEN userLike IS NOT NULL THEN true ELSE false END as hasLiked
                    ORDER BY p.createdAt DESC
                    SKIP $offset
                    LIMIT $limit
                `
                params = {
                    userId,
                    offset: neo4j.int(offset),
                    limit: neo4j.int(limit)
                }
            } else {
                // Feed personalizado - apenas posts dos seguidos
                query = `
                    MATCH (p:Post)<-[:POSTED]-(author:User)
                    WHERE author.id IN $followingIds
                    OPTIONAL MATCH (p)<-[like:LIKES]-()
                    OPTIONAL MATCH (p)<-[:ON_POST]-(comment:Comment)
                    WITH p, author, 
                         COUNT(DISTINCT like) as likesCount,
                         COUNT(DISTINCT comment) as commentsCount
                    OPTIONAL MATCH (currentUser:User {id: $userId})-[userLike:LIKES]->(p)
                    RETURN p, author, likesCount, commentsCount, 
                           CASE WHEN userLike IS NOT NULL THEN true ELSE false END as hasLiked
                    ORDER BY p.createdAt DESC
                    SKIP $offset
                    LIMIT $limit
                `
                params = {
                    userId,
                    followingIds,
                    offset: neo4j.int(offset),
                    limit: neo4j.int(limit)
                }
            }

            const result = await session.run(query, params)

            const posts: PostWithAuthor[] = result.records.map(record => {
                const post = record.get('p').properties
                const author = record.get('author').properties

                return {
                    id: post.id,
                    content: post.content,
                    imageUrl: post.imageUrl,
                    createdAt: new Date(post.createdAt),
                    updatedAt: new Date(post.updatedAt),
                    author: {
                        id: author.id,
                        username: author.username,
                        avatar: author.avatar
                    },
                    likesCount: record.get('likesCount').toNumber(),
                    commentsCount: record.get('commentsCount').toNumber(),
                    hasLiked: record.get('hasLiked')
                }
            })

            // Cacheia por 5 minutos
            await CacheService.set(cacheKey, posts, 300)

            return posts
        } finally {
            await session.close()
        }
    }

    /**
     * Invalida cache do feed de um usuário
     */
    async invalidateFeedCache(userId: string): Promise<void> {
        await CacheService.invalidateUserFeedsCache(userId)
    }

    /**
     * Prefetch da próxima página do feed
     */
    async prefetchNextPage(userId: string, currentPage: number): Promise<void> {
        const nextPage = currentPage + 1
        const cacheKey = `feed:user:${userId}:page:${nextPage}`

        // Verifica se já está no cache
        const cached = await CacheService.get<PostWithAuthor[]>(cacheKey)
        if (cached) {
            return // Já está cacheado
        }

        // Busca e cacheia a próxima página em background
        this.getFeed(userId, nextPage).catch(err => {
            console.error('Erro ao prefetch do feed:', err)
        })
    }
}

