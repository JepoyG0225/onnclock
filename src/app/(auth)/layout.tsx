import { globalPath } from '@/lib/global/paths'
import Image from 'next/image'
import AuthLeftPanel from './auth-left-panel'
import styles from './auth.module.css'
export default function AuthLayout({children}:{children:React.ReactNode}){return <div className={styles.shell}>
  <AuthLeftPanel/>
  <main className={styles.main}>
    <a href="https://onclockph.com/global" className={styles.brand} aria-label="OnClock Global home"><Image src={globalPath('/onclock-logo.png')} alt="OnClock" width={128} height={42} priority/><span>GLOBAL</span></a>
    <div className={styles.form}>{children}</div>
    <footer className={styles.footer}>Need help? <a href="mailto:support@onclockph.com">Contact support</a><span>HR for international teams.</span></footer>
  </main>
</div>}
