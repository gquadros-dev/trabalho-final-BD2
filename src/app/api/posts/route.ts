import { PostController } from '@/lib/controllers/post.controller'
import { NextRequest, NextResponse } from 'next/server'

/**
 * @swagger
 * /api/posts:
 *   post:
 *     tags: [Posts]
 *     summary: Cria um novo post
 *     description: Cria um novo post com texto e opcionalmente uma imagem
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - content
 *             properties:
 *               content:
 *                 type: string
 *                 minLength: 1
 *                 maxLength: 500
 *               imageUrl:
 *                 type: string
 *                 format: uri
 *     responses:
 *       201:
 *         description: Post criado com sucesso
 *       400:
 *         description: Erro de validação
 *       401:
 *         description: Não autenticado
 */
export async function POST(req: NextRequest) {
    const result = await PostController.createPost(req)

    const status = result.isSuccess ? 201 : 400
    return NextResponse.json(result, { status })
}

