'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Avatar } from '@/components/ui/Avatar'
import { Button } from '@/components/ui/Button'

interface User {
    id: string
    name: string | null
    email: string
    avatarUrl: string | null
}

export default function NewChatPage() {
    const router = useRouter()
    const [users, setUsers] = useState<User[]>([])
    const [loading, setLoading] = useState(true)
    const [creating, setCreating] = useState<string | null>(null)

    useEffect(() => {
        fetchUsers()
    }, [])

    const fetchUsers = async () => {
        try {
            const token = localStorage.getItem('token')
            const res = await fetch('/api/users', {
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            })

            if (!res.ok) {
                throw new Error('Failed to fetch users')
            }

            const data = await res.json()
            setUsers(data.users)
        } catch (error) {
            console.error('Error fetching users:', error)
        } finally {
            setLoading(false)
        }
    }

    const createChat = async (userId: string) => {
        setCreating(userId)
        try {
            const token = localStorage.getItem('token')

            // Create a DM chat with this user
            const res = await fetch('/api/chats', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({
                    type: 'dm',
                    participantIds: [userId],
                }),
            })

            if (!res.ok) {
                throw new Error('Failed to create chat')
            }

            const data = await res.json()

            // Redirect to the new chat
            router.push(`/chats/${data.chat.id}`)
        } catch (error) {
            console.error('Error creating chat:', error)
            alert('Failed to create chat. Please try again.')
        } finally {
            setCreating(null)
        }
    }

    if (loading) {
        return (
            <div className="flex-1 flex items-center justify-center bg-white dark:bg-dark-900">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
            </div>
        )
    }

    return (
        <div className="flex-1 flex flex-col bg-white dark:bg-dark-900">
            {/* Header */}
            <div className="border-b border-gray-200 dark:border-dark-800 p-4">
                <div className="flex items-center gap-3">
                    <button
                        onClick={() => router.push('/chats')}
                        className="p-2 hover:bg-gray-100 dark:hover:bg-dark-800 rounded-lg transition-colors"
                    >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                        </svg>
                    </button>
                    <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
                        New Chat
                    </h2>
                </div>
            </div>

            {/* Users List */}
            <div className="flex-1 overflow-y-auto">
                {users.length === 0 ? (
                    <div className="flex flex-col items-center justify-center h-full p-8 text-center">
                        <div className="w-16 h-16 rounded-full bg-gray-100 dark:bg-dark-800 flex items-center justify-center mb-4">
                            <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
                            </svg>
                        </div>
                        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">No other users</h3>
                        <p className="text-gray-600 dark:text-gray-400">Create more accounts to start chatting</p>
                    </div>
                ) : (
                    <div className="divide-y divide-gray-200 dark:divide-dark-800">
                        {users.map((user) => (
                            <div
                                key={user.id}
                                className="p-4 flex items-center gap-3 hover:bg-gray-50 dark:hover:bg-dark-800 transition-colors"
                            >
                                <Avatar
                                    src={user.avatarUrl}
                                    name={user.name || user.email}
                                    size="md"
                                />
                                <div className="flex-1 min-w-0">
                                    <h3 className="font-semibold text-gray-900 dark:text-white truncate">
                                        {user.name || 'Unknown'}
                                    </h3>
                                    <p className="text-sm text-gray-600 dark:text-gray-400 truncate">
                                        {user.email}
                                    </p>
                                </div>
                                <Button
                                    onClick={() => createChat(user.id)}
                                    disabled={creating === user.id}
                                    variant="primary"
                                    size="sm"
                                >
                                    {creating === user.id ? (
                                        <span className="flex items-center gap-2">
                                            <svg className="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24">
                                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                            </svg>
                                            Creating...
                                        </span>
                                    ) : (
                                        'Chat'
                                    )}
                                </Button>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    )
}
