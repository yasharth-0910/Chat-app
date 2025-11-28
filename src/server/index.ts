import 'dotenv/config'
import { Server } from 'socket.io'
import { createServer } from 'http'
import { verifyToken } from '../../lib/auth'
import { prisma } from '../../lib/db'

console.log('🔧 Environment check:')
console.log('JWT_SECRET exists:', !!process.env.JWT_SECRET)
console.log('DATABASE_URL exists:', !!process.env.DATABASE_URL)

const httpServer = createServer()
const io = new Server(httpServer, {
    cors: {
        origin: process.env.NEXTAUTH_URL || 'http://localhost:3000',
        credentials: true,
    },
})

// Authentication middleware
io.use((socket, next) => {
    try {
        const token = socket.handshake.auth.token
        console.log('🔐 WebSocket auth attempt, token present:', !!token)

        if (!token) {
            console.error('❌ No token provided')
            return next(new Error('Authentication error: No token'))
        }

        const payload = verifyToken(token)
        console.log('🔑 Token verification result:', payload ? `valid (userId: ${payload.userId})` : 'invalid')

        if (!payload) {
            console.error('❌ Token verification failed')
            return next(new Error('Invalid token'))
        }

        socket.data.userId = payload.userId
        console.log('✅ User authenticated:', payload.userId)
        next()
    } catch (error) {
        console.error('❌ Authentication exception:', error)
        next(new Error('Authentication failed'))
    }
})

// Connection handler
io.on('connection', (socket) => {
    console.log(`✅ User connected: ${socket.data.userId}`)

    socket.join(`user:${socket.data.userId}`)

    socket.on('chat:join', async (chatId: string) => {
        try {
            console.log(`📥 User ${socket.data.userId} joining chat ${chatId}`)

            const membership = await prisma.chatMember.findUnique({
                where: {
                    chatId_userId: {
                        chatId,
                        userId: socket.data.userId,
                    },
                },
            })

            if (membership) {
                socket.join(`chat:${chatId}`)
                console.log(`✅ User ${socket.data.userId} joined chat ${chatId}`)
            } else {
                console.log(`❌ User ${socket.data.userId} is not a member of chat ${chatId}`)
            }
        } catch (error) {
            console.error('Error joining chat:', error)
        }
    })

    socket.on('chat:leave', (chatId: string) => {
        socket.leave(`chat:${chatId}`)
        console.log(`👋 User ${socket.data.userId} left chat ${chatId}`)
    })

    socket.on('message:create', async (data: any) => {
        try {
            const { chatId, body, attachments, clientTempId } = data
            console.log(`📨 Creating message in chat ${chatId} from user ${socket.data.userId}`)

            const membership = await prisma.chatMember.findUnique({
                where: {
                    chatId_userId: {
                        chatId,
                        userId: socket.data.userId,
                    },
                },
            })

            if (!membership) {
                console.error(`❌ User ${socket.data.userId} not a member of chat ${chatId}`)
                socket.emit('error', { message: 'Not a member of this chat' })
                return
            }

            const message = await prisma.message.create({
                data: {
                    chatId,
                    senderId: socket.data.userId,
                    body: body || null,
                    attachments: attachments || null,
                },
                include: {
                    sender: {
                        select: {
                            id: true,
                            name: true,
                            avatarUrl: true,
                        },
                    },
                },
            })

            console.log(`✅ Message created with ID: ${message.id}`)

            const messageData = {
                ...message,
                id: message.id.toString(),
                replyTo: message.replyTo?.toString() || null,
                clientTempId,
            }

            io.to(`chat:${chatId}`).emit('message:created', messageData)
            console.log(`📤 Message broadcast to chat:${chatId}`)
        } catch (error) {
            console.error('❌ Error creating message:', error)
            socket.emit('error', { message: 'Failed to send message' })
        }
    })

    socket.on('typing:start', async (data: { chatId: string }) => {
        try {
            const user = await prisma.user.findUnique({
                where: { id: socket.data.userId },
                select: { name: true },
            })

            socket.to(`chat:${data.chatId}`).emit('typing:start', {
                chatId: data.chatId,
                userId: socket.data.userId,
                userName: user?.name || 'Unknown',
            })
        } catch (error) {
            console.error('Error handling typing indicator:', error)
        }
    })

    socket.on('typing:stop', (data: { chatId: string }) => {
        socket.to(`chat:${data.chatId}`).emit('typing:stop', {
            chatId: data.chatId,
            userId: socket.data.userId,
        })
    })

    socket.on('presence:update', (status: 'online' | 'away' | 'offline') => {
        io.emit('presence:update', {
            userId: socket.data.userId,
            status,
        })
    })

    socket.on('disconnect', () => {
        console.log(`👋 User disconnected: ${socket.data.userId}`)
        io.emit('presence:update', {
            userId: socket.data.userId,
            status: 'offline',
        })
    })
})

const PORT = process.env.WS_PORT || 3001

httpServer.listen(PORT, () => {
    console.log(`🚀 WebSocket server running on port ${PORT}`)
    console.log(`📡 Accepting connections from: ${process.env.NEXTAUTH_URL || 'http://localhost:3000'}`)
})
