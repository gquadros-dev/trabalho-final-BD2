import { PostController } from '@/lib/controllers/post.controller'
import { NextRequest, NextResponse } from 'next/server'

/**
 * @swagger
 * /api/posts/{id}/like:
 *   post:
 *     tags: [Posts]
 *     summary: Curtir um post
 *     description: Adiciona um like ao post
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Post curtido com sucesso
 *       400:
 *         description: Já curtiu este post
 *       401:
 *         description: Não autenticado
 */
export async function POST(
    req: NextRequest,
    { params }: { params: { id: string } }
) {
    const result = await PostController.likePost(req, params.id)

    const status = result.isSuccess ? 200 : 400
    return NextResponse.json(result, { status })
}

/**
 * @swagger
 * /api/posts/{id}/like:
 *   delete:
 *     tags: [Posts]
 *     summary: Descurtir um post
 *     description: Remove o like do post
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Post descurtido com sucesso
 *       400:
 *         description: Não curtiu este post
 *       401:
 *         description: Não autenticado
 */
export async function DELETE(
    req: NextRequest,
    { params }: { params: { id: string } }
) {
    const result = await PostController.unlikePost(req, params.id)

    const status = result.isSuccess ? 200 : 400
    return NextResponse.json(result, { status })
}

