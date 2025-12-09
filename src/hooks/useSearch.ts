'use client'

import { UserProfile } from '@/lib/models/user.model'
import { message } from 'antd'
import { useCallback, useEffect, useState } from 'react'
import { useAuth } from './useAuth'

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000'

interface UseSearchReturn {
    users: UserProfile[]
    loading: boolean
    search: (query: string) => void
    clear: () => void
}

export function useSearch(): UseSearchReturn {
    const { token } = useAuth()
    const [users, setUsers] = useState<UserProfile[]>([])
    const [loading, setLoading] = useState(false)
    const [debounceTimer, setDebounceTimer] = useState<NodeJS.Timeout | null>(null)

    // Busca usuários com debounce
    const search = useCallback((query: string) => {
        // Limpa timer anterior
        if (debounceTimer) {
            clearTimeout(debounceTimer)
        }

        // Se query vazia, limpa resultados
        if (!query.trim()) {
            setUsers([])
            return
        }

        // Se não tem token, não busca
        if (!token) {
            return
        }

        // Debounce de 500ms
        const timer = setTimeout(async () => {
            setLoading(true)
            try {
                const response = await fetch(`${API_URL}/api/users/search?q=${encodeURIComponent(query)}`, {
                    headers: {
                        'Authorization': `Bearer ${token}`,
                    },
                })

                const result = await response.json()

                if (result.isSuccess) {
                    setUsers(result.data.users || [])
                } else {
                    message.error(result.errors?.[0] || 'Erro ao buscar usuários')
                    setUsers([])
                }
            } catch (error) {
                console.error('Erro ao buscar usuários:', error)
                message.error('Erro ao conectar com o servidor')
                setUsers([])
            } finally {
                setLoading(false)
            }
        }, 500)

        setDebounceTimer(timer)
    }, [token])

    // Limpa resultados
    const clear = useCallback(() => {
        if (debounceTimer) {
            clearTimeout(debounceTimer)
        }
        setUsers([])
        setLoading(false)
    }, [debounceTimer])

    // Limpa timer ao desmontar
    useEffect(() => {
        return () => {
            if (debounceTimer) {
                clearTimeout(debounceTimer)
            }
        }
    }, [debounceTimer])

    return {
        users,
        loading,
        search,
        clear,
    }
}

