import { redis } from '@/lib/db/redis'

export class CacheService {
    /**
     * Busca valor do cache
     */
    static async get<T>(key: string): Promise<T | null> {
        try {
            const value = await redis.get(key)
            if (!value) return null
            return JSON.parse(value) as T
        } catch {
            return null
        }
    }

    /**
     * Salva valor no cache
     */
    static async set(key: string, value: any, ttl: number = 300): Promise<void> {
        try {
            await redis.setex(key, ttl, JSON.stringify(value))
        } catch (error) {
            console.error('Erro ao salvar no cache:', error)
        }
    }

    /**
     * Deleta chave(s) do cache
     */
    static async del(key: string | string[]): Promise<void> {
        try {
            if (Array.isArray(key)) {
                if (key.length > 0) {
                    await redis.del(...key)
                }
            } else {
                await redis.del(key)
            }
        } catch (error) {
            console.error('Erro ao deletar do cache:', error)
        }
    }

    /**
     * Retorna TTL (Time To Live) de uma chave em segundos
     */
    static async getTTL(key: string): Promise<number | null> {
        try {
            const ttl = await redis.ttl(key)
            return ttl >= 0 ? ttl : null
        } catch (error) {
            console.error('Erro ao buscar TTL:', error)
            return null
        }
    }

    /**
     * Invalida cache por padrão (usando SCAN)
     */
    static async invalidatePattern(pattern: string): Promise<void> {
        try {
            const stream = redis.scanStream({
                match: pattern,
                count: 100
            })

            const keys: string[] = []

            stream.on('data', (resultKeys: string[]) => {
                keys.push(...resultKeys)
            })

            await new Promise<void>((resolve, reject) => {
                stream.on('end', () => {
                    if (keys.length > 0) {
                        redis.del(...keys).then(() => resolve()).catch(reject)
                    } else {
                        resolve()
                    }
                })
                stream.on('error', reject)
            })
        } catch (error) {
            console.error('Erro ao invalidar padrão do cache:', error)
        }
    }

    /**
     * Invalida cache de um post específico
     */
    static async invalidatePostCache(postId: string): Promise<void> {
        await this.invalidatePattern(`post:${postId}*`)
    }

    /**
     * Invalida cache de feeds de usuários
     */
    static async invalidateUserFeedsCache(userId?: string): Promise<void> {
        if (userId) {
            await this.invalidatePattern(`feed:user:${userId}*`)
        } else {
            await this.invalidatePattern('feed:user:*')
        }
    }

    /**
     * Incrementa estatística no Redis
     */
    static async incrementStat(key: string, field: string, amount: number = 1): Promise<number> {
        try {
            return await redis.hincrby(key, field, amount)
        } catch (error) {
            console.error('Erro ao incrementar stat:', error)
            return 0
        }
    }

    /**
     * Busca estatísticas do Redis
     */
    static async getStats(key: string): Promise<Record<string, string> | null> {
        try {
            const stats = await redis.hgetall(key)
            return Object.keys(stats).length > 0 ? stats : null
        } catch (error) {
            console.error('Erro ao buscar stats:', error)
            return null
        }
    }
}

