import { Link, NavLink } from 'react-router-dom';
import { Radio, Plus } from 'lucide-react';

export default function Navbar() {
  return (
    <header className="topbar">
      <Link to="/" className="brand" aria-label="Sung Polling home">
        <span className="brand-mark"><Radio size={19} strokeWidth={2.5} /></span>
        <span>SUNG<span className="brand-bang">!</span>POLLING</span>
        <span className="brand-version">WEB / 01</span>
      </Link>
      <nav className="nav-links">
        <NavLink to="/" end>HOME</NavLink>
        <NavLink to="/create" className="nav-create"><Plus size={14} /> CREATE POLL</NavLink>
      </nav>
    </header>
  );
}
