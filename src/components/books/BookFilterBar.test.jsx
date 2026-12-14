import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { BookFilterBar } from './BookFilterBar.jsx'

describe('BookFilterBar', () => {
  it('calls onSearchChange, onGenreChange, and disables Reset Filter when no filter is active', async () => {
    const user = userEvent.setup()
    const onSearchChange = vi.fn()
    const onGenreChange = vi.fn()
    const onReset = vi.fn()

    render(
      <BookFilterBar
        searchText=""
        genre=""
        genres={['Komedi', 'Petualangan']}
        onSearchChange={onSearchChange}
        onGenreChange={onGenreChange}
        onReset={onReset}
      />,
    )

    const searchInput = screen.getByLabelText('Cari judul buku')
    expect(searchInput).toHaveAttribute('placeholder', 'Cari berdasarkan judul buku...')
    expect(screen.getByRole('button', { name: 'Reset Filter' })).toBeDisabled()

    await user.type(searchInput, 'a')
    expect(onSearchChange).toHaveBeenCalledWith('a')

    await user.selectOptions(screen.getByLabelText('Filter genre'), 'Komedi')
    expect(onGenreChange).toHaveBeenCalledWith('Komedi')
  })

  it('focuses search input when Reset Filter is clicked', async () => {
    const user = userEvent.setup()
    const onReset = vi.fn()

    render(
      <BookFilterBar
        searchText="laskar"
        genre=""
        genres={['Komedi']}
        onSearchChange={vi.fn()}
        onGenreChange={vi.fn()}
        onReset={onReset}
      />,
    )

    const resetBtn = screen.getByRole('button', { name: 'Reset Filter' })
    expect(resetBtn).toBeEnabled()
    await user.click(resetBtn)

    expect(onReset).toHaveBeenCalledTimes(1)
    expect(screen.getByLabelText('Cari judul buku')).toHaveFocus()
  })
})
