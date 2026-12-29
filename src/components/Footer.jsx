import { useState } from 'react';

const PAGES = {
  About: 'A light instructor for eye, jaw and hand exercises that runs in your browser.',
  'How it works': 'Your camera feed is analysed on your device. The match score shows how closely your movement follows each step. It is not a medical measurement.',
  Privacy: 'Your video is processed in your browser. This app does not upload or save it, and reports are kept only if you download them. The tracking model and font are downloaded from Google.',
  Contact: '[Add your email or contact link here]',
};

export default function Footer() {
  const [page, setPage] = useState(null);
  return (
    <footer>
      <div className="footer-row">
        <span>© {new Date().getFullYear()} Eye Exercise</span>
        <nav aria-label="Footer">
          {Object.keys(PAGES).map((name) => (
            <button key={name} aria-expanded={page === name} onClick={() => setPage(page === name ? null : name)}>{name}</button>
          ))}
        </nav>
      </div>
      {page && <p>{PAGES[page]}</p>}
      <p>Stop if you feel pain or dizziness. This does not replace advice from a doctor.</p>
    </footer>
  );
}
