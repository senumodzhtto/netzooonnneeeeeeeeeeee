import { NextResponse } from 'next/server'
import { getSession } from '@/lib/auth'

/**
 * POST /api/admin/provision/test
 * Tests connectivity to the configured 3x-ui panel.
 * Attempts a login and returns success/failure.
 */
export async function POST() {
  const session = await getSession()
  if (!session || session.role !== 'ADMIN') {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const baseUrl = process.env.THREEXUI_BASE_URL
  const username = process.env.THREEXUI_USERNAME
  const password = process.env.THREEXUI_PASSWORD
  const pathPrefix = process.env.THREEXUI_PATH_PREFIX || ''

  if (!baseUrl || !username || !password) {
    return NextResponse.json(
      {
        success: false,
        error: 'Missing THREEXUI_BASE_URL, THREEXUI_USERNAME, or THREEXUI_PASSWORD in environment variables.',
      },
      { status: 200 }
    )
  }

  try {
    const loginUrl = `${baseUrl}${pathPrefix}/login`
    const controller = new AbortController()
    const timeout = setTimeout(() => controller.abort(), 8000)

    const response = await fetch(loginUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({ username, password }),
      signal: controller.signal,
    })
    clearTimeout(timeout)

    if (!response.ok) {
      return NextResponse.json(
        { success: false, error: `Panel returned HTTP ${response.status}` },
        { status: 200 }
      )
    }

    const data = await response.json()
    if (!data.success) {
      return NextResponse.json(
        { success: false, error: `Login failed: ${data.msg || 'Invalid credentials'}` },
        { status: 200 }
      )
    }

    return NextResponse.json({
      success: true,
      message: `Connected to ${baseUrl} successfully`,
    })
  } catch (error) {
    const msg = error instanceof Error ? error.message : String(error)
    return NextResponse.json(
      { success: false, error: `Connection error: ${msg}` },
      { status: 200 }
    )
  }
}
