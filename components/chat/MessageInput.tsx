'use client'

import { useState, type KeyboardEvent, useRef } from 'react'
import { Button } from '@/components/ui/Button'

interface MessageInputProps {
    onSend: (message: string, attachments?: any[]) => void
    onTyping?: () => void
    disabled?: boolean
}

export function MessageInput({ onSend, onTyping, disabled }: MessageInputProps) {
    const [message, setMessage] = useState('')
    const [uploading, setUploading] = useState(false)
    const [attachments, setAttachments] = useState<any[]>([])
    const fileInputRef = useRef<HTMLInputElement>(null)

    const handleSend = () => {
        console.log('Sending message with attachments:', attachments)
        if ((message.trim() || attachments.length > 0) && !disabled && !uploading) {
            onSend(message.trim(), attachments.length > 0 ? attachments : undefined)
            setMessage('')
            setAttachments([])
        }
    }

    const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault()
            handleSend()
        }
    }

    const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
        setMessage(e.target.value)
        onTyping?.()
    }

    const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const files = e.target.files
        if (!files || files.length === 0) return

        console.log('Files selected:', files.length)
        setUploading(true)
        const newAttachments: any[] = []

        try {
            for (let i = 0; i < files.length; i++) {
                const file = files[i]
                console.log('Uploading file:', file.name, 'Type:', file.type, 'Size:', file.size)

                const formData = new FormData()
                formData.append('file', file)

                const token = localStorage.getItem('token')
                const response = await fetch('/api/upload', {
                    method: 'POST',
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                    body: formData,
                })

                console.log('Upload response status:', response.status)

                if (!response.ok) {
                    const error = await response.json()
                    console.error('Upload failed:', error)
                    throw new Error(error.error || 'Failed to upload file')
                }

                const data = await response.json()
                console.log('Upload successful:', data)

                newAttachments.push({
                    url: data.url,
                    filename: data.filename,
                    type: data.type,
                    size: data.size,
                })
            }

            console.log('All uploads complete. New attachments:', newAttachments)
            setAttachments([...attachments, ...newAttachments])
        } catch (error: any) {
            console.error('Upload error:', error)
            alert(error.message || 'Failed to upload file')
        } finally {
            setUploading(false)
            if (fileInputRef.current) {
                fileInputRef.current.value = ''
            }
        }
    }

    const removeAttachment = (index: number) => {
        setAttachments(attachments.filter((_, i) => i !== index))
    }

    return (
        <div className="bg-white dark:bg-dark-800 border-t border-gray-200 dark:border-dark-700 shadow-lg">
            {/* Attachment previews */}
            {attachments.length > 0 && (
                <div className="p-4 border-b border-gray-200 dark:border-dark-700">
                    <div className="flex flex-wrap gap-2">
                        {attachments.map((attachment, index) => (
                            <div key={index} className="relative group">
                                {attachment.type.startsWith('image/') ? (
                                    <img
                                        src={attachment.url}
                                        alt={attachment.filename}
                                        className="h-20 w-20 object-cover rounded-lg border-2 border-gray-200 dark:border-dark-700"
                                    />
                                ) : (
                                    <div className="h-20 w-20 rounded-lg border-2 border-gray-200 dark:border-dark-700 bg-gray-100 dark:bg-dark-900 flex items-center justify-center">
                                        <svg className="w-8 h-8 text-gray-600 dark:text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                                        </svg>
                                    </div>
                                )}
                                <button
                                    onClick={() => removeAttachment(index)}
                                    className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-600"
                                >
                                    ×
                                </button>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* Input area */}
            <div className="p-4">
                <div className="flex items-end gap-3 max-w-4xl mx-auto">
                    {/* Attachment button */}
                    <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/*,video/*"
                        multiple
                        onChange={handleFileSelect}
                        className="hidden"
                        disabled={disabled || uploading}
                    />
                    <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="flex-shrink-0 w-10 h-10 rounded-full hover:bg-gray-100 dark:hover:bg-dark-700 flex items-center justify-center transition-all hover:scale-110 disabled:opacity-50 disabled:cursor-not-allowed"
                        disabled={disabled || uploading}
                        title="Attach image or video"
                    >
                        {uploading ? (
                            <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-primary-600"></div>
                        ) : (
                            <svg className="w-5 h-5 text-gray-600 dark:text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                            </svg>
                        )}
                    </button>

                    {/* Message input */}
                    <div className="flex-1 relative">
                        <textarea
                            value={message}
                            onChange={handleChange}
                            onKeyDown={handleKeyDown}
                            placeholder="Type a message..."
                            disabled={disabled || uploading}
                            rows={1}
                            className="w-full resize-none rounded-2xl border-2 border-gray-200 dark:border-dark-700 bg-gray-50 dark:bg-dark-900 px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent disabled:opacity-50 max-h-32 overflow-y-auto transition-all placeholder:text-gray-400 dark:placeholder:text-gray-500"
                            style={{
                                minHeight: '44px',
                                maxHeight: '128px',
                            }}
                        />
                    </div>

                    {/* Send button */}
                    <Button
                        onClick={handleSend}
                        disabled={(!message.trim() && attachments.length === 0) || disabled || uploading}
                        variant="primary"
                        className="flex-shrink-0 w-11 h-11 rounded-full p-0 shadow-lg hover:shadow-xl transition-all hover:scale-110 disabled:hover:scale-100"
                    >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                        </svg>
                    </Button>
                </div>
            </div>
        </div>
    )
}
