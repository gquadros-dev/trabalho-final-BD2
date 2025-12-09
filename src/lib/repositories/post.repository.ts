import { CreatePostDTO, UpdatePostDTO } from '@/lib/dtos/post.dto'
import { Post, PostWithAuthor } from '@/lib/models/post.model'
import neo4j from 'neo4j-driver'
import { BaseRepository } from './base.repository'

export class PostRepository extends BaseRepository {

    /**
     * Cria um novo post
     */
    async create(userId: string, data: CreatePostDTO): Promise<Post> {
        const session = this.getSession()

        try {
            const postId = `post_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
            const now = new Date().toISOString()

            const result = await session.run(`
                MATCH (u:User {id: $userId})
                CREATE (p:Post {
                    id: $postId,
                    content: $content,
                    imageUrl: $imageUrl,
                    createdAt: datetime($createdAt),
                    updatedAt: datetime($updatedAt)
                })
                CREATE (u)-[:POSTED {timestamp: datetime($createdAt)}]->(p)
                RETURN p
            `, {
                userId,
                postId,
                content: data.content,
                imageUrl: data.imageUrl || null,
                createdAt: now,
                updatedAt: now
            })

            if (result.records.length === 0) {
                throw new Error('Erro ao criar post')
            }

            const postNode = result.records[0].get('p').properties

            return {
                id: postNode.id,
                content: postNode.content,
                imageUrl: postNode.imageUrl,
                createdAt: new Date(postNode.createdAt),
                updatedAt: new Date(postNode.updatedAt)
            }
        } finally {
            await session.close()
        }
    }

    /**
     * Busca post por ID com informações do autor e stats
     */
    async findById(postId: string, currentUserId?: string): Promise<PostWithAuthor | null> {
        const session = this.getSession()

        try {
            const result = await session.run(`
                MATCH (p:Post {id: $postId})<-[:POSTED]-(author:User)
                OPTIONAL MATCH (p)<-[like:LIKES]-()
                OPTIONAL MATCH (p)<-[:ON_POST]-(comment:Comment)
                WITH p, author, 
                     COUNT(DISTINCT like) as likesCount,
                     COUNT(DISTINCT comment) as commentsCount
                ${currentUserId ? `
                    OPTIONAL MATCH (currentUser:User {id: $currentUserId})-[userLike:LIKES]->(p)
                    RETURN p, author, likesCount, commentsCount, 
                           CASE WHEN userLike IS NOT NULL THEN true ELSE false END as hasLiked
                ` : `
                    RETURN p, author, likesCount, commentsCount, false as hasLiked
                `}
            `, {
                postId,
                currentUserId: currentUserId || null
            })

            if (result.records.length === 0) {
                return null
            }

            const record = result.records[0]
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
        } finally {
            await session.close()
        }
    }

    /**
     * Atualiza um post
     */
    async update(postId: string, userId: string, data: UpdatePostDTO): Promise<Post | null> {
        const session = this.getSession()

        try {
            const updateFields: string[] = []
            const params: any = { postId, userId, updatedAt: new Date().toISOString() }

            if (data.content !== undefined) {
                updateFields.push('p.content = $content')
                params.content = data.content
            }
            if (data.imageUrl !== undefined) {
                updateFields.push('p.imageUrl = $imageUrl')
                params.imageUrl = data.imageUrl
            }

            if (updateFields.length === 0) {
                // Se não há campos para atualizar, retorna o post atual
                const existing = await this.findById(postId, userId)
                if (!existing) return null
                return {
                    id: existing.id,
                    content: existing.content,
                    imageUrl: existing.imageUrl,
                    createdAt: existing.createdAt,
                    updatedAt: existing.updatedAt
                }
            }

            updateFields.push('p.updatedAt = datetime($updatedAt)')

            const result = await session.run(`
                MATCH (p:Post {id: $postId})<-[:POSTED]-(u:User {id: $userId})
                SET ${updateFields.join(', ')}
                RETURN p
            `, params)

            if (result.records.length === 0) {
                return null
            }

            const postNode = result.records[0].get('p').properties

            return {
                id: postNode.id,
                content: postNode.content,
                imageUrl: postNode.imageUrl,
                createdAt: new Date(postNode.createdAt),
                updatedAt: new Date(postNode.updatedAt)
            }
        } finally {
            await session.close()
        }
    }

    /**
     * Deleta um post
     */
    async delete(postId: string, userId: string): Promise<boolean> {
        const session = this.getSession()

        try {
            const result = await session.run(`
                MATCH (p:Post {id: $postId})<-[:POSTED]-(u:User {id: $userId})
                DETACH DELETE p
                RETURN COUNT(p) as deleted
            `, { postId, userId })

            return result.records[0]?.get('deleted').toNumber() > 0
        } finally {
            await session.close()
        }
    }

    /**
     * Curtir um post
     */
    async like(userId: string, postId: string): Promise<boolean> {
        const session = this.getSession()

        try {
            // Verifica se já curtiu
            const existing = await session.run(`
                MATCH (u:User {id: $userId})-[r:LIKES]->(p:Post {id: $postId})
                RETURN r
            `, { userId, postId })

            if (existing.records.length > 0) {
                return false // Já curtiu
            }

            // Cria o relacionamento
            const result = await session.run(`
                MATCH (u:User {id: $userId})
                MATCH (p:Post {id: $postId})
                CREATE (u)-[r:LIKES {timestamp: datetime()}]->(p)
                RETURN r
            `, { userId, postId })

            return result.records.length > 0
        } finally {
            await session.close()
        }
    }

    /**
     * Descurtir um post
     */
    async unlike(userId: string, postId: string): Promise<boolean> {
        const session = this.getSession()

        try {
            const result = await session.run(`
                MATCH (u:User {id: $userId})-[r:LIKES]->(p:Post {id: $postId})
                DELETE r
                RETURN COUNT(r) as deleted
            `, { userId, postId })

            return result.records[0]?.get('deleted').toNumber() > 0
        } finally {
            await session.close()
        }
    }

    /**
     * Verifica se usuário curtiu o post
     */
    async hasLiked(userId: string, postId: string): Promise<boolean> {
        const session = this.getSession()

        try {
            const result = await session.run(`
                MATCH (u:User {id: $userId})-[r:LIKES]->(p:Post {id: $postId})
                RETURN COUNT(r) as count
            `, { userId, postId })

            return result.records[0]?.get('count').toNumber() > 0
        } finally {
            await session.close()
        }
    }

    /**
     * Cria um comentário em um post
     */
    async createComment(userId: string, postId: string, text: string): Promise<{ id: string; text: string; createdAt: Date; author: { id: string; username: string; avatar?: string } }> {
        const session = this.getSession()

        try {
            const commentId = `comment_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
            const now = new Date().toISOString()

            const result = await session.run(`
                MATCH (u:User {id: $userId})
                MATCH (p:Post {id: $postId})
                CREATE (c:Comment {
                    id: $commentId,
                    text: $text,
                    createdAt: datetime($createdAt)
                })
                CREATE (u)-[:WROTE]->(c)-[:ON_POST]->(p)
                RETURN c, u
            `, {
                userId,
                postId,
                commentId,
                text,
                createdAt: now
            })

            if (result.records.length === 0) {
                throw new Error('Erro ao criar comentário')
            }

            const record = result.records[0]
            const comment = record.get('c').properties
            const author = record.get('u').properties

            return {
                id: comment.id,
                text: comment.text,
                createdAt: new Date(comment.createdAt),
                author: {
                    id: author.id,
                    username: author.username,
                    avatar: author.avatar
                }
            }
        } finally {
            await session.close()
        }
    }

    /**
     * Busca comentários de um post
     */
    async getComments(postId: string, limit: number = 50): Promise<Array<{ id: string; text: string; createdAt: Date; author: { id: string; username: string; avatar?: string } }>> {
        const session = this.getSession()

        try {
            const result = await session.run(`
                MATCH (c:Comment)-[:ON_POST]->(p:Post {id: $postId})
                MATCH (u:User)-[:WROTE]->(c)
                RETURN c, u
                ORDER BY c.createdAt DESC
                LIMIT $limit
            `, { postId, limit: neo4j.int(limit) })

            return result.records.map(record => {
                const comment = record.get('c').properties
                const author = record.get('u').properties

                return {
                    id: comment.id,
                    text: comment.text,
                    createdAt: new Date(comment.createdAt),
                    author: {
                        id: author.id,
                        username: author.username,
                        avatar: author.avatar
                    }
                }
            })
        } finally {
            await session.close()
        }
    }

    /**
     * Busca posts de um usuário
     */
    async findByUserId(userId: string, currentUserId?: string, limit: number = 20): Promise<PostWithAuthor[]> {
        const session = this.getSession()

        try {
            const result = await session.run(`
                MATCH (p:Post)<-[:POSTED]-(author:User {id: $userId})
                OPTIONAL MATCH (p)<-[like:LIKES]-()
                OPTIONAL MATCH (p)<-[:ON_POST]-(comment:Comment)
                WITH p, author, 
                     COUNT(DISTINCT like) as likesCount,
                     COUNT(DISTINCT comment) as commentsCount
                ${currentUserId ? `
                    OPTIONAL MATCH (currentUser:User {id: $currentUserId})-[userLike:LIKES]->(p)
                    RETURN p, author, likesCount, commentsCount, 
                           CASE WHEN userLike IS NOT NULL THEN true ELSE false END as hasLiked
                ` : `
                    RETURN p, author, likesCount, commentsCount, false as hasLiked
                `}
                ORDER BY p.createdAt DESC
                LIMIT $limit
            `, {
                userId,
                currentUserId: currentUserId || null,
                limit: neo4j.int(limit)
            })

            return result.records.map(record => {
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
        } finally {
            await session.close()
        }
    }
}

