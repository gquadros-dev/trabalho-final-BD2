import { z } from 'zod'

export const updateUserSchema = z.object({
    username: z.string()
        .min(3, 'Username deve ter no mínimo 3 caracteres')
        .max(30, 'Username deve ter no máximo 30 caracteres')
        .regex(/^[a-zA-Z0-9_]+$/, 'Username pode conter apenas letras, números e underscore')
        .optional(),
    bio: z.string()
        .max(500, 'Bio deve ter no máximo 500 caracteres')
        .optional(),
    avatar: z.string()
        .url('URL inválida')
        .optional()
})

export const searchUserSchema = z.object({
    q: z.string()
        .min(1, 'Query de busca é obrigatória')
        .max(100, 'Query muito longa')
})

