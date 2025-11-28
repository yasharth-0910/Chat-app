import * as React from 'react'
import { cn } from '@/lib/utils'

export interface ButtonProps
    extends React.ButtonHTMLAttributes<HTMLButtonElement> {
    variant?: 'default' | 'primary' | 'secondary' | 'ghost' | 'danger'
    size?: 'sm' | 'md' | 'lg'
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
    ({ className, variant = 'default', size = 'md', ...props }, ref) => {
        return (
            <button
                className={cn(
                    'inline-flex items-center justify-center rounded-lg font-medium transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 disabled:pointer-events-none disabled:opacity-50',
                    {
                        'bg-gray-100 text-gray-900 hover:bg-gray-200 dark:bg-dark-800 dark:text-gray-100 dark:hover:bg-dark-700':
                            variant === 'default',
                        'bg-primary-600 text-white hover:bg-primary-700 shadow-lg shadow-primary-500/30':
                            variant === 'primary',
                        'bg-gray-200 text-gray-900 hover:bg-gray-300 dark:bg-dark-700 dark:text-gray-100 dark:hover:bg-dark-600':
                            variant === 'secondary',
                        'hover:bg-gray-100 dark:hover:bg-dark-800': variant === 'ghost',
                        'bg-red-600 text-white hover:bg-red-700': variant === 'danger',
                        'h-8 px-3 text-sm': size === 'sm',
                        'h-10 px-4 text-base': size === 'md',
                        'h-12 px-6 text-lg': size === 'lg',
                    },
                    className
                )}
                ref={ref}
                {...props}
            />
        )
    }
)
Button.displayName = 'Button'

export { Button }
