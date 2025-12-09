import { AuthController } from '@/lib/controllers/auth.controller'
import { NextRequest, NextResponse } from 'next/server'

/**
 * @swagger
 * /api/auth/login:
 *   post:
 *     tags: [Auth]
 *     summary: Faz login do usuário
 *     description: Autentica um usuário e retorna um token JWT
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - email
 *               - password
 *             properties:
 *               email:
 *                 type: string
 *                 format: email
 *                 example: "john@example.com"
 *               password:
 *                 type: string
 *                 example: "123456"
 *     responses:
 *       200:
 *         description: Login realizado com sucesso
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
 *                     token:
 *                       type: string
 *                 isSuccess:
 *                   type: boolean
 *                   example: true
 *       401:
 *         description: Credenciais inválidas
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
export async function POST(req: NextRequest) {
    const result = await AuthController.login(req)

    const status = result.isSuccess ? 200 : 401
    return NextResponse.json(result, { status })
}

