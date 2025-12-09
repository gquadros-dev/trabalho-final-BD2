import { UserController } from '@/lib/controllers/user.controller'
import { NextRequest, NextResponse } from 'next/server'

/**
 * @swagger
 * /api/users/{id}/followers:
 *   get:
 *     tags: [Relationships]
 *     summary: Lista seguidores de um usuário
 *     description: Retorna a lista de usuários que seguem o usuário especificado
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
 *         description: Lista de seguidores
 */
export async function GET(
    req: NextRequest,
    { params }: { params: { id: string } }
) {
    const result = await UserController.getFollowers(req, params.id)

    return NextResponse.json(result, { status: 200 })
}

