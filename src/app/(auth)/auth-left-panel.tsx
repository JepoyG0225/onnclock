import Image from 'next/image'
import { Globe2, Clock3, Users, ArrowLeft } from 'lucide-react'
import { globalPath } from '@/lib/global/paths'
import styles from './auth.module.css'
export default function AuthLeftPanel(){return <aside className={styles.story}>
  <Image src={globalPath('/images/global/hr-officer.webp')} alt="" fill priority sizes="50vw" className={styles.photo}/>
  <div className={styles.shade}/>
  <a href="https://onclockph.com/global" className={styles.back}><ArrowLeft size={16}/> Back to OnClock Global</a>
  <div className={styles.storyCopy}><p className={styles.eyebrow}>YOUR PEOPLE. ONE WORKSPACE.</p><h1>A better rhythm<br/>for your working day.</h1><p>Bring your people, time and everyday HR together. Built for teams working across borders.</p>
  <div className={styles.benefits}><span><Users size={19}/> Connected employee records</span><span><Clock3 size={19}/> Schedules and attendance</span><span><Globe2 size={19}/> Company currency and timezone</span></div></div>
  <p className={styles.storyFooter}>OnClock Global / International teams</p>
</aside>}
