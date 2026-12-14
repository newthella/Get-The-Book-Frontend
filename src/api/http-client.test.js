import { afterEach, describe, expect, it, vi } from 'vitest'
import { ApiError, CLIENT_ERROR_CODES, request } from './http-client.js'

function jsonResponse(status, body, headers = {}) {
  return new Response(status === 204 ? null : JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json', ...headers },
  })
}

describe('http-client', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
    vi.restoreAllMocks()
  })

  it('sends JSON body with Content-Type and parses JSON response', async () => {
    const fetchMock = vi.fn().mockResolvedValue(jsonResponse(201, { data: { id: 'B001' } }))
    vi.stubGlobal('fetch', fetchMock)

    const result = await request('POST', '/books', { body: { id: 'B001' } })

    expect(result).toEqual({ data: { id: 'B001' } })
    expect(fetchMock).toHaveBeenCalledWith(
      '/api/books',
      expect.objectContaining({
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: 'B001' }),
      }),
    )
  })

  it('sends FormData without setting Content-Type header', async () => {
    const fetchMock = vi.fn().mockResolvedValue(jsonResponse(200, { data: { id: 'B001' } }))
    vi.stubGlobal('fetch', fetchMock)
    const formData = new FormData()
    formData.append('cover', new Blob(['img'], { type: 'image/png' }), 'cover.png')

    await request('PUT', '/books/B001/cover', { body: formData, timeoutMs: 30000 })

    const [, options] = fetchMock.mock.calls[0]
    expect(options.headers).toBeUndefined()
    expect(options.body).toBe(formData)
  })

  it('returns undefined on 204 No Content', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response(null, { status: 204 })))
    const result = await request('DELETE', '/books/B001')
    expect(result).toBeUndefined()
  })

  it.each([
    [400, 'VALIDATION_ERROR', 'Data buku belum valid.', [{ field: 'title', message: 'Judul wajib diisi' }]],
    [400, 'COVER_REQUIRED', 'Pilih berkas gambar sampul.', []],
    [401, 'UNAUTHORIZED', 'Akses ditolak.', []],
    [404, 'BOOK_NOT_FOUND', 'Buku tidak ditemukan.', []],
    [409, 'BOOK_ID_CONFLICT', 'ID buku sudah terdaftar di katalog', [{ field: 'id', message: 'ID buku sudah terdaftar di katalog' }]],
    [409, 'ISBN_CONFLICT', 'ISBN/ISSN sudah terdaftar di katalog', []],
    [413, 'PAYLOAD_TOO_LARGE', 'Data terlalu besar.', []],
    [413, 'COVER_TOO_LARGE', 'Ukuran gambar maksimal 2 MB.', []],
    [415, 'COVER_UNSUPPORTED_TYPE', 'Format gambar harus JPG, PNG, atau WebP.', []],
    [429, 'RATE_LIMITED', 'Terlalu banyak permintaan. Coba lagi sebentar.', []],
    [503, 'SERVICE_UNAVAILABLE', 'Layanan sedang sibuk. Coba lagi.', []],
    [500, 'INTERNAL_ERROR', 'Terjadi kesalahan pada server.', []],
  ])('maps %i %s backend error and preserves message', async (status, code, message, details) => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(jsonResponse(status, { error: { code, message, details } })),
    )

    await expect(request('GET', '/books')).rejects.toMatchObject({
      name: 'ApiError',
      status,
      code,
      message,
      details,
    })
  })

  it('maps network failure to NETWORK_ERROR', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('Failed to fetch')))

    await expect(request('GET', '/books')).rejects.toMatchObject({
      status: 0,
      code: CLIENT_ERROR_CODES.NETWORK_ERROR,
    })
  })

  it.each([502, 504])('maps proxy %i status to NETWORK_ERROR', async (status) => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response('Bad Gateway', { status })))

    await expect(request('GET', '/books')).rejects.toMatchObject({
      status,
      code: CLIENT_ERROR_CODES.NETWORK_ERROR,
    })
  })

  it('maps non-JSON error response to UNEXPECTED_RESPONSE', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(new Response('<html>Error</html>', { status: 500 })),
    )

    await expect(request('GET', '/books')).rejects.toMatchObject({
      status: 500,
      code: CLIENT_ERROR_CODES.UNEXPECTED_RESPONSE,
    })
  })

  it('maps timeout rejection to NETWORK_ERROR when caller signal is not aborted', async () => {
    const timeoutErr = new DOMException('The operation timed out.', 'TimeoutError')
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(timeoutErr))

    await expect(request('GET', '/books')).rejects.toBeInstanceOf(ApiError)
    await expect(request('GET', '/books')).rejects.toMatchObject({
      status: 0,
      code: CLIENT_ERROR_CODES.NETWORK_ERROR,
    })
  })

  it('rethrows AbortError when caller signal aborts', async () => {
    const controller = new AbortController()
    vi.stubGlobal(
      'fetch',
      vi.fn().mockImplementation(() => {
        controller.abort()
        return Promise.reject(new DOMException('Aborted', 'AbortError'))
      }),
    )

    await expect(request('GET', '/books', { signal: controller.signal })).rejects.toMatchObject({
      name: 'AbortError',
    })
  })
})
