'use client'

import { MainLayout } from '@/components/layout/MainLayout'
import { UserCard } from '@/components/user/UserCard'
import { useSearch } from '@/hooks/useSearch'
import { SearchOutlined } from '@ant-design/icons'
import { Empty, Input, Spin } from 'antd'
import { useState } from 'react'

export default function SearchPage() {
    const [query, setQuery] = useState('')
    const { users, loading, search, clear } = useSearch()

    const handleSearch = (value: string) => {
        setQuery(value)
        if (value.trim()) {
            search(value)
        } else {
            clear()
        }
    }

    return (
        <MainLayout>
            <div className="max-w-2xl mx-auto">
                <div className="mb-6">
                    <Input
                        size="large"
                        placeholder="Buscar usuários..."
                        prefix={<SearchOutlined />}
                        value={query}
                        onChange={(e) => handleSearch(e.target.value)}
                        allowClear
                    />
                </div>

                {loading ? (
                    <div className="text-center py-12">
                        <Spin size="large" />
                        <p className="mt-4 text-gray-500">Buscando...</p>
                    </div>
                ) : query.trim() && users.length === 0 ? (
                    <Empty
                        description="Nenhum usuário encontrado"
                        image={Empty.PRESENTED_IMAGE_SIMPLE}
                    />
                ) : query.trim() ? (
                    <div>
                        <h2 className="text-xl font-bold mb-4">
                            {users.length} {users.length === 1 ? 'resultado' : 'resultados'}
                        </h2>
                        {users.map((user) => (
                            <UserCard
                                key={user.id}
                                user={user}
                                onFollowChange={() => search(query)}
                            />
                        ))}
                    </div>
                ) : (
                    <Empty
                        description="Digite um nome de usuário para buscar"
                        image={Empty.PRESENTED_IMAGE_SIMPLE}
                    />
                )}
            </div>
        </MainLayout>
    )
}

