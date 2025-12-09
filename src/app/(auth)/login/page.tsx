'use client'

import { useAuth } from '@/hooks/useAuth'
import { LoginDTO } from '@/lib/dtos/auth.dto'
import { LockOutlined, UserOutlined } from '@ant-design/icons'
import { Button, Card, Form, Input, Typography } from 'antd'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useState } from 'react'

const { Title, Text } = Typography

export default function LoginPage() {
    const router = useRouter()
    const { login } = useAuth()
    const [loading, setLoading] = useState(false)

    const onFinish = async (values: LoginDTO) => {
        setLoading(true)
        const success = await login(values)
        setLoading(false)

        if (success) {
            router.push('/feed')
        }
    }

    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
            <Card className="w-full max-w-md shadow-lg">
                <div className="text-center mb-6">
                    <Title level={2}>SocialGraph</Title>
                    <Text type="secondary">Faça login na sua conta</Text>
                </div>

                <Form
                    name="login"
                    onFinish={onFinish}
                    layout="vertical"
                    size="large"
                    autoComplete="off"
                >
                    <Form.Item
                        name="email"
                        rules={[
                            { required: true, message: 'Email é obrigatório' },
                            { type: 'email', message: 'Email inválido' },
                        ]}
                    >
                        <Input
                            prefix={<UserOutlined />}
                            placeholder="Email"
                        />
                    </Form.Item>

                    <Form.Item
                        name="password"
                        rules={[
                            { required: true, message: 'Senha é obrigatória' },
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
                            Entrar
                        </Button>
                    </Form.Item>
                </Form>

                <div className="text-center mt-4">
                    <Text type="secondary">
                        Não tem uma conta?{' '}
                        <Link href="/register" className="text-blue-500 hover:underline">
                            Cadastre-se
                        </Link>
                    </Text>
                </div>
            </Card>
        </div>
    )
}

