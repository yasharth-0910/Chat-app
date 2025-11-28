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

        // Get all users except the current user
        const users = await prisma.user.findMany({
            where: {
                id: {
                    not: userId,
                },
            },
            select: {
                id: true,
                name: true,
                email: true,
                avatarUrl: true,
                createdAt: true,
            },
            orderBy: {
                name: 'asc',
            },
        })

        return NextResponse.json({ users })
    } catch (error) {
        console.error('Get users error:', error)
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        )
    }
}
