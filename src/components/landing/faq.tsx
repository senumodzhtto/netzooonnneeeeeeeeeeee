'use client'

import { useState } from 'react'
import { ChevronDown } from 'lucide-react'
import { cn } from '@/lib/utils'

const faqs = [
  { q: 'What is V2Ray and why is it better?', a: 'V2Ray is a next-generation proxy protocol designed to be more secure and harder to block than traditional VPNs. It supports multiple protocols including VMess, VLESS, and Trojan.' },
  { q: 'How long does account setup take?', a: 'After payment approval (usually within 1–2 hours on business days), your V2Ray account is generated instantly and appears in your dashboard.' },
  { q: 'What payment methods do you accept?', a: 'We accept bank transfers, online banking, and other local payment methods. Upload your payment receipt as proof after completing the transfer.' },
  { q: 'Can I use NETZONE on multiple devices?', a: 'Yes, depending on your plan. Our Pro plan allows 3 simultaneous connections and Premium allows 5.' },
  { q: 'What happens when my subscription expires?', a: 'You\'ll receive a notification before expiry. Your account will be suspended until you renew. Your data and history are kept for 30 days.' },
  { q: 'Do you have a refund policy?', a: 'We review refund requests case-by-case. If you experience technical issues that we cannot resolve, we\'ll work with you on a solution.' },
]

export function FAQ() {
  const [open, setOpen] = useState<number | null>(0)

  return (
    <section id="support" className="py-24 px-6">
      <div className="max-w-3xl mx-auto">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-4" style={{ fontFamily: 'Orbitron, monospace' }}>
            FREQUENTLY ASKED <span className="text-cyan-400">QUESTIONS</span>
          </h2>
        </div>
        <div className="space-y-3">
          {faqs.map(({ q, a }, i) => (
            <div key={i} className="gradient-border rounded-xl overflow-hidden">
              <button
                className="w-full flex items-center justify-between px-5 py-4 text-left"
                onClick={() => setOpen(open === i ? null : i)}
              >
                <span className={cn('text-sm font-medium transition-colors', open === i ? 'text-cyan-400' : 'text-white')}>
                  {q}
                </span>
                <ChevronDown className={cn('w-4 h-4 text-gray-500 shrink-0 ml-4 transition-transform', open === i && 'rotate-180 text-cyan-400')} />
              </button>
              {open === i && (
                <div className="px-5 pb-4 border-t border-white/5">
                  <p className="text-sm text-gray-400 leading-relaxed pt-3">{a}</p>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
