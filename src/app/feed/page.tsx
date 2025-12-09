'use client'

import { MainLayout } from '@/components/layout/MainLayout'
import { CreatePostForm } from '@/components/post/CreatePostForm'
import { PostCard } from '@/components/post/PostCard'
import { useAuth } from '@/hooks/useAuth'
import { useFeed } from '@/hooks/useFeed'
import { Empty, Spin } from 'antd'
import { useRouter } from 'next/navigation'
import { useEffect, useRef } from 'react'

export default function FeedPage() {
    const router = useRouter()
    const { user, token, loading: authLoading } = useAuth()
    const { posts, loading, hasMore, loadMore, refresh } = useFeed(token)
    const observerRef = useRef<IntersectionObserver | null>(null)
    const loadMoreRef = useRef<HTMLDivElement>(null)

    // Redireciona se não estiver autenticado
    useEffect(() => {
        if (!authLoading && !user) {
            router.push('/login')
        }
    }, [user, authLoading, router])

    // Infinite scroll
    useEffect(() => {
        if (!loadMoreRef.current || !hasMore || loading) return

        observerRef.current = new IntersectionObserver(
            (entries) => {
                if (entries[0].isIntersecting && hasMore && !loading) {
                    loadMore()
                }
            },
            { threshold: 0.1 }
        )

        observerRef.current.observe(loadMoreRef.current)

        return () => {
            if (observerRef.current) {
                observerRef.current.disconnect()
            }
        }
    }, [hasMore, loading, loadMore])

    if (authLoading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <Spin size="large" />
            </div>
        )
    }

    if (!user) {
        return null
    }

    return (
        <MainLayout>
            <div className="max-w-2xl mx-auto">
                {/* Formulário de Criar Post */}
                <CreatePostForm onPostCreated={refresh} />

                {/* Lista de Posts */}
                {loading && posts.length === 0 ? (
                    <div className="text-center py-12">
                        <Spin size="large" />
                        <p className="mt-4 text-gray-500">Carregando feed...</p>
                    </div>
                ) : posts.length === 0 ? (
                    <Empty
                        description="Nenhum post ainda. Siga alguns usuários para ver posts no seu feed!"
                        image={Empty.PRESENTED_IMAGE_SIMPLE}
                    />
                ) : (
                    <>
                        {posts.map((post) => (
                            <PostCard
                                key={post.id}
                                post={post}
                                onLike={refresh}
                            />
                        ))}

                        {/* Trigger para infinite scroll */}
                        <div ref={loadMoreRef} className="py-4 text-center">
                            {loading && <Spin />}
                            {!hasMore && posts.length > 0 && (
                                <p className="text-gray-500">Não há mais posts</p>
                            )}
                        </div>
                    </>
                )}
            </div>
        </MainLayout>
    )
}

