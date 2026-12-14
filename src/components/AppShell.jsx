import { Book, ChevronDown, CircleUserRound } from 'lucide-react'
import navCatalogIcon from '../assets/nav-catalog.png'
import navDashboardIcon from '../assets/nav-dashboard.png'
import navMonitoringIcon from '../assets/nav-monitoring.png'
import navProfileIcon from '../assets/nav-profile.png'
import navUsersIcon from '../assets/nav-users.png'
import styles from './AppShell.module.css'

const MENU_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', iconSrc: navDashboardIcon },
  { id: 'catalog', label: 'Katalog Buku', iconSrc: navCatalogIcon },
  { id: 'monitoring', label: 'Monitoring', iconSrc: navMonitoringIcon },
  { id: 'users', label: 'Kelola Pengguna', iconSrc: navUsersIcon },
  { id: 'profile', label: 'Profil', iconSrc: navProfileIcon },
]

export function AppShell({ activeId = 'catalog', children }) {
  return (
    <div className={styles.shell}>
      <a href="#konten" className="skip-link">
        Lewati ke konten utama
      </a>

      <header className={styles.header}>
        <div className={styles.brand}>
          <Book aria-hidden="true" className={styles.brandIcon} />
          <span className={styles.wordmark}>Get The Book</span>
        </div>

        <button
          type="button"
          aria-disabled="true"
          className={styles.adminButton}
          onClick={(event) => event.preventDefault()}
        >
          <CircleUserRound aria-hidden="true" className={styles.adminIcon} />
          <span>Admin</span>
          <ChevronDown aria-hidden="true" className={styles.caretIcon} />
          <span className="visually-hidden">Belum tersedia</span>
        </button>
      </header>

      <nav aria-label="Menu utama" className={styles.sidebar}>
        <ul className={styles.navList}>
          {MENU_ITEMS.map(({ id, label, iconSrc }) => {
            const isActive = id === activeId
            return (
              <li key={id}>
                <a
                  href={isActive ? '#konten' : undefined}
                  aria-current={isActive ? 'page' : undefined}
                  aria-disabled={isActive ? undefined : 'true'}
                  tabIndex={0}
                  className={isActive ? styles.navActive : styles.navItem}
                  onClick={isActive ? undefined : (event) => event.preventDefault()}
                >
                  <img src={iconSrc} alt="" aria-hidden="true" className={styles.navIcon} />
                  <span>{label}</span>
                  {!isActive && <span className="visually-hidden">Belum tersedia</span>}
                </a>
              </li>
            )
          })}
        </ul>
      </nav>

      <main id="konten" tabIndex={-1} className={styles.main}>
        {children}
      </main>
    </div>
  )
}
