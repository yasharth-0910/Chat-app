'use client'

import { useEffect, useRef, useState, useCallback } from 'react'
import { io, Socket } from 'socket.io-client'

export function useSocket() {
    const [connected, setConnected] = useState(false)
    const socketRef = useRef<Socket | null>(null)
    const [isReady, setIsReady] = useState(false)

    useEffect(() => {
        const token = localStorage.getItem('token')
        if (!token) return

        const wsUrl = process.env.NEXT_PUBLIC_WS_URL || 'http://localhost:3001'

        console.log('Connecting to WebSocket:', wsUrl)
        const socket = io(wsUrl, {
            auth: { token },
            autoConnect: true,
            reconnection: true,
            reconnectionDelay: 1000,
            reconnectionAttempts: 5,
        })

        socket.on('connect', () => {
            console.log('✅ WebSocket connected successfully')
            setConnected(true)
            setIsReady(true)
        })

        socket.on('disconnect', () => {
            console.log('❌ WebSocket disconnected')
            setConnected(false)
        })

        socket.on('connect_error', (error) => {
            console.error('WebSocket connection error:', error)
            setConnected(false)
        })

        socket.on('error', (error: any) => {
            console.error('WebSocket error:', error)
        })

        socketRef.current = socket

        return () => {
            console.log('Cleaning up WebSocket connection')
            socket.disconnect()
            setIsReady(false)
        }
    }, [])

    const joinChat = useCallback((chatId: string) => {
        if (socketRef.current?.connected) {
            console.log('Joining chat:', chatId)
            socketRef.current.emit('chat:join', chatId)
        }
    }, [])

    const leaveChat = useCallback((chatId: string) => {
        if (socketRef.current?.connected) {
            console.log('Leaving chat:', chatId)
            socketRef.current.emit('chat:leave', chatId)
        }
    }, [])

    const sendMessage = useCallback((data: {
        chatId: string
        body: string
        clientTempId?: string
    }) => {
        if (socketRef.current?.connected) {
            console.log('Sending message via WebSocket:', data)
            socketRef.current.emit('message:create', data)
        } else {
            console.warn('Socket not connected, cannot send message')
        }
    }, [])

    const startTyping = useCallback((chatId: string) => {
        if (socketRef.current?.connected) {
            socketRef.current.emit('typing:start', { chatId })
        }
    }, [])

    const stopTyping = useCallback((chatId: string) => {
        if (socketRef.current?.connected) {
            socketRef.current.emit('typing:stop', { chatId })
        }
    }, [])

    const on = useCallback((event: string, handler: (...args: any[]) => void) => {
        if (socketRef.current) {
            console.log('Registering listener for:', event)
            socketRef.current.on(event, handler)
        }
    }, [])

    const off = useCallback((event: string, handler?: (...args: any[]) => void) => {
        if (socketRef.current) {
            if (handler) {
                socketRef.current.off(event, handler)
            } else {
                socketRef.current.off(event)
            }
        }
    }, [])

    return {
        socket: socketRef.current,
        connected,
        isReady,
        joinChat,
        leaveChat,
        sendMessage,
        startTyping,
        stopTyping,
        on,
        off,
    }
}
