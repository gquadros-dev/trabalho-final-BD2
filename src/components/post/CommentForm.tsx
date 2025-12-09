'use client'

import { SendOutlined } from '@ant-design/icons'
import { Button, Form, Input } from 'antd'
import { useState } from 'react'

const { TextArea } = Input

interface CommentFormProps {
    onSubmit: (text: string) => Promise<boolean>
    loading?: boolean
    placeholder?: string
}

export function CommentForm({ onSubmit, loading = false, placeholder = 'Escreva um comentário...' }: CommentFormProps) {
    const [form] = Form.useForm()
    const [submitting, setSubmitting] = useState(false)

    const handleSubmit = async (values: { text: string }) => {
        setSubmitting(true)
        const success = await onSubmit(values.text)
        setSubmitting(false)

        if (success) {
            form.resetFields()
        }
    }

    return (
        <Form
            form={form}
            onFinish={handleSubmit}
            layout="vertical"
            className="mb-4"
        >
            <Form.Item
                name="text"
                rules={[
                    { required: true, message: 'Comentário não pode estar vazio' },
                    { max: 300, message: 'Comentário deve ter no máximo 300 caracteres' },
                ]}
            >
                <TextArea
                    rows={3}
                    placeholder={placeholder}
                    maxLength={300}
                    showCount
                    autoSize={{ minRows: 3, maxRows: 6 }}
                />
            </Form.Item>

            <Form.Item className="mb-0">
                <Button
                    type="primary"
                    htmlType="submit"
                    icon={<SendOutlined />}
                    loading={submitting || loading}
                    disabled={submitting || loading}
                >
                    Comentar
                </Button>
            </Form.Item>
        </Form>
    )
}

