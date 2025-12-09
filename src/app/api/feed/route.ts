import { FeedController } from '@/lib/controllers/feed.controller'
import { NextRequest, NextResponse } from 'next/server'

/**
 * @swagger
 * /api/feed:
 *   get:
 *     tags: [Feed]
 *     summary: Busca feed do usuário
 *     description: Retorna posts dos usuários que o usuário autenticado está seguindo
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *         description: Número da página
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 20
 *           maximum: 100
 *         description: Quantidade de posts por página
 *     responses:
 *       200:
 *         description: Feed do usuário
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 data:
 *                   type: object
 *                   properties:
 *                     posts:
 *                       type: array
 *                       items:
 *                         $ref: '#/components/schemas/PostWithAuthor'
 *                     page:
 *                       type: integer
 *                     limit:
 *                       type: integer
 *                     hasMore:
 *                       type: boolean
 *                 isSuccess:
 *                   type: boolean
 *       401:
 *         description: Não autenticado
 */
export async function GET(req: NextRequest) {
    const result = await FeedController.getFeed(req)

    const status = result.isSuccess ? 200 : 401
    return NextResponse.json(result, { status })
}

