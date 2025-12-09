import { AuthController } from '@/lib/controllers/auth.controller'
import { NextRequest, NextResponse } from 'next/server'

/**
 * @swagger
 * /api/auth/me:
 *   get:
 *     tags: [Auth]
 *     summary: Retorna o usuário autenticado
 *     description: Retorna os dados do usuário atual baseado no token JWT
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Dados do usuário
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 data:
 *                   type: object
 *                   properties:
 *                     user:
 *                       $ref: '#/components/schemas/UserProfile'
 *                 isSuccess:
 *                   type: boolean
 *                   example: true
 *       401:
 *         description: Token inválido ou não fornecido
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 errors:
 *                   type: array
 *                   items:
 *                     type: string
 *                 isSuccess:
 *                   type: boolean
 *                   example: false
 */
export async function GET(req: NextRequest) {
    const result = await AuthController.me(req)

    const status = result.isSuccess ? 200 : 401
    return NextResponse.json(result, { status })
}

