import { useRef } from 'react'
import { ChevronDown, RotateCcw, Search } from 'lucide-react'
import { Button } from '../ui/Button.jsx'
import styles from './BookFilterBar.module.css'

export function BookFilterBar({
  searchText,
  genre,
  genres = [],
  onSearchChange,
  onGenreChange,
  onReset,
}) {
  const searchRef = useRef(null)
  const hasFilter = searchText !== '' || genre !== ''

  const handleReset = () => {
    onReset()
    searchRef.current?.focus()
  }

  return (
    <div className={styles.bar}>
      <div className={styles.searchWrap}>
        <Search aria-hidden="true" className={styles.searchIcon} />
        <label htmlFor="book-search" className="visually-hidden">
          Cari judul buku
        </label>
        <input
          id="book-search"
          ref={searchRef}
          type="search"
          value={searchText}
          placeholder="Cari berdasarkan judul buku..."
          className={styles.searchInput}
          onChange={(event) => onSearchChange(event.target.value)}
        />
      </div>

      <div className={styles.controls}>
        <div className={styles.selectWrap}>
          <select
            aria-label="Filter genre"
            value={genre}
            className={styles.genreSelect}
            onChange={(event) => onGenreChange(event.target.value)}
          >
            <option value="">Semua Genre</option>
            {genres.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
          <ChevronDown aria-hidden="true" className={styles.selectChevron} />
        </div>

        <Button
          variant="tint"
          icon={RotateCcw}
          disabled={!hasFilter}
          className={styles.resetButton}
          onClick={handleReset}
        >
          Reset Filter
        </Button>
      </div>
    </div>
  )
}
