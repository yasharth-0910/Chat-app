'use client'

import { Message } from '@/types'
import { Avatar } from '@/components/ui/Avatar'
import { formatTime } from '@/lib/utils'
import { useEffect, useRef, useState } from 'react'

interface MessageListProps {
    messages: Message[]
    currentUserId: string
}

export function MessageList({ messages, currentUserId }: MessageListProps) {
    const bottomRef = useRef<HTMLDivElement>(null)
    const containerRef = useRef<HTMLDivElement>(null)
    const [lightboxImage, setLightboxImage] = useState<string | null>(null)

    useEffect(() => {
        if (bottomRef.current) {
            bottomRef.current.scrollIntoView({ behavior: 'smooth' })
        }
    }, [messages])

    const groupMessagesByDate = (messages: Message[]) => {
        const groups: { [key: string]: Message[] } = {}

        messages.forEach((message) => {
            const date = new Date(message.createdAt).toDateString()
            if (!groups[date]) {
                groups[date] = []
            }
            groups[date].push(message)
        })

        return groups
    }

    const groupedMessages = groupMessagesByDate(messages)

    const renderAttachment = (attachment: any, messageId: string | bigint) => {
        if (attachment.type.startsWith('image/')) {
            return (
                <div key={`${messageId}-${attachment.url}`} className="mt-2">
                    <img
                        src={attachment.url}
                        alt={attachment.filename}
                        className="max-w-sm rounded-lg cursor-pointer hover:opacity-90 transition-opacity"
                        onClick={() => setLightboxImage(attachment.url)}
                        loading="lazy"
                    />
                </div>
            )
        } else if (attachment.type.startsWith('video/')) {
            return (
                <div key={`${messageId}-${attachment.url}`} className="mt-2">
                    <video
                        src={attachment.url}
                        controls
                        className="max-w-sm rounded-lg"
                        preload="metadata"
                    />
                </div>
            )
        }
        return null
    }

    if (messages.length === 0) {
        return (
            <div className="flex-1 flex items-center justify-center p-8">
                <div className="text-center">
                    <div className="w-20 h-20 rounded-full bg-gradient-to-br from-primary-100 to-primary-200 dark:from-primary-900/30 dark:to-primary-800/30 flex items-center justify-center mx-auto mb-4">
                        <svg className="w-10 h-10 text-primary-600 dark:text-primary-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                        </svg>
                    </div>
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">No messages yet</h3>
                    <p className="text-gray-600 dark:text-gray-400">Send a message to start the conversation</p>
                </div>
            </div>
        )
    }

    return (
        <>
            <div ref={containerRef} className="flex-1 overflow-y-auto p-4 space-y-4 scrollbar-hide">
                {Object.entries(groupedMessages).map(([date, msgs]) => (
                    <div key={date}>
                        {/* Date separator */}
                        <div className="flex items-center justify-center my-6">
                            <div className="bg-white dark:bg-dark-800 px-4 py-1.5 rounded-full text-xs font-medium text-gray-600 dark:text-gray-400 shadow-sm border border-gray-200 dark:border-dark-700">
                                {new Date(date).toLocaleDateString('en-US', {
                                    weekday: 'short',
                                    month: 'short',
                                    day: 'numeric',
                                })}
                            </div>
                        </div>

                        {/* Messages */}
                        {msgs.map((message, index) => {
                            const isOwn = message.senderId === currentUserId
                            const showAvatar = !isOwn && (index === 0 || msgs[index - 1].senderId !== message.senderId)
                            const isFirstInGroup = index === 0 || msgs[index - 1].senderId !== message.senderId
                            const isLastInGroup = index === msgs.length - 1 || msgs[index + 1]?.senderId !== message.senderId

                            // Debug logging
                            console.log('Message:', message.id, 'Has attachments:', !!message.attachments, 'Attachments:', message.attachments)

                            return (
                                <div
                                    key={message.id.toString()}
                                    className={`flex items-end gap-2 mb-1 ${isOwn ? 'flex-row-reverse' : 'flex-row'} ${isLastInGroup ? 'mb-4' : ''
                                        } animate-fade-in`}
                                >
                                    {/* Avatar */}
                                    <div className="flex-shrink-0 w-8">
                                        {showAvatar && !isOwn && (
                                            <Avatar
                                                src={message.sender?.avatarUrl}
                                                name={message.sender?.name || 'User'}
                                                size="sm"
                                            />
                                        )}
                                    </div>

                                    {/* Message bubble */}
                                    <div
                                        className={`max-w-[70%] group ${isOwn
                                                ? 'bg-gradient-to-br from-primary-600 to-primary-700 text-white shadow-lg shadow-primary-500/30'
                                                : 'bg-white dark:bg-dark-800 text-gray-900 dark:text-white shadow-md border border-gray-200 dark:border-dark-700'
                                            } ${isFirstInGroup && isLastInGroup
                                                ? 'rounded-2xl'
                                                : isFirstInGroup
                                                    ? isOwn
                                                        ? 'rounded-2xl rounded-br-md'
                                                        : 'rounded-2xl rounded-bl-md'
                                                    : isLastInGroup
                                                        ? isOwn
                                                            ? 'rounded-2xl rounded-tr-md'
                                                            : 'rounded-2xl rounded-tl-md'
                                                        : isOwn
                                                            ? 'rounded-2xl rounded-r-md'
                                                            : 'rounded-2xl rounded-l-md'
                                            } px-4 py-2.5 transition-all hover:scale-[1.02]`}
                                    >
                                        {!isOwn && showAvatar && (
                                            <div className="text-xs font-semibold mb-1 text-primary-600 dark:text-primary-400">
                                                {message.sender?.name}
                                            </div>
                                        )}

                                        {/* Message text */}
                                        {message.body && (
                                            <p className="text-sm whitespace-pre-wrap break-words leading-relaxed">{message.body}</p>
                                        )}

                                        {/* Attachments */}
                                        {message.attachments && Array.isArray(message.attachments) && message.attachments.length > 0 && (
                                            <div className="space-y-2">
                                                {message.attachments.map((attachment: any, idx: number) => (
                                                    <div key={idx}>
                                                        {renderAttachment(attachment, message.id)}
                                                    </div>
                                                ))}
                                            </div>
                                        )}

                                        <div
                                            className={`text-[10px] mt-1.5 flex items-center gap-1 ${isOwn ? 'text-primary-100' : 'text-gray-500 dark:text-gray-400'
                                                }`}
                                        >
                                            <span>{formatTime(message.createdAt)}</span>
                                            {message.editedAt && <span>• edited</span>}
                                        </div>
                                    </div>
                                </div>
                            )
                        })}
                    </div>
                ))}
                <div ref={bottomRef} />
            </div>

            {/* Image lightbox */}
            {lightboxImage && (
                <div
                    className="fixed inset-0 bg-black/90 z-50 flex items-center justify-center p-4"
                    onClick={() => setLightboxImage(null)}
                >
                    <button
                        onClick={() => setLightboxImage(null)}
                        className="absolute top-4 right-4 text-white hover:text-gray-300 transition-colors"
                    >
                        <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </button>
                    <img
                        src={lightboxImage}
                        alt="Full size"
                        className="max-w-full max-h-full object-contain"
                        onClick={(e) => e.stopPropagation()}
                    />
                </div>
            )}
        </>
    )
}
