'use client'

import { Layout } from 'antd'
import { ReactNode } from 'react'
import { Navbar } from './Navbar'

const { Content } = Layout

interface MainLayoutProps {
    children: ReactNode
}

export function MainLayout({ children }: MainLayoutProps) {
    return (
        <Layout className="min-h-screen">
            <Navbar />
            <Content className="bg-gray-50">
                <div className="max-w-4xl mx-auto px-4 py-6">
                    {children}
                </div>
            </Content>
        </Layout>
    )
}

