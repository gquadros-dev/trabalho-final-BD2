export interface User {
    id: string
    username: string
    email: string
    passwordHash: string
    bio?: string
    avatar?: string
    createdAt: Date
    updatedAt: Date
}

export interface UserProfile {
    id: string
    username: string
    email: string
    bio?: string
    avatar?: string
    createdAt: Date
    updatedAt: Date
    stats: UserStats
    isFollowing?: boolean
    isFollowedBy?: boolean
}

export interface UserStats {
    followersCount: number
    followingCount: number
    postsCount: number
}

