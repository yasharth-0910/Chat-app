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

export async function GET(
    req: NextRequest,
    { params }: { params: { id: string } }
) {
    try {
        const userId = await getUserFromToken(req)

        if (!userId) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
        }

        const chatId = params.id
        const { searchParams } = new URL(req.url)
        const cursor = searchParams.get('cursor')
        const limit = parseInt(searchParams.get('limit') || '50')

        const membership = await prisma.chatMember.findUnique({
            where: {
                chatId_userId: {
                    chatId,
                    userId,
                },
            },
        })

        if (!membership) {
            return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
        }

        const messages = await prisma.message.findMany({
            where: {
                chatId,
                ...(cursor ? { id: { lt: BigInt(cursor) } } : {}),
            },
            orderBy: { createdAt: 'desc' },
            take: limit,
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

        const messageIds = messages.map((m) => m.id)
        if (messageIds.length > 0) {
            await prisma.readReceipt.createMany({
                data: messageIds.map((msgId) => ({
                    messageId: msgId,
                    userId,
                })),
                skipDuplicates: true,
            })
        }

        // Properly serialize messages with attachments
        const serializedMessages = messages.map((msg) => ({
            ...msg,
            id: msg.id.toString(),
            replyTo: msg.replyTo?.toString() || null,
            attachments: msg.attachments, // Prisma already returns JSON as parsed object
        }))

        console.log('Fetched messages with attachments:', serializedMessages.map(m => ({ id: m.id, hasAttachments: !!m.attachments, attachments: m.attachments })))

        return NextResponse.json({
            messages: serializedMessages,
            nextCursor: messages.length === limit ? messages[messages.length - 1].id.toString() : null,
        })
    } catch (error: any) {
        console.error('Get messages error:', error)
        console.error('Error stack:', error.stack)
        return NextResponse.json(
            { error: 'Internal server error', details: error.message },
            { status: 500 }
        )
    }
}

export async function POST(
    req: NextRequest,
    { params }: { params: { id: string } }
) {
    try {
        const userId = await getUserFromToken(req)

        if (!userId) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
        }

        const chatId = params.id
        const body = await req.json()
        const { body: messageBody, attachments } = body

        console.log('Creating message with attachments:', attachments)

        const membership = await prisma.chatMember.findUnique({
            where: {
                chatId_userId: {
                    chatId,
                    userId,
                },
            },
        })

        if (!membership) {
            return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
        }

        const message = await prisma.message.create({
            data: {
                chatId,
                senderId: userId,
                body: messageBody || null,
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

        await prisma.readReceipt.create({
            data: {
                messageId: message.id,
                userId,
            },
        })

        const serializedMessage = {
            ...message,
            id: message.id.toString(),
            replyTo: message.replyTo?.toString() || null,
            attachments: message.attachments, // Prisma already returns JSON as parsed object
        }

        console.log('Created message:', serializedMessage)

        return NextResponse.json({ message: serializedMessage }, { status: 201 })
    } catch (error: any) {
        console.error('Create message error:', error)
        console.error('Error stack:', error.stack)
        return NextResponse.json(
            { error: 'Internal server error', details: error.message },
            { status: 500 }
        )
    }
}
