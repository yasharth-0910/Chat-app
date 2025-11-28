'use client'

import { useEffect, useState, useCallback, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { MessageList } from '@/components/chat/MessageList'
import { MessageInput } from '@/components/chat/MessageInput'
import { TypingIndicator } from '@/components/chat/TypingIndicator'
import { useSocket } from '@/hooks/useSocket'
import { Message } from '@/types'

export default function ChatPage({ params }: { params: { id: string } }) {
    const router = useRouter()
    const [messages, setMessages] = useState<Message[]>([])
    const [loading, setLoading] = useState(true)
    const [sending, setSending] = useState(false)
    const [typingUsers, setTypingUsers] = useState<string[]>([])
    const [currentUserId, setCurrentUserId] = useState('')
    const [chatTitle, setChatTitle] = useState('Chat')
    const typingTimeoutRef = useRef<NodeJS.Timeout>()

    const socket = useSocket()

    useEffect(() => {
        const token = localStorage.getItem('token')
        const user = localStorage.getItem('user')

        if (!token) {
            router.push('/login')
            return
        }

        if (user) {
            const userData = JSON.parse(user)
            setCurrentUserId(userData.id)
        }

        fetchMessages()
        fetchChatDetails()
    }, [params.id, router])

    // WebSocket integration
    useEffect(() => {
        if (!socket.isReady || !params.id || !currentUserId) {
            console.log('Socket not ready yet:', { isReady: socket.isReady, chatId: params.id, userId: currentUserId })
            return
        }

        console.log('Setting up WebSocket listeners for chat:', params.id)

        socket.joinChat(params.id)

        const handleNewMessage = (message: any) => {
            console.log('📨 Received new message:', message)
            if (message.chatId === params.id) {
                setMessages((prev) => {
                    if (prev.some(m => m.id === message.id)) {
                        return prev
                    }
                    return [...prev, message]
                })

                if (message.senderId !== currentUserId && 'Notification' in window) {
                    if (Notification.permission === 'granted') {
                        new Notification(message.sender?.name || 'New message', {
                            body: message.body || 'Sent an attachment',
                            icon: message.sender?.avatarUrl || undefined,
                        })
                    }
                }
            }
        }

        const handleTypingStart = (data: { chatId: string; userId: string; userName: string }) => {
            console.log('⌨️ User started typing:', data)
            if (data.chatId === params.id && data.userId !== currentUserId) {
                setTypingUsers((prev) => {
                    if (prev.includes(data.userName)) return prev
                    return [...prev, data.userName]
                })
            }
        }

        const handleTypingStop = (data: { chatId: string; userId: string }) => {
            console.log('⌨️ User stopped typing:', data)
            if (data.chatId === params.id && data.userId !== currentUserId) {
                setTypingUsers((prev) => prev.slice(0, -1))
            }
        }

        socket.on('message:created', handleNewMessage)
        socket.on('typing:start', handleTypingStart)
        socket.on('typing:stop', handleTypingStop)

        return () => {
            console.log('Cleaning up WebSocket listeners for chat:', params.id)
            socket.off('message:created', handleNewMessage)
            socket.off('typing:start', handleTypingStart)
            socket.off('typing:stop', handleTypingStop)
            socket.leaveChat(params.id)
        }
    }, [socket.isReady, params.id, currentUserId, socket])

    useEffect(() => {
        if ('Notification' in window && Notification.permission === 'default') {
            Notification.requestPermission().then(permission => {
                console.log('Notification permission:', permission)
            })
        }
    }, [])

    const fetchMessages = async () => {
        try {
            const token = localStorage.getItem('token')
            const res = await fetch(`/api/chats/${params.id}/messages`, {
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            })

            if (!res.ok) {
                throw new Error('Failed to fetch messages')
            }

            const data = await res.json()
            setMessages(data.messages.reverse())
        } catch (error) {
            console.error('Error fetching messages:', error)
        } finally {
            setLoading(false)
        }
    }

    const fetchChatDetails = async () => {
        try {
            const token = localStorage.getItem('token')
            const res = await fetch(`/api/chats`, {
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            })

            if (res.ok) {
                const data = await res.json()
                const chat = data.chats.find((c: any) => c.id === params.id)
                if (chat) {
                    if (chat.title) {
                        setChatTitle(chat.title)
                    } else if (chat.type === 'dm' && chat.members) {
                        const otherMember = chat.members.find((m: any) => m.user?.id !== currentUserId)
                        setChatTitle(otherMember?.user?.name || 'Unknown')
                    }
                }
            }
        } catch (error) {
            console.error('Error fetching chat details:', error)
        }
    }

    const handleSendMessage = async (body: string, attachments?: any[]) => {
        if (!socket.connected) {
            console.log('Socket not connected, using HTTP fallback')
            setSending(true)
            try {
                const token = localStorage.getItem('token')
                const res = await fetch(`/api/chats/${params.id}/messages`, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        Authorization: `Bearer ${token}`,
                    },
                    body: JSON.stringify({ body, attachments }),
                })

                if (!res.ok) {
                    throw new Error('Failed to send message')
                }

                const data = await res.json()
                setMessages((prev) => [...prev, data.message])
            } catch (error) {
                console.error('Error sending message:', error)
                alert('Failed to send message')
            } finally {
                setSending(false)
            }
        } else {
            console.log('Sending message via WebSocket')
            const clientTempId = `temp-${Date.now()}`
            socket.sendMessage({
                chatId: params.id,
                body,
                attachments,
                clientTempId,
            })
        }
    }

    const handleTyping = useCallback(() => {
        if (!socket.connected) return

        socket.startTyping(params.id)

        if (typingTimeoutRef.current) {
            clearTimeout(typingTimeoutRef.current)
        }

        typingTimeoutRef.current = setTimeout(() => {
            socket.stopTyping(params.id)
        }, 1000)
    }, [socket, params.id])

    if (loading) {
        return (
            <div className="flex-1 flex items-center justify-center bg-gradient-to-br from-gray-50 to-gray-100 dark:from-dark-900 dark:to-dark-800">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto mb-4"></div>
                    <p className="text-gray-600 dark:text-gray-400">Loading messages...</p>
                </div>
            </div>
        )
    }

    return (
        <div className="flex-1 flex flex-col bg-gradient-to-br from-gray-50 to-gray-100 dark:from-dark-900 dark:to-dark-800">
            {/* Header */}
            <div className="bg-white dark:bg-dark-800 border-b border-gray-200 dark:border-dark-700 p-4 shadow-sm">
                <div className="flex items-center gap-3">
                    <button
                        onClick={() => router.push('/chats')}
                        className="md:hidden p-2 hover:bg-gray-100 dark:hover:bg-dark-700 rounded-lg transition-colors"
                    >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                        </svg>
                    </button>
                    <div className="flex-1">
                        <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
                            {chatTitle}
                        </h2>
                        <div className="flex items-center gap-2 mt-0.5">
                            {socket.connected ? (
                                <div className="flex items-center gap-1.5">
                                    <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
                                    <span className="text-xs text-green-600 dark:text-green-400 font-medium">Connected</span>
                                </div>
                            ) : (
                                <div className="flex items-center gap-1.5">
                                    <span className="w-2 h-2 bg-gray-400 rounded-full"></span>
                                    <span className="text-xs text-gray-500 dark:text-gray-400">Connecting...</span>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            {/* Messages */}
            <MessageList messages={messages} currentUserId={currentUserId} />

            {/* Typing indicator */}
            <TypingIndicator users={typingUsers} />

            {/* Input */}
            <MessageInput
                onSend={handleSendMessage}
                onTyping={handleTyping}
                disabled={sending}
            />
        </div>
    )
}
