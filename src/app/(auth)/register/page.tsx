'use client'

import { useAuth } from '@/hooks/useAuth'
import { RegisterDTO } from '@/lib/dtos/auth.dto'
import { LockOutlined, MailOutlined, UserOutlined } from '@ant-design/icons'
import { Button, Card, Form, Input, Typography } from 'antd'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useState } from 'react'

const { Title, Text } = Typography

export default function RegisterPage() {
    const router = useRouter()
    const { register } = useAuth()
    const [loading, setLoading] = useState(false)

    const onFinish = async (values: RegisterDTO) => {
        setLoading(true)
        const success = await register(values)
        setLoading(false)

        if (success) {
            router.push('/feed')
        }
    }

    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
            <Card className="w-full max-w-md shadow-lg">
                <div className="text-center mb-6">
                    <Title level={2}>Criar Conta</Title>
                    <Text type="secondary">Cadastre-se no SocialGraph</Text>
                </div>

                <Form
                    name="register"
                    onFinish={onFinish}
                    layout="vertical"
                    size="large"
                    autoComplete="off"
                >
                    <Form.Item
                        name="username"
                        rules={[
                            { required: true, message: 'Username é obrigatório' },
                            { min: 3, message: 'Username deve ter no mínimo 3 caracteres' },
                            { max: 30, message: 'Username deve ter no máximo 30 caracteres' },
                            { pattern: /^[a-zA-Z0-9_]+$/, message: 'Username pode conter apenas letras, números e underscore' },
                        ]}
                    >
                        <Input
                            prefix={<UserOutlined />}
                            placeholder="Username"
                        />
                    </Form.Item>

                    <Form.Item
                        name="email"
                        rules={[
                            { required: true, message: 'Email é obrigatório' },
                            { type: 'email', message: 'Email inválido' },
                        ]}
                    >
                        <Input
                            prefix={<MailOutlined />}
                            placeholder="Email"
                        />
                    </Form.Item>

                    <Form.Item
                        name="password"
                        rules={[
                            { required: true, message: 'Senha é obrigatória' },
                            { min: 6, message: 'Senha deve ter no mínimo 6 caracteres' },
                        ]}
                    >
                        <Input.Password
                            prefix={<LockOutlined />}
                            placeholder="Senha"
                        />
                    </Form.Item>

                    <Form.Item>
                        <Button
                            type="primary"
                            htmlType="submit"
                            block
                            loading={loading}
                        >
                            Criar Conta
                        </Button>
                    </Form.Item>
                </Form>

                <div className="text-center mt-4">
                    <Text type="secondary">
                        Já tem uma conta?{' '}
                        <Link href="/login" className="text-blue-500 hover:underline">
                            Faça login
                        </Link>
                    </Text>
                </div>
            </Card>
        </div>
    )
}

