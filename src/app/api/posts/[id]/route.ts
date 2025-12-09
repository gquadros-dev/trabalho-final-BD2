import { PostController } from '@/lib/controllers/post.controller'
import { NextRequest, NextResponse } from 'next/server'

/**
 * @swagger
 * /api/posts/{id}:
 *   get:
 *     tags: [Posts]
 *     summary: Busca um post por ID
 *     description: Retorna os dados completos de um post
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
 *         description: Dados do post
 *       404:
 *         description: Post não encontrado
 */
export async function GET(
    req: NextRequest,
    { params }: { params: { id: string } }
) {
    const result = await PostController.getPost(req, params.id)

    const status = result.isSuccess ? 200 : 404
    return NextResponse.json(result, { status })
}

/**
 * @swagger
 * /api/posts/{id}:
 *   put:
 *     tags: [Posts]
 *     summary: Atualiza um post
 *     description: Atualiza o conteúdo de um post (apenas o autor)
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
 *             properties:
 *               content:
 *                 type: string
 *               imageUrl:
 *                 type: string
 *     responses:
 *       200:
 *         description: Post atualizado com sucesso
 *       400:
 *         description: Erro de validação ou sem permissão
 *       401:
 *         description: Não autenticado
 */
export async function PUT(
    req: NextRequest,
    { params }: { params: { id: string } }
) {
    const result = await PostController.updatePost(req, params.id)

    const status = result.isSuccess ? 200 : 400
    return NextResponse.json(result, { status })
}

/**
 * @swagger
 * /api/posts/{id}:
 *   delete:
 *     tags: [Posts]
 *     summary: Deleta um post
 *     description: Remove um post (apenas o autor)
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
 *         description: Post deletado com sucesso
 *       400:
 *         description: Post não encontrado ou sem permissão
 *       401:
 *         description: Não autenticado
 */
export async function DELETE(
    req: NextRequest,
    { params }: { params: { id: string } }
) {
    const result = await PostController.deletePost(req, params.id)

    const status = result.isSuccess ? 200 : 400
    return NextResponse.json(result, { status })
}

