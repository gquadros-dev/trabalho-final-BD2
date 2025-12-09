import { redisPubSub } from '@/lib/db/redis'
import { verifyToken } from '@/lib/utils/jwt.util'
import { Server as HTTPServer } from 'http'
import { Server as SocketIOServer } from 'socket.io'

let io: SocketIOServer | null = null

/**
 * Inicializa o servidor Socket.io
 */
export function initializeSocket(server: HTTPServer) {
    io = new SocketIOServer(server, {
        cors: {
            origin: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000',
            methods: ['GET', 'POST'],
        },
        path: '/api/socket',
    })

    // Middleware de autenticação
    io.use(async (socket, next) => {
        try {
            const token = socket.handshake.auth.token || socket.handshake.headers.authorization?.replace('Bearer ', '')

            if (!token) {
                return next(new Error('Token não fornecido'))
            }

            const payload = verifyToken(token)
            socket.data.userId = payload.userId
            socket.data.email = payload.email

            next()
        } catch (error) {
            next(new Error('Token inválido'))
        }
    })

    io.on('connection', (socket) => {
        const userId = socket.data.userId

        console.log(`✅ Usuário conectado: ${userId}`)

        // Adiciona usuário à lista de online
        redisPubSub.sadd('online:users', userId)

        // Entra na sala do próprio usuário (para receber notificações)
        socket.join(`user:${userId}`)

        // Evento: autenticar (já autenticado no middleware, mas confirma)
        socket.on('authenticate', (data) => {
            socket.emit('authenticated', { userId })
        })

        // Evento: entrar em uma sala
        socket.on('join_room', (room: string) => {
            socket.join(room)
            console.log(`Usuário ${userId} entrou na sala: ${room}`)
        })

        // Evento: sair de uma sala
        socket.on('leave_room', (room: string) => {
            socket.leave(room)
            console.log(`Usuário ${userId} saiu da sala: ${room}`)
        })

        // Evento: desconexão
        socket.on('disconnect', () => {
            console.log(`❌ Usuário desconectado: ${userId}`)

            // Remove usuário da lista de online
            redisPubSub.srem('online:users', userId)
        })
    })

    // Configura Redis Pub/Sub para notificações
    setupRedisPubSub()

    return io
}

/**
 * Configura subscribers do Redis Pub/Sub
 */
function setupRedisPubSub() {
    // Subscriber para notificações de usuários
    redisPubSub.psubscribe('user:*:notifications')

    redisPubSub.on('pmessage', (pattern, channel, message) => {
        try {
            const data = JSON.parse(message)
            const userId = channel.split(':')[1]

            // Envia notificação para o usuário específico
            if (io) {
                io.to(`user:${userId}`).emit('notification', data)
            }
        } catch (error) {
            console.error('Erro ao processar mensagem Pub/Sub:', error)
        }
    })

    // Subscriber para eventos globais
    redisPubSub.subscribe('system:events')

    redisPubSub.on('message', (channel, message) => {
        try {
            const data = JSON.parse(message)

            if (channel === 'system:events') {
                // Emite evento global para todos os clientes conectados
                if (io) {
                    io.emit('system_event', data)
                }
            }
        } catch (error) {
            console.error('Erro ao processar mensagem Pub/Sub:', error)
        }
    })
}

/**
 * Emite notificação para um usuário específico
 */
export function emitNotification(userId: string, notification: any) {
    if (io) {
        io.to(`user:${userId}`).emit('notification', notification)
    }

    // Também publica no Redis para outros servidores (se houver)
    redisPubSub.publish(`user:${userId}:notifications`, JSON.stringify(notification))
}

/**
 * Emite evento global
 */
export function emitSystemEvent(event: any) {
    if (io) {
        io.emit('system_event', event)
    }

    // Publica no Redis
    redisPubSub.publish('system:events', JSON.stringify(event))
}

/**
 * Retorna instância do Socket.io
 */
export function getIO(): SocketIOServer | null {
    return io
}

