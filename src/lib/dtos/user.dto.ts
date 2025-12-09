import { UserProfile } from '@/lib/models/user.model'

export interface CreateUserDTO {
    username: string
    email: string
    passwordHash: string
    bio?: string
    avatar?: string
}

export interface UpdateUserDTO {
    username?: string
    bio?: string
    avatar?: string
}

export interface UserResponseDTO {
    user: UserProfile
}

