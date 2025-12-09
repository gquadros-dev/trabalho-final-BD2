'use client'

import { App, ConfigProvider } from 'antd'
import 'antd/dist/reset.css'
import ptBR from 'antd/locale/pt_BR'
import { ReactNode } from 'react'

export function AntdProvider({ children }: { children: ReactNode }) {
    return (
        <ConfigProvider
            locale={ptBR}
            theme={{
                token: {
                    colorPrimary: '#1890ff',
                    borderRadius: 6,
                },
            }}
        >
            <App>
                {children}
            </App>
        </ConfigProvider>
    )
}

