'use client'
import { useEffect, useState } from 'react'
import { signIn } from 'next-auth/react'
import Image from 'next/image'
import Link from 'next/link'
import { ArrowRight, Eye, EyeOff, Loader2, Lock, Mail } from 'lucide-react'
import { globalFetch as fetch, globalPath, portalCookie } from '@/lib/global/paths'
import AuthLeftPanel from '../../(auth)/auth-left-panel'
import styles from '../../(auth)/auth.module.css'
interface CompanyInfo {name:string;logoUrl:string|null}
export default function PortalLoginPage(){
 const [email,setEmail]=useState(''),[password,setPassword]=useState(''),[showPassword,setShowPassword]=useState(false),[loading,setLoading]=useState(false),[error,setError]=useState(''),[company,setCompany]=useState<CompanyInfo|null>(null)
 useEffect(()=>{let active=true;fetch('/api/companies/by-host').then(r=>r.ok?r.json():null).then(data=>{if(active)setCompany(data?.company??null)}).catch(()=>{});return()=>{active=false}},[])
 async function handleLogin(e:React.FormEvent){e.preventDefault();setError('');setLoading(true);try{const result=await signIn('credentials',{email:email.trim().toLowerCase(),password,loginType:'portal',redirect:false});if(result?.error||!result?.ok){setError('We could not sign you in. Check your email and password, or contact your HR team.');return}document.cookie=portalCookie(true);window.location.assign(globalPath('/portal'))}catch{setError('Unable to connect. Please try again.')}finally{setLoading(false)}}
 return <div className={styles.shell}>
 <AuthLeftPanel/>
 <main className={styles.main}>
 <a href="https://onclockph.com/global" className={styles.brand} aria-label="OnClock Global home"><Image src={globalPath('/onclock-logo.png')} alt="OnClock" width={128} height={42} priority/><span>GLOBAL</span></a>
 <div className={`${styles.form} ${styles.portalForm}`}>
 <div className={styles.portalHeading}>
 {company?.logoUrl&&<img src={globalPath(company.logoUrl)} alt={company.name} className={styles.companyLogo}/>}
 <p className={styles.portalEyebrow}>{company?.name || 'EMPLOYEE PORTAL'}</p>
 <h1>Your workday starts here.</h1><p>Sign in to view your schedule, requests and payslips.</p>
 </div>
 <form onSubmit={handleLogin} className="space-y-5">
 {error&&<p role="alert" className={styles.error}>{error}</p>}
 <div className="space-y-2"><label htmlFor="portal-email" className="block">Work email</label><div className="relative"><Mail size={18} className={styles.fieldIcon}/><input id="portal-email" type="email" inputMode="email" autoComplete="username" autoCapitalize="none" spellCheck={false} required value={email} onChange={e=>setEmail(e.target.value)} placeholder="you@company.com" className={styles.portalInput}/></div></div>
 <div className="space-y-2"><div className={styles.labelRow}><label htmlFor="portal-password">Password</label><Link href="/forgot-password">Forgot password?</Link></div><div className="relative"><Lock size={18} className={styles.fieldIcon}/><input id="portal-password" type={showPassword?'text':'password'} autoComplete="current-password" required value={password} onChange={e=>setPassword(e.target.value)} placeholder="Enter your password" className={styles.portalInput}/><button type="button" className={styles.reveal} onClick={()=>setShowPassword(v=>!v)} aria-label={showPassword?'Hide password':'Show password'} aria-pressed={showPassword}>{showPassword?<EyeOff size={18}/>:<Eye size={18}/>}</button></div></div>
 <button type="submit" disabled={loading} className={styles.portalSubmit}>{loading?<><Loader2 size={18} className="animate-spin"/>Signing in...</>:<>Sign in<ArrowRight size={18}/></>}</button>
 </form>
 <p className={styles.hrHelp}>Need an employee account? Contact your HR team.</p>
 <div className={styles.adminLink}>Managing a company? <Link href="/login">Admin sign in <ArrowRight size={14}/></Link></div>
 </div>
 <footer className={styles.footer}>Your employee workspace, wherever you work.</footer>
 </main></div>
}
