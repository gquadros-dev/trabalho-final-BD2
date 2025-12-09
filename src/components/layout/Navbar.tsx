'use client'

import { useAuth } from '@/hooks/useAuth'
import { useNotifications } from '@/hooks/useNotifications'
import { BellOutlined, HomeOutlined, LogoutOutlined, SearchOutlined, UserOutlined } from '@ant-design/icons'
import { Avatar, Badge, Button, Dropdown, Layout, Menu } from 'antd'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'

const { Header } = Layout

export function Navbar() {
    const router = useRouter()
    const pathname = usePathname()
    const { user, token, logout } = useAuth()
    const { unreadCount } = useNotifications(token)

    // Se não estiver autenticado, não mostra navbar
    if (!user || !token) {
        return null
    }

    const menuItems = [
        {
            key: '/feed',
            icon: <HomeOutlined />,
            label: <Link href="/feed">Feed</Link>,
        },
        {
            key: '/search',
            icon: <SearchOutlined />,
            label: <Link href="/search">Buscar</Link>,
        },
    ]

    const userMenuItems = [
        {
            key: 'profile',
            icon: <UserOutlined />,
            label: <Link href={`/profile/${user.username}`}>Meu Perfil</Link>,
        },
        {
            key: 'logout',
            icon: <LogoutOutlined />,
            label: 'Sair',
            danger: true,
        },
    ]

    const handleMenuClick = ({ key }: { key: string }) => {
        if (key === 'logout') {
            logout()
            router.push('/login')
        }
    }

    return (
        <Header className="bg-white shadow-sm sticky top-0 z-50 px-4">
            <div className="max-w-7xl mx-auto flex items-center justify-between h-full">
                {/* Logo */}
                <Link href="/feed" className="text-xl font-bold text-blue-600">
                    SocialGraph
                </Link>

                {/* Menu Principal */}
                <Menu
                    mode="horizontal"
                    selectedKeys={[pathname]}
                    items={menuItems}
                    className="flex-1 justify-center border-0"
                />

                {/* Ações do Usuário */}
                <div className="flex items-center gap-4">
                    {/* Notificações */}
                    <Link href="/notifications">
                        <Badge count={unreadCount} size="small">
                            <Button
                                type="text"
                                icon={<BellOutlined style={{ fontSize: '20px' }} />}
                                shape="circle"
                            />
                        </Badge>
                    </Link>

                    {/* Avatar e Menu do Usuário */}
                    <Dropdown
                        menu={{
                            items: userMenuItems,
                            onClick: handleMenuClick,
                        }}
                        placement="bottomRight"
                    >
                        <div className="cursor-pointer flex items-center gap-2">
                            <Avatar
                                src={user.avatar}
                                icon={<UserOutlined />}
                            />
                            <span className="hidden md:inline">{user.username}</span>
                        </div>
                    </Dropdown>
                </div>
            </div>
        </Header>
    )
}

