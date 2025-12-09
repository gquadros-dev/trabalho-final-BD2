'use client'

import { LoginDTO, RegisterDTO } from '@/lib/dtos/auth.dto'
import { UserProfile } from '@/lib/models/user.model'
import { message } from 'antd'
import { useCallback, useEffect, useState } from 'react'

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000'

interface UseAuthReturn {
    user: UserProfile | null
    token: string | null
    loading: boolean
    login: (data: LoginDTO) => Promise<boolean>
    register: (data: RegisterDTO) => Promise<boolean>
    logout: () => void
    refreshUser: () => Promise<void>
}

export function useAuth(): UseAuthReturn {
    const [user, setUser] = useState<UserProfile | null>(null)
    const [token, setToken] = useState<string | null>(null)
    const [loading, setLoading] = useState(true)

    // Carrega token e usuário do localStorage ao montar
    useEffect(() => {
        const storedToken = localStorage.getItem('token')
        if (storedToken) {
            setToken(storedToken)
            fetchUser(storedToken)
        } else {
            setLoading(false)
        }
    }, [])

    // Busca dados do usuário atual
    const fetchUser = async (authToken: string) => {
        try {
            const response = await fetch(`${API_URL}/api/auth/me`, {
                headers: {
                    'Authorization': `Bearer ${authToken}`,
                },
            })

            const result = await response.json()

            if (result.isSuccess) {
                setUser(result.data.user)
            } else {
                // Token inválido, limpa
                localStorage.removeItem('token')
                setToken(null)
                setUser(null)
            }
        } catch (error) {
            console.error('Erro ao buscar usuário:', error)
            localStorage.removeItem('token')
            setToken(null)
            setUser(null)
        } finally {
            setLoading(false)
        }
    }

    // Login
    const login = async (data: LoginDTO): Promise<boolean> => {
        try {
            const response = await fetch(`${API_URL}/api/auth/login`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(data),
            })

            const result = await response.json()

            if (result.isSuccess) {
                const { user: userData, token: authToken } = result.data
                setUser(userData)
                setToken(authToken)
                localStorage.setItem('token', authToken)
                message.success('Login realizado com sucesso!')
                return true
            } else {
                message.error(result.errors?.[0] || 'Erro ao fazer login')
                return false
            }
        } catch (error) {
            console.error('Erro no login:', error)
            message.error('Erro ao conectar com o servidor')
            return false
        }
    }

    // Registro
    const register = async (data: RegisterDTO): Promise<boolean> => {
        try {
            const response = await fetch(`${API_URL}/api/auth/register`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(data),
            })

            const result = await response.json()

            if (result.isSuccess) {
                const { user: userData, token: authToken } = result.data
                setUser(userData)
                setToken(authToken)
                localStorage.setItem('token', authToken)
                message.success('Conta criada com sucesso!')
                return true
            } else {
                message.error(result.errors?.[0] || 'Erro ao criar conta')
                return false
            }
        } catch (error) {
            console.error('Erro no registro:', error)
            message.error('Erro ao conectar com o servidor')
            return false
        }
    }

    // Logout
    const logout = useCallback(() => {
        localStorage.removeItem('token')
        setToken(null)
        setUser(null)
        message.info('Logout realizado')
    }, [])

    // Atualiza dados do usuário
    const refreshUser = useCallback(async () => {
        if (token) {
            await fetchUser(token)
        }
    }, [token])

    return {
        user,
        token,
        loading,
        login,
        register,
        logout,
        refreshUser,
    }
}

