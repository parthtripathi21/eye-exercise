import { ROUNDS } from '../exercises.js';
import Icon from './Icon.jsx';

export default function CameraScreen({ mode, exercise, view, videoRef, error, onStart, onPause, onStop }) {
  const { status, step, round, count } = view;
  const active = status === 'running' || status === 'paused';
  const live = active || status === 'countdown';
  const current = exercise.steps[step];
  const done = active ? (round + step / exercise.steps.length) / ROUNDS : 0;
  const main = status === 'running' || status === 'countdown'
    ? { label: 'Pause', icon: 'M7 5h4v14H7zM13 5h4v14h-4z', act: onPause }
    : status === 'paused'
      ? { label: 'Resume', icon: 'M8 5l11 7-11 7z', act: onPause }
      : { label: 'Start', icon: 'M8 5l11 7-11 7z', act: onStart };

  return (
    <div className="screen">
      <video ref={videoRef} muted playsInline aria-label="Your camera" />

      {!live && (
        <div className="placeholder">
          <p>{status === 'loading' ? 'Loading… the first time can take a little while.' : 'Your camera will appear here.'}</p>
        </div>
      )}

      <div className="chips">
        <span><strong>{live ? 'Live camera' : 'Camera off'}</strong></span>
        <span>Video stays on your device</span>
      </div>

      {status === 'countdown' && <div className="big-count" aria-live="assertive">{count}</div>}

      {active && <div className="cue" aria-live="assertive">{current.label}</div>}
      {active && mode === 'eye' && <div className={`dot ${current.target}`} />}

      {error && <div className="error" role="alert">{error}</div>}

      <div className="controls">
        <button className="play" onClick={main.act} disabled={status === 'loading'} aria-label={main.label}>
          <Icon d={main.icon} fill />
        </button>
        <div className="bar" role="progressbar" aria-label="Session progress" aria-valuenow={Math.round(done * 100)}>
          <div style={{ width: `${done * 100}%` }} />
        </div>
        <span className="round">Round {active ? round + 1 : 0} of {ROUNDS}</span>
        {status !== 'idle' && <button className="stop" onClick={onStop}>Stop</button>}
      </div>
    </div>
  );
}
