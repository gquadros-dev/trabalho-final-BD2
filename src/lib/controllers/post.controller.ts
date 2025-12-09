import { authMiddleware, optionalAuthMiddleware } from '@/lib/middleware/auth.middleware'
import { RATE_LIMITS, rateLimitMiddleware } from '@/lib/middleware/rate-limit.middleware'
import { PostService } from '@/lib/services/post.service'
import { handleError } from '@/lib/utils/error-handler.util'
import { error, success } from '@/lib/utils/response.util'
import { createCommentSchema, createPostSchema, updatePostSchema } from '@/lib/validators/post.validator'
import { NextRequest } from 'next/server'

const postService = new PostService()

export class PostController {

    /**
     * Cria um novo post
     */
    static async createPost(req: NextRequest) {
        try {
            const authResult = await authMiddleware(req)

            if (!authResult.isSuccess) {
                return authResult
            }

            // Rate limiting
            const rateLimitResult = await rateLimitMiddleware(
                req,
                authResult.data.userId,
                'create',
                { ...RATE_LIMITS.POST_CREATE, keyPrefix: 'ratelimit' }
            )

            if (!rateLimitResult.isSuccess && rateLimitResult.error) {
                return error([rateLimitResult.error.message], rateLimitResult.error.statusCode)
            }

            const body = await req.json()
            const validationResult = createPostSchema.safeParse(body)

            if (!validationResult.success) {
                return error(validationResult.error.errors.map(e => e.message))
            }

            const post = await postService.createPost(authResult.data.userId, validationResult.data)

            return success({ post })
        } catch (err) {
            return handleError(err)
        }
    }

    /**
     * Busca um post por ID
     */
    static async getPost(req: NextRequest, postId: string) {
        try {
            const authResult = await optionalAuthMiddleware(req)
            const currentUserId = authResult.isSuccess ? authResult.data.userId : undefined

            const post = await postService.getPost(postId, currentUserId)

            if (!post) {
                return error(['Post não encontrado'])
            }

            return success({ post })
        } catch (err) {
            return handleError(err)
        }
    }

    /**
     * Atualiza um post
     */
    static async updatePost(req: NextRequest, postId: string) {
        try {
            const authResult = await authMiddleware(req)

            if (!authResult.isSuccess) {
                return authResult
            }

            const body = await req.json()
            const validationResult = updatePostSchema.safeParse(body)

            if (!validationResult.success) {
                return error(validationResult.error.errors.map(e => e.message))
            }

            const post = await postService.updatePost(postId, authResult.data.userId, validationResult.data)

            if (!post) {
                return error(['Post não encontrado ou você não tem permissão'])
            }

            return success({ post })
        } catch (err) {
            return handleError(err)
        }
    }

    /**
     * Deleta um post
     */
    static async deletePost(req: NextRequest, postId: string) {
        try {
            const authResult = await authMiddleware(req)

            if (!authResult.isSuccess) {
                return authResult
            }

            const deleted = await postService.deletePost(postId, authResult.data.userId)

            if (!deleted) {
                return error(['Post não encontrado ou você não tem permissão'])
            }

            return success({ message: 'Post deletado com sucesso' })
        } catch (err) {
            return handleError(err)
        }
    }

    /**
     * Curtir um post
     */
    static async likePost(req: NextRequest, postId: string) {
        try {
            const authResult = await authMiddleware(req)

            if (!authResult.isSuccess) {
                return authResult
            }

            // Rate limiting
            const rateLimitResult = await rateLimitMiddleware(
                req,
                authResult.data.userId,
                'like',
                { ...RATE_LIMITS.LIKE, keyPrefix: 'ratelimit' }
            )

            if (!rateLimitResult.isSuccess && rateLimitResult.error) {
                return error([rateLimitResult.error.message], rateLimitResult.error.statusCode)
            }

            const liked = await postService.likePost(authResult.data.userId, postId)

            if (!liked) {
                return error(['Já curtiu este post'])
            }

            return success({ message: 'Post curtido com sucesso' })
        } catch (err) {
            return handleError(err)
        }
    }

    /**
     * Descurtir um post
     */
    static async unlikePost(req: NextRequest, postId: string) {
        try {
            const authResult = await authMiddleware(req)

            if (!authResult.isSuccess) {
                return authResult
            }

            const unliked = await postService.unlikePost(authResult.data.userId, postId)

            if (!unliked) {
                return error(['Não curtiu este post'])
            }

            return success({ message: 'Post descurtido com sucesso' })
        } catch (err) {
            return handleError(err)
        }
    }

    /**
     * Busca comentários de um post
     */
    static async getComments(req: NextRequest, postId: string) {
        try {
            const { searchParams } = new URL(req.url)
            const limit = parseInt(searchParams.get('limit') || '50')

            const comments = await postService.getComments(postId, limit)

            return success({ comments })
        } catch (err) {
            return handleError(err)
        }
    }

    /**
     * Cria um comentário em um post
     */
    static async createComment(req: NextRequest, postId: string) {
        try {
            const authResult = await authMiddleware(req)

            if (!authResult.isSuccess) {
                return authResult
            }

            // Rate limiting
            const rateLimitResult = await rateLimitMiddleware(
                req,
                authResult.data.userId,
                'comment',
                { ...RATE_LIMITS.COMMENT, keyPrefix: 'ratelimit' }
            )

            if (!rateLimitResult.isSuccess && rateLimitResult.error) {
                return error([rateLimitResult.error.message], rateLimitResult.error.statusCode)
            }

            const body = await req.json()
            const validationResult = createCommentSchema.safeParse(body)

            if (!validationResult.success) {
                return error(validationResult.error.errors.map(e => e.message))
            }

            const comment = await postService.commentPost(
                authResult.data.userId,
                postId,
                validationResult.data.text
            )

            return success({ comment })
        } catch (err) {
            return handleError(err)
        }
    }

    /**
     * Busca posts de um usuário
     */
    static async getUserPosts(req: NextRequest, userId: string) {
        try {
            const authResult = await optionalAuthMiddleware(req)
            const currentUserId = authResult.isSuccess ? authResult.data.userId : undefined

            const { searchParams } = new URL(req.url)
            const limit = parseInt(searchParams.get('limit') || '20')

            const posts = await postService.getUserPosts(userId, currentUserId, limit)

            return success({ posts })
        } catch (err) {
            return handleError(err)
        }
    }
}

