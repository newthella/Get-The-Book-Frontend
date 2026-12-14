import { act, renderHook, waitFor } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import * as booksApi from '../api/books-api.js'
import { useBooks } from './useBooks.js'

describe('useBooks', () => {
  beforeEach(() => {
    vi.spyOn(booksApi, 'getBookOptions').mockResolvedValue({
      genres: ['Komedi', 'Petualangan'],
      languages: ['Indonesia'],
      statuses: [
        { value: 'AVAILABLE', label: 'Tersedia' },
        { value: 'UNAVAILABLE', label: 'Tidak Tersedia' },
      ],
    })
    vi.spyOn(booksApi, 'listBooks').mockResolvedValue({
      items: [{ id: 'B001', title: 'Laskar Pelangi' }],
      meta: { page: 1, limit: 10, totalItems: 1, totalPages: 1 },
    })
  })

  afterEach(() => {
    vi.useRealTimers()
    vi.restoreAllMocks()
  })

  it('loads options once and fetches initial book list', async () => {
    const { result } = renderHook(() => useBooks())

    await waitFor(() => expect(result.current.status).toBe('success'))
    expect(booksApi.getBookOptions).toHaveBeenCalledTimes(1)
    expect(booksApi.listBooks).toHaveBeenCalledWith(
      expect.objectContaining({ q: '', genre: '', page: 1, limit: 10 }),
    )
    expect(result.current.items).toHaveLength(1)
    expect(result.current.options.genres).toEqual(['Komedi', 'Petualangan'])
  })

  it('falls back to empty options when getBookOptions fails without blocking list', async () => {
    booksApi.getBookOptions.mockRejectedValueOnce(new Error('Options failed'))
    const { result } = renderHook(() => useBooks())

    await waitFor(() => expect(result.current.status).toBe('success'))
    expect(result.current.options.genres).toEqual([])
    expect(result.current.items).toHaveLength(1)
  })

  it('debounces searchText by 300ms and resets page to 1', async () => {
    vi.useFakeTimers()
    const { result } = renderHook(() => useBooks())

    await act(async () => {
      await Promise.resolve()
    })

    act(() => {
      result.current.setPage(2)
    })
    await act(async () => {
      await Promise.resolve()
    })

    act(() => {
      result.current.setSearchText('laskar')
    })

    expect(booksApi.listBooks).not.toHaveBeenLastCalledWith(
      expect.objectContaining({ q: 'laskar' }),
    )

    await act(async () => {
      vi.advanceTimersByTime(300)
      await Promise.resolve()
    })

    expect(booksApi.listBooks).toHaveBeenLastCalledWith(
      expect.objectContaining({ q: 'laskar', page: 1 }),
    )
  })

  it('aborts previous in-flight request when query changes', async () => {
    const signals = []
    booksApi.listBooks.mockImplementation(({ signal }) => {
      signals.push(signal)
      return new Promise(() => {})
    })

    const { result } = renderHook(() => useBooks())
    expect(signals).toHaveLength(1)
    expect(signals[0].aborted).toBe(false)

    act(() => {
      result.current.setGenre('Komedi')
    })

    expect(signals[0].aborted).toBe(true)
    expect(signals).toHaveLength(2)
  })

  it('handles error status and reload()', async () => {
    booksApi.listBooks.mockRejectedValueOnce(new Error('Network error'))
    const { result } = renderHook(() => useBooks())

    await waitFor(() => expect(result.current.status).toBe('error'))

    booksApi.listBooks.mockResolvedValueOnce({
      items: [{ id: 'B001', title: 'Laskar Pelangi' }],
      meta: { page: 1, limit: 10, totalItems: 1, totalPages: 1 },
    })

    act(() => {
      result.current.reload()
    })

    await waitFor(() => expect(result.current.status).toBe('success'))
    expect(result.current.items).toHaveLength(1)
  })
})
