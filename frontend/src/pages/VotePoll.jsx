import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowUpRight, CheckCircle2, RefreshCw } from 'lucide-react';
import { useRealTimePoll } from '../hooks/useRealTimePoll';
import { castVote } from '../services/api';
import PollCard from '../components/PollCard';
import BarChart from '../components/BarChart';
import StatusBadge from '../components/StatusBadge';

function readVotedFlag(key) {
  try {
    return window.localStorage.getItem(key) === 'true';
  } catch {
    return false;
  }
}

function writeVotedFlag(key) {
  try {
    window.localStorage.setItem(key, 'true');
  } catch {
    // Abaikan jika browser memblokir storage; cookie sesi di server tetap menjadi acuan.
  }
}

export default function VotePoll() {
  const { accessCode } = useParams();
  const normalizedCode = (accessCode || '').trim().toUpperCase();
  const { data, error, refresh } = useRealTimePoll(normalizedCode);
  const [selected, setSelected] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState('');
  const [hasVotedLocally, setHasVotedLocally] = useState(false);
  const activeCodeRef = useRef(normalizedCode);
  const votedKey = `voted_${normalizedCode}`;
  const poll = data?.poll || data;
  const alreadyVoted =
    hasVotedLocally || readVotedFlag(votedKey) || Boolean(poll?.hasVoted);
  const options = useMemo(() => poll?.options || data?.options || [], [poll, data]);
  const isOpen = poll?.is_open ?? poll?.isOpen ?? true;
  const question = poll?.question || 'Loading poll question...';

  useEffect(() => {
    activeCodeRef.current = normalizedCode;
    setSelected('');
    setMessage('');
    setHasVotedLocally(false);
    setSubmitting(false);
    return () => {
      activeCodeRef.current = '';
    };
  }, [normalizedCode]);

  async function submitVote() {
    if (!selected) return setMessage('Choose an option before submitting.');
    const submittedCode = normalizedCode;
    const submittedKey = votedKey;
    setSubmitting(true);
    setMessage('');
    try {
      await castVote(submittedCode, selected);
      writeVotedFlag(submittedKey);
      if (activeCodeRef.current !== submittedCode) return;
      setHasVotedLocally(true);
      setMessage('Your vote has been recorded. Thanks for taking part!');
      await refresh();
    } catch (err) {
      if (activeCodeRef.current !== submittedCode) return;
      setMessage(err.message);
    } finally {
      if (activeCodeRef.current === submittedCode) {
        setSubmitting(false);
      }
    }
  }

  if (!data && !error) return <div className="page narrow-page"><div className="loading-state"><span className="loader" /> CONNECTING TO POLL...</div></div>;
  if (error && !data) {
    const errorDetail =
      error === 'Polling tidak ditemukan.'
        ? 'Check the 6-character access code and try again.'
        : error;
    return <div className="page narrow-page"><div className="error-panel"><span className="eyebrow">SIGNAL NOT FOUND / 404</span><h2>THIS POLL<br />DOESN'T EXIST.</h2><p>{errorDetail}</p><Link className="button button-primary" to="/">BACK HOME</Link></div></div>;
  }

  return (
    <div className="page narrow-page">
      <div className="page-heading compact-heading">
        <span className="eyebrow">PUBLIC CHANNEL / {poll?.accessCode || normalizedCode}</span>
        <h1>CAST YOUR<br /><span>VOTE.</span></h1>
        <StatusBadge isOpen={isOpen} />
      </div>
      <section className="vote-panel">
        <div className="panel-topline mono"><span>QUESTION / 01</span><span>ANONYMOUS SESSION</span></div>
        <h2 className="poll-question">{question}</h2>
        {!alreadyVoted && isOpen ? (
          <>
            <div className="vote-options">
              {options.map((option, index) => {
                const id = option.id || option.option_id;
                return <PollCard key={id || index} index={index} option={option} selected={selected === id} onClick={() => setSelected(id)} disabled={submitting} />;
              })}
            </div>
            <button className="button button-primary full-button" onClick={submitVote} disabled={submitting || !selected}>{submitting ? 'SENDING VOTE...' : 'SUBMIT MY VOTE'} <ArrowUpRight size={17} /></button>
          </>
        ) : (
          <div className="vote-confirmation"><CheckCircle2 size={25} /><strong>{alreadyVoted ? 'VOTE RECEIVED.' : 'VOTING IS CLOSED.'}</strong><span>{alreadyVoted ? 'Your response is already in. Results are updating below.' : 'This poll is no longer accepting responses.'}</span></div>
        )}
        {message && <p className={message.includes('recorded') ? 'success-message' : 'error-message'}>{message}</p>}
      </section>
      <section className="results-section">
        <div className="section-title-row"><div><span className="eyebrow">LIVE DATA / 02</span><h2>THE RESULTS<span>.</span></h2></div><span className="refresh-label mono"><RefreshCw size={12} /> AUTO REFRESH / 2 SEC</span></div>
        <BarChart options={options} />
      </section>
    </div>
  );
}
