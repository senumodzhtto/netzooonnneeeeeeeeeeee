import Link from 'next/link'
import { Check, Zap } from 'lucide-react'
import { formatCurrency } from '@/lib/utils'
import type { Plan } from '@prisma/client'

export function Pricing({ plans }: { plans: Plan[] }) {
  const midIndex = Math.floor(plans.length / 2)

  return (
    <section id="pricing" className="py-24 px-6">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-4" style={{ fontFamily: 'Orbitron, monospace' }}>
            SIMPLE <span className="text-cyan-400">PRICING</span>
          </h2>
          <p className="text-gray-400 max-w-xl mx-auto">
            No hidden fees. No contracts. Cancel anytime.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-6 max-w-5xl mx-auto">
          {plans.map((plan, i) => {
            const isPopular = i === midIndex
            return (
              <div
                key={plan.id}
                className={`relative rounded-2xl p-6 flex flex-col ${
                  isPopular
                    ? 'bg-gradient-to-b from-cyan-500/20 to-cyan-500/5 border-2 border-cyan-500/40 glow-cyan'
                    : 'gradient-border'
                }`}
              >
                {isPopular && (
                  <div className="absolute -top-3.5 left-1/2 -translate-x-1/2">
                    <span className="bg-cyan-500 text-black text-xs font-bold px-4 py-1 rounded-full">
                      MOST POPULAR
                    </span>
                  </div>
                )}

                <div className="mb-5">
                  <div className="flex items-center gap-2.5 mb-3">
                    <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${isPopular ? 'bg-cyan-500/30 border border-cyan-500/50' : 'bg-white/5 border border-white/10'}`}>
                      <Zap className={`w-4 h-4 ${isPopular ? 'text-cyan-400' : 'text-gray-400'}`} />
                    </div>
                    <h3 className="font-bold text-white text-lg">{plan.name}</h3>
                  </div>
                  <div className="flex items-baseline gap-1">
                    <span className={`text-4xl font-black ${isPopular ? 'text-cyan-400' : 'text-white'}`}>
                      {formatCurrency(plan.price)}
                    </span>
                    <span className="text-gray-500 text-sm">/mo</span>
                  </div>
                  {plan.description && (
                    <p className="text-sm text-gray-400 mt-2">{plan.description}</p>
                  )}
                </div>

                <ul className="space-y-2.5 mb-6 flex-1">
                  {[
                    `${plan.trafficGB} GB traffic`,
                    `${plan.durationDays} days validity`,
                    `${plan.connectionLimit} simultaneous connection${plan.connectionLimit > 1 ? 's' : ''}`,
                    'V2Ray / VLESS / VMess',
                    'Zero logs policy',
                    '24/7 support',
                  ].map((feat) => (
                    <li key={feat} className="flex items-center gap-2.5 text-sm text-gray-300">
                      <Check className={`w-4 h-4 shrink-0 ${isPopular ? 'text-cyan-400' : 'text-green-400'}`} />
                      {feat}
                    </li>
                  ))}
                </ul>

                <Link
                  href="/register"
                  className={`w-full text-center py-3 rounded-xl font-semibold text-sm transition-all duration-200 ${
                    isPopular
                      ? 'bg-cyan-500 hover:bg-cyan-400 text-black glow-cyan-sm'
                      : 'border border-white/10 hover:border-cyan-500/30 text-white hover:bg-cyan-500/10'
                  }`}
                >
                  Get {plan.name}
                </Link>
              </div>
            )
          })}

          {plans.length === 0 && (
            <div className="col-span-3 text-center py-10 text-gray-500">
              Plans loading...
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
