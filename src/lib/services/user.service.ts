import { UpdateUserDTO } from '@/lib/dtos/user.dto'
import { UserProfile, UserStats } from '@/lib/models/user.model'
import { RelationshipRepository } from '@/lib/repositories/relationship.repository'
import { UserRepository } from '@/lib/repositories/user.repository'
import { AppError } from '@/lib/utils/error-handler.util'
import { NotificationService } from './notification.service'
import { RecommendationService } from './recommendation.service'

export class UserService {
    private userRepo = new UserRepository()
    private relationshipRepo = new RelationshipRepository()
    private recommendationService = new RecommendationService()

    /**
     * Busca usuário por ID
     */
    async getUser(userId: string, currentUserId?: string): Promise<UserProfile | null> {
        const user = await this.userRepo.findById(userId)

        if (!user) {
            return null
        }

        const stats = await this.getUserStats(userId)

        // Verifica se currentUserId está seguindo este usuário
        let isFollowing = false
        let isFollowedBy = false

        if (currentUserId) {
            isFollowing = await this.relationshipRepo.isFollowing(currentUserId, userId)
            isFollowedBy = await this.relationshipRepo.isFollowing(userId, currentUserId)
        }

        return {
            id: user.id,
            username: user.username,
            email: user.email,
            bio: user.bio,
            avatar: user.avatar,
            createdAt: user.createdAt,
            updatedAt: user.updatedAt,
            stats,
            isFollowing: currentUserId ? isFollowing : undefined,
            isFollowedBy: currentUserId ? isFollowedBy : undefined
        }
    }

    /**
     * Busca usuário por username
     */
    async getUserByUsername(username: string, currentUserId?: string): Promise<UserProfile | null> {
        const user = await this.userRepo.findByUsername(username)

        if (!user) {
            return null
        }

        return this.getUser(user.id, currentUserId)
    }

    /**
     * Atualiza usuário
     */
    async updateUser(userId: string, data: UpdateUserDTO): Promise<UserProfile | null> {
        // Verifica se username já existe (se estiver sendo alterado)
        if (data.username) {
            const existing = await this.userRepo.findByUsername(data.username)
            if (existing && existing.id !== userId) {
                throw new AppError('Username já está em uso', 400)
            }
        }

        const updated = await this.userRepo.update(userId, data)

        if (!updated) {
            return null
        }

        const stats = await this.getUserStats(userId)

        return {
            id: updated.id,
            username: updated.username,
            email: updated.email,
            bio: updated.bio,
            avatar: updated.avatar,
            createdAt: updated.createdAt,
            updatedAt: updated.updatedAt,
            stats
        }
    }

    /**
     * Busca usuários por query
     */
    async searchUsers(query: string, currentUserId?: string): Promise<UserProfile[]> {
        const users = await this.userRepo.search(query)

        // Filtra o próprio usuário se estiver autenticado
        const filteredUsers = currentUserId
            ? users.filter(user => user.id !== currentUserId)
            : users

        return Promise.all(
            filteredUsers.map(async (user) => {
                const stats = await this.getUserStats(user.id)

                let isFollowing = false
                if (currentUserId) {
                    isFollowing = await this.relationshipRepo.isFollowing(currentUserId, user.id)
                }

                return {
                    id: user.id,
                    username: user.username,
                    email: user.email,
                    bio: user.bio,
                    avatar: user.avatar,
                    createdAt: user.createdAt,
                    updatedAt: user.updatedAt,
                    stats,
                    isFollowing: currentUserId ? isFollowing : undefined
                }
            })
        )
    }

    /**
     * Segue um usuário
     */
    async followUser(followerId: string, followedId: string): Promise<boolean> {
        // Verifica se o usuário a ser seguido existe
        const followed = await this.userRepo.findById(followedId)
        if (!followed) {
            throw new AppError('Usuário não encontrado', 404)
        }

        const followedResult = await this.relationshipRepo.follow(followerId, followedId)

        // Invalida cache de recomendações
        if (followedResult) {
            await this.recommendationService.invalidateRecommendationsCache(followerId)
        }

        // Notifica o usuário seguido
        if (followedResult) {
            NotificationService.notifyFollow(followedId, followerId).catch(() => {
                // Ignora erros de notificação
            })
        }

        return followedResult
    }

    /**
     * Deixa de seguir um usuário
     */
    async unfollowUser(followerId: string, followedId: string): Promise<boolean> {
        const result = await this.relationshipRepo.unfollow(followerId, followedId)

        // Invalida cache de recomendações
        if (result) {
            await this.recommendationService.invalidateRecommendationsCache(followerId)
        }

        return result
    }

    /**
     * Retorna seguidores de um usuário
     */
    async getFollowers(userId: string, currentUserId?: string): Promise<UserProfile[]> {
        const followers = await this.relationshipRepo.getFollowers(userId)

        return Promise.all(
            followers.map(async (user) => {
                const stats = await this.getUserStats(user.id)

                let isFollowing = false
                if (currentUserId) {
                    isFollowing = await this.relationshipRepo.isFollowing(currentUserId, user.id)
                }

                return {
                    id: user.id,
                    username: user.username,
                    email: user.email,
                    bio: user.bio,
                    avatar: user.avatar,
                    createdAt: user.createdAt,
                    updatedAt: user.updatedAt,
                    stats,
                    isFollowing: currentUserId ? isFollowing : undefined
                }
            })
        )
    }

    /**
     * Retorna usuários que um usuário está seguindo
     */
    async getFollowing(userId: string, currentUserId?: string): Promise<UserProfile[]> {
        const following = await this.relationshipRepo.getFollowing(userId)

        return Promise.all(
            following.map(async (user) => {
                const stats = await this.getUserStats(user.id)

                let isFollowing = false
                if (currentUserId) {
                    isFollowing = await this.relationshipRepo.isFollowing(currentUserId, user.id)
                }

                return {
                    id: user.id,
                    username: user.username,
                    email: user.email,
                    bio: user.bio,
                    avatar: user.avatar,
                    createdAt: user.createdAt,
                    updatedAt: user.updatedAt,
                    stats,
                    isFollowing: currentUserId ? isFollowing : undefined
                }
            })
        )
    }

    /**
     * Busca estatísticas do usuário
     */
    private async getUserStats(userId: string): Promise<UserStats> {
        const counts = await this.relationshipRepo.getCounts(userId)

        // Conta posts
        const session = this.userRepo['getSession']()
        try {
            const postsResult = await session.run(`
                MATCH (u:User {id: $userId})-[:POSTED]->(post:Post)
                RETURN COUNT(post) as count
            `, { userId })

            return {
                followersCount: counts.followers,
                followingCount: counts.following,
                postsCount: postsResult.records[0]?.get('count').toNumber() || 0
            }
        } finally {
            await session.close()
        }
    }
}

