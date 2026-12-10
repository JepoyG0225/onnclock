
import { globalPath } from '@/lib/global/paths'
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, ArrowRight, Globe2, Plus } from "lucide-react";
import styles from "./global.module.css";
import FeatureShowcase from "./FeatureShowcase";

export const metadata: Metadata = {
  title: "OnClock Global | A more human way to manage work",
  description: "Meet OnClock Global: an international HR workspace in development, starting with the United States and Netherlands. Request a preview for your team.",
  alternates: { canonical: "https://onclockph.com/global" },
  openGraph: { title: "Meet OnClock Global", description: "Your people. Your time. One connected workspace. International preview coming first to the US and Netherlands.", url: "https://onclockph.com/global", images: [{ url: "https://onclockph.com/images/global/hr-officer.webp", width: 1672, height: 941, alt: "HR professional working in a bright office" }] },
};
const contact = "mailto:support@onclockph.com?subject=OnClock%20Global%20preview&body=Hi%20OnClock%2C%0A%0AI%27d%20like%20to%20learn%20about%20OnClock%20Global.%0ACompany%3A%20%0ACountry%3A%20%0ATeam%20size%3A%20%0AMain%20HR%20needs%3A%20";
export default function GlobalLanding() {
 return <div className={styles.page}>
  <a href="#main" className={styles.skip}>Skip to content</a>
  <header className={styles.header}>
   <Link href="/" className={styles.brand} aria-label="OnClock Global home"><Image src={globalPath("/onclock-logo.png")} width={128} height={42} alt="OnClock" priority /><span>GLOBAL</span></Link>
   <nav aria-label="Global navigation" className={styles.nav}><a href="#workspace">The workspace</a><a href="#pricing">Pricing</a><a href="#questions">FAQs</a></nav>
   <a href={globalPath(contact)} className={styles.navCta}>Let&apos;s talk <ArrowUpRight size={17}/></a>
  </header>
  <main id="main">
   <section className={styles.hero} aria-labelledby="hero-title">
    <Image className={styles.heroImage} src={globalPath("/images/global/hr-officer.webp")} alt="An American woman HR manager working at her laptop in a sunlit office" fill priority sizes="100vw" />
    <div className={styles.heroShade}/>
    <div className={styles.heroCopy}>
     <p className={styles.eyebrow}><span/> INTRODUCING ONCLOCK GLOBAL</p>
     <h1 id="hero-title">Less admin.<br/>More <em>human.</em></h1>
     <p className={styles.heroText}>Great teams deserve more of your time.<br className={styles.desktopBreak}/> Meet a more connected way to manage people, schedules and everyday HR.</p>
     <div className={styles.heroActions}><a className={styles.primary} href={globalPath(contact)}>Request a preview <ArrowUpRight size={19}/></a><a className={styles.textLink} href="#workspace">Explore the vision <ArrowRight size={17}/></a></div>
     <p className={styles.heroNote}>Built on OnClock. Reimagined for international teams.</p>
    </div>
    <div className={styles.photoNote}><span className={styles.noteIcon}><Globe2 size={22}/></span><div><strong>People first. Wherever you work.</strong><span>One connected HR workspace.</span></div></div>
   </section>
   <section className={styles.introStrip} aria-label="Product direction"><p>A familiar rhythm.<br/><strong>A wider world.</strong></p><span>People & culture</span><span>Time & attendance</span><span>Everyday workflows</span><span>Local context</span></section>
   <section id="workspace" className={styles.section}>
    <div className={styles.sectionHeading}><div><p className={styles.eyebrow}>A LITTLE LESS SCATTERED</p><h2>Make room for<br/>the work that matters.</h2></div><p>Your HR day shouldn&apos;t live across spreadsheets, messages and reminders. We&apos;re bringing those moving pieces into one thoughtful workspace.</p></div>
   </section>
   <FeatureShowcase/>
   <section id="pricing" className={styles.pricing} aria-labelledby="pricing-title">
    <div className={styles.pricingCopy}><p className={styles.eyebrow}>PRICING FOR YOUR PEOPLE</p><h2 id="pricing-title">One workspace.<br/>A clear price.</h2><p>Bring your team together with OnClock Global. Start a conversation about the right setup for your company.</p></div>
    <article className={styles.pricingCard} aria-label="OnClock Global pricing">
     <p className={styles.eyebrow}>ONCLOCK GLOBAL</p>
     <div className={styles.price}><strong>$7</strong><span>/ employee</span></div>
     <p className={styles.pricingDescription}>More time for your people. Less everyday admin.</p>
     <a href={globalPath(contact)} className={styles.primary}>Talk to us about your team <ArrowUpRight size={19}/></a>
     <p className={styles.pricingNote}>Pilot accounts are activated manually. Contact us to confirm availability and billing details for your team.</p>
     <p className={styles.rolloutNote}>Country-specific payroll calculations, tax filings and statutory compliance are not yet available.</p>
    </article>
   </section>
   <section id="questions" className={styles.faqSection}><div><p className={styles.eyebrow}>BEFORE WE MEET</p><h2>A few things<br/>you might ask.</h2></div><div className={styles.faqs}>
    {[
     ["Can we start using OnClock Global today?", "We are preparing the international experience. Request a preview to discuss your team, see the direction and learn what is available before making a decision."],
     ["Which countries are you starting with?", "The United States and Netherlands are our first focus. If your team works elsewhere, tell us about your requirements when you get in touch."],
     ["Does Global already calculate local payroll taxes?", "Not yet. US and Netherlands payroll rules, deductions and reporting are still being validated. We will confirm country-specific payroll availability before offering it for live use."],
     ["Already using OnClock in the Philippines?", "Your current OnClock workspace stays separate. Continue using the Philippine edition for your existing HR and payroll operations."],
    ].map(([q,a])=><details key={q}><summary>{q}<Plus size={18}/></summary><p>{a}</p></details>)}
   </div></section>
   <section className={styles.cta}><p className={styles.eyebrow}>LET&apos;S BUILD A BETTER HR DAY</p><h2>Your next chapter<br/>starts with your people.</h2><p>Tell us about your team. Let&apos;s explore what OnClock Global could do for you.</p><a href={globalPath(contact)} className={styles.primary}>Let&apos;s start a conversation <ArrowUpRight size={19}/></a><small>Opens your email app. No account or payment required.</small></section>
  </main>
  <footer className={styles.footer}><Link href="/" className={styles.brand}><Image src={globalPath("/onclock-logo.png")} width={112} height={36} alt="OnClock"/><span>GLOBAL</span></Link><p>More time for people.</p><a href="https://onclockph.com/">Looking for OnClock Philippines? <ArrowUpRight size={15}/></a></footer>
 </div>;
}
