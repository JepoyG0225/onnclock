'use client'
import { globalPath } from '@/lib/global/paths'


import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { ArrowDown, ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react'
import Image from 'next/image'
import styles from './showcase.module.css'

const features = [
  { title: 'Your people, together.', category: 'PEOPLE & DOCUMENTS', description: 'Keep employee profiles and supporting documents in one place. Give your team a clearer way to maintain their records and submit files for review.', tags: ['Employee profiles', 'Document checklist', 'Self-service'], image: 'people', screen: 'People directory' },
  { title: 'Every workday, in view.', category: 'TIME & ATTENDANCE', description: 'Bring schedules, clock-ins and daily activity logs into a shared view. Review attendance with the context you need, wherever your team works.', tags: ['Schedules', 'Timesheets', 'Activity logs'], image: 'attendance', screen: 'Team schedules' },
  { title: 'See where work happens.', category: 'LIVE GPS MAP', description: 'See clocked-in employees and their latest reported locations on one map. Filter by employee or department, check work and break status, and review the last location update. This real capture uses demo locations in the Philippine edition.', tags: ['Latest reported locations', 'Attendance status', 'Employee filters'], image: 'gps', screen: 'Live Attendance Map' },
  { title: 'Less chasing. More clarity.', category: 'REQUESTS & APPROVALS', description: 'Give employees a place to submit requests and follow their progress. Help the right approvers review the details and keep everyday decisions moving.', tags: ['Leave requests', 'Approver access', 'Request history'], image: 'requests', screen: 'Leave requests' },
  { title: 'Make room for the work.', category: 'TASKS & COLLABORATION', description: 'Organize team tasks, assign ownership and follow progress. Keep the next step visible without adding another spreadsheet to your day.', tags: ['Task boards', 'Assignments', 'Due dates'], image: 'tasks', screen: 'Team workspace' },
  { title: 'From payroll to payslip.', category: 'PAYROLL PREVIEW', description: 'See the real OnClock payroll workflow: review earnings and deductions, approve a run and open individual payslips. This capture shows the Philippine edition. Country-specific payroll is still being validated for Global and is not available for live use.', tags: ['Philippine edition shown', 'Global payroll coming later'], screen: 'Payroll summary', image: 'payroll' },
]

export default function FeatureShowcase() {
  const section = useRef<HTMLElement>(null)
  const [active, setActive] = useState(0)
  const previous = useRef(0)
  const [outgoing, setOutgoing] = useState<{ index: number; sequence: number } | null>(null)
  useEffect(() => {
    const old = previous.current
    previous.current = active
    if (old === active || window.matchMedia('(prefers-reduced-motion: reduce)').matches) { setOutgoing(null); return }
    setOutgoing({ index: old, sequence: Date.now() })
    const timer = window.setTimeout(() => setOutgoing(null), 780)
    return () => window.clearTimeout(timer)
  }, [active])
  const [compact, setCompact] = useState(true)
  useEffect(() => {
    const query = window.matchMedia('(max-width: 800px), (prefers-reduced-motion: reduce)')
    let frame = 0
    const update = () => {
      frame = 0
      setCompact(query.matches)
      if (query.matches || !section.current) return
      const rect = section.current.getBoundingClientRect()
      const progress = Math.max(0, Math.min(1, -rect.top / Math.max(1, rect.height - window.innerHeight)))
      setActive(Math.min(features.length - 1, Math.floor(progress * features.length)))
    }
    const schedule = () => { if (!frame) frame = requestAnimationFrame(update) }
    update()
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)
    query.addEventListener('change', schedule)
    return () => { cancelAnimationFrame(frame); window.removeEventListener('scroll', schedule); window.removeEventListener('resize', schedule); query.removeEventListener('change', schedule) }
  }, [])
  const select = (requested: number) => {
    const index = (requested + features.length) % features.length
    const wraps = index !== requested
    if (compact) { setActive(index); return }
    if (!section.current) return
    const top = section.current.getBoundingClientRect().top + window.scrollY
    const distance = section.current.offsetHeight - window.innerHeight
    window.scrollTo({ top: top + distance * ((index + 0.15) / features.length), behavior: wraps ? 'instant' : 'smooth' })
  }
  const feature = features[active]
  return <section className={styles.showcase} ref={section} aria-label="Explore the Global workspace">
    <div className={styles.sticky}>
      <div className={styles.heading}><span>THE WORKSPACE, UP CLOSE</span><p>Less scattered. More connected.</p></div>
      <div className={styles.layout}>
        <div className={styles.stack} aria-label={`${feature.screen} actual application preview`}>
          {features.map((item, index) => {
            const depth = (index - active + features.length) % features.length
            return <div key={`${item.screen}-${outgoing?.index === index ? outgoing.sequence : 'rest'}`} className={`${styles.card} ${outgoing?.index === index ? styles.cycleBack : ''}`} aria-hidden={index !== active} style={{ '--back-offset': `${-(features.length - 1) * 16}px`, '--back-scale': 1 - (features.length - 1) * .045, zIndex: features.length - depth, transform: `translateY(${-depth * 16}px) scale(${1 - depth * .045})`, opacity: depth > 2 ? .4 : 1 } as CSSProperties}>
              <div className={styles.browser}><i/><i/><i/><span>onclock / workspace</span><b>{(item.image === 'payroll' || item.image === 'gps') ? 'PH EDITION' : 'GLOBAL'}</b></div>
              <div className={styles.capture}><Image src={globalPath(`/images/global/features/${item.image}${(item.image === 'payroll' || item.image === 'gps') ? '' : '-v2'}.webp`)} alt={`${item.screen} in the actual OnClock ${(item.image === 'payroll' || item.image === 'gps') ? 'Philippine' : 'Global'} app with demo records`} fill sizes="(max-width: 800px) 95vw, 60vw"/></div>
              <div className={styles.caption}><span>0{index + 1} / {(item.image === 'payroll' || item.image === 'gps') ? 'PHILIPPINE EDITION' : 'GLOBAL WORKSPACE'}</span><span>Actual app / Demo data</span></div>
            </div>
          })}
        </div>
        <div className={styles.copy}>
          <div className={styles.index}><strong>0{active + 1}</strong><span>{feature.category}</span></div>
          <div key={active} className={styles.description}><h2>{feature.title}</h2><p>{feature.description}</p><div className={styles.tags}>{feature.tags.map(tag => <span key={tag}>{tag}</span>)}</div></div>
          <a href="mailto:support@onclockph.com?subject=OnClock%20Global%20preview" className={styles.cta}>Explore it with us <ArrowRight size={18}/></a>
          <div className={styles.controls}><span>0{active + 1} / 0{features.length}</span><div className={styles.steps}>{features.map((f, i) => <button key={f.category} aria-label={`Show ${f.category.toLowerCase()}`} aria-pressed={i === active} onClick={() => select(i)}><span className={i <= active ? styles.filled : ''}/></button>)}</div><button aria-label="Previous feature" onClick={() => select(active - 1)}><ChevronLeft size={19}/></button><button aria-label="Next feature" onClick={() => select(active + 1)}><ChevronRight size={19}/></button></div>
          <small className={styles.hint}><ArrowDown size={13}/><span>{compact ? 'Choose a feature to explore' : 'Scroll to explore the workspace'}</span></small>
        </div>
      </div>
    </div>
  </section>
}
