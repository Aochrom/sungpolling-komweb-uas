import { useCallback, useEffect, useRef, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Copy, ExternalLink, Power, RefreshCw } from 'lucide-react';
import { fetchManagePoll, updatePollStatus } from '../services/api';
import BarChart from '../components/BarChart';
import StatusBadge from '../components/StatusBadge';

export default function ManagePoll() {
  const { secretToken } = useParams();
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);
  const latestRequestRef = useRef(0);

  const load = useCallback(async () => {
    const requestId = latestRequestRef.current + 1;
    latestRequestRef.current = requestId;

    try {
      const result = await fetchManagePoll(secretToken);
      if (requestId === latestRequestRef.current) {
        setData(result);
        setError('');
      }
    } catch (err) {
      if (requestId === latestRequestRef.current) {
        setError(err.message);
      }
    }
  }, [secretToken]);

  useEffect(() => {
    setData(null);
    setError('');
    load();
    const timer = window.setInterval(load, 2000);
    return () => {
      latestRequestRef.current += 1;
      window.clearInterval(timer);
    };
  }, [load]);

  const poll = data?.poll || data;
  const options = poll?.options || data?.options || [];
  const isOpen = poll?.is_open ?? poll?.isOpen ?? true;
  const accessCode = poll?.access_code || poll?.accessCode || '';

  async function toggleStatus() {
    setBusy(true);
    try {
      await updatePollStatus(secretToken, !isOpen);
      await load();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  async function copy(value) {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      setError('Could not access clipboard.');
    }
  }

  if (error && !data) {
    const errorDetail =
      error === 'Polling tidak ditemukan atau secret token tidak valid.'
        ? 'Check your private manage link and try again.'
        : error;
    return <div className="page narrow-page"><div className="error-panel"><span className="eyebrow">ACCESS DENIED / 404</span><h2>MANAGE LINK<br />NOT FOUND.</h2><p>{errorDetail}</p><Link to="/" className="button button-primary">BACK HOME</Link></div></div>;
  }
  if (!data) return <div className="page narrow-page"><div className="loading-state"><span className="loader" /> LOADING CONTROL ROOM...</div></div>;

  const totalVotes = options.reduce((sum, item) => sum + Number(item.voteCount ?? item.votes ?? item.vote_count ?? item.count ?? 0), 0);

  return (
    <div className="page dashboard-page">
      <div className="dashboard-heading">
        <div><span className="eyebrow">CONTROL ROOM / PRIVATE ACCESS</span><h1>POLL <span>RADAR.</span></h1><p>{poll?.question || 'Your live polling session.'}</p></div>
        <StatusBadge isOpen={isOpen} />
      </div>
      <div className="stats-grid">
        <div className="stat-card"><span className="mono">TOTAL RESPONSES</span><strong>{totalVotes}</strong><small>VOTES RECEIVED</small></div>
        <div className="stat-card"><span className="mono">ACCESS CODE</span><strong className="stat-code">{accessCode || '—'}</strong><button onClick={() => copy(accessCode)}><Copy size={13} /> {copied ? 'COPIED' : 'COPY CODE'}</button></div>
        <div className="stat-card"><span className="mono">SESSION STATUS</span><strong className="stat-status">{isOpen ? 'OPEN' : 'CLOSED'}</strong><small>{isOpen ? 'LIVE SESSION' : 'PAUSED SESSION'}</small></div>
      </div>
      <div className="dashboard-grid">
        <section className="dashboard-panel">
          <div className="section-title-row"><div><span className="eyebrow">LIVE DATA / 01</span><h2>VOTE BREAKDOWN<span>.</span></h2></div><span className="refresh-label mono"><RefreshCw size={12} /> 2 SEC</span></div>
          <BarChart options={options} />
        </section>
        <aside className="dashboard-panel control-panel">
          <span className="eyebrow">SESSION CONTROL / 02</span>
          <h2>{isOpen ? 'PAUSE THE\nSIGNAL?' : 'REOPEN THE\nSIGNAL?'}</h2>
          <p>{isOpen ? 'Stop accepting new votes while keeping the results visible.' : 'Open the room again and let people submit their response.'}</p>
          <button className={`button ${isOpen ? 'button-dark' : 'button-primary'} full-button`} onClick={toggleStatus} disabled={busy}><Power size={16} /> {busy ? 'UPDATING...' : isOpen ? 'CLOSE POLL' : 'REOPEN POLL'}</button>
          {accessCode && <Link className="text-link" to={`/poll/${accessCode}`}><ExternalLink size={14} /> VIEW PUBLIC POLL</Link>}
          {error && <p className="error-message">{error}</p>}
        </aside>
      </div>
    </div>
  );
}
