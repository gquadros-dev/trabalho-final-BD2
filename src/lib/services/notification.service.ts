import { redisPubSub } from '@/lib/db/redis'
import { emitNotification } from '@/lib/socket/socket-server'

export class NotificationService {
    /**
     * Notifica quando um post recebe um like
     */
    static async notifyLike(postId: string, userId: string, postAuthorId: string) {
        // Não notifica se o autor curtiu o próprio post
        if (userId === postAuthorId) {
            return
        }

        const notification = {
            type: 'like',
            postId,
            userId,
            timestamp: new Date().toISOString(),
            message: 'curtiu seu post'
        }

        // Emite via WebSocket
        emitNotification(postAuthorId, notification)

        // Publica no Redis para outros servidores
        redisPubSub.publish(`user:${postAuthorId}:notifications`, JSON.stringify(notification))
    }

    /**
     * Notifica quando um post recebe um comentário
     */
    static async notifyComment(postId: string, userId: string, postAuthorId: string, commentText: string) {
        // Não notifica se o autor comentou no próprio post
        if (userId === postAuthorId) {
            return
        }

        const notification = {
            type: 'comment',
            postId,
            userId,
            commentText: commentText.substring(0, 100), // Limita tamanho
            timestamp: new Date().toISOString(),
            message: 'comentou no seu post'
        }

        emitNotification(postAuthorId, notification)
        redisPubSub.publish(`user:${postAuthorId}:notifications`, JSON.stringify(notification))
    }

    /**
     * Notifica quando um usuário recebe um novo seguidor
     */
    static async notifyFollow(followedId: string, followerId: string) {
        const notification = {
            type: 'follow',
            followerId,
            timestamp: new Date().toISOString(),
            message: 'começou a te seguir'
        }

        emitNotification(followedId, notification)
        redisPubSub.publish(`user:${followedId}:notifications`, JSON.stringify(notification))
    }

    /**
     * Notifica quando um usuário que você segue cria um novo post
     */
    static async notifyNewPost(userId: string, postId: string, followers: string[]) {
        const notification = {
            type: 'new_post',
            userId,
            postId,
            timestamp: new Date().toISOString(),
            message: 'criou um novo post'
        }

        // Notifica todos os seguidores
        followers.forEach(followerId => {
            emitNotification(followerId, notification)
            redisPubSub.publish(`user:${followerId}:notifications`, JSON.stringify(notification))
        })
    }
}

