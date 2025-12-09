import { UserController } from '@/lib/controllers/user.controller'
import { NextRequest, NextResponse } from 'next/server'

/**
 * @swagger
 * /api/users/recommendations:
 *   get:
 *     tags: [Users]
 *     summary: Busca recomendações de usuários
 *     description: Retorna usuários recomendados baseado em amigos em comum
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 10
 *         description: Número máximo de recomendações
 *     responses:
 *       200:
 *         description: Lista de usuários recomendados
 *       401:
 *         description: Não autenticado
 */
export async function GET(req: NextRequest) {
    const result = await UserController.getRecommendations(req)

    return NextResponse.json(result, { status: result.isSuccess ? 200 : 401 })
}

