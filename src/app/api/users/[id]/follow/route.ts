import { UserController } from '@/lib/controllers/user.controller'
import { NextRequest, NextResponse } from 'next/server'

/**
 * @swagger
 * /api/users/{id}/follow:
 *   post:
 *     tags: [Relationships]
 *     summary: Segue um usuário
 *     description: Cria um relacionamento FOLLOWS entre o usuário autenticado e o usuário especificado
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
 *         description: Usuário seguido com sucesso
 *       400:
 *         description: Já está seguindo ou tentou seguir a si mesmo
 *       401:
 *         description: Não autenticado
 */
export async function POST(
    req: NextRequest,
    { params }: { params: { id: string } }
) {
    const result = await UserController.followUser(req, params.id)

    const status = result.isSuccess ? 200 : 400
    return NextResponse.json(result, { status })
}

/**
 * @swagger
 * /api/users/{id}/follow:
 *   delete:
 *     tags: [Relationships]
 *     summary: Deixa de seguir um usuário
 *     description: Remove o relacionamento FOLLOWS entre o usuário autenticado e o usuário especificado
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
 *         description: Deixou de seguir com sucesso
 *       400:
 *         description: Não está seguindo este usuário
 *       401:
 *         description: Não autenticado
 */
export async function DELETE(
    req: NextRequest,
    { params }: { params: { id: string } }
) {
    const result = await UserController.unfollowUser(req, params.id)

    const status = result.isSuccess ? 200 : 400
    return NextResponse.json(result, { status })
}

