import { UserController } from '@/lib/controllers/user.controller'
import { NextRequest, NextResponse } from 'next/server'

/**
 * @swagger
 * /api/users/username/{username}:
 *   get:
 *     tags: [Users]
 *     summary: Busca usuário por username
 *     description: Retorna os dados de um usuário específico pelo username
 *     parameters:
 *       - in: path
 *         name: username
 *         required: true
 *         schema:
 *           type: string
 *         description: Username do usuário
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Dados do usuário
 *       404:
 *         description: Usuário não encontrado
 */
export async function GET(
    req: NextRequest,
    { params }: { params: { username: string } }
) {
    const result = await UserController.getUserByUsername(req, params.username)

    const status = result.isSuccess ? 200 : 404
    return NextResponse.json(result, { status })
}

