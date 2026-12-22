import { motion } from 'framer-motion'
import { useEffect, useState } from 'react'
import { Link, NavLink, Route, Routes, useLocation } from 'react-router-dom'
import { Backdrop, Logo } from './components/art'
import { configured, sb, useAuth } from './lib/supabase'
import { muted, play, setMuted } from './lib/sound'
import { Avatar, Empty } from './components/ui'
import Home from './pages/Home'
import Play from './pages/Play'
import Room from './pages/Room'
import Library from './pages/Library'
import EditorPage from './pages/EditorPage'
import Community from './pages/Community'
import Profile from './pages/Profile'
import Leaderboard from './pages/Leaderboard'
import Admin from './pages/Admin'
import Login from './pages/Login'

const NAV = [['/', 'خانه', 'M3 11l9-8 9 8v10H14v-6h-4v6H3z'], ['/play', 'بازی', 'M7 4l13 8-13 8z'], ['/templates', 'قالب‌ها', 'M3 3h8v8H3zM13 3h8v8h-8zM3 13h8v8H3zM13 13h8v8h-8z'], ['/community', 'انجمن', 'M3 4h18v13H10l-5 4v-4H3z'], ['/leaderboard', 'رتبه‌ها', 'M4 12h4v9H4zM10 3h4v18h-4zM16 9h4v12h-4z']]

const Offline = () => <Empty><h2 className="font-display text-2xl text-white">سرور بازی هنوز وصل نیست</h2><p>برای بازی آنلاین، حساب و انجمن باید Supabase تنظیم شود (راهنما در README.md). کتابخانه‌ی قالب و ادیتور همین حالا کار می‌کنند.</p><Link className="btn btn-primary" to="/templates">رفتن به قالب‌ها</Link></Empty>

export default function App() {
  const loc = useLocation()
  const { profile, userId } = useAuth()
  const [mute, setMute] = useState(muted)
  const [notice, setNotice] = useState('')
  useEffect(() => { window.scrollTo(0, 0); play('menu') }, [loc.pathname])
  useEffect(() => { if (configured) sb.from('settings').select('announcement').single().then(({ data }) => setNotice(data?.announcement ?? '')) }, [loc.pathname])
  const online = (el: React.ReactNode) => (configured ? el : <Offline />)
  return (
    <>
      <Backdrop />
      <header className="sticky top-0 z-30 border-b-2 border-[#2d2543] bg-[#0c0a12]/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center gap-4 px-4 py-2">
          <Link to="/" aria-label="NEXOR MEME ARENA"><Logo /></Link>
          <nav className="hidden flex-1 gap-1 md:flex" aria-label="اصلی">{NAV.map(([to, n]) => (
            <NavLink key={to} to={to} end={to === '/'} className={({ isActive }) => `relative rounded-lg px-3 py-2 font-bold ${isActive ? 'text-amber-300' : 'text-white/70 hover:text-white'}`}>
              {({ isActive }) => <>{n}{isActive && <motion.span layoutId="nav" className="absolute inset-x-2 -bottom-2 h-1 bg-orange-500" />}</>}
            </NavLink>))}</nav>
          <div className="ms-auto flex items-center gap-2">
            {profile?.is_admin && <Link className="chip flex items-center" to="/admin">مدیریت</Link>}
            <button className="chip" aria-pressed={mute} onClick={() => { setMuted(!mute); setMute(!mute) }}>{mute ? 'صدا: خاموش' : 'صدا: روشن'}</button>
            {userId && profile ? <Link to="/profile" aria-label="پروفایل"><Avatar color={profile.color} face={profile.face} /></Link> : <Link className="btn btn-ghost" to="/login">ورود</Link>}
          </div>
        </div>
      </header>
      {notice && <p className="bg-amber-300 px-4 py-1 text-center text-sm font-bold text-[#160f22]">{notice}</p>}
      <motion.main key={loc.pathname} initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} className="mx-auto min-h-[75vh] max-w-6xl px-4 pb-28 pt-6">
        <Routes location={loc}>
          <Route path="/" element={<Home />} />
          <Route path="/play" element={online(<Play />)} />
          <Route path="/room/:code" element={online(<Room />)} />
          <Route path="/templates" element={<Library />} />
          <Route path="/templates/:category" element={<Library />} />
          <Route path="/editor" element={<EditorPage />} />
          <Route path="/community" element={online(<Community />)} />
          <Route path="/leaderboard" element={online(<Leaderboard />)} />
          <Route path="/profile" element={online(<Profile />)} />
          <Route path="/u/:id" element={online(<Profile />)} />
          <Route path="/admin" element={online(<Admin />)} />
          <Route path="/login" element={online(<Login />)} />
          <Route path="*" element={<Empty><h1 className="font-display text-3xl">این صفحه پیدا نشد</h1><Link className="btn btn-primary" to="/">خانه</Link></Empty>} />
        </Routes>
      </motion.main>
      <nav className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-5 border-t-2 border-[#2d2543] bg-[#110d1a] pb-[env(safe-area-inset-bottom)] md:hidden" aria-label="موبایل">
        {NAV.map(([to, n, d]) => <NavLink key={to} to={to} end={to === '/'} className={({ isActive }) => `flex flex-col items-center py-2 text-xs ${isActive ? 'text-amber-300' : 'text-white/60'}`}><svg viewBox="0 0 24 24" className="h-6 w-6" fill="currentColor"><path d={d} /></svg>{n}</NavLink>)}
      </nav>
    </>
  )
}
