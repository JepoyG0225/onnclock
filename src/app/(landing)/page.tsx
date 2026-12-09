import Link from "next/link";
import Image from "next/image";
import {
  ArrowRight,
  Check,
  Clock3,
  Calculator,
  Users,
  CalendarDays,
  FileCheck2,
  GraduationCap,
  ArrowUpRight,
  CheckCircle2,
} from "lucide-react";
import { LandingNav } from "./landing-nav";
import styles from "./landing.module.css";

const features = [
  {
    icon: Clock3,
    title: "Attendance you can work with",
    text: "Bring schedules, time records, daily activity logs and approval requests into one place.",
    tags: "Schedules / DTR / Activity logs",
  },
  {
    icon: Calculator,
    title: "A clearer path to payday",
    text: "Review earnings, deductions and adjustments before approving each payroll run.",
    tags: "Payroll / Payslips / 13th-month pay",
  },
  {
    icon: CalendarDays,
    title: "Requests without the chasing",
    text: "Give employees a place to file leave, cash advances and expense claims, with approval workflows for your team.",
    tags: "Leave / Cash advances / Expenses",
  },
  {
    icon: Users,
    title: "People records, connected",
    text: "Keep employee profiles, documents and recruitment organized throughout the employee journey.",
    tags: "Employee records / Recruitment / HR Center",
  },
  {
    icon: FileCheck2,
    title: "Reports with the details",
    text: "Review attendance, payroll reconciliation and HR analytics from a central reporting workspace.",
    tags: "Reports Center / Reconciliation / Analytics",
  },
  {
    icon: GraduationCap,
    title: "Room for your people to grow",
    text: "Manage courses, certifications and performance reviews alongside everyday HR work.",
    tags: "Learning / Certifications / Performance",
  },
];
export default function LandingPage() {
  return (
    <div className={styles.page}>
      <LandingNav />
      <main id="main-content">
        <section className={styles.hero}>
          <div className={styles.container}>
            <div className={styles.heroGrid}>
              <div>
                <p className={styles.eyebrow}>
                  <span /> HR & PAYROLL FOR PHILIPPINE TEAMS
                </p>
                <h1>
                  More time for people.
                  <br />
                  <em>Less payroll paperwork.</em>
                </h1>
                <p className={styles.lead}>
                  Connect attendance, payroll and everyday HR in one workspace.
                  Give your team clarity from the first clock-in to the next
                  payday.
                </p>
                <div className={styles.actions}>
                  <Link href="/register" className={styles.primary}>
                    Get started <ArrowRight size={18} />
                  </Link>
                  <a href="#features" className={styles.secondary}>
                    Explore OnClock <ArrowUpRight size={18} />
                  </a>
                </div>
                <div className={styles.heroNotes}>
                  <span>
                    <Check size={15} /> Built for Philippine teams
                  </span>
                  <span>
                    <Check size={15} /> Employee self-service
                  </span>
                </div>
              </div>
              <div className={styles.preview}>
                <div className={styles.previewTop}>
                  <Image
                    src="/onclock-logo.png"
                    alt="OnClock"
                    width={100}
                    height={32}
                  />
                  <span>Product overview</span>
                </div>
                <div className={styles.previewBody}>
                  <div className={styles.previewHeading}>
                    <div>
                      <small>PAYROLL WORKSPACE</small>
                      <h2>Ready for payday.</h2>
                    </div>
                    <span className={styles.roundIcon}>
                      <Calculator size={23} />
                    </span>
                  </div>
                  <div className={styles.previewStats}>
                    <div>
                      <small>Payroll period</small>
                      <strong>December 1-15</strong>
                    </div>
                    <div>
                      <small>Workflow</small>
                      <strong>Review & approve</strong>
                    </div>
                  </div>
                  <div className={styles.workflow}>
                    <span>
                      <Check size={13} /> Period
                    </span>
                    <span className={styles.current}>2 Review inputs</span>
                    <span>3 Approval</span>
                  </div>
                  <div className={styles.table}>
                    <div>
                      <span>PAYROLL ITEMS</span>
                      <span>REVIEW</span>
                    </div>
                    {[
                      "Basic pay & attendance",
                      "Additional earnings",
                      "Mandatory deductions",
                    ].map((t) => (
                      <div key={t}>
                        <span>{t}</span>
                        <CheckCircle2 size={17} />
                      </div>
                    ))}
                  </div>
                  <div className={styles.previewBottom}>
                    <span>
                      <CheckCircle2 size={18} /> One organized payroll workflow
                    </span>
                    <ArrowRight size={18} />
                  </div>
                  <p className={styles.sample}>
                    Illustrative preview. Your company data stays in your
                    workspace.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>
        <div className={styles.strip}>
          <div className={styles.container}>
            <span>ONE CONNECTED WORKSPACE</span>
            <p>
              Attendance <i /> Payroll <i /> People <i /> Employee portal
            </p>
          </div>
        </div>
        <section id="features" className={styles.section}>
          <div className={styles.container}>
            <div className={styles.sectionHeading}>
              <div>
                <p className={styles.eyebrow}>THE EVERYDAY HR ESSENTIALS</p>
                <h2>
                  Less switching between tools.
                  <br />
                  More getting things done.
                </h2>
              </div>
              <p>
                Keep the work connected, so HR teams and business owners can see
                what needs attention and move forward.
              </p>
            </div>
            <div className={styles.featureGrid}>
              {features.map(({ icon: Icon, title, text, tags }) => (
                <article className={styles.feature} key={title}>
                  <span className={styles.icon}>
                    <Icon size={22} />
                  </span>
                  <h3>{title}</h3>
                  <p>{text}</p>
                  <small>{tags}</small>
                </article>
              ))}
            </div>
          </div>
        </section>
        <section id="compliance" className={styles.localSection}>
          <div className={styles.container}>
            <div className={styles.localGrid}>
              <div>
                <p className={styles.eyebrow}>MADE FOR LOCAL WORKFLOWS</p>
                <h2>
                  Philippine payroll.
                  <br />
                  With the details in view.
                </h2>
                <p>
                  Bring government contribution settings, attendance-based
                  adjustments and payroll reviews into a workflow your team can
                  follow.
                </p>
                <Link href="/register" className={styles.textLink}>
                  Set up your workspace <ArrowRight size={17} />
                </Link>
              </div>
              <div className={styles.checkList}>
                {[
                  [
                    "Government contributions",
                    "Manage SSS, PhilHealth and Pag-IBIG settings alongside withholding tax.",
                  ],
                  [
                    "Pay beyond the regular cutoff",
                    "Prepare 13th-month pay, final pay and eligible leave encashment.",
                  ],
                  [
                    "Review before approval",
                    "Inspect payroll inputs and detailed computations before finalizing.",
                  ],
                ].map(([title, text]) => (
                  <div key={title}>
                    <CheckCircle2 size={22} />
                    <div>
                      <h3>{title}</h3>
                      <p>{text}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
        <section id="how-it-works" className={styles.section}>
          <div className={styles.container}>
            <div className={styles.centerHeading}>
              <p className={styles.eyebrow}>A CLEAR START</p>
              <h2>From setup to your first payroll.</h2>
              <p>
                A guided company setup helps you keep track of what is ready and
                what comes next.
              </p>
            </div>
            <div className={styles.steps}>
              {[
                [
                  "Build your company workspace",
                  "Set up departments, positions, employees and access permissions.",
                ],
                [
                  "Set the rules for your team",
                  "Configure schedules, leave policies and payroll settings.",
                ],
                [
                  "Review, approve and share",
                  "Check attendance, compute payroll and make payslips available to employees.",
                ],
              ].map(([title, text], i) => (
                <article key={title}>
                  <span>0{i + 1}</span>
                  <h3>{title}</h3>
                  <p>{text}</p>
                </article>
              ))}
            </div>
          </div>
        </section>
        <section className={styles.cta}>
          <div className={styles.container}>
            <div>
              <p className={styles.eyebrow}>
                YOUR NEXT PAYDAY, BETTER ORGANIZED
              </p>
              <h2>Give HR a little more breathing room.</h2>
              <p>
                Bring your people, attendance and payroll together with OnClock.
              </p>
            </div>
            <Link href="/register" className={styles.primary}>
              Create your account <ArrowRight size={18} />
            </Link>
          </div>
        </section>
      </main>
      <footer className={styles.footer}>
        <div className={styles.container}>
          <div>
            <Link href="/" aria-label="OnClock home">
              <Image
                src="/onclock-logo.png"
                alt="OnClock"
                width={116}
                height={38}
              />
            </Link>
            <p>HR and payroll, connected.</p>
          </div>
          <nav aria-label="Footer">
            <Link href="/download">Download apps</Link>
            <Link href="/support">Support</Link>
            <Link href="/privacy">Privacy</Link>
            <Link href="/terms">Terms</Link>
            <Link href="/login">Sign in</Link>
          </nav>
        </div>
        <div className={styles.copyright}>
          (c) {new Date().getFullYear()} OnClock. All rights reserved.
        </div>
      </footer>
    </div>
  );
}
