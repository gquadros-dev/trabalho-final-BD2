'use client'

import { useAuth } from '@/hooks/useAuth'
import { UserProfile } from '@/lib/models/user.model'
import { UserOutlined } from '@ant-design/icons'
import { Avatar, Card, message, Typography } from 'antd'
import Link from 'next/link'
import { useState } from 'react'
import { FollowButton } from './FollowButton'

const { Text, Paragraph } = Typography
const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000'

interface UserCardProps {
    user: UserProfile
    onFollowChange?: () => void
}

export function UserCard({ user, onFollowChange }: UserCardProps) {
    const { token } = useAuth()
    const [isFollowing, setIsFollowing] = useState(user.isFollowing || false)
    const [loading, setLoading] = useState(false)

    const handleFollow = async () => {
        if (!token || loading) return

        setLoading(true)
        try {
            const response = await fetch(`${API_URL}/api/users/${user.id}/follow`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${token}`,
                },
            })

            const result = await response.json()

            if (result.isSuccess) {
                setIsFollowing(true)
                message.success(`Agora você está seguindo ${user.username}`)
                onFollowChange?.()
            } else {
                message.error(result.errors?.[0] || 'Erro ao seguir usuário')
            }
        } catch (error) {
            console.error('Erro ao seguir:', error)
            message.error('Erro ao conectar com o servidor')
        } finally {
            setLoading(false)
        }
    }

    const handleUnfollow = async () => {
        if (!token || loading) return

        setLoading(true)
        try {
            const response = await fetch(`${API_URL}/api/users/${user.id}/follow`, {
                method: 'DELETE',
                headers: {
                    'Authorization': `Bearer ${token}`,
                },
            })

            const result = await response.json()

            if (result.isSuccess) {
                setIsFollowing(false)
                message.info(`Você deixou de seguir ${user.username}`)
                onFollowChange?.()
            } else {
                message.error(result.errors?.[0] || 'Erro ao deixar de seguir')
            }
        } catch (error) {
            console.error('Erro ao deixar de seguir:', error)
            message.error('Erro ao conectar com o servidor')
        } finally {
            setLoading(false)
        }
    }

    return (
        <Card className="mb-3">
            <div className="flex items-center gap-4">
                <Link href={`/profile/${user.username}`}>
                    <Avatar
                        src={user.avatar}
                        icon={<UserOutlined />}
                        size={64}
                    />
                </Link>

                <div className="flex-1">
                    <Link href={`/profile/${user.username}`}>
                        <Text strong className="text-lg hover:text-blue-500">
                            {user.username}
                        </Text>
                    </Link>
                    {user.bio && (
                        <Paragraph className="mb-0 text-gray-600 text-sm mt-1">
                            {user.bio}
                        </Paragraph>
                    )}
                    <div className="flex gap-4 mt-2 text-sm text-gray-500">
                        <span>{user.stats?.postsCount || 0} posts</span>
                        <span>{user.stats?.followersCount || 0} seguidores</span>
                    </div>
                </div>

                <div>
                    <FollowButton
                        isFollowing={isFollowing}
                        loading={loading}
                        onFollow={handleFollow}
                        onUnfollow={handleUnfollow}
                    />
                </div>
            </div>
        </Card>
    )
}

