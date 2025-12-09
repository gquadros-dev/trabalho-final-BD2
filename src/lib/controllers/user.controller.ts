import { authMiddleware, optionalAuthMiddleware } from '@/lib/middleware/auth.middleware'
import { RATE_LIMITS, rateLimitMiddleware } from '@/lib/middleware/rate-limit.middleware'
import { RecommendationService } from '@/lib/services/recommendation.service'
import { UserService } from '@/lib/services/user.service'
import { handleError } from '@/lib/utils/error-handler.util'
import { error, success } from '@/lib/utils/response.util'
import { searchUserSchema, updateUserSchema } from '@/lib/validators/user.validator'
import { NextRequest } from 'next/server'

const userService = new UserService()
const recommendationService = new RecommendationService()

export class UserController {

    /**
     * Busca usuário por ID
     */
    static async getUser(req: NextRequest, userId: string) {
        try {
            const authResult = await optionalAuthMiddleware(req)
            const currentUserId = authResult.isSuccess ? authResult.data.userId : undefined

            const user = await userService.getUser(userId, currentUserId)

            if (!user) {
                return error(['Usuário não encontrado'])
            }

            return success({ user })
        } catch (err) {
            return handleError(err)
        }
    }

    /**
     * Busca usuário por username
     */
    static async getUserByUsername(req: NextRequest, username: string) {
        try {
            const authResult = await optionalAuthMiddleware(req)
            const currentUserId = authResult.isSuccess ? authResult.data.userId : undefined

            const user = await userService.getUserByUsername(username, currentUserId)

            if (!user) {
                return error(['Usuário não encontrado'])
            }

            return success({ user })
        } catch (err) {
            return handleError(err)
        }
    }

    /**
     * Atualiza perfil do usuário
     */
    static async updateUser(req: NextRequest, userId: string) {
        try {
            const authResult = await authMiddleware(req)

            if (!authResult.isSuccess) {
                return authResult
            }

            if (authResult.data.userId !== userId) {
                return error(['Você não tem permissão para atualizar este perfil'])
            }

            const body = await req.json()
            const validationResult = updateUserSchema.safeParse(body)

            if (!validationResult.success) {
                return error(validationResult.error.errors.map(e => e.message))
            }

            const user = await userService.updateUser(userId, validationResult.data)

            if (!user) {
                return error(['Usuário não encontrado'])
            }

            return success({ user })
        } catch (err) {
            return handleError(err)
        }
    }

    /**
     * Busca usuários
     */
    static async searchUsers(req: NextRequest) {
        try {
            const authResult = await optionalAuthMiddleware(req)
            const currentUserId = authResult.isSuccess ? authResult.data.userId : undefined

            // Rate limiting (apenas se autenticado)
            if (currentUserId) {
                const rateLimitResult = await rateLimitMiddleware(
                    req,
                    currentUserId,
                    'search',
                    { ...RATE_LIMITS.SEARCH, keyPrefix: 'ratelimit' }
                )

                if (!rateLimitResult.isSuccess && rateLimitResult.error) {
                    return error([rateLimitResult.error.message], rateLimitResult.error.statusCode)
                }
            }

            const { searchParams } = new URL(req.url)
            const query = searchParams.get('q') || ''

            const validationResult = searchUserSchema.safeParse({ q: query })

            if (!validationResult.success) {
                return error(validationResult.error.errors.map(e => e.message))
            }

            const users = await userService.searchUsers(validationResult.data.q, currentUserId)

            return success({ users })
        } catch (err) {
            return handleError(err)
        }
    }

    /**
     * Segue um usuário
     */
    static async followUser(req: NextRequest, userId: string) {
        try {
            const authResult = await authMiddleware(req)

            if (!authResult.isSuccess) {
                return authResult
            }

            const followerId = authResult.data.userId

            if (followerId === userId) {
                return error(['Não é possível seguir a si mesmo'])
            }

            // Rate limiting
            const rateLimitResult = await rateLimitMiddleware(
                req,
                followerId,
                'follow',
                { ...RATE_LIMITS.FOLLOW, keyPrefix: 'ratelimit' }
            )

            if (!rateLimitResult.isSuccess && rateLimitResult.error) {
                return error([rateLimitResult.error.message], rateLimitResult.error.statusCode)
            }

            const followed = await userService.followUser(followerId, userId)

            if (!followed) {
                return error(['Já está seguindo este usuário ou usuário não encontrado'])
            }

            return success({ message: 'Usuário seguido com sucesso' })
        } catch (err) {
            return handleError(err)
        }
    }

    /**
     * Deixa de seguir um usuário
     */
    static async unfollowUser(req: NextRequest, userId: string) {
        try {
            const authResult = await authMiddleware(req)

            if (!authResult.isSuccess) {
                return authResult
            }

            const followerId = authResult.data.userId
            const unfollowed = await userService.unfollowUser(followerId, userId)

            if (!unfollowed) {
                return error(['Não está seguindo este usuário'])
            }

            return success({ message: 'Deixou de seguir com sucesso' })
        } catch (err) {
            return handleError(err)
        }
    }

    /**
     * Retorna seguidores de um usuário
     */
    static async getFollowers(req: NextRequest, userId: string) {
        try {
            const authResult = await optionalAuthMiddleware(req)
            const currentUserId = authResult.isSuccess ? authResult.data.userId : undefined

            const followers = await userService.getFollowers(userId, currentUserId)

            return success({ followers })
        } catch (err) {
            return handleError(err)
        }
    }

    /**
     * Retorna usuários que um usuário está seguindo
     */
    static async getFollowing(req: NextRequest, userId: string) {
        try {
            const authResult = await optionalAuthMiddleware(req)
            const currentUserId = authResult.isSuccess ? authResult.data.userId : undefined

            const following = await userService.getFollowing(userId, currentUserId)

            return success({ following })
        } catch (err) {
            return handleError(err)
        }
    }

    /**
     * Retorna recomendações de usuários para seguir
     */
    static async getRecommendations(req: NextRequest) {
        try {
            const authResult = await authMiddleware(req)

            if (!authResult.isSuccess) {
                return authResult
            }

            const { searchParams } = new URL(req.url)
            const limit = parseInt(searchParams.get('limit') || '10', 10)

            const recommendations = await recommendationService.getRecommendations(
                authResult.data.userId,
                limit
            )

            return success({ recommendations })
        } catch (err) {
            return handleError(err)
        }
    }
}

