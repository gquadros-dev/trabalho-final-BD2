import { AuthService } from '@/lib/services/auth.service'
import { handleError } from '@/lib/utils/error-handler.util'
import { error, success } from '@/lib/utils/response.util'
import { loginSchema, registerSchema } from '@/lib/validators/auth.validator'
import { NextRequest } from 'next/server'

const authService = new AuthService()

export class AuthController {

    /**
     * Registra um novo usuário
     */
    static async register(req: NextRequest) {
        try {
            // 1. Parse body
            const body = await req.json()

            // 2. Valida com Zod
            const validationResult = registerSchema.safeParse(body)

            if (!validationResult.success) {
                return error(validationResult.error.errors.map(e => e.message))
            }

            // 3. Chama service
            const result = await authService.register(validationResult.data)

            // 4. Retorna sucesso
            return success(result)

        } catch (err) {
            return handleError(err)
        }
    }

    /**
     * Faz login do usuário
     */
    static async login(req: NextRequest) {
        try {
            // 1. Parse body
            const body = await req.json()

            // 2. Valida com Zod
            const validationResult = loginSchema.safeParse(body)

            if (!validationResult.success) {
                return error(validationResult.error.errors.map(e => e.message))
            }

            // 3. Chama service
            const result = await authService.login(validationResult.data)

            // 4. Retorna sucesso
            return success(result)

        } catch (err) {
            return handleError(err)
        }
    }

    /**
     * Retorna usuário atual (autenticado)
     */
    static async me(req: NextRequest) {
        try {
            // 1. Extrai token do header
            const authHeader = req.headers.get('authorization')

            if (!authHeader || !authHeader.startsWith('Bearer ')) {
                return error(['Token não fornecido'])
            }

            const token = authHeader.substring(7)

            // 2. Valida token e busca usuário
            const user = await authService.validateToken(token)

            // 3. Retorna sucesso
            return success({ user })

        } catch (err) {
            return handleError(err)
        }
    }
}

