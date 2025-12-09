import { authMiddleware } from '@/lib/middleware/auth.middleware'
import { handleError } from '@/lib/utils/error-handler.util'
import { error, success } from '@/lib/utils/response.util'
import { v2 as cloudinary } from 'cloudinary'
import { NextRequest, NextResponse } from 'next/server'
import { Readable } from 'stream'

// Configuração do Cloudinary (opcional - se não configurado, upload não funcionará)
if (process.env.CLOUDINARY_CLOUD_NAME && process.env.CLOUDINARY_API_KEY && process.env.CLOUDINARY_API_SECRET) {
    cloudinary.config({
        cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
        api_key: process.env.CLOUDINARY_API_KEY,
        api_secret: process.env.CLOUDINARY_API_SECRET,
    })
}

/**
 * @swagger
 * /api/upload/image:
 *   post:
 *     tags: [Upload]
 *     summary: Upload de imagem
 *     description: Faz upload de uma imagem para o Cloudinary
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required:
 *               - image
 *             properties:
 *               image:
 *                 type: string
 *                 format: binary
 *     responses:
 *       200:
 *         description: URL da imagem uploadada
 *       400:
 *         description: Erro de validação
 *       401:
 *         description: Não autenticado
 */
export async function POST(req: NextRequest) {
    try {
        // Verifica autenticação
        const authResult = await authMiddleware(req)
        if (!authResult.isSuccess) {
            return NextResponse.json(authResult, { status: 401 })
        }

        const formData = await req.formData()
        const file = formData.get('image') as File

        if (!file) {
            return NextResponse.json(error(['Imagem é obrigatória']), { status: 400 })
        }

        // Valida tipo de arquivo
        const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp']
        if (!allowedTypes.includes(file.type)) {
            return NextResponse.json(
                error(['Tipo de arquivo não permitido. Use JPG, PNG ou WebP']),
                { status: 400 }
            )
        }

        // Valida tamanho (5MB máximo)
        const maxSize = 5 * 1024 * 1024 // 5MB
        if (file.size > maxSize) {
            return NextResponse.json(
                error(['Imagem muito grande. Tamanho máximo: 5MB']),
                { status: 400 }
            )
        }

        // Converte File para Buffer
        const bytes = await file.arrayBuffer()
        const buffer = Buffer.from(bytes)

        // Verifica se Cloudinary está configurado
        if (!process.env.CLOUDINARY_CLOUD_NAME || !process.env.CLOUDINARY_API_KEY || !process.env.CLOUDINARY_API_SECRET) {
            return NextResponse.json(
                error(['Cloudinary não configurado. Veja CLOUDINARY_SETUP.md']),
                { status: 500 }
            )
        }

        // Upload para Cloudinary
        return new Promise<NextResponse>((resolve) => {
            const uploadStream = cloudinary.uploader.upload_stream(
                {
                    folder: 'socialgraph',
                    resource_type: 'image',
                    transformation: [
                        { width: 1200, height: 1200, crop: 'limit' },
                        { quality: 'auto' },
                    ],
                },
                (err, result) => {
                    if (err) {
                        console.error('Erro no upload Cloudinary:', err)
                        resolve(
                            NextResponse.json(
                                error(['Erro ao fazer upload da imagem']),
                                { status: 500 }
                            )
                        )
                        return
                    }

                    if (!result) {
                        resolve(
                            NextResponse.json(
                                error(['Erro ao processar imagem']),
                                { status: 500 }
                            )
                        )
                        return
                    }

                    resolve(
                        NextResponse.json(
                            success({ imageUrl: result.secure_url }),
                            { status: 200 }
                        )
                    )
                }
            )

            // Cria stream a partir do buffer
            const readable = new Readable()
            readable.push(buffer)
            readable.push(null)
            readable.pipe(uploadStream)
        })
    } catch (err) {
        return NextResponse.json(handleError(err), { status: 500 })
    }
}

