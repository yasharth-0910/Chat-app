import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import { verifyToken } from '@/lib/auth'

async function getUserFromToken(req: NextRequest) {
    const token = req.headers.get('authorization')?.replace('Bearer ', '')
    if (!token) return null

    const payload = verifyToken(token)
    if (!payload) return null

    return payload.userId
}

export async function GET(req: NextRequest) {
    try {
        const userId = await getUserFromToken(req)

        if (!userId) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
        }

        // Get all chats where user is a member
        const chatMembers = await prisma.chatMember.findMany({
            where: { userId },
            include: {
                chat: {
                    include: {
                        members: {
                            include: {
                                user: {
                                    select: {
                                        id: true,
                                        name: true,
                                        email: true,
                                        avatarUrl: true,
                                    },
                                },
                            },
                        },
                        messages: {
                            orderBy: { createdAt: 'desc' },
                            take: 1,
                            include: {
                                sender: {
                                    select: {
                                        id: true,
                                        name: true,
                                        avatarUrl: true,
                                    },
                                },
                            },
                        },
                    },
                },
            },
        })

        // Map chats and remove the messages array to avoid BigInt serialization issues
        const chats = chatMembers.map((cm) => {
            const lastMessage = cm.chat.messages[0]

            // Destructure to remove messages array
            const { messages, ...chatWithoutMessages } = cm.chat

            return {
                ...chatWithoutMessages,
                lastMessage: lastMessage ? {
                    ...lastMessage,
                    id: lastMessage.id.toString(),
                    replyTo: lastMessage.replyTo?.toString() || null,
                } : null,
                unreadCount: 0,
            }
        })

        // Sort by last message time
        const sortedChats = chats.sort((a, b) => {
            const aTime = a.lastMessage?.createdAt || a.createdAt
            const bTime = b.lastMessage?.createdAt || b.createdAt
            return new Date(bTime).getTime() - new Date(aTime).getTime()
        })

        return NextResponse.json({ chats: sortedChats })
    } catch (error: any) {
        console.error('Get chats error:', error)
        console.error('Error stack:', error.stack)
        return NextResponse.json(
            { error: 'Internal server error', details: error.message },
            { status: 500 }
        )
    }
}

export async function POST(req: NextRequest) {
    try {
        const userId = await getUserFromToken(req)

        if (!userId) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
        }

        const body = await req.json()
        const { type, title, participantIds } = body

        // Check if DM chat already exists between these users
        if (type === 'dm' && participantIds?.length === 1) {
            const existingChat = await prisma.chat.findFirst({
                where: {
                    type: 'dm',
                    members: {
                        every: {
                            userId: {
                                in: [userId, participantIds[0]],
                            },
                        },
                    },
                },
                include: {
                    members: {
                        include: {
                            user: {
                                select: {
                                    id: true,
                                    name: true,
                                    email: true,
                                    avatarUrl: true,
                                },
                            },
                        },
                    },
                },
            })

            if (existingChat && existingChat.members.length === 2) {
                return NextResponse.json({ chat: existingChat })
            }
        }

        // Create chat
        const chat = await prisma.chat.create({
            data: {
                type: type || 'dm',
                title,
                members: {
                    create: [
                        { userId, role: 'admin' },
                        ...(participantIds || []).map((id: string) => ({
                            userId: id,
                            role: 'member',
                        })),
                    ],
                },
            },
            include: {
                members: {
                    include: {
                        user: {
                            select: {
                                id: true,
                                name: true,
                                email: true,
                                avatarUrl: true,
                            },
                        },
                    },
                },
            },
        })

        return NextResponse.json({ chat }, { status: 201 })
    } catch (error: any) {
        console.error('Create chat error:', error)
        console.error('Error stack:', error.stack)
        return NextResponse.json(
            { error: 'Internal server error', details: error.message },
            { status: 500 }
        )
    }
}
