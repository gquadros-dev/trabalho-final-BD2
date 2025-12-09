'use client'

import { MainLayout } from '@/components/layout/MainLayout'
import { PostCard } from '@/components/post/PostCard'
import { ProfileHeader } from '@/components/user/ProfileHeader'
import { UserCard } from '@/components/user/UserCard'
import { useAuth } from '@/hooks/useAuth'
import { useUserProfile } from '@/hooks/useUserProfile'
import { PostWithAuthor } from '@/lib/models/post.model'
import { UserProfile } from '@/lib/models/user.model'
import { Empty, Spin, Tabs } from 'antd'
import { useParams } from 'next/navigation'
import { useEffect, useState } from 'react'

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000'

export default function ProfilePage() {
    const params = useParams()
    const username = params.username as string
    const { token } = useAuth()
    const { profile, loading, isFollowing, isOwnProfile, followLoading, follow, unfollow, refresh } = useUserProfile(username)
    const [posts, setPosts] = useState<PostWithAuthor[]>([])
    const [postsLoading, setPostsLoading] = useState(false)
    const [followers, setFollowers] = useState<UserProfile[]>([])
    const [following, setFollowing] = useState<UserProfile[]>([])
    const [followersLoading, setFollowersLoading] = useState(false)
    const [followingLoading, setFollowingLoading] = useState(false)
    const [activeTab, setActiveTab] = useState('posts')

    // Carrega posts do usuário
    useEffect(() => {
        if (profile && token) {
            loadUserPosts()
        }
    }, [profile, token])

    // Carrega seguidores/seguindo quando a tab muda
    useEffect(() => {
        if (profile && token && activeTab === 'followers') {
            loadFollowers()
        } else if (profile && token && activeTab === 'following') {
            loadFollowing()
        }
    }, [activeTab, profile, token])

    const loadUserPosts = async () => {
        if (!profile || !token) return

        setPostsLoading(true)
        try {
            const response = await fetch(`${API_URL}/api/posts/user/${profile.id}`, {
                headers: {
                    'Authorization': `Bearer ${token}`,
                },
            })

            const result = await response.json()

            if (result.isSuccess) {
                setPosts(result.data.posts || [])
            }
        } catch (error) {
            console.error('Erro ao carregar posts:', error)
        } finally {
            setPostsLoading(false)
        }
    }

    const handleFollow = async () => {
        await follow()
        // Atualiza posts após seguir (pode aparecer no feed)
        await loadUserPosts()
    }

    const handleUnfollow = async () => {
        await unfollow()
    }

    const loadFollowers = async () => {
        if (!profile || !token || followersLoading) return

        setFollowersLoading(true)
        try {
            const response = await fetch(`${API_URL}/api/users/${profile.id}/followers`, {
                headers: {
                    'Authorization': `Bearer ${token}`,
                },
            })

            const result = await response.json()

            if (result.isSuccess) {
                setFollowers(result.data.followers || [])
            }
        } catch (error) {
            console.error('Erro ao carregar seguidores:', error)
        } finally {
            setFollowersLoading(false)
        }
    }

    const loadFollowing = async () => {
        if (!profile || !token || followingLoading) return

        setFollowingLoading(true)
        try {
            const response = await fetch(`${API_URL}/api/users/${profile.id}/following`, {
                headers: {
                    'Authorization': `Bearer ${token}`,
                },
            })

            const result = await response.json()

            if (result.isSuccess) {
                setFollowing(result.data.following || [])
            }
        } catch (error) {
            console.error('Erro ao carregar seguindo:', error)
        } finally {
            setFollowingLoading(false)
        }
    }

    const handleFollowChange = () => {
        // Atualiza as listas quando um follow/unfollow acontece
        if (activeTab === 'followers') {
            loadFollowers()
        } else if (activeTab === 'following') {
            loadFollowing()
        }
        // Atualiza o perfil para refletir mudanças nas estatísticas
        refresh()
    }

    if (loading) {
        return (
            <MainLayout>
                <div className="flex items-center justify-center py-12">
                    <Spin size="large" />
                </div>
            </MainLayout>
        )
    }

    if (!profile) {
        return (
            <MainLayout>
                <div className="text-center py-12">
                    <Empty description="Usuário não encontrado" />
                </div>
            </MainLayout>
        )
    }

    const tabItems = [
        {
            key: 'posts',
            label: `Posts (${posts.length})`,
            children: (
                <div>
                    {postsLoading ? (
                        <div className="text-center py-8">
                            <Spin />
                        </div>
                    ) : posts.length === 0 ? (
                        <Empty description="Nenhum post ainda" />
                    ) : (
                        posts.map((post) => (
                            <PostCard
                                key={post.id}
                                post={post}
                                onLike={loadUserPosts}
                                onComment={loadUserPosts}
                            />
                        ))
                    )}
                </div>
            ),
        },
        {
            key: 'followers',
            label: `Seguidores (${profile.stats?.followersCount || 0})`,
            children: (
                <div>
                    {followersLoading ? (
                        <div className="text-center py-8">
                            <Spin />
                        </div>
                    ) : followers.length === 0 ? (
                        <Empty description="Nenhum seguidor ainda" />
                    ) : (
                        followers.map((user) => (
                            <UserCard
                                key={user.id}
                                user={user}
                                onFollowChange={handleFollowChange}
                            />
                        ))
                    )}
                </div>
            ),
        },
        {
            key: 'following',
            label: `Seguindo (${profile.stats?.followingCount || 0})`,
            children: (
                <div>
                    {followingLoading ? (
                        <div className="text-center py-8">
                            <Spin />
                        </div>
                    ) : following.length === 0 ? (
                        <Empty description="Não está seguindo ninguém ainda" />
                    ) : (
                        following.map((user) => (
                            <UserCard
                                key={user.id}
                                user={user}
                                onFollowChange={handleFollowChange}
                            />
                        ))
                    )}
                </div>
            ),
        },
    ]

    return (
        <MainLayout>
            <div className="max-w-4xl mx-auto">
                <ProfileHeader
                    profile={profile}
                    isOwnProfile={isOwnProfile}
                    isFollowing={isFollowing}
                    followLoading={followLoading}
                    onFollow={handleFollow}
                    onUnfollow={handleUnfollow}
                />

                <Tabs
                    activeKey={activeTab}
                    onChange={setActiveTab}
                    items={tabItems}
                />
            </div>
        </MainLayout>
    )
}

