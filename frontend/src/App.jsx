import { Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Home from './pages/Home';
import CreatePoll from './pages/CreatePoll';
import VotePoll from './pages/VotePoll';
import ManagePoll from './pages/ManagePoll';
import NotFound from './pages/NotFound';

export default function App() {
  return (
    <div className="site-shell">
      <Navbar />
      <main className="main-shell">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/create" element={<CreatePoll />} />
          <Route path="/poll/:accessCode" element={<VotePoll />} />
          <Route path="/manage/:secretToken" element={<ManagePoll />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      <Footer />
    </div>
  );
}
