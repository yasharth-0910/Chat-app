'use client'

import { Chat } from '@/types'
import { Avatar } from '@/components/ui/Avatar'
import { formatDate } from '@/lib/utils'
import { useRouter } from 'next/navigation'

interface ChatListProps {
    chats: Chat[]
    activeChatId?: string
}

export function ChatList({ chats, activeChatId }: ChatListProps) {
    const router = useRouter()

    const getChatTitle = (chat: Chat) => {
        if (chat.title) return chat.title
        if (chat.type === 'dm' && chat.members) {
            const otherMember = chat.members.find((m) => m.user?.id !== localStorage.getItem('userId'))
            return otherMember?.user?.name || 'Unknown'
        }
        return 'Group Chat'
    }

    const getChatAvatar = (chat: Chat) => {
        if (chat.type === 'dm' && chat.members) {
            const otherMember = chat.members.find((m) => m.user?.id !== localStorage.getItem('userId'))
            return otherMember?.user
        }
        return null
    }

    return (
        <div className="flex flex-col h-full bg-white dark:bg-dark-900">
            {/* Header */}
            <div className="p-4 border-b border-gray-200 dark:border-dark-800">
                <div className="flex items-center justify-between">
                    <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Messages</h1>
                    <button
                        onClick={() => router.push('/chats/new')}
                        className="p-2 hover:bg-gray-100 dark:hover:bg-dark-800 rounded-lg transition-colors"
                        title="New Chat"
                    >
                        <svg className="w-6 h-6 text-gray-700 dark:text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                        </svg>
                    </button>
                </div>
            </div>

            {/* Chat List */}
            <div className="flex-1 overflow-y-auto">
                {chats.length === 0 ? (
                    <div className="flex flex-col items-center justify-center h-full p-8 text-center">
                        <div className="w-16 h-16 rounded-full bg-gray-100 dark:bg-dark-800 flex items-center justify-center mb-4">
                            <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                            </svg>
                        </div>
                        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">No messages yet</h3>
                        <p className="text-gray-600 dark:text-gray-400">Start a conversation to get started</p>
                    </div>
                ) : (
                    <div className="divide-y divide-gray-200 dark:divide-dark-800">
                        {chats.map((chat) => {
                            const chatUser = getChatAvatar(chat)
                            const isActive = chat.id === activeChatId

                            return (
                                <button
                                    key={chat.id}
                                    onClick={() => router.push(`/chats/${chat.id}`)}
                                    className={`w-full p-4 flex items-start gap-3 hover:bg-gray-50 dark:hover:bg-dark-800 transition-colors ${isActive ? 'bg-primary-50 dark:bg-primary-900/20' : ''
                                        }`}
                                >
                                    <Avatar
                                        src={chatUser?.avatarUrl}
                                        name={chatUser?.name || getChatTitle(chat)}
                                        size="md"
                                    />
                                    <div className="flex-1 min-w-0 text-left">
                                        <div className="flex items-center justify-between mb-1">
                                            <h3 className="font-semibold text-gray-900 dark:text-white truncate">
                                                {getChatTitle(chat)}
                                            </h3>
                                            {chat.lastMessage && (
                                                <span className="text-xs text-gray-500 dark:text-gray-400 ml-2 flex-shrink-0">
                                                    {formatDate(chat.lastMessage.createdAt)}
                                                </span>
                                            )}
                                        </div>
                                        {chat.lastMessage && (
                                            <p className="text-sm text-gray-600 dark:text-gray-400 truncate">
                                                {chat.lastMessage.body || 'Attachment'}
                                            </p>
                                        )}
                                        {chat.unreadCount && chat.unreadCount > 0 && (
                                            <div className="mt-1">
                                                <span className="inline-flex items-center justify-center w-5 h-5 text-xs font-bold text-white bg-primary-600 rounded-full">
                                                    {chat.unreadCount}
                                                </span>
                                            </div>
                                        )}
                                    </div>
                                </button>
                            )
                        })}
                    </div>
                )}
            </div>
        </div>
    )
}
