export interface Post {
    id: string
    content: string
    imageUrl?: string
    createdAt: Date
    updatedAt: Date
}

export interface PostWithAuthor extends Post {
    author: {
        id: string
        username: string
        avatar?: string
    }
    likesCount: number
    commentsCount: number
    hasLiked: boolean
}

export interface PostStats {
    likes: number
    comments: number
    views?: number
}

