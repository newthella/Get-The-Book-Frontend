import { request, UPLOAD_TIMEOUT_MS } from './http-client.js'

function buildBooksQuery({ q, genre, page, limit }) {
  const params = new URLSearchParams()
  if (q !== undefined && q !== '') params.set('q', q)
  if (genre !== undefined && genre !== '') params.set('genre', genre)
  if (page !== undefined && page !== '') params.set('page', String(page))
  if (limit !== undefined && limit !== '') params.set('limit', String(limit))
  const qs = params.toString()
  return qs ? `?${qs}` : ''
}

export async function getBookOptions({ signal } = {}) {
  const payload = await request('GET', '/book-options', { signal })
  return payload.data
}

export async function listBooks({ q, genre, page, limit, signal } = {}) {
  const query = buildBooksQuery({ q, genre, page, limit })
  const payload = await request('GET', `/books${query}`, { signal })
  return { items: payload.data, meta: payload.meta }
}

export async function getBook(id, { signal } = {}) {
  const payload = await request('GET', `/books/${encodeURIComponent(id)}`, { signal })
  return payload.data
}

export async function createBook(input) {
  const payload = await request('POST', '/books', { body: input })
  return payload.data
}

export async function updateBook(id, input) {
  const body = { ...input }
  delete body.id
  const payload = await request('PUT', `/books/${encodeURIComponent(id)}`, { body })
  return payload.data
}

export async function deleteBook(id) {
  await request('DELETE', `/books/${encodeURIComponent(id)}`)
}

export async function uploadCover(id, file) {
  const formData = new FormData()
  formData.append('cover', file)
  const payload = await request('PUT', `/books/${encodeURIComponent(id)}/cover`, {
    body: formData,
    timeoutMs: UPLOAD_TIMEOUT_MS,
  })
  return payload.data
}
