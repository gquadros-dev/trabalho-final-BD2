import Redis from 'ioredis'

const redisUrl = process.env.REDIS_URL || 'redis://localhost:6379'

// Criar cliente Redis
export const redis = new Redis(redisUrl, {
    retryStrategy: (times) => {
        const delay = Math.min(times * 50, 2000)
        return delay
    },
    maxRetriesPerRequest: 3,
})

// Cliente separado para Pub/Sub (requerido pelo Redis)
export const redisPubSub = new Redis(redisUrl, {
    retryStrategy: (times) => {
        const delay = Math.min(times * 50, 2000)
        return delay
    },
    maxRetriesPerRequest: null, // Pub/Sub não pode ter limite de retries
})

// Event listeners
redis.on('connect', () => {
    console.log('✅ Redis conectado')
})

redis.on('error', (error) => {
    console.error('❌ Erro no Redis:', error)
})

redisPubSub.on('connect', () => {
    console.log('✅ Redis Pub/Sub conectado')
})

redisPubSub.on('error', (error) => {
    console.error('❌ Erro no Redis Pub/Sub:', error)
})

// Fechar conexões ao encerrar processo
process.on('beforeExit', async () => {
    await redis.quit()
    await redisPubSub.quit()
})

export default redis

