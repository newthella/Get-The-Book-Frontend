import { Eye, Pencil, Trash2 } from 'lucide-react'
import { Button } from '../ui/Button.jsx'
import { StatusBadge } from '../ui/StatusBadge.jsx'
import styles from './BookTable.module.css'

const COLUMNS = [
  'ID Buku',
  'Judul Buku',
  'Genre',
  'Penulis',
  'Penerbit',
  'Bahasa',
  'Deskripsi Fisik',
  'Tahun Terbit',
  'ISBN/ISSN',
  'Status/Stok',
  'Aksi',
]

export function BookTable({
  status,
  items = [],
  hasFilter = false,
  onView,
  onEdit,
  onDelete,
  onRetry,
}) {
  const renderBody = () => {
    if (status === 'loading') {
      return (
        <tr>
          <td colSpan={COLUMNS.length} className={styles.statusCell}>
            Memuat data buku…
          </td>
        </tr>
      )
    }

    if (status === 'error') {
      return (
        <tr>
          <td colSpan={COLUMNS.length} className={styles.statusCell}>
            <div className={styles.errorWrap}>
              <span>Daftar buku gagal dimuat.</span>
              <Button variant="tint" onClick={onRetry}>
                Coba Lagi
              </Button>
            </div>
          </td>
        </tr>
      )
    }

    if (status === 'empty' || items.length === 0) {
      return (
        <tr>
          <td colSpan={COLUMNS.length} className={styles.statusCell}>
            {hasFilter
              ? 'Tidak ada buku yang cocok dengan pencarian.'
              : 'Belum ada buku di katalog.'}
          </td>
        </tr>
      )
    }

    return items.map((book) => {
      const isAvailable = Number(book.stock) > 0
      const badgeVariant = isAvailable ? 'success' : 'danger'
      const badgeLabel = isAvailable ? `Tersedia: ${book.stock}` : 'Tidak Tersedia'

      return (
        <tr key={book.id}>
          <td className={`${styles.td} tabular-nums`}>{book.id}</td>
          <td className={styles.td}>{book.title}</td>
          <td className={styles.td}>{book.genre}</td>
          <td className={styles.td}>{book.author}</td>
          <td className={styles.td}>{book.publisher}</td>
          <td className={styles.td}>{book.language}</td>
          <td className={styles.td}>
            <span className={styles.description}>{book.physicalDescription}</span>
          </td>
          <td className={`${styles.td} tabular-nums`}>{book.publicationYear}</td>
          <td className={`${styles.td} tabular-nums`}>{book.isbnIssn}</td>
          <td className={styles.td}>
            <StatusBadge variant={badgeVariant}>{badgeLabel}</StatusBadge>
          </td>
          <td className={styles.td}>
            <div className={styles.actions}>
              <Button
                variant="action-view"
                icon={Eye}
                aria-label={`Lihat detail buku ${book.title}`}
                onClick={(event) => onView?.(book, event.currentTarget)}
              >
                Lihat Detail Buku
              </Button>
              <Button
                variant="action-edit"
                icon={Pencil}
                aria-label={`Edit buku ${book.title}`}
                onClick={(event) => onEdit?.(book, event.currentTarget)}
              >
                Edit Buku
              </Button>
              <Button
                variant="action-danger"
                icon={Trash2}
                aria-label={`Hapus buku ${book.title}`}
                onClick={(event) => onDelete?.(book, event.currentTarget)}
              >
                Hapus Buku
              </Button>
            </div>
          </td>
        </tr>
      )
    })
  }

  return (
    <div className={styles.tableWrap}>
      <table
        aria-busy={status === 'loading' ? 'true' : undefined}
        className={styles.table}
      >
        <caption className="visually-hidden">Daftar buku</caption>
        <thead>
          <tr>
            {COLUMNS.map((heading) => (
              <th key={heading} scope="col" className={styles.th}>
                {heading}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>{renderBody()}</tbody>
      </table>
    </div>
  )
}
