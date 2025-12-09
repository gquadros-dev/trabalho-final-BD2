import { PostController } from '@/lib/controllers/post.controller'
import { NextRequest, NextResponse } from 'next/server'

/**
 * @swagger
 * /api/posts/{id}/comments:
 *   get:
 *     tags: [Posts]
 *     summary: Lista comentários de um post
 *     description: Retorna todos os comentários de um post
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 50
 *     responses:
 *       200:
 *         description: Lista de comentários
 */
export async function GET(
    req: NextRequest,
    { params }: { params: { id: string } }
) {
    const result = await PostController.getComments(req, params.id)

    return NextResponse.json(result, { status: 200 })
}

/**
 * @swagger
 * /api/posts/{id}/comments:
 *   post:
 *     tags: [Posts]
 *     summary: Comentar em um post
 *     description: Adiciona um comentário ao post
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - text
 *             properties:
 *               text:
 *                 type: string
 *                 minLength: 1
 *                 maxLength: 300
 *     responses:
 *       201:
 *         description: Comentário criado com sucesso
 *       400:
 *         description: Erro de validação
 *       401:
 *         description: Não autenticado
 */
export async function POST(
    req: NextRequest,
    { params }: { params: { id: string } }
) {
    const result = await PostController.createComment(req, params.id)

    const status = result.isSuccess ? 201 : 400
    return NextResponse.json(result, { status })
}

