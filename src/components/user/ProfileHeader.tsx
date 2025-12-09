'use client'

import { UserProfile } from '@/lib/models/user.model'
import { UserOutlined } from '@ant-design/icons'
import { Avatar, Card, Space, Statistic, Typography } from 'antd'
import { FollowButton } from './FollowButton'

const { Title, Paragraph } = Typography

interface ProfileHeaderProps {
    profile: UserProfile
    isOwnProfile: boolean
    isFollowing: boolean
    followLoading: boolean
    onFollow: () => void
    onUnfollow: () => void
}

export function ProfileHeader({
    profile,
    isOwnProfile,
    isFollowing,
    followLoading,
    onFollow,
    onUnfollow,
}: ProfileHeaderProps) {
    return (
        <Card className="mb-6">
            <div className="flex flex-col md:flex-row gap-6">
                {/* Avatar */}
                <div className="flex-shrink-0">
                    <Avatar
                        src={profile.avatar}
                        icon={<UserOutlined />}
                        size={120}
                        className="border-4 border-white shadow-lg"
                    />
                </div>

                {/* Informações */}
                <div className="flex-1">
                    <div className="flex items-start justify-between mb-4">
                        <div>
                            <Title level={2} className="mb-2">
                                {profile.username}
                            </Title>
                            {profile.bio && (
                                <Paragraph className="text-gray-600 mb-0">
                                    {profile.bio}
                                </Paragraph>
                            )}
                        </div>

                        {/* Botão de ação */}
                        {!isOwnProfile && (
                            <div>
                                <FollowButton
                                    isFollowing={isFollowing}
                                    loading={followLoading}
                                    onFollow={onFollow}
                                    onUnfollow={onUnfollow}
                                />
                            </div>
                        )}
                    </div>

                    {/* Estatísticas */}
                    <Space size="large">
                        <Statistic
                            title="Posts"
                            value={profile.stats?.postsCount || 0}
                            valueStyle={{ fontSize: '20px', fontWeight: 'bold' }}
                        />
                        <Statistic
                            title="Seguidores"
                            value={profile.stats?.followersCount || 0}
                            valueStyle={{ fontSize: '20px', fontWeight: 'bold' }}
                        />
                        <Statistic
                            title="Seguindo"
                            value={profile.stats?.followingCount || 0}
                            valueStyle={{ fontSize: '20px', fontWeight: 'bold' }}
                        />
                    </Space>
                </div>
            </div>
        </Card>
    )
}

