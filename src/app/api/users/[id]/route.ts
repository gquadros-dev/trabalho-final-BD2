import { UserController } from '@/lib/controllers/user.controller'
import { NextRequest, NextResponse } from 'next/server'

/**
 * @swagger
 * /api/users/{id}:
 *   get:
 *     tags: [Users]
 *     summary: Busca usuário por ID
 *     description: Retorna os dados de um usuário específico
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: ID do usuário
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
    { params }: { params: { id: string } }
) {
    const result = await UserController.getUser(req, params.id)

    const status = result.isSuccess ? 200 : 404
    return NextResponse.json(result, { status })
}

/**
 * @swagger
 * /api/users/{id}:
 *   put:
 *     tags: [Users]
 *     summary: Atualiza perfil do usuário
 *     description: Atualiza os dados do perfil do usuário autenticado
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
 *               username:
 *                 type: string
 *               bio:
 *                 type: string
 *               avatar:
 *                 type: string
 *     responses:
 *       200:
 *         description: Perfil atualizado com sucesso
 *       400:
 *         description: Erro de validação
 *       401:
 *         description: Não autenticado
 *       403:
 *         description: Sem permissão
 */
export async function PUT(
    req: NextRequest,
    { params }: { params: { id: string } }
) {
    const result = await UserController.updateUser(req, params.id)

    const status = result.isSuccess ? 200 : 400
    return NextResponse.json(result, { status })
}

