import { PostWithAuthor } from '@/lib/models/post.model'

export interface CreatePostDTO {
    content: string
    imageUrl?: string
}

export interface UpdatePostDTO {
    content?: string
    imageUrl?: string
}

export interface PostResponseDTO {
    post: PostWithAuthor
}

