import { AuthResponseDTO, LoginDTO, RegisterDTO } from '@/lib/dtos/auth.dto'
import { UserProfile } from '@/lib/models/user.model'
import { UserRepository } from '@/lib/repositories/user.repository'
import { AppError } from '@/lib/utils/error-handler.util'
import { generateToken } from '@/lib/utils/jwt.util'
import bcrypt from 'bcryptjs'

export class AuthService {
    private userRepo = new UserRepository()

    /**
     * Registra um novo usuário
     */
    async register(data: RegisterDTO): Promise<AuthResponseDTO> {
        // 1. Verifica se email já existe
        const existingUserByEmail = await this.userRepo.findByEmail(data.email)
        if (existingUserByEmail) {
            throw new AppError('Email já está em uso', 400)
        }

        // 2. Verifica se username já existe
        const existingUserByUsername = await this.userRepo.findByUsername(data.username)
        if (existingUserByUsername) {
            throw new AppError('Username já está em uso', 400)
        }

        // 3. Hash da senha
        const passwordHash = await bcrypt.hash(data.password, 10)

        // 4. Cria usuário
        const user = await this.userRepo.create({
            username: data.username,
            email: data.email.toLowerCase(),
            passwordHash,
            bio: undefined,
            avatar: undefined
        })

        // 5. Gera token
        const token = generateToken({
            userId: user.id,
            email: user.email
        })

        // 6. Retorna resposta
        const userProfile: UserProfile = {
            id: user.id,
            username: user.username,
            email: user.email,
            bio: user.bio,
            avatar: user.avatar,
            createdAt: user.createdAt,
            updatedAt: user.updatedAt,
            stats: {
                followersCount: 0,
                followingCount: 0,
                postsCount: 0
            }
        }

        return {
            user: userProfile,
            token
        }
    }

    /**
     * Faz login do usuário
     */
    async login(data: LoginDTO): Promise<AuthResponseDTO> {
        // 1. Busca usuário por email
        const user = await this.userRepo.findByEmail(data.email)
        if (!user) {
            throw new AppError('Email ou senha inválidos', 401)
        }

        // 2. Verifica senha
        const isPasswordValid = await bcrypt.compare(data.password, user.passwordHash)
        if (!isPasswordValid) {
            throw new AppError('Email ou senha inválidos', 401)
        }

        // 3. Gera token
        const token = generateToken({
            userId: user.id,
            email: user.email
        })

        // 4. Busca stats do usuário
        const stats = await this.getUserStats(user.id)

        // 5. Retorna resposta
        const userProfile: UserProfile = {
            id: user.id,
            username: user.username,
            email: user.email,
            bio: user.bio,
            avatar: user.avatar,
            createdAt: user.createdAt,
            updatedAt: user.updatedAt,
            stats
        }

        return {
            user: userProfile,
            token
        }
    }

    /**
     * Valida token e retorna usuário
     */
    async validateToken(token: string): Promise<UserProfile> {
        const { verifyToken } = await import('@/lib/utils/jwt.util')

        try {
            const payload = verifyToken(token)
            const user = await this.userRepo.findById(payload.userId)

            if (!user) {
                throw new AppError('Usuário não encontrado', 404)
            }

            const stats = await this.getUserStats(user.id)

            return {
                id: user.id,
                username: user.username,
                email: user.email,
                bio: user.bio,
                avatar: user.avatar,
                createdAt: user.createdAt,
                updatedAt: user.updatedAt,
                stats
            }
        } catch (error) {
            if (error instanceof AppError) {
                throw error
            }
            throw new AppError('Token inválido', 401)
        }
    }

    /**
     * Busca estatísticas do usuário
     */
    private async getUserStats(userId: string) {
        const session = this.userRepo['getSession']()

        try {
            // Conta seguidores
            const followersResult = await session.run(`
        MATCH (u:User {id: $userId})<-[:FOLLOWS]-(follower:User)
        RETURN COUNT(follower) as count
      `, { userId })

            // Conta seguindo
            const followingResult = await session.run(`
        MATCH (u:User {id: $userId})-[:FOLLOWS]->(following:User)
        RETURN COUNT(following) as count
      `, { userId })

            // Conta posts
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
}

