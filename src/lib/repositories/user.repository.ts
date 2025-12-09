import { CreateUserDTO, UpdateUserDTO } from '@/lib/dtos/user.dto'
import { User } from '@/lib/models/user.model'
import { BaseRepository } from './base.repository'

export class UserRepository extends BaseRepository {

    /**
     * Cria um novo usuário
     */
    async create(data: CreateUserDTO): Promise<User> {
        const session = this.getSession()

        try {
            const userId = `user_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
            const now = new Date().toISOString()

            const result = await session.run(`
        CREATE (u:User {
          id: $id,
          username: $username,
          email: $email,
          passwordHash: $passwordHash,
          bio: $bio,
          avatar: $avatar,
          createdAt: datetime($createdAt),
          updatedAt: datetime($updatedAt)
        })
        RETURN u
      `, {
                id: userId,
                username: data.username,
                email: data.email,
                passwordHash: data.passwordHash,
                bio: data.bio || null,
                avatar: data.avatar || null,
                createdAt: now,
                updatedAt: now
            })

            if (result.records.length === 0) {
                throw new Error('Erro ao criar usuário')
            }

            const userNode = result.records[0].get('u').properties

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
        } finally {
            await session.close()
        }
    }

    /**
     * Busca usuário por ID
     */
    async findById(id: string): Promise<User | null> {
        const session = this.getSession()

        try {
            const result = await session.run(`
        MATCH (u:User {id: $id})
        RETURN u
      `, { id })

            if (result.records.length === 0) {
                return null
            }

            const userNode = result.records[0].get('u').properties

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
        } finally {
            await session.close()
        }
    }

    /**
     * Busca usuário por username
     */
    async findByUsername(username: string): Promise<User | null> {
        const session = this.getSession()

        try {
            const result = await session.run(`
        MATCH (u:User {username: $username})
        RETURN u
      `, { username })

            if (result.records.length === 0) {
                return null
            }

            const userNode = result.records[0].get('u').properties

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
        } finally {
            await session.close()
        }
    }

    /**
     * Busca usuário por email
     */
    async findByEmail(email: string): Promise<User | null> {
        const session = this.getSession()

        try {
            const result = await session.run(`
        MATCH (u:User {email: $email})
        RETURN u
      `, { email: email.toLowerCase() })

            if (result.records.length === 0) {
                return null
            }

            const userNode = result.records[0].get('u').properties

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
        } finally {
            await session.close()
        }
    }

    /**
     * Atualiza usuário
     */
    async update(id: string, data: UpdateUserDTO): Promise<User | null> {
        const session = this.getSession()

        try {
            const updateFields: string[] = []
            const params: any = { id, updatedAt: new Date().toISOString() }

            if (data.username !== undefined) {
                updateFields.push('u.username = $username')
                params.username = data.username
            }
            if (data.bio !== undefined) {
                updateFields.push('u.bio = $bio')
                params.bio = data.bio
            }
            if (data.avatar !== undefined) {
                updateFields.push('u.avatar = $avatar')
                params.avatar = data.avatar
            }

            if (updateFields.length === 0) {
                return this.findById(id)
            }

            updateFields.push('u.updatedAt = datetime($updatedAt)')

            const result = await session.run(`
        MATCH (u:User {id: $id})
        SET ${updateFields.join(', ')}
        RETURN u
      `, params)

            if (result.records.length === 0) {
                return null
            }

            const userNode = result.records[0].get('u').properties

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
        } finally {
            await session.close()
        }
    }

    /**
     * Busca usuários por query (username ou email)
     */
    async search(query: string): Promise<User[]> {
        const session = this.getSession()

        try {
            const searchQuery = `.*${query.toLowerCase()}.*`

            const result = await session.run(`
        MATCH (u:User)
        WHERE toLower(u.username) =~ $query 
           OR toLower(u.email) =~ $query
        RETURN u
        LIMIT 20
      `, { query: searchQuery })

            return result.records.map(record => {
                const userNode = record.get('u').properties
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
}

