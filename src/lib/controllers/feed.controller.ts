import { authMiddleware } from '@/lib/middleware/auth.middleware'
import { FeedService } from '@/lib/services/feed.service'
import { handleError } from '@/lib/utils/error-handler.util'
import { error, success } from '@/lib/utils/response.util'
import { NextRequest } from 'next/server'

const feedService = new FeedService()

export class FeedController {

    /**
     * Retorna feed do usuário autenticado
     */
    static async getFeed(req: NextRequest) {
        try {
            const authResult = await authMiddleware(req)

            if (!authResult.isSuccess) {
                return authResult
            }

            const { searchParams } = new URL(req.url)
            const page = parseInt(searchParams.get('page') || '1')
            const limit = parseInt(searchParams.get('limit') || '20')

            // Valida parâmetros
            if (page < 1) {
                return error(['Página deve ser maior que 0'])
            }
            if (limit < 1 || limit > 100) {
                return error(['Limit deve estar entre 1 e 100'])
            }

            const posts = await feedService.getFeed(authResult.data.userId, page, limit)

            // Prefetch da próxima página em background
            if (posts.length === limit) {
                feedService.prefetchNextPage(authResult.data.userId, page).catch(() => {
                    // Ignora erros de prefetch
                })
            }

            return success({ posts, page, limit, hasMore: posts.length === limit })
        } catch (err) {
            return handleError(err)
        }
    }
}

