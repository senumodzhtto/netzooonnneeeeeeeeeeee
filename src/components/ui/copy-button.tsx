'use client'

import { useState } from 'react'
import { Copy, CheckCheck } from 'lucide-react'
import { cn } from '@/lib/utils'

interface CopyButtonProps {
  text: string
  className?: string
  size?: 'sm' | 'md'
}

export function CopyButton({ text, className, size = 'sm' }: CopyButtonProps) {
  const [copied, setCopied] = useState(false)

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(text)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      // Fallback for older browsers
      const el = document.createElement('textarea')
      el.value = text
      document.body.appendChild(el)
      el.select()
      document.execCommand('copy')
      document.body.removeChild(el)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    }
  }

  return (
    <button
      onClick={handleCopy}
      title={copied ? 'Copied!' : 'Copy to clipboard'}
      className={cn(
        'inline-flex items-center justify-center rounded-lg transition-all duration-150',
        size === 'sm' ? 'p-1.5 w-7 h-7' : 'p-2 w-8 h-8',
        copied
          ? 'bg-green-500/20 text-green-400'
          : 'bg-white/5 hover:bg-cyan-500/20 text-gray-400 hover:text-cyan-400',
        className
      )}
    >
      {copied
        ? <CheckCheck className={size === 'sm' ? 'w-3.5 h-3.5' : 'w-4 h-4'} />
        : <Copy className={size === 'sm' ? 'w-3.5 h-3.5' : 'w-4 h-4'} />
      }
    </button>
  )
}
