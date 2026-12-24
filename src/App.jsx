import { HashRouter, NavLink, Route, Routes } from 'react-router-dom'
import TodayPage from './pages/TodayPage.jsx'
import MyReservationPage from './pages/MyReservationPage.jsx'
import BakerPage from './pages/BakerPage.jsx'
import './App.css'

export default function App() {
  return (
    <HashRouter>
      <header className="topbar">
        <span className="brand">
          <img src={`${import.meta.env.BASE_URL}logo.svg`} alt="" />
          Dawn Loaf
        </span>
        <nav>
          <NavLink to="/" end>Today&apos;s loaves</NavLink>
          <NavLink to="/reservation">My reservation</NavLink>
          <NavLink to="/baker">Baker</NavLink>
        </nav>
      </header>
      <main className="page">
        <Routes>
          <Route path="/" element={<TodayPage />} />
          <Route path="/reservation" element={<MyReservationPage />} />
          <Route path="/baker" element={<BakerPage />} />
        </Routes>
      </main>
    </HashRouter>
  )
}
