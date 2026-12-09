import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, ArrowRight, Globe2, Users, Clock3, CalendarDays, FileCheck2, Check, Plus } from "lucide-react";
import styles from "./global.module.css";

export const metadata: Metadata = {
  title: "OnClock Global | A more human way to manage work",
  description: "Meet OnClock Global: an international HR workspace in development, starting with the United States and Netherlands. Request a preview for your team.",
  alternates: { canonical: "https://onclockph.com/global" },
  openGraph: { title: "Meet OnClock Global", description: "Your people. Your time. One connected workspace. International preview coming first to the US and Netherlands.", url: "https://onclockph.com/global", images: [{ url: "https://onclockph.com/images/global/hr-officer.webp", width: 1672, height: 941, alt: "HR professional working in a bright office" }] },
};
const contact = "mailto:support@onclockph.com?subject=OnClock%20Global%20preview&body=Hi%20OnClock%2C%0A%0AI%27d%20like%20to%20learn%20about%20OnClock%20Global.%0ACompany%3A%20%0ACountry%3A%20%0ATeam%20size%3A%20%0AMain%20HR%20needs%3A%20";
const features = [
  { icon: Users, number: "01", title: "Know your people.", text: "A home for employee records, documents and the moments that shape their journey.", tag: "PEOPLE & DOCUMENTS" },
  { icon: Clock3, number: "02", title: "Make time clearer.", text: "Bring schedules, attendance and daily activities together, wherever work happens.", tag: "TIME & ATTENDANCE" },
  { icon: CalendarDays, number: "03", title: "Keep work moving.", text: "Give leave requests, expenses and everyday approvals a clear path forward.", tag: "REQUESTS & APPROVALS" },
  { icon: FileCheck2, number: "04", title: "See the bigger picture.", text: "Turn scattered HR information into a shared view for your team and business.", tag: "REPORTS & INSIGHTS" },
];
export default function GlobalLanding() {
 return <div className={styles.page}>
  <a href="#main" className={styles.skip}>Skip to content</a>
  <header className={styles.header}>
   <Link href="/global" className={styles.brand} aria-label="OnClock Global home"><Image src="/onclock-logo.png" width={128} height={42} alt="OnClock" priority /><span>GLOBAL</span></Link>
   <nav aria-label="Global navigation" className={styles.nav}><a href="#workspace">The workspace</a><a href="#countries">Going global</a><a href="#questions">FAQs</a></nav>
   <a href={contact} className={styles.navCta}>Let&apos;s talk <ArrowUpRight size={17}/></a>
  </header>
  <main id="main">
   <section className={styles.hero} aria-labelledby="hero-title">
    <Image className={styles.heroImage} src="/images/global/hr-officer.webp" alt="An American woman HR manager working at her laptop in a sunlit office" fill priority sizes="100vw" />
    <div className={styles.heroShade}/>
    <div className={styles.heroCopy}>
     <p className={styles.eyebrow}><span/> INTRODUCING ONCLOCK GLOBAL</p>
     <h1 id="hero-title">Less admin.<br/>More <em>human.</em></h1>
     <p className={styles.heroText}>Great teams deserve more of your time.<br className={styles.desktopBreak}/> Meet a more connected way to manage people, schedules and everyday HR.</p>
     <div className={styles.heroActions}><a className={styles.primary} href={contact}>Request a preview <ArrowUpRight size={19}/></a><a className={styles.textLink} href="#workspace">Explore the vision <ArrowRight size={17}/></a></div>
     <p className={styles.heroNote}>Built on OnClock. Reimagined for international teams.</p>
    </div>
    <div className={styles.photoNote}><span className={styles.noteIcon}><Globe2 size={22}/></span><div><strong>People first. Wherever you work.</strong><span>One connected HR workspace.</span></div></div>
   </section>
   <section className={styles.introStrip} aria-label="Product direction"><p>A familiar rhythm.<br/><strong>A wider world.</strong></p><span>People & culture</span><span>Time & attendance</span><span>Everyday workflows</span><span>Local context</span></section>
   <section id="workspace" className={styles.section}>
    <div className={styles.sectionHeading}><div><p className={styles.eyebrow}>A LITTLE LESS SCATTERED</p><h2>Make room for<br/>the work that matters.</h2></div><p>Your HR day shouldn&apos;t live across spreadsheets, messages and reminders. We&apos;re bringing those moving pieces into one thoughtful workspace.</p></div>
    <div className={styles.features}>{features.map(f=><article className={styles.feature} key={f.number}><div className={styles.featureTop}><f.icon size={25}/><span>{f.number}</span></div><p className={styles.featureTag}>{f.tag}</p><h3>{f.title}</h3><p>{f.text}</p></article>)}</div>
    <p className={styles.previewLabel}>A look at the Global product direction. Feature availability will be confirmed during your preview.</p>
   </section>
   <section id="countries" className={styles.countries}>
    <div className={styles.countriesCopy}><p className={styles.eyebrow}>GLOBAL REACH. LOCAL CONTEXT.</p><h2>Different places.<br/>The same care<br/>for your people.</h2><p>One-size-fits-all doesn&apos;t work for every country. OnClock Global is being built around local currencies, time zones and employment requirements.</p><a href={contact} className={styles.textLink}>Tell us where your team works <ArrowUpRight size={18}/></a></div>
    <div className={styles.countryList}>
     <article><div className={styles.countryTop}><span className={styles.countryCode}>US</span><span className={styles.phase}>INITIAL ROLLOUT</span></div><h3>United States</h3><p>USD &middot; Regional time zones</p><div className={styles.countryDetail}><Check size={16}/> Country and state setup in development</div></article>
     <article><div className={styles.countryTop}><span className={styles.countryCode}>NL</span><span className={styles.phase}>INITIAL ROLLOUT</span></div><h3>Netherlands</h3><p>EUR &middot; Europe/Amsterdam</p><div className={styles.countryDetail}><Check size={16}/> Dutch regional formatting in development</div></article>
     <p className={styles.rolloutNote}>OnClock Global is in development. Country-specific payroll calculations, tax filings and statutory compliance are not yet available. Preview discussions help us understand your team&apos;s needs.</p>
    </div>
   </section>
   <section id="questions" className={styles.faqSection}><div><p className={styles.eyebrow}>BEFORE WE MEET</p><h2>A few things<br/>you might ask.</h2></div><div className={styles.faqs}>
    {[
     ["Can we start using OnClock Global today?", "We are preparing the international experience. Request a preview to discuss your team, see the direction and learn what is available before making a decision."],
     ["Which countries are you starting with?", "The United States and Netherlands are our first focus. If your team works elsewhere, tell us about your requirements when you get in touch."],
     ["Does Global already calculate local payroll taxes?", "Not yet. US and Netherlands payroll rules, deductions and reporting are still being validated. We will confirm country-specific payroll availability before offering it for live use."],
     ["Already using OnClock in the Philippines?", "Your current OnClock workspace stays separate. Continue using the Philippine edition for your existing HR and payroll operations."],
    ].map(([q,a])=><details key={q}><summary>{q}<Plus size={18}/></summary><p>{a}</p></details>)}
   </div></section>
   <section className={styles.cta}><p className={styles.eyebrow}>LET&apos;S BUILD A BETTER HR DAY</p><h2>Your next chapter<br/>starts with your people.</h2><p>Tell us about your team. Let&apos;s explore what OnClock Global could do for you.</p><a href={contact} className={styles.primary}>Let&apos;s start a conversation <ArrowUpRight size={19}/></a><small>Opens your email app. No account or payment required.</small></section>
  </main>
  <footer className={styles.footer}><Link href="/global" className={styles.brand}><Image src="/onclock-logo.png" width={112} height={36} alt="OnClock"/><span>GLOBAL</span></Link><p>More time for people.</p><Link href="/">Looking for OnClock Philippines? <ArrowUpRight size={15}/></Link></footer>
 </div>;
}
