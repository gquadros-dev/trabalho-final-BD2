'use client'

import { useAuth } from '@/hooks/useAuth'
import { Spin } from 'antd'
import { useRouter } from 'next/navigation'
import { useEffect } from 'react'

export default function Home() {
    const router = useRouter()
    const { user, loading } = useAuth()

    useEffect(() => {
        if (!loading) {
            if (user) {
                router.push('/feed')
            } else {
                router.push('/login')
            }
        }
    }, [user, loading, router])

    return (
        <div className="min-h-screen flex items-center justify-center">
            <Spin size="large" />
        </div>
    )
}

