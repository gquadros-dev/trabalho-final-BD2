import { User } from '@/lib/models/user.model'
import neo4j from 'neo4j-driver'
import { BaseRepository } from './base.repository'

export class RelationshipRepository extends BaseRepository {

    /**
     * Cria relacionamento FOLLOWS entre dois usuários
     */
    async follow(followerId: string, followedId: string): Promise<boolean> {
        const session = this.getSession()

        try {
            // Verifica se já está seguindo
            const existing = await session.run(`
                MATCH (follower:User {id: $followerId})-[r:FOLLOWS]->(followed:User {id: $followedId})
                RETURN r
            `, { followerId, followedId })

            if (existing.records.length > 0) {
                return false // Já está seguindo
            }

            // Verifica se não é o mesmo usuário
            if (followerId === followedId) {
                throw new Error('Não é possível seguir a si mesmo')
            }

            // Cria o relacionamento
            const result = await session.run(`
                MATCH (follower:User {id: $followerId})
                MATCH (followed:User {id: $followedId})
                CREATE (follower)-[r:FOLLOWS {since: datetime()}]->(followed)
                RETURN r
            `, { followerId, followedId })

            return result.records.length > 0
        } finally {
            await session.close()
        }
    }

    /**
     * Remove relacionamento FOLLOWS entre dois usuários
     */
    async unfollow(followerId: string, followedId: string): Promise<boolean> {
        const session = this.getSession()

        try {
            const result = await session.run(`
                MATCH (follower:User {id: $followerId})-[r:FOLLOWS]->(followed:User {id: $followedId})
                DELETE r
                RETURN COUNT(r) as deleted
            `, { followerId, followedId })

            return result.records[0]?.get('deleted').toNumber() > 0
        } finally {
            await session.close()
        }
    }

    /**
     * Verifica se um usuário está seguindo outro
     */
    async isFollowing(followerId: string, followedId: string): Promise<boolean> {
        const session = this.getSession()

        try {
            const result = await session.run(`
                MATCH (follower:User {id: $followerId})-[r:FOLLOWS]->(followed:User {id: $followedId})
                RETURN COUNT(r) as count
            `, { followerId, followedId })

            return result.records[0]?.get('count').toNumber() > 0
        } finally {
            await session.close()
        }
    }

    /**
     * Retorna lista de seguidores de um usuário
     */
    async getFollowers(userId: string, limit: number = 50): Promise<User[]> {
        const session = this.getSession()

        try {
            const result = await session.run(`
                MATCH (u:User {id: $userId})<-[:FOLLOWS]-(follower:User)
                RETURN follower
                ORDER BY follower.username
                LIMIT $limit
            `, { userId, limit: neo4j.int(limit) })

            return result.records.map(record => {
                const userNode = record.get('follower').properties
                return {
                    id: userNode.id,
                    username: userNode.username,
                    email: userNode.email,
                    passwordHash: userNode.passwordHash,
                    bio: userNode.bio,
                    avatar: userNode.avatar,
                    createdAt: new Date(userNode.createdAt),
                    updatedAt: new Date(userNode.updatedAt)
                }
            })
        } finally {
            await session.close()
        }
    }

    /**
     * Retorna lista de usuários que um usuário está seguindo
     */
    async getFollowing(userId: string, limit: number = 50): Promise<User[]> {
        const session = this.getSession()

        try {
            const result = await session.run(`
                MATCH (u:User {id: $userId})-[:FOLLOWS]->(following:User)
                RETURN following
                ORDER BY following.username
                LIMIT $limit
            `, { userId, limit: neo4j.int(limit) })

            return result.records.map(record => {
                const userNode = record.get('following').properties
                return {
                    id: userNode.id,
                    username: userNode.username,
                    email: userNode.email,
                    passwordHash: userNode.passwordHash,
                    bio: userNode.bio,
                    avatar: userNode.avatar,
                    createdAt: new Date(userNode.createdAt),
                    updatedAt: new Date(userNode.updatedAt)
                }
            })
        } finally {
            await session.close()
        }
    }

    /**
     * Retorna contagem de seguidores e seguindo
     */
    async getCounts(userId: string): Promise<{ followers: number; following: number }> {
        const session = this.getSession()

        try {
            const followersResult = await session.run(`
                MATCH (u:User {id: $userId})<-[:FOLLOWS]-(follower:User)
                RETURN COUNT(follower) as count
            `, { userId })

            const followingResult = await session.run(`
                MATCH (u:User {id: $userId})-[:FOLLOWS]->(following:User)
                RETURN COUNT(following) as count
            `, { userId })

            return {
                followers: followersResult.records[0]?.get('count').toNumber() || 0,
                following: followingResult.records[0]?.get('count').toNumber() || 0
            }
        } finally {
            await session.close()
        }
    }
}

