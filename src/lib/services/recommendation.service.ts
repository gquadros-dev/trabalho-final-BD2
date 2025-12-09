import { UserProfile } from '@/lib/models/user.model'
import { RelationshipRepository } from '@/lib/repositories/relationship.repository'
import { UserRepository } from '@/lib/repositories/user.repository'
import neo4j from 'neo4j-driver'
import { CacheService } from './cache.service'

export class RecommendationService {
    private userRepo = new UserRepository()
    private relationshipRepo = new RelationshipRepository()

    /**
     * Recomenda usuários baseado em amigos em comum
     */
    async getRecommendations(userId: string, limit: number = 10): Promise<UserProfile[]> {
        // Tenta buscar no cache
        const cacheKey = `recommendations:user:${userId}`
        const cached = await CacheService.get<UserProfile[]>(cacheKey)

        if (cached) {
            return cached
        }

        const session = this.userRepo['getSession']()

        try {
            // Busca usuários que o usuário já segue
            const following = await this.relationshipRepo.getFollowing(userId, 1000)
            const followingIds = following.map(u => u.id)

            if (followingIds.length === 0) {
                // Se não segue ninguém, retorna usuários aleatórios
                return await this.getRandomUsers(userId, limit)
            }

            // Busca usuários que têm amigos em comum
            // Algoritmo: usuários que são seguidos por pessoas que o usuário segue
            const result = await session.run(`
                MATCH (currentUser:User {id: $userId})
                MATCH (currentUser)-[:FOLLOWS]->(following:User)
                MATCH (following)-[:FOLLOWS]->(recommended:User)
                WHERE recommended.id <> $userId
                AND NOT (currentUser)-[:FOLLOWS]->(recommended)
                WITH recommended, COUNT(DISTINCT following) as commonFriends
                ORDER BY commonFriends DESC, recommended.username
                LIMIT $limit
            `, {
                userId,
                limit: neo4j.int(limit)
            })

            const recommendedUserIds = result.records.map(record =>
                record.get('recommended').properties.id
            )

            // Se não encontrou suficientes, completa com usuários aleatórios
            if (recommendedUserIds.length < limit) {
                const randomUsers = await this.getRandomUsers(userId, limit - recommendedUserIds.length, recommendedUserIds)
                recommendedUserIds.push(...randomUsers.map(u => u.id))
            }

            // Busca perfis completos
            const recommendations = await Promise.all(
                recommendedUserIds.slice(0, limit).map(async (id) => {
                    const user = await this.userRepo.findById(id)
                    if (!user) return null

                    const stats = await this.getUserStats(id)
                    const isFollowing = await this.relationshipRepo.isFollowing(userId, id)

                    return {
                        id: user.id,
                        username: user.username,
                        email: user.email,
                        bio: user.bio,
                        avatar: user.avatar,
                        createdAt: user.createdAt,
                        updatedAt: user.updatedAt,
                        stats,
                        isFollowing,
                        isFollowedBy: undefined
                    }
                })
            )

            const validRecommendations = recommendations.filter(u => u !== null) as UserProfile[]

            // Cacheia por 10 minutos
            await CacheService.set(cacheKey, validRecommendations, 600)

            return validRecommendations
        } finally {
            await session.close()
        }
    }

    /**
     * Retorna usuários aleatórios (para quando não há amigos em comum)
     */
    private async getRandomUsers(
        userId: string,
        limit: number,
        excludeIds: string[] = []
    ): Promise<UserProfile[]> {
        const session = this.userRepo['getSession']()

        try {
            let query = `
                MATCH (u:User)
                WHERE u.id <> $userId
            `

            if (excludeIds.length > 0) {
                query += ` AND NOT u.id IN $excludeIds`
            }

            query += `
                RETURN u
                ORDER BY rand()
                LIMIT $limit
            `

            const params: any = {
                userId,
                limit: neo4j.int(limit)
            }

            if (excludeIds.length > 0) {
                params.excludeIds = excludeIds
            }

            const result = await session.run(query, params)

            const userIds = result.records.map(record =>
                record.get('u').properties.id
            )

            // Busca perfis completos
            const users = await Promise.all(
                userIds.map(async (id) => {
                    const user = await this.userRepo.findById(id)
                    if (!user) return null

                    const stats = await this.getUserStats(id)
                    const isFollowing = await this.relationshipRepo.isFollowing(userId, id)

                    return {
                        id: user.id,
                        username: user.username,
                        email: user.email,
                        bio: user.bio,
                        avatar: user.avatar,
                        createdAt: user.createdAt,
                        updatedAt: user.updatedAt,
                        stats,
                        isFollowing,
                        isFollowedBy: undefined
                    }
                })
            )

            return users.filter(u => u !== null) as UserProfile[]
        } finally {
            await session.close()
        }
    }

    /**
     * Busca estatísticas do usuário
     */
    private async getUserStats(userId: string) {
        const session = this.userRepo['getSession']()

        try {
            const followersResult = await session.run(`
                MATCH (u:User {id: $userId})<-[:FOLLOWS]-(follower:User)
                RETURN COUNT(follower) as count
            `, { userId })

            const followingResult = await session.run(`
                MATCH (u:User {id: $userId})-[:FOLLOWS]->(following:User)
                RETURN COUNT(following) as count
            `, { userId })

            const postsResult = await session.run(`
                MATCH (u:User {id: $userId})-[:POSTED]->(post:Post)
                RETURN COUNT(post) as count
            `, { userId })

            return {
                followersCount: followersResult.records[0]?.get('count').toNumber() || 0,
                followingCount: followingResult.records[0]?.get('count').toNumber() || 0,
                postsCount: postsResult.records[0]?.get('count').toNumber() || 0
            }
        } finally {
            await session.close()
        }
    }

    /**
     * Invalida cache de recomendações
     */
    async invalidateRecommendationsCache(userId: string): Promise<void> {
        await CacheService.del(`recommendations:user:${userId}`)
    }
}

