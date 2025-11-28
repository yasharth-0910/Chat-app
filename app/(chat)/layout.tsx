'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { ChatList } from '@/components/chat/ChatList'
import { useSocket } from '@/hooks/useSocket'
import { Chat } from '@/types'

export default function ChatsLayout({
    children,
}: {
    children: React.ReactNode
}) {
    const router = useRouter()
    const [chats, setChats] = useState<Chat[]>([])
    const [loading, setLoading] = useState(true)
    const socket = useSocket()

    useEffect(() => {
        const token = localStorage.getItem('token')
        if (!token) {
            router.push('/login')
            return
        }

        fetchChats()
    }, [router])

    // Refresh chat list when new messages arrive
    useEffect(() => {
        if (!socket.connected) return

        const handleNewMessage = () => {
            fetchChats()
        }

        socket.on('message:created', handleNewMessage)

        return () => {
            socket.off('message:created', handleNewMessage)
        }
    }, [socket.connected])

    const fetchChats = async () => {
        try {
            const token = localStorage.getItem('token')
            const res = await fetch('/api/chats', {
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            })

            if (!res.ok) {
                if (res.status === 401) {
                    localStorage.removeItem('token')
                    localStorage.removeItem('user')
                    router.push('/login')
                    return
                }
                throw new Error('Failed to fetch chats')
            }

            const data = await res.json()
            setChats(data.chats)
        } catch (error) {
            console.error('Error fetching chats:', error)
        } finally {
            setLoading(false)
        }
    }

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
            </div>
        )
    }

    return (
        <div className="flex h-screen bg-gray-100 dark:bg-dark-900">
            {/* Sidebar */}
            <div className="w-80 border-r border-gray-200 dark:border-dark-800 hidden md:block">
                <ChatList chats={chats} />
            </div>

            {/* Main content */}
            <div className="flex-1 flex flex-col">
                {children}
            </div>
        </div>
    )
}
