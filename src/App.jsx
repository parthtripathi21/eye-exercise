import { useEffect, useState } from 'react';
import CameraScreen from './components/CameraScreen.jsx';
import Footer from './components/Footer.jsx';
import Icon from './components/Icon.jsx';
import { Accuracy, HowTo } from './components/Panels.jsx';
import Report from './components/Report.jsx';
import { EXERCISES } from './exercises.js';
import { useExercise } from './useExercise.js';

const SUN = 'M12 8a4 4 0 1 0 0 8 4 4 0 1 0 0-8zM12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5L19 19M19 5l-1.5 1.5M6.5 17.5L5 19';
const MOON = 'M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5z';

function initialTheme() {
  try {
    const saved = localStorage.getItem('theme');
    if (saved) return saved;
  } catch { /* storage can be blocked */ }
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

export default function App() {
  const [mode, setMode] = useState('eye');
  const [theme, setTheme] = useState(initialTheme);
  const { videoRef, view, report, error, start, togglePause, stop, closeReport } = useExercise(mode);
  const exercise = EXERCISES[mode];

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    try { localStorage.setItem('theme', theme); } catch { /* ignore */ }
  }, [theme]);

  return (
    <div className="app">
      <header>
        <h1>Eye Exercise</h1>
        <button className="theme" onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
          aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}>
          <Icon d={theme === 'dark' ? SUN : MOON} />
        </button>
      </header>

      <nav className="modes" aria-label="Exercise type">
        {Object.entries(EXERCISES).map(([id, e]) => (
          <div key={id}>
            {/* Stop the current exercise before switching, so its report is not lost. */}
            <button aria-pressed={mode === id} aria-label={`${e.label} exercise`}
              disabled={view.status !== 'idle' && mode !== id} onClick={() => setMode(id)}>
              <Icon d={e.icon} size={28} />
            </button>
            <span>{e.label}</span>
          </div>
        ))}
      </nav>

      <main>
        <CameraScreen mode={mode} exercise={exercise} view={view} videoRef={videoRef} error={error}
          onStart={start} onPause={togglePause} onStop={stop} />
      </main>

      <aside>
        <HowTo exercise={exercise} />
        <Accuracy view={view} />
      </aside>

      <Footer />

      {report && <Report report={report} onClose={closeReport} onAgain={start} />}
    </div>
  );
}
