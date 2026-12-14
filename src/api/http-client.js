const API_BASE_PATH = '/api'
const REQUEST_TIMEOUT_MS = 10_000
export const UPLOAD_TIMEOUT_MS = 30_000
const PROXY_GATEWAY_STATUSES = new Set([502, 504])

export const CLIENT_ERROR_CODES = {
  NETWORK_ERROR: 'NETWORK_ERROR',
  UNEXPECTED_RESPONSE: 'UNEXPECTED_RESPONSE',
}

export class ApiError extends Error {
  constructor({ status, code, message, details = [] }) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.code = code
    this.details = details
  }
}

async function parseResponse(response) {
  if (response.status === 204) {
    return undefined
  }

  if (PROXY_GATEWAY_STATUSES.has(response.status)) {
    throw new ApiError({
      status: response.status,
      code: CLIENT_ERROR_CODES.NETWORK_ERROR,
      message: 'Server tidak dapat dihubungi.',
    })
  }

  let payload
  try {
    payload = await response.json()
  } catch {
    payload = null
  }

  if (!response.ok) {
    const errBody = payload?.error
    if (errBody) {
      throw new ApiError({
        status: response.status,
        code: errBody.code || CLIENT_ERROR_CODES.UNEXPECTED_RESPONSE,
        message: errBody.message || 'Terjadi kesalahan pada server.',
        details: Array.isArray(errBody.details) ? errBody.details : [],
      })
    }
    throw new ApiError({
      status: response.status,
      code: CLIENT_ERROR_CODES.UNEXPECTED_RESPONSE,
      message: 'Respons server tidak valid.',
    })
  }

  if (payload === null) {
    throw new ApiError({
      status: response.status,
      code: CLIENT_ERROR_CODES.UNEXPECTED_RESPONSE,
      message: 'Respons server tidak valid.',
    })
  }

  return payload
}

export async function request(
  method,
  path,
  { body, signal, timeoutMs = REQUEST_TIMEOUT_MS } = {},
) {
  const timeoutSignal = AbortSignal.timeout(timeoutMs)
  const combinedSignal = signal ? AbortSignal.any([signal, timeoutSignal]) : timeoutSignal

  let response
  try {
    const isForm = body instanceof FormData
    response = await fetch(`${API_BASE_PATH}${path}`, {
      method,
      headers: body && !isForm ? { 'Content-Type': 'application/json' } : undefined,
      body: isForm ? body : body !== undefined ? JSON.stringify(body) : undefined,
      signal: combinedSignal,
    })
  } catch (error) {
    if (signal?.aborted) {
      throw error
    }
    throw new ApiError({
      status: 0,
      code: CLIENT_ERROR_CODES.NETWORK_ERROR,
      message: 'Koneksi ke server terputus.',
    })
  }

  return parseResponse(response)
}
