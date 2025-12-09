'use client'

import { PostWithAuthor } from '@/lib/models/post.model'
import { message } from 'antd'
import { useCallback, useEffect, useState } from 'react'

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000'

interface UseFeedReturn {
    posts: PostWithAuthor[]
    loading: boolean
    hasMore: boolean
    page: number
    loadMore: () => Promise<void>
    refresh: () => Promise<void>
}

export function useFeed(token: string | null): UseFeedReturn {
    const [posts, setPosts] = useState<PostWithAuthor[]>([])
    const [loading, setLoading] = useState(false)
    const [hasMore, setHasMore] = useState(true)
    const [page, setPage] = useState(1)

    // Carrega feed
    const loadFeed = useCallback(async (pageNum: number, reset: boolean = false) => {
        if (!token) return

        setLoading(true)
        try {
            const response = await fetch(`${API_URL}/api/feed?page=${pageNum}&limit=20`, {
                headers: {
                    'Authorization': `Bearer ${token}`,
                },
            })

            if (response.status === 401) {
                // Token inválido, não mostra erro
                setPosts([])
                setHasMore(false)
                return
            }

            const result = await response.json()

            if (result.isSuccess) {
                const { posts: newPosts, hasMore: more } = result.data

                if (reset) {
                    setPosts(newPosts)
                } else {
                    setPosts(prev => [...prev, ...newPosts])
                }

                setHasMore(more)
                setPage(pageNum)
            } else {
                message.error(result.errors?.[0] || 'Erro ao carregar feed')
            }
        } catch (error) {
            console.error('Erro ao carregar feed:', error)
            message.error('Erro ao conectar com o servidor')
        } finally {
            setLoading(false)
        }
    }, [token])

    // Carrega feed inicial
    useEffect(() => {
        if (token) {
            loadFeed(1, true)
        } else {
            // Se não tem token, limpa posts e reseta estado
            setPosts([])
            setHasMore(true)
            setPage(1)
        }
    }, [token, loadFeed])

    // Carrega mais posts
    const loadMore = useCallback(async () => {
        if (!loading && hasMore && token) {
            await loadFeed(page + 1, false)
        }
    }, [loading, hasMore, page, token, loadFeed])

    // Atualiza feed
    const refresh = useCallback(async () => {
        if (token) {
            await loadFeed(1, true)
        }
    }, [token, loadFeed])

    return {
        posts,
        loading,
        hasMore,
        page,
        loadMore,
        refresh,
    }
}

