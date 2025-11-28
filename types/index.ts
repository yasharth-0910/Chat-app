// User types
export interface User {
    id: string
    email: string
    name: string | null
    avatarUrl: string | null
    createdAt: Date
}

// Chat types
export interface Chat {
    id: string
    type: 'dm' | 'group' | 'channel'
    title: string | null
    metadata: any
    createdAt: Date
    members?: ChatMember[]
    lastMessage?: Message
    unreadCount?: number
}

export interface ChatMember {
    chatId: string
    userId: string
    role: string
    joinedAt: Date
    user?: User
}

// Message types
export interface Message {
    id: string | bigint
    chatId: string
    senderId: string
    body: string | null
    attachments: Attachment[] | null
    metadata: any
    createdAt: Date
    editedAt: Date | null
    replyTo: string | bigint | null
    sender?: User
    receipts?: ReadReceipt[]
}

export interface Attachment {
    url: string
    mime: string
    size: number
    filename: string
}

export interface ReadReceipt {
    messageId: string | bigint
    userId: string
    readAt: Date
    user?: User
}

// WebSocket event types
export type WSEventType =
    | 'message.create'
    | 'message.created'
    | 'message.update'
    | 'message.updated'
    | 'message.delete'
    | 'message.deleted'
    | 'typing.start'
    | 'typing.stop'
    | 'presence.update'
    | 'read.receipt'

export interface WSEvent<T = any> {
    type: WSEventType
    data: T
}

export interface MessageCreateData {
    clientTempId?: string
    chatId: string
    body: string
    attachments?: Attachment[]
}

export interface MessageCreatedData extends Message {
    clientTempId?: string
}

export interface TypingData {
    chatId: string
    userId: string
    userName: string
}

export interface PresenceData {
    userId: string
    status: 'online' | 'offline' | 'away'
}

export interface ReadReceiptData {
    messageId: string | bigint
    chatId: string
    userId: string
}
