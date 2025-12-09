'use client'

import { CommentWithAuthor } from '@/lib/models/comment.model'
import { message } from 'antd'
import { useCallback, useState } from 'react'

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000'

interface UseCommentsReturn {
    comments: CommentWithAuthor[]
    loading: boolean
    creating: boolean
    loadComments: () => Promise<void>
    createComment: (text: string) => Promise<boolean>
    refresh: () => Promise<void>
}

export function useComments(postId: string, token: string | null): UseCommentsReturn {
    const [comments, setComments] = useState<CommentWithAuthor[]>([])
    const [loading, setLoading] = useState(false)
    const [creating, setCreating] = useState(false)

    // Carrega comentários
    const loadComments = useCallback(async () => {
        if (!token) return

        setLoading(true)
        try {
            const response = await fetch(`${API_URL}/api/posts/${postId}/comments?limit=50`, {
                headers: {
                    'Authorization': `Bearer ${token}`,
                },
            })

            const result = await response.json()

            if (result.isSuccess) {
                const commentsData = result.data.comments || []
                // Converte datas de string para Date
                const formattedComments = commentsData.map((comment: any) => ({
                    ...comment,
                    createdAt: new Date(comment.createdAt),
                }))
                setComments(formattedComments)
            } else {
                message.error(result.errors?.[0] || 'Erro ao carregar comentários')
            }
        } catch (error) {
            console.error('Erro ao carregar comentários:', error)
            message.error('Erro ao conectar com o servidor')
        } finally {
            setLoading(false)
        }
    }, [postId, token])

    // Cria comentário
    const createComment = useCallback(async (text: string): Promise<boolean> => {
        if (!token || creating) return false

        setCreating(true)
        try {
            const response = await fetch(`${API_URL}/api/posts/${postId}/comments`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`,
                },
                body: JSON.stringify({ text }),
            })

            const result = await response.json()

            if (result.isSuccess) {
                const newComment = {
                    ...result.data.comment,
                    createdAt: new Date(result.data.comment.createdAt),
                }
                setComments(prev => [newComment, ...prev])
                message.success('Comentário criado!')
                return true
            } else {
                message.error(result.errors?.[0] || 'Erro ao criar comentário')
                return false
            }
        } catch (error) {
            console.error('Erro ao criar comentário:', error)
            message.error('Erro ao conectar com o servidor')
            return false
        } finally {
            setCreating(false)
        }
    }, [postId, token, creating])

    // Atualiza comentários
    const refresh = useCallback(async () => {
        await loadComments()
    }, [loadComments])

    return {
        comments,
        loading,
        creating,
        loadComments,
        createComment,
        refresh,
    }
}

