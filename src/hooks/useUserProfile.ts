'use client'

import { UserProfile } from '@/lib/models/user.model'
import { message } from 'antd'
import { useCallback, useEffect, useState } from 'react'
import { useAuth } from './useAuth'

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000'

interface UseUserProfileReturn {
    profile: UserProfile | null
    loading: boolean
    isFollowing: boolean
    isOwnProfile: boolean
    followLoading: boolean
    follow: () => Promise<void>
    unfollow: () => Promise<void>
    refresh: () => Promise<void>
}

export function useUserProfile(username: string): UseUserProfileReturn {
    const { user: currentUser, token } = useAuth()
    const [profile, setProfile] = useState<UserProfile | null>(null)
    const [loading, setLoading] = useState(true)
    const [isFollowing, setIsFollowing] = useState(false)
    const [followLoading, setFollowLoading] = useState(false)

    const isOwnProfile = currentUser?.username === username

    // Busca perfil
    const fetchProfile = useCallback(async () => {
        if (!token) {
            setLoading(false)
            return
        }

        setLoading(true)
        try {
            const response = await fetch(`${API_URL}/api/users/username/${username}`, {
                headers: {
                    'Authorization': `Bearer ${token}`,
                },
            })

            const result = await response.json()

            if (result.isSuccess) {
                const userProfile = result.data.user
                setProfile(userProfile)

                // Usa isFollowing do perfil se disponível
                if (userProfile.isFollowing !== undefined) {
                    setIsFollowing(userProfile.isFollowing)
                }
            } else {
                message.error(result.errors?.[0] || 'Erro ao carregar perfil')
            }
        } catch (error) {
            console.error('Erro ao buscar perfil:', error)
            message.error('Erro ao conectar com o servidor')
        } finally {
            setLoading(false)
        }
    }, [username, token])

    // Seguir usuário
    const follow = useCallback(async () => {
        if (!token || !profile || followLoading) return

        setFollowLoading(true)
        try {
            const response = await fetch(`${API_URL}/api/users/${profile.id}/follow`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${token}`,
                },
            })

            const result = await response.json()

            if (result.isSuccess) {
                setIsFollowing(true)
                message.success(`Agora você está seguindo ${profile.username}`)
                // Atualiza perfil para atualizar contadores
                await fetchProfile()
            } else {
                message.error(result.errors?.[0] || 'Erro ao seguir usuário')
            }
        } catch (error) {
            console.error('Erro ao seguir:', error)
            message.error('Erro ao conectar com o servidor')
        } finally {
            setFollowLoading(false)
        }
    }, [token, profile, followLoading, fetchProfile])

    // Deixar de seguir
    const unfollow = useCallback(async () => {
        if (!token || !profile || followLoading) return

        setFollowLoading(true)
        try {
            const response = await fetch(`${API_URL}/api/users/${profile.id}/follow`, {
                method: 'DELETE',
                headers: {
                    'Authorization': `Bearer ${token}`,
                },
            })

            const result = await response.json()

            if (result.isSuccess) {
                setIsFollowing(false)
                message.info(`Você deixou de seguir ${profile.username}`)
                // Atualiza perfil para atualizar contadores
                await fetchProfile()
            } else {
                message.error(result.errors?.[0] || 'Erro ao deixar de seguir')
            }
        } catch (error) {
            console.error('Erro ao deixar de seguir:', error)
            message.error('Erro ao conectar com o servidor')
        } finally {
            setFollowLoading(false)
        }
    }, [token, profile, followLoading, fetchProfile])

    // Atualiza perfil
    const refresh = useCallback(async () => {
        await fetchProfile()
    }, [fetchProfile])

    // Carrega perfil ao montar ou quando username mudar
    useEffect(() => {
        fetchProfile()
    }, [fetchProfile])

    return {
        profile,
        loading,
        isFollowing,
        isOwnProfile,
        followLoading,
        follow,
        unfollow,
        refresh,
    }
}

