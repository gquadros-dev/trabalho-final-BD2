import { UserProfile } from '@/lib/models/user.model'

export interface RegisterDTO {
    username: string
    email: string
    password: string
}

export interface LoginDTO {
    email: string
    password: string
}

export interface AuthResponseDTO {
    user: UserProfile
    token: string
}

