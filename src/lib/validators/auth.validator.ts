import { z } from 'zod'

export const registerSchema = z.object({
    username: z.string()
        .min(3, 'Username deve ter no mínimo 3 caracteres')
        .max(30, 'Username deve ter no máximo 30 caracteres')
        .regex(/^[a-zA-Z0-9_]+$/, 'Username pode conter apenas letras, números e underscore'),
    email: z.string()
        .email('Email inválido')
        .toLowerCase(),
    password: z.string()
        .min(6, 'Senha deve ter no mínimo 6 caracteres')
        .max(100, 'Senha deve ter no máximo 100 caracteres')
})

export const loginSchema = z.object({
    email: z.string()
        .email('Email inválido')
        .toLowerCase(),
    password: z.string()
        .min(1, 'Senha é obrigatória')
})

