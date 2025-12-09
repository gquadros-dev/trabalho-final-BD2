'use client'

import { CheckOutlined, UserAddOutlined } from '@ant-design/icons'
import { Button } from 'antd'

interface FollowButtonProps {
    isFollowing: boolean
    loading: boolean
    onFollow: () => void
    onUnfollow: () => void
    disabled?: boolean
}

export function FollowButton({
    isFollowing,
    loading,
    onFollow,
    onUnfollow,
    disabled = false
}: FollowButtonProps) {
    if (isFollowing) {
        return (
            <Button
                icon={<CheckOutlined />}
                onClick={onUnfollow}
                loading={loading}
                disabled={disabled}
            >
                Seguindo
            </Button>
        )
    }

    return (
        <Button
            type="primary"
            icon={<UserAddOutlined />}
            onClick={onFollow}
            loading={loading}
            disabled={disabled}
        >
            Seguir
        </Button>
    )
}

