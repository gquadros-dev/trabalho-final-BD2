import { PostController } from '@/lib/controllers/post.controller'
import { NextRequest, NextResponse } from 'next/server'

/**
 * @swagger
 * /api/posts/user/{userId}:
 *   get:
 *     tags: [Posts]
 *     summary: Lista posts de um usuário
 *     description: Retorna todos os posts de um usuário específico
 *     parameters:
 *       - in: path
 *         name: userId
 *         required: true
 *         schema:
 *           type: string
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 20
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Lista de posts do usuário
 */
export async function GET(
    req: NextRequest,
    { params }: { params: { userId: string } }
) {
    const result = await PostController.getUserPosts(req, params.userId)

    return NextResponse.json(result, { status: 200 })
}

