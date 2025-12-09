'use client'

import dynamic from 'next/dynamic'
import { useEffect, useState } from 'react'
import 'swagger-ui-react/swagger-ui.css'

// Importa SwaggerUI apenas no cliente
const SwaggerUI = dynamic(() => import('swagger-ui-react'), { ssr: false })

export default function ApiDocsPage() {
    const [spec, setSpec] = useState<any>(null)
    const [error, setError] = useState<string | null>(null)

    useEffect(() => {
        fetch('/api/swagger.json')
            .then(res => {
                if (!res.ok) {
                    throw new Error(`HTTP error! status: ${res.status}`)
                }
                return res.json()
            })
            .then(data => {
                setSpec(data)
            })
            .catch(err => {
                console.error('Erro ao carregar spec:', err)
                setError(err.message)
            })
    }, [])

    if (error) {
        return (
            <div className="flex items-center justify-center min-h-screen bg-gray-50">
                <div className="text-center">
                    <h1 className="text-2xl font-bold text-red-600 mb-4">Erro ao carregar documentação</h1>
                    <p className="text-gray-600">{error}</p>
                    <p className="text-sm text-gray-500 mt-4">Verifique se o servidor está rodando</p>
                </div>
            </div>
        )
    }

    if (!spec) {
        return (
            <div className="flex items-center justify-center min-h-screen bg-gray-50">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
                    <p className="mt-4 text-gray-600">Carregando documentação...</p>
                </div>
            </div>
        )
    }

    return (
        <div className="min-h-screen bg-white">
            <SwaggerUI
                spec={spec}
                deepLinking={true}
                displayOperationId={false}
                defaultModelsExpandDepth={1}
                defaultModelExpandDepth={1}
            />
        </div>
    )
}

