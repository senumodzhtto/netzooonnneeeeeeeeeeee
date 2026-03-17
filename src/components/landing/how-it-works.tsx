import { UserPlus, CreditCard, Shield, Zap } from 'lucide-react'

const steps = [
  { icon: UserPlus, step: '01', title: 'Create Account', desc: 'Sign up for free in under 60 seconds. No credit card required.' },
  { icon: CreditCard, step: '02', title: 'Choose & Pay', desc: 'Select your plan and upload your payment proof via bank transfer or online payment.' },
  { icon: Shield, step: '03', title: 'Admin Approves', desc: 'Our team verifies your payment — usually within minutes during business hours.' },
  { icon: Zap, step: '04', title: 'Get Connected', desc: 'Your V2Ray config is auto-generated and delivered instantly to your dashboard.' },
]

export function HowItWorks() {
  return (
    <section id="how-it-works" className="py-24 px-6 relative">
      <div className="absolute inset-0 glow-radial pointer-events-none opacity-30" />
      <div className="relative max-w-7xl mx-auto">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-4" style={{ fontFamily: 'Orbitron, monospace' }}>
            HOW IT <span className="text-cyan-400">WORKS</span>
          </h2>
          <p className="text-gray-400">Up and running in 4 simple steps</p>
        </div>
        <div className="grid md:grid-cols-4 gap-6">
          {steps.map(({ icon: Icon, step, title, desc }, i) => (
            <div key={step} className="relative">
              {i < steps.length - 1 && (
                <div className="hidden md:block absolute top-7 left-[60%] w-full h-px bg-gradient-to-r from-cyan-500/30 to-transparent" />
              )}
              <div className="gradient-border rounded-2xl p-6 text-center relative z-10">
                <div className="w-14 h-14 rounded-2xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center mx-auto mb-4">
                  <Icon className="w-6 h-6 text-cyan-400" />
                </div>
                <p className="text-4xl font-black text-cyan-400/20 mb-2" style={{ fontFamily: 'Orbitron, monospace' }}>{step}</p>
                <h3 className="font-bold text-white mb-2">{title}</h3>
                <p className="text-sm text-gray-400 leading-relaxed">{desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
