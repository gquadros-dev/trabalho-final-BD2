import { CacheService } from '@/lib/services/cache.service'
import { AppError } from '@/lib/utils/error-handler.util'
import { NextRequest } from 'next/server'

interface RateLimitOptions {
    limit: number // Número máximo de requisições
    window: number // Janela de tempo em segundos
    keyPrefix: string // Prefixo para a chave no Redis
}

/**
 * Verifica rate limit para um usuário
 */
export async function checkRateLimit(
    userId: string,
    action: string,
    options: RateLimitOptions
): Promise<{ allowed: boolean; remaining: number; resetAt: Date }> {
    const { limit, window, keyPrefix } = options
    const key = `${keyPrefix}:${userId}:${action}`

    try {
        // Busca contador atual
        const current = await CacheService.get<number>(key) || 0

        if (current >= limit) {
            // Calcula quando o rate limit será resetado
            const ttl = await CacheService.getTTL(key)
            const resetAt = new Date(Date.now() + (ttl || window) * 1000)

            return {
                allowed: false,
                remaining: 0,
                resetAt,
            }
        }

        // Incrementa contador
        const newCount = current + 1
        await CacheService.set(key, newCount, window)

        return {
            allowed: true,
            remaining: limit - newCount,
            resetAt: new Date(Date.now() + window * 1000),
        }
    } catch (error) {
        console.error('Erro ao verificar rate limit:', error)
        // Em caso de erro, permite a requisição (fail open)
        return {
            allowed: true,
            remaining: limit,
            resetAt: new Date(),
        }
    }
}

/**
 * Middleware de rate limiting
 */
export async function rateLimitMiddleware(
    req: NextRequest,
    userId: string,
    action: string,
    options: RateLimitOptions
): Promise<{ isSuccess: boolean; error?: AppError }> {
    const result = await checkRateLimit(userId, action, options)

    if (!result.allowed) {
        const error = new AppError(
            `Rate limit excedido. Tente novamente após ${new Date(result.resetAt).toLocaleTimeString('pt-BR')}`,
            429
        )
        return {
            isSuccess: false,
            error,
        }
    }

    return { isSuccess: true }
}

/**
 * Configurações de rate limit por ação
 */
export const RATE_LIMITS = {
    POST_CREATE: { limit: 10, window: 3600 }, // 10 posts por hora
    LIKE: { limit: 30, window: 60 }, // 30 likes por minuto
    FOLLOW: { limit: 50, window: 3600 }, // 50 follows por hora
    COMMENT: { limit: 20, window: 300 }, // 20 comentários por 5 minutos
    SEARCH: { limit: 30, window: 60 }, // 30 buscas por minuto
} as const

