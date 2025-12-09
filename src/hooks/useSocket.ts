'use client'

import { useEffect, useRef, useState } from 'react'
import { io, Socket } from 'socket.io-client'

const SOCKET_URL = process.env.NEXT_PUBLIC_SOCKET_URL || 'http://localhost:3000'

interface UseSocketReturn {
    socket: Socket | null
    connected: boolean
    connect: () => void
    disconnect: () => void
}

export function useSocket(token: string | null): UseSocketReturn {
    const [socket, setSocket] = useState<Socket | null>(null)
    const [connected, setConnected] = useState(false)
    const socketRef = useRef<Socket | null>(null)

    const connect = () => {
        if (!token || socketRef.current?.connected) return

        // Desconecta socket anterior se existir
        if (socketRef.current) {
            socketRef.current.disconnect()
        }

        const newSocket = io(SOCKET_URL, {
            auth: {
                token,
            },
            path: '/api/socket',
            transports: ['websocket', 'polling'],
        })

        newSocket.on('connect', () => {
            console.log('✅ Conectado ao WebSocket')
            setConnected(true)
        })

        newSocket.on('disconnect', () => {
            console.log('❌ Desconectado do WebSocket')
            setConnected(false)
        })

        newSocket.on('connect_error', (error) => {
            console.error('Erro ao conectar WebSocket:', error)
            setConnected(false)
        })

        newSocket.on('authenticated', (data) => {
            console.log('Autenticado no WebSocket:', data)
        })

        socketRef.current = newSocket
        setSocket(newSocket)
    }

    const disconnect = () => {
        if (socketRef.current) {
            socketRef.current.disconnect()
            socketRef.current = null
            setSocket(null)
            setConnected(false)
        }
    }

    // Conecta quando token estiver disponível
    useEffect(() => {
        if (token) {
            connect()
        }

        return () => {
            disconnect()
        }
    }, [token])

    return {
        socket,
        connected,
        connect,
        disconnect,
    }
}

