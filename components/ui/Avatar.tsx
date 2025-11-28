import * as React from 'react'
import { cn, getInitials } from '@/lib/utils'

interface AvatarProps {
    src?: string | null
    alt?: string
    name?: string | null
    size?: 'sm' | 'md' | 'lg' | 'xl'
    className?: string
    online?: boolean
}

export function Avatar({
    src,
    alt,
    name,
    size = 'md',
    className,
    online
}: AvatarProps) {
    const sizeClasses = {
        sm: 'w-8 h-8 text-xs',
        md: 'w-10 h-10 text-sm',
        lg: 'w-12 h-12 text-base',
        xl: 'w-16 h-16 text-lg',
    }

    const initials = name ? getInitials(name) : '?'

    return (
        <div className={cn('relative inline-block', className)}>
            <div
                className={cn(
                    'rounded-full flex items-center justify-center font-semibold bg-gradient-to-br from-primary-400 to-primary-600 text-white overflow-hidden',
                    sizeClasses[size]
                )}
            >
                {src ? (
                    <img src={src} alt={alt || name || 'Avatar'} className="w-full h-full object-cover" />
                ) : (
                    <span>{initials}</span>
                )}
            </div>
            {online && (
                <span className="absolute bottom-0 right-0 block h-3 w-3 rounded-full bg-green-500 ring-2 ring-white dark:ring-dark-900" />
            )}
        </div>
    )
}
