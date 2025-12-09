import { z } from 'zod'

export const createPostSchema = z.object({
    content: z.string()
        .min(1, 'Conteúdo é obrigatório')
        .max(500, 'Conteúdo deve ter no máximo 500 caracteres'),
    imageUrl: z.string()
        .url('URL inválida')
        .optional()
})

export const updatePostSchema = z.object({
    content: z.string()
        .min(1, 'Conteúdo é obrigatório')
        .max(500, 'Conteúdo deve ter no máximo 500 caracteres')
        .optional(),
    imageUrl: z.string()
        .url('URL inválida')
        .optional()
})

export const createCommentSchema = z.object({
    text: z.string()
        .min(1, 'Comentário é obrigatório')
        .max(300, 'Comentário deve ter no máximo 300 caracteres')
})

