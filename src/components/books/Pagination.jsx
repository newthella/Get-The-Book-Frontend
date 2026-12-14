import { Button } from '../ui/Button.jsx'
import styles from './Pagination.module.css'

export function Pagination({ page = 1, totalPages = 1, onPageChange }) {
  const safeTotal = Math.max(1, totalPages)
  const pages = Array.from({ length: safeTotal }, (_, index) => index + 1)

  return (
    <nav aria-label="Halaman" className={styles.nav}>
      <p className={`${styles.summary} tabular-nums`}>
        Halaman {page} dari {safeTotal}
      </p>

      <div className={styles.pages}>
        <Button
          variant="outline"
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
        >
          Sebelumnya
        </Button>

        {pages.map((pageNumber) => {
          const isCurrent = pageNumber === page
          return (
            <Button
              key={pageNumber}
              variant={isCurrent ? 'primary' : 'outline'}
              aria-current={isCurrent ? 'page' : undefined}
              className={`tabular-nums ${isCurrent ? styles.activePage : ''}`.trim()}
              onClick={() => onPageChange(pageNumber)}
            >
              {pageNumber}
            </Button>
          )
        })}

        <Button
          variant="outline"
          disabled={page >= safeTotal}
          onClick={() => onPageChange(page + 1)}
        >
          Berikutnya
        </Button>
      </div>
    </nav>
  )
}
