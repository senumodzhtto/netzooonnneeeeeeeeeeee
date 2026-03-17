/**
 * 3x-ui Panel Integration Service
 * ================================
 * This module handles all communication with a 3x-ui panel.
 *
 * CONFIGURATION:
 * Set these environment variables:
 *   THREEXUI_BASE_URL      - e.g. https://panel.example.com:2053
 *   THREEXUI_USERNAME      - Panel admin username
 *   THREEXUI_PASSWORD      - Panel admin password
 *   THREEXUI_INBOUND_ID    - ID of the inbound to add clients to
 *   THREEXUI_SERVER_NAME   - Display name for the server
 *   THREEXUI_PATH_PREFIX   - Optional sub-path prefix (e.g. /panel)
 *
 * ADAPTER NOTE:
 * The API endpoints and request/response shapes are isolated in the
 * ADAPTER SECTION below. If your 3x-ui installation uses different
 * endpoints or payload shapes, only modify that section.
 *
 * Common variations between 3x-ui versions:
 * - Login endpoint may be /login or /panel/login
 * - Client add endpoint may be /xui/inbound/addClient or /panel/inbound/addClient
 * - Response payload shape may differ
 */

import { v4 as uuidv4 } from 'uuid'
import { prisma } from './prisma'
import { ProvisionStatus } from '@prisma/client'

// ============================================================
// CONFIGURATION
// ============================================================

function getConfig() {
  const baseUrl = process.env.THREEXUI_BASE_URL
  const username = process.env.THREEXUI_USERNAME
  const password = process.env.THREEXUI_PASSWORD
  const inboundId = process.env.THREEXUI_INBOUND_ID
  const serverName = process.env.THREEXUI_SERVER_NAME || 'NETZONE Server'
  const pathPrefix = process.env.THREEXUI_PATH_PREFIX || ''

  if (!baseUrl || !username || !password || !inboundId) {
    throw new Error(
      'Missing 3x-ui configuration. Set THREEXUI_BASE_URL, THREEXUI_USERNAME, THREEXUI_PASSWORD, THREEXUI_INBOUND_ID in your .env'
    )
  }

  return { baseUrl, username, password, inboundId: parseInt(inboundId), serverName, pathPrefix }
}

// ============================================================
// ADAPTER SECTION
// Modify endpoint paths and payload shapes here to match your
// specific 3x-ui installation version.
// ============================================================

interface AdapterConfig {
  baseUrl: string
  pathPrefix: string
}

function adapter(config: AdapterConfig) {
  const base = `${config.baseUrl}${config.pathPrefix}`

  return {
    // ---- ENDPOINT PATHS ----
    // Adjust these if your 3x-ui panel uses different paths
    loginEndpoint: `${base}/login`,
    addClientEndpoint: (_inboundId: number) => `${base}/xui/inbound/addClient`,
    getInboundEndpoint: (inboundId: number) => `${base}/xui/inbound/get/${inboundId}`,
    updateClientEndpoint: `${base}/xui/inbound/updateClient`,
    deleteClientEndpoint: (inboundId: number, uuid: string) =>
      `${base}/xui/inbound/${inboundId}/delClient/${uuid}`,

    // ---- REQUEST PAYLOAD BUILDERS ----
    // Adjust payload shape to match your 3x-ui version

    buildLoginPayload(username: string, password: string) {
      return new URLSearchParams({ username, password })
    },

    buildClientPayload(params: {
      inboundId: number
      uuid: string
      email: string
      expiryTime: number // milliseconds timestamp, 0 = no expiry
      totalGB: number    // bytes
    }) {
      const client = {
        id: params.uuid,
        flow: '',
        email: params.email,
        limitIp: 0,
        totalGB: params.totalGB,
        expiryTime: params.expiryTime,
        enable: true,
        tgId: '',
        subId: '',
        comment: 'NETZONE Auto-Provisioned',
      }
      // 3x-ui expects clients as JSON string inside a form field
      return JSON.stringify({
        id: params.inboundId,
        settings: JSON.stringify({ clients: [client] }),
      })
    },
  }
}

// ============================================================
// SESSION MANAGEMENT
// ============================================================

let sessionCookie: string | null = null
let sessionExpiry: number = 0

async function login(): Promise<string> {
  const config = getConfig()
  const api = adapter(config)

  const response = await fetch(api.loginEndpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: api.buildLoginPayload(config.username, config.password),
  })

  if (!response.ok) {
    throw new Error(`3x-ui login failed: HTTP ${response.status}`)
  }

  const data = await response.json()

  // 3x-ui returns { success: true/false, msg: '...' }
  if (!data.success) {
    throw new Error(`3x-ui login failed: ${data.msg || 'Unknown error'}`)
  }

  // Extract session cookie from response headers
  const setCookieHeader = response.headers.get('set-cookie')
  if (!setCookieHeader) {
    throw new Error('3x-ui login did not return session cookie')
  }

  const cookie = setCookieHeader.split(';')[0]
  sessionCookie = cookie
  sessionExpiry = Date.now() + 55 * 60 * 1000 // 55 minutes

  return cookie
}

async function getAuthCookie(): Promise<string> {
  if (sessionCookie && Date.now() < sessionExpiry) {
    return sessionCookie
  }
  return login()
}

// ============================================================
// PROVISION RESULT TYPE
// ============================================================

export interface ProvisionResult {
  success: boolean
  clientUuid?: string
  clientEmail?: string
  inboundId?: number
  connectionUri?: string
  vmessConfig?: string
  vlessConfig?: string
  expiryTimestamp?: Date
  trafficQuotaGB?: number
  panelResponse?: Record<string, unknown>
  error?: string
}

// ============================================================
// CORE PROVISIONING FUNCTION
// ============================================================

export async function provisionV2RayClient(params: {
  orderId: string
  userEmail: string
  planName: string
  durationDays: number
  trafficGB: number
}): Promise<ProvisionResult> {
  const config = getConfig()
  const api = adapter(config)

  const uuid = uuidv4()
  // Create a deterministic email label from order and user
  const clientEmail = `nz_${params.orderId.slice(-8)}_${params.userEmail.split('@')[0]}`
    .toLowerCase()
    .replace(/[^a-z0-9_]/g, '_')
    .slice(0, 50)

  const expiryDate = new Date()
  expiryDate.setDate(expiryDate.getDate() + params.durationDays)
  const expiryTimestamp = expiryDate.getTime() // milliseconds

  const totalBytes = params.trafficGB * 1024 * 1024 * 1024

  try {
    const cookie = await getAuthCookie()

    const payload = api.buildClientPayload({
      inboundId: config.inboundId,
      uuid,
      email: clientEmail,
      expiryTime: expiryTimestamp,
      totalGB: totalBytes,
    })

    const response = await fetch(api.addClientEndpoint(config.inboundId), {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Cookie: cookie,
      },
      body: payload,
    })

    const data = await response.json()

    if (!data.success) {
      return {
        success: false,
        error: `Panel returned error: ${data.msg || JSON.stringify(data)}`,
        panelResponse: data,
      }
    }

    // Try to get inbound details to construct connection URI
    // This is optional - may fail if permissions are restricted
    let connectionUri: string | undefined
    try {
      const inboundRes = await fetch(api.getInboundEndpoint(config.inboundId), {
        headers: { Cookie: cookie },
      })
      const inboundData = await inboundRes.json()
      if (inboundData.success && inboundData.obj) {
        connectionUri = buildConnectionUri({
          inbound: inboundData.obj,
          uuid,
          clientEmail,
          serverName: config.serverName,
        })
      }
    } catch {
      // Non-fatal: URI construction failed, admin can retrieve manually
      console.warn('Could not retrieve inbound details for URI construction')
    }

    return {
      success: true,
      clientUuid: uuid,
      clientEmail,
      inboundId: config.inboundId,
      connectionUri,
      expiryTimestamp: expiryDate,
      trafficQuotaGB: params.trafficGB,
      panelResponse: data,
    }
  } catch (error) {
    const errorMsg = error instanceof Error ? error.message : String(error)
    return {
      success: false,
      error: errorMsg,
    }
  }
}

// ============================================================
// CONNECTION URI BUILDER
// ============================================================

/**
 * Builds a connection URI from inbound config.
 * Supports vless, vmess, and trojan protocols.
 * Adjust this function if your inbound response shape differs.
 */
function buildConnectionUri(params: {
  inbound: Record<string, unknown>
  uuid: string
  clientEmail: string
  serverName: string
}): string | undefined {
  const { inbound, uuid, clientEmail, serverName } = params

  try {
    const protocol = (inbound.protocol as string)?.toLowerCase()
    const port = inbound.port as number
    const address = (inbound.listen as string) || process.env.THREEXUI_BASE_URL?.replace(/https?:\/\//, '').split(':')[0] || 'your-server.com'

    let streamSettings: Record<string, unknown> = {}
    try {
      streamSettings = typeof inbound.streamSettings === 'string'
        ? JSON.parse(inbound.streamSettings as string)
        : (inbound.streamSettings as Record<string, unknown>) || {}
    } catch { /* ignore */ }

    const network = (streamSettings.network as string) || 'tcp'
    const security = (streamSettings.security as string) || 'none'

    if (protocol === 'vless') {
      const params = new URLSearchParams({
        type: network,
        security,
        headerType: 'none',
      })
      return `vless://${uuid}@${address}:${port}?${params.toString()}#${encodeURIComponent(serverName + ' - ' + clientEmail)}`
    }

    if (protocol === 'vmess') {
      const vmessObj = {
        v: '2',
        ps: `${serverName} - ${clientEmail}`,
        add: address,
        port: String(port),
        id: uuid,
        aid: '0',
        scy: 'auto',
        net: network,
        type: 'none',
        host: '',
        path: '/',
        tls: security === 'tls' ? 'tls' : '',
        sni: '',
        alpn: '',
        fp: '',
      }
      return `vmess://${Buffer.from(JSON.stringify(vmessObj)).toString('base64')}`
    }

    if (protocol === 'trojan') {
      return `trojan://${uuid}@${address}:${port}?security=${security}&type=${network}#${encodeURIComponent(serverName + ' - ' + clientEmail)}`
    }
  } catch {
    return undefined
  }
}

// ============================================================
// SAVE PROVISIONED SERVICE TO DATABASE
// ============================================================

export async function saveProvisionedService(
  orderId: string,
  result: ProvisionResult
): Promise<void> {
  if (result.success) {
    await prisma.provisionedService.upsert({
      where: { orderId },
      update: {
        status: ProvisionStatus.GENERATED,
        clientEmail: result.clientEmail,
        clientUuid: result.clientUuid,
        inboundId: result.inboundId,
        connectionUri: result.connectionUri,
        expiryTimestamp: result.expiryTimestamp,
        trafficQuotaGB: result.trafficQuotaGB,
        panelResponse: result.panelResponse as Record<string, unknown>,
        serverName: process.env.THREEXUI_SERVER_NAME || 'NETZONE Server',
        provisionedAt: new Date(),
        lastSyncAt: new Date(),
      },
      create: {
        orderId,
        status: ProvisionStatus.GENERATED,
        clientEmail: result.clientEmail,
        clientUuid: result.clientUuid,
        inboundId: result.inboundId,
        connectionUri: result.connectionUri,
        expiryTimestamp: result.expiryTimestamp,
        trafficQuotaGB: result.trafficQuotaGB,
        panelResponse: result.panelResponse as Record<string, unknown>,
        serverName: process.env.THREEXUI_SERVER_NAME || 'NETZONE Server',
        provisionedAt: new Date(),
        lastSyncAt: new Date(),
      },
    })

    await prisma.order.update({
      where: { id: orderId },
      data: { status: 'ACTIVE' },
    })
  } else {
    await prisma.provisionedService.upsert({
      where: { orderId },
      update: {
        status: ProvisionStatus.FAILED,
        panelResponse: { error: result.error } as Record<string, unknown>,
        lastSyncAt: new Date(),
      },
      create: {
        orderId,
        status: ProvisionStatus.FAILED,
        panelResponse: { error: result.error } as Record<string, unknown>,
        lastSyncAt: new Date(),
      },
    })

    await prisma.order.update({
      where: { id: orderId },
      data: { status: 'FAILED' },
    })
  }
}

// ============================================================
// FULL PROVISION PIPELINE
// Called after admin approves payment
// ============================================================

export async function runProvisioningPipeline(orderId: string): Promise<{
  success: boolean
  error?: string
}> {
  // Get order with plan and user details
  const order = await prisma.order.findUnique({
    where: { id: orderId },
    include: {
      plan: true,
      user: true,
    },
  })

  if (!order) {
    return { success: false, error: 'Order not found' }
  }

  // Mark as provisioning
  await prisma.order.update({
    where: { id: orderId },
    data: { status: 'PROVISIONING' },
  })

  // Log the provisioning attempt
  await prisma.auditLog.create({
    data: {
      orderId,
      userId: order.userId,
      action: 'PROVISION_STARTED',
      details: { planName: order.plan.name, userEmail: order.user.email },
    },
  })

  try {
    const result = await provisionV2RayClient({
      orderId,
      userEmail: order.user.email,
      planName: order.plan.name,
      durationDays: order.plan.durationDays,
      trafficGB: order.plan.trafficGB,
    })

    await saveProvisionedService(orderId, result)

    // Log result
    await prisma.auditLog.create({
      data: {
        orderId,
        userId: order.userId,
        action: result.success ? 'PROVISION_SUCCESS' : 'PROVISION_FAILED',
        details: result.success
          ? { clientEmail: result.clientEmail, uuid: result.clientUuid }
          : { error: result.error },
      },
    })

    return { success: result.success, error: result.error }
  } catch (error) {
    const errorMsg = error instanceof Error ? error.message : String(error)

    await prisma.order.update({
      where: { id: orderId },
      data: { status: 'FAILED' },
    })

    await prisma.auditLog.create({
      data: {
        orderId,
        userId: order.userId,
        action: 'PROVISION_ERROR',
        details: { error: errorMsg },
      },
    })

    return { success: false, error: errorMsg }
  }
}
