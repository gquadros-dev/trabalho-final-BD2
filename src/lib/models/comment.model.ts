export interface Comment {
    id: string
    text: string
    createdAt: Date
}

export interface CommentWithAuthor extends Comment {
    author: {
        id: string
        username: string
        avatar?: string
    }
}

