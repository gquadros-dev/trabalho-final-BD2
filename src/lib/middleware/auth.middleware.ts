import { AuthService } from '@/lib/services/auth.service'
import { handleError } from '@/lib/utils/error-handler.util'
import { error, success } from '@/lib/utils/response.util'
import { NextRequest } from 'next/server'

const authService = new AuthService()

/**
 * Middleware de autenticação obrigatória
 * Retorna erro se usuário não estiver autenticado
 */
export async function authMiddleware(req: NextRequest) {
    try {
        const authHeader = req.headers.get('authorization')

        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return error(['Token não fornecido'])
        }

        const token = authHeader.substring(7)
        const user = await authService.validateToken(token)

        return success({ userId: user.id, user })
    } catch (err) {
        return handleError(err)
    }
}

/**
 * Middleware de autenticação opcional
 * Não retorna erro se usuário não estiver autenticado
 */
export async function optionalAuthMiddleware(req: NextRequest) {
    try {
        const authHeader = req.headers.get('authorization')

        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return success({ userId: undefined, user: undefined })
        }

        const token = authHeader.substring(7)
        const user = await authService.validateToken(token)

        return success({ userId: user.id, user })
    } catch (err) {
        // Em caso de erro, retorna como não autenticado (não é erro)
        return success({ userId: undefined, user: undefined })
    }
}

