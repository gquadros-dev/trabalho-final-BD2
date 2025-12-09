'use client'

import { useAuth } from '@/hooks/useAuth'
import { useComments } from '@/hooks/useComments'
import { PostWithAuthor } from '@/lib/models/post.model'
import { CommentOutlined, HeartFilled, HeartOutlined, UserOutlined } from '@ant-design/icons'
import { Avatar, Button, Card, Divider, Image, Modal, Space, Typography } from 'antd'
import { formatDistanceToNow } from 'date-fns'
import { ptBR } from 'date-fns/locale/pt-BR'
import Link from 'next/link'
import { useEffect, useState } from 'react'
import { CommentForm } from './CommentForm'
import { CommentList } from './CommentList'

const { Text, Paragraph } = Typography

interface PostCardProps {
    post: PostWithAuthor
    onLike?: (postId: string) => void
    onComment?: (postId: string) => void
}

export function PostCard({ post, onLike, onComment }: PostCardProps) {
    const { token } = useAuth()
    const [liked, setLiked] = useState(post.hasLiked)
    const [likesCount, setLikesCount] = useState(post.likesCount)
    const [commentsCount, setCommentsCount] = useState(post.commentsCount)
    const [loading, setLoading] = useState(false)
    const [commentsModalOpen, setCommentsModalOpen] = useState(false)

    const { comments, loading: commentsLoading, creating, loadComments, createComment, refresh } = useComments(post.id, token)

    // Sincroniza contador com o post quando ele mudar
    useEffect(() => {
        setCommentsCount(post.commentsCount)
    }, [post.commentsCount])

    // Carrega comentários quando modal abre
    useEffect(() => {
        if (commentsModalOpen && token) {
            loadComments()
        }
    }, [commentsModalOpen, token, loadComments])

    const handleLike = async () => {
        if (!token || loading) return

        setLoading(true)
        try {
            const method = liked ? 'DELETE' : 'POST'
            const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000'}/api/posts/${post.id}/like`, {
                method,
                headers: {
                    'Authorization': `Bearer ${token}`,
                },
            })

            const result = await response.json()

            if (result.isSuccess) {
                setLiked(!liked)
                setLikesCount(prev => liked ? prev - 1 : prev + 1)
                onLike?.(post.id)
            }
        } catch (error) {
            console.error('Erro ao curtir:', error)
        } finally {
            setLoading(false)
        }
    }

    const formatDate = (date: Date) => {
        try {
            return formatDistanceToNow(new Date(date), { addSuffix: true, locale: ptBR })
        } catch {
            return 'há pouco tempo'
        }
    }

    return (
        <Card className="mb-4">
            {/* Cabeçalho do Post */}
            <div className="flex items-center gap-3 mb-4">
                <Link href={`/profile/${post.author.username}`}>
                    <Avatar
                        src={post.author.avatar}
                        icon={<UserOutlined />}
                        size="large"
                    />
                </Link>
                <div className="flex-1">
                    <Link href={`/profile/${post.author.username}`}>
                        <Text strong className="hover:text-blue-500">
                            {post.author.username}
                        </Text>
                    </Link>
                    <br />
                    <Text type="secondary" className="text-xs">
                        {formatDate(post.createdAt)}
                    </Text>
                </div>
            </div>

            {/* Conteúdo do Post */}
            <Paragraph className="mb-4 whitespace-pre-wrap">
                {post.content}
            </Paragraph>

            {/* Imagem (se houver) */}
            {post.imageUrl && (
                <div className="mb-4">
                    <Image
                        src={post.imageUrl}
                        alt="Post image"
                        className="rounded-lg"
                        preview
                    />
                </div>
            )}

            <Divider className="my-3" />

            {/* Ações */}
            <Space size="large">
                <Button
                    type="text"
                    icon={liked ? <HeartFilled style={{ color: '#ff4d4f' }} /> : <HeartOutlined />}
                    onClick={handleLike}
                    loading={loading}
                    disabled={!token}
                >
                    {likesCount}
                </Button>

                <Button
                    type="text"
                    icon={<CommentOutlined />}
                    onClick={() => {
                        setCommentsModalOpen(true)
                        onComment?.(post.id)
                    }}
                    disabled={!token}
                >
                    {commentsCount}
                </Button>
            </Space>

            {/* Modal de Comentários */}
            <Modal
                title={`Comentários (${commentsCount})`}
                open={commentsModalOpen}
                onCancel={() => setCommentsModalOpen(false)}
                footer={null}
                width={600}
                style={{ top: 20 }}
            >
                <div className="max-h-[60vh] overflow-y-auto">
                    {/* Formulário de Comentário */}
                    {token && (
                        <CommentForm
                            onSubmit={async (text) => {
                                const success = await createComment(text)
                                if (success) {
                                    // Atualiza contador de comentários
                                    setCommentsCount(prev => prev + 1)
                                    onComment?.(post.id)
                                }
                                return success
                            }}
                            loading={creating}
                        />
                    )}

                    {/* Lista de Comentários */}
                    <CommentList
                        comments={comments}
                        loading={commentsLoading}
                    />
                </div>
            </Modal>
        </Card>
    )
}

