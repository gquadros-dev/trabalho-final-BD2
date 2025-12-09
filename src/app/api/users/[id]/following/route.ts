import { UserController } from '@/lib/controllers/user.controller'
import { NextRequest, NextResponse } from 'next/server'

/**
 * @swagger
 * /api/users/{id}/following:
 *   get:
 *     tags: [Relationships]
 *     summary: Lista usuários que um usuário está seguindo
 *     description: Retorna a lista de usuários que o usuário especificado está seguindo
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
 *         description: Lista de usuários seguindo
 */
export async function GET(
    req: NextRequest,
    { params }: { params: { id: string } }
) {
    const result = await UserController.getFollowing(req, params.id)

    return NextResponse.json(result, { status: 200 })
}

