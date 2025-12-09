import { UserController } from '@/lib/controllers/user.controller'
import { NextRequest, NextResponse } from 'next/server'

/**
 * @swagger
 * /api/users/search:
 *   get:
 *     tags: [Users]
 *     summary: Busca usuários
 *     description: Busca usuários por username ou email
 *     parameters:
 *       - in: query
 *         name: q
 *         required: true
 *         schema:
 *           type: string
 *         description: Query de busca
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Lista de usuários encontrados
 *       400:
 *         description: Query inválida
 */
export async function GET(req: NextRequest) {
    const result = await UserController.searchUsers(req)

    const status = result.isSuccess ? 200 : 400
    return NextResponse.json(result, { status })
}

