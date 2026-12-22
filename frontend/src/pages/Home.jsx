import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowDownRight, ArrowUpRight, Zap } from 'lucide-react';

export default function Home() {
  const [code, setCode] = useState('');
  const navigate = useNavigate();

  function joinPoll(event) {
    event.preventDefault();
    if (code.trim()) navigate(`/poll/${encodeURIComponent(code.trim().toUpperCase())}`);
  }

  return (
    <div className="page home-page">
      <div className="hero-kicker"><span className="live-dot" /> OPEN CHANNEL / PUBLIC OPINION SYSTEM</div>
      <section className="hero-grid">
        <div className="hero-copy">
          <p className="eyebrow">THE INTERNET IS YOURS TO ANSWER.</p>
          <h1>MAKE YOUR<br /><span>VOICE</span> COUNT<span className="hero-period">.</span></h1>
          <p className="hero-description">
            Create a poll. Share the code. Get answers in real time.
            No accounts, no noise — just honest opinions.
          </p>
          <div className="hero-actions">
            <Link to="/create" className="button button-primary">START A POLL <ArrowUpRight size={17} /></Link>
            <a href="#join" className="text-link">JOIN A SESSION <ArrowDownRight size={16} /></a>
          </div>
          <div className="hero-footnote mono">[ FAST. ANONYMOUS. BUILT FOR EVERYONE. ]</div>
        </div>
        <div className="hero-art" aria-label="Retro radio-inspired illustration">
          <div className="art-stamp">SP<br /><small>FM / 26</small></div>
          <div className="sun-disc"><div className="sun-lines" /></div>
          <div className="signal signal-one" />
          <div className="signal signal-two" />
          <div className="art-caption mono">FREQUENCY: YOUR OPINION<br />STATUS: RECEIVING</div>
          <div className="art-cross">✳</div>
        </div>
      </section>

      <section className="join-panel" id="join">
        <div className="join-label"><Zap size={16} /> HAVE AN ACCESS CODE?</div>
        <form onSubmit={joinPoll} className="join-form">
          <input value={code} onChange={(e) => setCode(e.target.value)} placeholder="ENTER POLL CODE" maxLength={8} aria-label="Poll access code" />
          <button className="button button-dark" type="submit">JOIN POLL <ArrowUpRight size={16} /></button>
        </form>
        <span className="join-hint mono">NO SIGN-UP REQUIRED / JUST ENTER THE CODE</span>
      </section>

      <section className="feature-strip">
        <div><span className="feature-number">01</span><strong>INSTANT</strong><small>Make a poll in seconds.</small></div>
        <div><span className="feature-number">02</span><strong>ANONYMOUS</strong><small>Your identity stays yours.</small></div>
        <div><span className="feature-number">03</span><strong>LIVE RESULTS</strong><small>Watch opinions roll in.</small></div>
      </section>
    </div>
  );
}
