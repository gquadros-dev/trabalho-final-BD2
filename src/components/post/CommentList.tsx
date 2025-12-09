'use client'

import { CommentWithAuthor } from '@/lib/models/comment.model'
import { UserOutlined } from '@ant-design/icons'
import { Avatar, List, Typography } from 'antd'
import { formatDistanceToNow } from 'date-fns'
import { ptBR } from 'date-fns/locale/pt-BR'
import Link from 'next/link'

const { Text, Paragraph } = Typography

interface CommentListProps {
    comments: CommentWithAuthor[]
    loading?: boolean
}

export function CommentList({ comments, loading = false }: CommentListProps) {
    const formatDate = (date: Date) => {
        try {
            return formatDistanceToNow(new Date(date), { addSuffix: true, locale: ptBR })
        } catch {
            return 'há pouco tempo'
        }
    }

    return (
        <List
            loading={loading}
            dataSource={comments}
            locale={{ emptyText: 'Nenhum comentário ainda' }}
            renderItem={(comment) => (
                <List.Item className="px-0">
                    <List.Item.Meta
                        avatar={
                            <Link href={`/profile/${comment.author.username}`}>
                                <Avatar
                                    src={comment.author.avatar}
                                    icon={<UserOutlined />}
                                    size="small"
                                />
                            </Link>
                        }
                        title={
                            <div className="flex items-center gap-2">
                                <Link href={`/profile/${comment.author.username}`}>
                                    <Text strong className="hover:text-blue-500">
                                        {comment.author.username}
                                    </Text>
                                </Link>
                                <Text type="secondary" className="text-xs">
                                    {formatDate(comment.createdAt)}
                                </Text>
                            </div>
                        }
                        description={
                            <Paragraph className="mb-0 whitespace-pre-wrap">
                                {comment.text}
                            </Paragraph>
                        }
                    />
                </List.Item>
            )}
        />
    )
}

