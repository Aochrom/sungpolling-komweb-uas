import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Plus, Trash2, ArrowUpRight, Copy } from 'lucide-react';
import { createPoll as createPollRequest } from '../services/api';

export default function CreatePoll() {
  const [question, setQuestion] = useState('');
  const [options, setOptions] = useState(['', '']);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [created, setCreated] = useState(null);
  const [copiedField, setCopiedField] = useState('');
  const navigate = useNavigate();

  const updateOption = (index, value) =>
    setOptions((current) => current.map((item, i) => i === index ? value : item));

  const addOption = () => {
    if (options.length < 10) setOptions((current) => [...current, '']);
  };

  const removeOption = (index) => {
    if (options.length > 2) setOptions((current) => current.filter((_, i) => i !== index));
  };

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    const cleanOptions = options.map((item) => item.trim()).filter(Boolean);
    if (!question.trim()) return setError('Please enter a question first.');
    if (cleanOptions.length < 2) return setError('Add at least two answer options.');
    if (cleanOptions.length !== options.length) return setError('Please complete or remove empty options.');
    const uniqueOptions = new Set(cleanOptions.map((item) => item.toLowerCase()));
    if (uniqueOptions.size !== cleanOptions.length) return setError('Each answer option must be unique.');

    setLoading(true);
    try {
      const result = await createPollRequest({ question: question.trim(), options: cleanOptions });
      setCreated(result);
    } catch (err) {
      setError(err.message || 'Could not create your poll.');
    } finally {
      setLoading(false);
    }
  }

  async function copyText(value, field) {
    try {
      await navigator.clipboard.writeText(value);
      setError('');
      setCopiedField(field);
      window.setTimeout(() => {
        setCopiedField((current) => (current === field ? '' : current));
      }, 1800);
    } catch {
      setError('Clipboard access is unavailable in this browser.');
    }
  }

  if (created) {
    const accessCode = created.access_code || created.accessCode;
    const secretToken = created.secret_token || created.secretToken;
    return (
      <div className="page narrow-page">
        <div className="page-heading"><span className="eyebrow">TRANSMISSION CREATED / 201</span><h1>IT'S <span>LIVE.</span></h1><p>Your polling room is ready. Share the access code with your audience.</p></div>
        <div className="result-ticket">
          <span className="ticket-label mono">PUBLIC ACCESS CODE</span>
          <strong className="access-code">{accessCode || 'CHECK API RESPONSE'}</strong>
          <button className="button button-dark full-button" onClick={() => copyText(accessCode || '', 'code')}><Copy size={16} /> {copiedField === 'code' ? 'COPIED' : 'COPY ACCESS CODE'}</button>
          <div className="ticket-divider" />
          <span className="ticket-label mono">PRIVATE MANAGE LINK — KEEP THIS SAFE</span>
          <p className="manage-url">{secretToken ? `${window.location.origin}/manage/${secretToken}` : 'Secret token was not returned by the API.'}</p>
          {secretToken && <button className="text-link" onClick={() => copyText(`${window.location.origin}/manage/${secretToken}`, 'manage')}><Copy size={14} /> {copiedField === 'manage' ? 'COPIED' : 'COPY MANAGE LINK'}</button>}
          {error && <p className="error-message">{error}</p>}
        </div>
        <div className="inline-actions">
          {accessCode && <Link className="button button-primary" to={`/poll/${accessCode}`}>OPEN POLL <ArrowUpRight size={16} /></Link>}
          {secretToken && <button className="button button-outline" onClick={() => navigate(`/manage/${secretToken}`)}>MANAGE POLL</button>}
        </div>
      </div>
    );
  }

  return (
    <div className="page narrow-page">
      <div className="page-heading">
        <span className="eyebrow">NEW TRANSMISSION / 01</span>
        <h1>CREATE A<br /><span>POLL.</span></h1>
        <p>Ask a question. Add your options. Let the people decide.</p>
      </div>
      <form className="form-panel" onSubmit={handleSubmit}>
        <label className="field-label" htmlFor="question">YOUR QUESTION <span>01</span></label>
        <textarea id="question" rows="3" maxLength="240" placeholder="What do you want to ask the world?" value={question} onChange={(e) => setQuestion(e.target.value)} />
        <div className="field-divider" />
        <div className="options-heading"><label className="field-label">ANSWER OPTIONS <span>02</span></label><span className="mono tiny">{options.length} / 10</span></div>
        <div className="form-options">
          {options.map((option, index) => (
            <div className="form-option" key={index}>
              <span className="option-index">{String(index + 1).padStart(2, '0')}</span>
              <input value={option} onChange={(e) => updateOption(index, e.target.value)} placeholder={`Option ${index + 1}`} maxLength={100} />
              {options.length > 2 && <button type="button" className="icon-button" onClick={() => removeOption(index)} aria-label="Remove option"><Trash2 size={16} /></button>}
            </div>
          ))}
        </div>
        <button type="button" className="add-option" onClick={addOption} disabled={options.length >= 10}><Plus size={15} /> ADD ANOTHER OPTION</button>
        {error && <p className="error-message">{error}</p>}
        <button className="button button-primary full-button" type="submit" disabled={loading}>{loading ? 'CREATING...' : 'CREATE POLL'} <ArrowUpRight size={17} /></button>
        <p className="form-note mono">BY CONTINUING, YOU AGREE TO KEEP IT RESPECTFUL.</p>
      </form>
      <Link to="/" className="back-link">← BACK TO HOME</Link>
    </div>
  );
}
