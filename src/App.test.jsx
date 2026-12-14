import { render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import * as booksApi from './api/books-api.js'
import App from './App.jsx'

describe('App', () => {
  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('renders the catalog heading inside AppShell', () => {
    vi.spyOn(booksApi, 'getBookOptions').mockResolvedValue({
      genres: [],
      languages: [],
      statuses: [],
    })
    vi.spyOn(booksApi, 'listBooks').mockResolvedValue({
      items: [],
      meta: { page: 1, limit: 10, totalItems: 0, totalPages: 1 },
    })

    render(<App />)
    expect(screen.getByRole('heading', { name: 'Katalog Buku' })).toBeInTheDocument()
  })
})
