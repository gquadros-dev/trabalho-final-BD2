'use client'

import { notification } from 'antd'
import { useCallback, useEffect, useState } from 'react'
import { useSocket } from './useSocket'

interface Notification {
    type: 'like' | 'comment' | 'follow' | 'new_post'
    postId?: string
    userId?: string
    followerId?: string
    commentText?: string
    timestamp: string
    message: string
}

interface UseNotificationsReturn {
    notifications: Notification[]
    unreadCount: number
    markAsRead: () => void
    clear: () => void
}

export function useNotifications(token: string | null): UseNotificationsReturn {
    const { socket } = useSocket(token)
    const [notifications, setNotifications] = useState<Notification[]>([])
    const [unreadCount, setUnreadCount] = useState(0)

    // Escuta notificações do WebSocket
    useEffect(() => {
        if (!socket) return

        const handleNotification = (data: Notification) => {
            setNotifications(prev => [data, ...prev])
            setUnreadCount(prev => prev + 1)

            // Mostra notificação do Ant Design
            const title = getNotificationTitle(data.type)
            const description = getNotificationDescription(data)

            notification.open({
                message: title,
                description: description,
                type: 'info',
                placement: 'topRight',
                duration: 5,
            })
        }

        socket.on('notification', handleNotification)

        return () => {
            socket.off('notification', handleNotification)
        }
    }, [socket])

    const markAsRead = useCallback(() => {
        setUnreadCount(0)
    }, [])

    const clear = useCallback(() => {
        setNotifications([])
        setUnreadCount(0)
    }, [])

    return {
        notifications,
        unreadCount,
        markAsRead,
        clear,
    }
}

// Helpers para formatação de notificações
function getNotificationTitle(type: Notification['type']): string {
    const titles = {
        like: 'Nova curtida',
        comment: 'Novo comentário',
        follow: 'Novo seguidor',
        new_post: 'Novo post',
    }
    return titles[type]
}

function getNotificationDescription(notif: Notification): string {
    switch (notif.type) {
        case 'like':
            return 'Alguém curtiu seu post'
        case 'comment':
            return notif.commentText
                ? `Comentário: "${notif.commentText.substring(0, 50)}..."`
                : 'Alguém comentou no seu post'
        case 'follow':
            return 'Alguém começou a te seguir'
        case 'new_post':
            return 'Alguém que você segue criou um novo post'
        default:
            return notif.message
    }
}

