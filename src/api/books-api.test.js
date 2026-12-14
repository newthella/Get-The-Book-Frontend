import { afterEach, describe, expect, it, vi } from 'vitest'
import {
  createBook,
  deleteBook,
  getBook,
  getBookOptions,
  listBooks,
  updateBook,
  uploadCover,
} from './books-api.js'

function jsonResponse(status, body) {
  return new Response(status === 204 ? null : JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  })
}

describe('books-api', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('getBookOptions returns options data', async () => {
    const options = { genres: ['Komedi'], languages: ['Indonesia'], statuses: [] }
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(jsonResponse(200, { data: options })))

    await expect(getBookOptions()).resolves.toEqual(options)
  })

  it('listBooks omits empty params, encodes special characters, and returns items + meta', async () => {
    const fetchMock = vi.fn().mockImplementation(() =>
      Promise.resolve(
        jsonResponse(200, { data: [{ id: 'B001' }], meta: { page: 1, limit: 10, totalItems: 1, totalPages: 1 } }),
      ),
    )
    vi.stubGlobal('fetch', fetchMock)

    const result = await listBooks({ q: 'a & b #1', genre: 'Pengembangan Diri', page: 2, limit: 10 })

    expect(result).toEqual({
      items: [{ id: 'B001' }],
      meta: { page: 1, limit: 10, totalItems: 1, totalPages: 1 },
    })
    const [url] = fetchMock.mock.calls[0]
    expect(url).toBe('/api/books?q=a+%26+b+%231&genre=Pengembangan+Diri&page=2&limit=10')

    await listBooks({ q: '', genre: '' })
    expect(fetchMock.mock.calls[1][0]).toBe('/api/books')
  })

  it('getBook encodes id in path and returns book', async () => {
    const fetchMock = vi.fn().mockResolvedValue(jsonResponse(200, { data: { id: 'B/1' } }))
    vi.stubGlobal('fetch', fetchMock)

    await expect(getBook('B/1')).resolves.toEqual({ id: 'B/1' })
    expect(fetchMock.mock.calls[0][0]).toBe('/api/books/B%2F1')
  })

  it('createBook sends POST and preserves 409 BOOK_ID_CONFLICT message', async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      jsonResponse(409, { error: { code: 'BOOK_ID_CONFLICT', message: 'ID buku sudah terdaftar di katalog', details: [] } }),
    )
    vi.stubGlobal('fetch', fetchMock)

    await expect(createBook({ id: 'B001' })).rejects.toMatchObject({
      status: 409,
      code: 'BOOK_ID_CONFLICT',
      message: 'ID buku sudah terdaftar di katalog',
    })
  })

  it('updateBook sends PUT without id in body', async () => {
    const fetchMock = vi.fn().mockResolvedValue(jsonResponse(200, { data: { id: 'B001', title: 'Baru' } }))
    vi.stubGlobal('fetch', fetchMock)

    await updateBook('B001', { id: 'B001', title: 'Baru' })

    const [url, options] = fetchMock.mock.calls[0]
    expect(url).toBe('/api/books/B001')
    expect(options.method).toBe('PUT')
    expect(JSON.parse(options.body)).toEqual({ title: 'Baru' })
  })

  it('deleteBook handles 204 No Content', async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response(null, { status: 204 }))
    vi.stubGlobal('fetch', fetchMock)

    await expect(deleteBook('B001')).resolves.toBeUndefined()
    expect(fetchMock.mock.calls[0][1].method).toBe('DELETE')
  })

  it('uploadCover sends FormData with cover field and without Content-Type', async () => {
    const fetchMock = vi.fn().mockResolvedValue(jsonResponse(200, { data: { id: 'B001', coverUrl: '/uploads/covers/a.jpg' } }))
    vi.stubGlobal('fetch', fetchMock)
    const file = new File(['img'], 'cover.jpg', { type: 'image/jpeg' })

    const res = await uploadCover('B001', file)
    expect(res.coverUrl).toBe('/uploads/covers/a.jpg')
    const [url, options] = fetchMock.mock.calls[0]
    expect(url).toBe('/api/books/B001/cover')
    expect(options.method).toBe('PUT')
    expect(options.headers).toBeUndefined()
    expect(options.body).toBeInstanceOf(FormData)
    expect(options.body.get('cover')).toBe(file)
  })
})
