'use client'

import { useState } from 'react'
import { useToast } from '@/hooks/use-toast'
import { Button } from '@/components/ui/button'
import { Server, Shield, RefreshCw, CheckCircle, XCircle } from 'lucide-react'

export function AdminSettingsPanel() {
  const { toast } = useToast()
  const [testing, setTesting] = useState(false)
  const [testResult, setTestResult] = useState<'success' | 'error' | null>(null)

  const testPanelConnection = async () => {
    setTesting(true)
    setTestResult(null)
    try {
      const res = await fetch('/api/admin/provision/test', { method: 'POST' })
      const data = await res.json()
      if (data.success) {
        setTestResult('success')
        toast({ title: '3x-ui connection OK', description: 'Panel is reachable and login succeeded.', variant: 'success' })
      } else {
        setTestResult('error')
        toast({ title: 'Connection failed', description: data.error || 'Could not reach panel', variant: 'destructive' })
      }
    } catch {
      setTestResult('error')
      toast({ title: 'Connection failed', description: 'Network error', variant: 'destructive' })
    } finally {
      setTesting(false)
    }
  }

  const envVars = [
    { key: 'THREEXUI_BASE_URL', description: 'Base URL of your 3x-ui panel', example: 'https://panel.example.com:2053' },
    { key: 'THREEXUI_USERNAME', description: 'Admin username for 3x-ui', example: 'admin' },
    { key: 'THREEXUI_PASSWORD', description: 'Admin password for 3x-ui', example: '••••••••' },
    { key: 'THREEXUI_INBOUND_ID', description: 'Inbound ID to add clients to', example: '1' },
    { key: 'THREEXUI_SERVER_NAME', description: 'Display name shown to customers', example: 'NETZONE Server 1' },
    { key: 'THREEXUI_PATH_PREFIX', description: 'Optional sub-path prefix (if any)', example: '/panel' },
  ]

  return (
    <div className="space-y-6">
      {/* 3x-ui Integration */}
      <div className="gradient-border rounded-2xl p-6">
        <div className="flex items-center gap-2.5 mb-5">
          <Server className="w-5 h-5 text-cyan-400" />
          <h2 className="font-semibold text-white">3x-ui Panel Integration</h2>
        </div>

        <p className="text-sm text-gray-400 mb-5">
          Configure these environment variables in your <code className="text-cyan-400 bg-cyan-400/10 px-1.5 py-0.5 rounded text-xs">.env</code> file to enable automatic V2Ray account provisioning.
        </p>

        <div className="space-y-3 mb-6">
          {envVars.map(({ key, description, example }) => (
            <div key={key} className="grid grid-cols-1 md:grid-cols-3 gap-2 items-start p-3 rounded-xl bg-white/3 border border-white/5">
              <div>
                <code className="text-xs font-mono text-cyan-400">{key}</code>
              </div>
              <div className="md:col-span-2">
                <p className="text-xs text-gray-400">{description}</p>
                <p className="text-xs text-gray-600 mt-0.5">e.g. <span className="text-gray-500">{example}</span></p>
              </div>
            </div>
          ))}
        </div>

        <div className="flex items-center gap-3">
          <Button
            variant="outline"
            onClick={testPanelConnection}
            isLoading={testing}
            size="sm"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Test Panel Connection
          </Button>
          {testResult === 'success' && (
            <div className="flex items-center gap-1.5 text-green-400 text-xs">
              <CheckCircle className="w-3.5 h-3.5" />
              Connected
            </div>
          )}
          {testResult === 'error' && (
            <div className="flex items-center gap-1.5 text-red-400 text-xs">
              <XCircle className="w-3.5 h-3.5" />
              Failed — check env vars
            </div>
          )}
        </div>
      </div>

      {/* Security info */}
      <div className="gradient-border rounded-2xl p-6">
        <div className="flex items-center gap-2.5 mb-4">
          <Shield className="w-5 h-5 text-cyan-400" />
          <h2 className="font-semibold text-white">Security</h2>
        </div>
        <div className="space-y-3 text-sm text-gray-400">
          <div className="flex items-start gap-2.5 p-3 rounded-xl bg-white/3 border border-white/5">
            <CheckCircle className="w-4 h-4 text-green-400 mt-0.5 shrink-0" />
            <p>Passwords are hashed with bcrypt (12 rounds)</p>
          </div>
          <div className="flex items-start gap-2.5 p-3 rounded-xl bg-white/3 border border-white/5">
            <CheckCircle className="w-4 h-4 text-green-400 mt-0.5 shrink-0" />
            <p>Sessions use signed JWT stored in HTTP-only cookies</p>
          </div>
          <div className="flex items-start gap-2.5 p-3 rounded-xl bg-white/3 border border-white/5">
            <CheckCircle className="w-4 h-4 text-green-400 mt-0.5 shrink-0" />
            <p>All routes validate session and role server-side</p>
          </div>
          <div className="flex items-start gap-2.5 p-3 rounded-xl bg-white/3 border border-white/5">
            <CheckCircle className="w-4 h-4 text-green-400 mt-0.5 shrink-0" />
            <p>File uploads validated for type and size server-side</p>
          </div>
          <div className="flex items-start gap-2.5 p-3 rounded-xl bg-white/3 border border-white/5">
            <CheckCircle className="w-4 h-4 text-green-400 mt-0.5 shrink-0" />
            <p>3x-ui credentials stored only in environment variables</p>
          </div>
        </div>
      </div>

      {/* Adapter note */}
      <div className="p-4 rounded-xl bg-yellow-500/5 border border-yellow-500/20">
        <p className="text-xs text-yellow-400 font-medium mb-1">3x-ui Adapter Note</p>
        <p className="text-xs text-yellow-300/70 leading-relaxed">
          If your 3x-ui installation uses different API endpoint paths, edit the <code className="bg-yellow-400/10 px-1 rounded">adapter()</code> function
          in <code className="bg-yellow-400/10 px-1 rounded">src/lib/threexui.ts</code>.
          All endpoint URLs and request payload shapes are isolated there for easy customisation.
        </p>
      </div>
    </div>
  )
}
