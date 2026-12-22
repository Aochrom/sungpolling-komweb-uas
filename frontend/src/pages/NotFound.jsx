import { Link } from 'react-router-dom';
import { ArrowUpLeft } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="page not-found-page">
      <span className="eyebrow">SYSTEM MESSAGE / UNKNOWN ROUTE</span>
      <h1>4<span>0</span>4</h1>
      <h2>LOST THE SIGNAL?</h2>
      <p>The page you're looking for has drifted out of frequency.</p>
      <Link to="/" className="button button-primary"><ArrowUpLeft size={17} /> RETURN TO BASE</Link>
    </div>
  );
}
