'use client'

import { useAuth } from '@/hooks/useAuth'
import { CreatePostDTO } from '@/lib/dtos/post.dto'
import { DeleteOutlined, SendOutlined, UploadOutlined } from '@ant-design/icons'
import { Button, Card, Form, Image, Input, message, Upload } from 'antd'
import { useState } from 'react'

const { TextArea } = Input
const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000'

interface CreatePostFormProps {
    onPostCreated?: () => void
}

export function CreatePostForm({ onPostCreated }: CreatePostFormProps) {
    const { token } = useAuth()
    const [form] = Form.useForm()
    const [loading, setLoading] = useState(false)
    const [uploading, setUploading] = useState(false)
    const [imageUrl, setImageUrl] = useState<string | null>(null)
    const [imageFile, setImageFile] = useState<File | null>(null)

    // Upload da imagem
    const handleImageUpload = async (file: File): Promise<string | null> => {
        if (!token) {
            message.error('Você precisa estar logado para fazer upload')
            return null
        }

        setUploading(true)
        try {
            const formData = new FormData()
            formData.append('image', file)

            const response = await fetch(`${API_URL}/api/upload/image`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${token}`,
                },
                body: formData,
            })

            const result = await response.json()

            if (result.isSuccess) {
                return result.data.imageUrl
            } else {
                const errorMsg = result.errors?.[0] || 'Erro ao fazer upload da imagem'
                message.error(errorMsg)
                return null
            }
        } catch (error) {
            message.error('Erro ao conectar com o servidor')
            return null
        } finally {
            setUploading(false)
        }
    }

    // Handler do upload do Ant Design
    const handleUploadChange = async (info: any) => {
        const { file } = info

        // Quando arquivo é removido
        if (file.status === 'removed' || info.fileList.length === 0) {
            setImageUrl(null)
            setImageFile(null)
            form.setFieldsValue({ imageUrl: undefined })
            return
        }

        // Quando arquivo está sendo processado (não deve acontecer com beforeUpload retornando false)
        if (file.status === 'uploading') {
            return
        }

        // Quando arquivo é selecionado
        // Com beforeUpload retornando false, o arquivo vem direto em file.originFileObj
        const fileObj = file.originFileObj || file

        if (fileObj && fileObj instanceof File) {
            // Faz upload imediatamente
            const uploadedUrl = await handleImageUpload(fileObj)

            if (uploadedUrl) {
                setImageUrl(uploadedUrl)
                setImageFile(fileObj)
                form.setFieldsValue({ imageUrl: uploadedUrl })
                message.success('Imagem carregada com sucesso!')
            }
        }
    }

    // Previne upload automático do Ant Design
    const beforeUpload = (file: File) => {
        // Validação básica antes do upload
        const isImage = file.type.startsWith('image/')
        if (!isImage) {
            message.error('Apenas imagens são permitidas!')
            return Upload.LIST_IGNORE
        }

        const isLt5M = file.size / 1024 / 1024 < 5
        if (!isLt5M) {
            message.error('Imagem deve ser menor que 5MB!')
            return Upload.LIST_IGNORE
        }

        // Previne upload automático, fazemos manualmente
        return false
    }

    const onFinish = async (values: CreatePostDTO) => {
        if (!token) {
            message.warning('Você precisa estar logado para criar um post')
            return
        }

        setLoading(true)
        try {
            const response = await fetch(`${API_URL}/api/posts`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`,
                },
                body: JSON.stringify(values),
            })

            const result = await response.json()

            if (result.isSuccess) {
                message.success('Post criado com sucesso!')
                form.resetFields()
                setImageUrl(null)
                setImageFile(null)
                onPostCreated?.()
            } else {
                message.error(result.errors?.[0] || 'Erro ao criar post')
            }
        } catch (error) {
            console.error('Erro ao criar post:', error)
            message.error('Erro ao conectar com o servidor')
        } finally {
            setLoading(false)
        }
    }

    return (
        <Card className="mb-4">
            <Form
                form={form}
                onFinish={onFinish}
                layout="vertical"
            >
                <Form.Item
                    name="content"
                    rules={[
                        { required: true, message: 'Conteúdo é obrigatório' },
                        { max: 500, message: 'Máximo de 500 caracteres' },
                    ]}
                >
                    <TextArea
                        rows={4}
                        placeholder="O que você está pensando?"
                        maxLength={500}
                        showCount
                    />
                </Form.Item>

                <Form.Item
                    name="imageUrl"
                    hidden
                >
                    <Input type="hidden" />
                </Form.Item>

                {/* Upload de Imagem */}
                <Form.Item label="Imagem (opcional)">
                    <Upload
                        name="image"
                        listType="picture-card"
                        showUploadList={false}
                        beforeUpload={beforeUpload}
                        onChange={handleUploadChange}
                        accept="image/jpeg,image/jpg,image/png,image/webp"
                        maxCount={1}
                        disabled={uploading}
                        customRequest={() => { }} // Previne upload automático
                    >
                        {uploading ? (
                            <div>
                                <div className="animate-spin">⏳</div>
                                <div className="mt-2">Uploading...</div>
                            </div>
                        ) : imageUrl ? (
                            <div className="relative w-full h-full">
                                <Image
                                    src={imageUrl}
                                    alt="Preview"
                                    className="rounded-lg"
                                    preview={false}
                                    width={100}
                                    height={100}
                                    style={{ objectFit: 'cover' }}
                                />
                                <Button
                                    type="text"
                                    danger
                                    icon={<DeleteOutlined />}
                                    className="absolute top-0 right-0"
                                    onClick={(e) => {
                                        e.stopPropagation()
                                        setImageUrl(null)
                                        setImageFile(null)
                                        form.setFieldsValue({ imageUrl: undefined })
                                    }}
                                />
                            </div>
                        ) : (
                            <div>
                                <UploadOutlined />
                                <div className="mt-2">Upload</div>
                            </div>
                        )}
                    </Upload>
                    {uploading && (
                        <div className="text-sm text-blue-500 mt-2">
                            ⏳ Fazendo upload da imagem...
                        </div>
                    )}
                </Form.Item>

                <Form.Item>
                    <Button
                        type="primary"
                        htmlType="submit"
                        icon={<SendOutlined />}
                        loading={loading || uploading}
                        disabled={uploading}
                        block
                    >
                        Publicar
                    </Button>
                </Form.Item>
            </Form>
        </Card>
    )
}

