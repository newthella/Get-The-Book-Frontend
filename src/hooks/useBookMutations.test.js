import { act, renderHook } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import * as booksApi from '../api/books-api.js'
import { ApiError } from '../api/http-client.js'
import { toFormOutcome, useBookMutations } from './useBookMutations.js'

describe('useBookMutations', () => {
  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('saveBook creates book and uploads cover when coverFile is provided', async () => {
    vi.spyOn(booksApi, 'createBook').mockResolvedValue({ id: 'B003', title: 'Salmon' })
    vi.spyOn(booksApi, 'uploadCover').mockResolvedValue({ id: 'B003', coverUrl: '/uploads/covers/a.jpg' })
    const file = new File(['img'], 'a.jpg', { type: 'image/jpeg' })

    const { result } = renderHook(() => useBookMutations())
    let outcome
    await act(async () => {
      outcome = await result.current.saveBook({ mode: 'create', input: { id: 'B003' }, coverFile: file })
    })

    expect(outcome).toEqual({ book: { id: 'B003', coverUrl: '/uploads/covers/a.jpg' }, coverError: null })
  })

  it('saveBook returns coverError when book saves but uploadCover fails', async () => {
    vi.spyOn(booksApi, 'createBook').mockResolvedValue({ id: 'B003', title: 'Salmon' })
    const coverErr = new ApiError({ status: 413, code: 'COVER_TOO_LARGE', message: 'Ukuran gambar maksimal 2 MB.' })
    vi.spyOn(booksApi, 'uploadCover').mockRejectedValue(coverErr)
    const file = new File(['img'], 'a.jpg', { type: 'image/jpeg' })

    const { result } = renderHook(() => useBookMutations())
    let outcome
    await act(async () => {
      outcome = await result.current.saveBook({ mode: 'create', input: { id: 'B003' }, coverFile: file })
    })

    expect(outcome).toEqual({ book: { id: 'B003', title: 'Salmon' }, coverError: coverErr })
  })

  it('toFormOutcome maps all backend error branches', () => {
    expect(
      toFormOutcome(
        new ApiError({
          status: 400,
          code: 'VALIDATION_ERROR',
          message: 'Data buku belum valid.',
          details: [{ field: 'isbnIssn', message: 'ISBN tidak valid' }],
        }),
        'create',
      ),
    ).toEqual({ fieldErrors: { isbnIssn: 'ISBN tidak valid' } })

    expect(
      toFormOutcome(
        new ApiError({ status: 409, code: 'BOOK_ID_CONFLICT', message: 'ID buku sudah terdaftar di katalog' }),
        'create',
      ),
    ).toEqual({
      result: {
        variant: 'failure',
        title: 'Buku gagal ditambahkan!',
        reason: 'ID buku sudah terdaftar di katalog',
      },
      fieldErrors: { id: 'ID buku sudah terdaftar di katalog' },
      keepForm: true,
    })

    expect(
      toFormOutcome(new ApiError({ status: 401, code: 'UNAUTHORIZED', message: 'Akses ditolak.' }), 'edit'),
    ).toEqual({
      result: {
        variant: 'failure',
        title: 'Buku gagal diperbarui!',
        reason: 'Akses ditolak. Periksa konfigurasi API key.',
      },
      keepForm: true,
    })

    expect(
      toFormOutcome(new ApiError({ status: 404, code: 'BOOK_NOT_FOUND', message: 'Buku tidak ditemukan.' }), 'edit'),
    ).toEqual({
      result: {
        variant: 'failure',
        title: 'Buku gagal diperbarui!',
        reason: 'Buku tidak ditemukan.',
      },
      closeAndReload: true,
    })
  })
})
