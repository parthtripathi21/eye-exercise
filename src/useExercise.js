// Runs a session: idle -> loading -> countdown -> running <-> paused -> report
import { useCallback, useEffect, useRef, useState } from 'react';
import { EXERCISES } from './exercises.js';
import { score } from './scoring.js';
import { createSession } from './session.js';
import { loadReader, openCamera } from './tracker.js';

const COUNTDOWN = 3;
const IDLE = { status: 'idle', step: 0, round: 0, accuracy: null, hint: 'Press start when you are ready.', count: COUNTDOWN };

const average = (readings) => {
  if (!readings.length) return {};
  return Object.fromEntries(
    Object.keys(readings[0]).map((k) => [k, readings.reduce((sum, r) => sum + r[k], 0) / readings.length]),
  );
};

export function useExercise(mode) {
  const videoRef = useRef(null);
  const run = useRef(null); // everything belonging to the live session
  const [view, setView] = useState(IDLE);
  const [report, setReport] = useState(null);
  const [error, setError] = useState('');

  const release = useCallback(() => {
    const current = run.current;
    run.current = null;
    if (!current) return;
    cancelAnimationFrame(current.frame);
    current.closeCamera?.();
  }, []);

  const finish = useCallback(() => {
    const current = run.current;
    if (!current) return;
    const result = current.session.report();
    release();
    setView(IDLE);
    if (result.rounds.length) setReport(result);
  }, [release]);

  const start = useCallback(async () => {
    release();
    setError('');
    setReport(null);
    const me = { session: createSession(EXERCISES[mode]), paused: false, count: COUNTDOWN, rest: [], frame: 0 };
    run.current = me;
    setView({ ...IDLE, status: 'loading', hint: 'Starting camera and tracking…' });
    try {
      const closeCamera = await openCamera(videoRef.current);
      if (run.current !== me) return closeCamera(); // cancelled while loading
      me.closeCamera = closeCamera;
      const read = await loadReader(mode);
      if (run.current !== me) return;

      let last = performance.now();
      let shown = 0;
      let reading = null;
      let videoTime = -1;
      let result = { score: 0, hint: '' };

      const loop = (now) => {
        if (run.current !== me) return;
        try {
          const dt = Math.min((now - last) / 1000, 0.1);
          last = now;
          const video = videoRef.current;
          if (!me.paused) {
            const fresh = video.currentTime !== videoTime;
            if (fresh) {
              videoTime = video.currentTime;
              reading = read(video);
            }
            if (me.count > 0) {
              me.count -= dt;
              if (fresh && reading) me.rest.push(reading);
              if (me.count <= 0) me.baseline = average(me.rest);
            } else {
              const { step } = me.session.state;
              result = score(mode, EXERCISES[mode].steps[step].target, reading, me.baseline);
              me.session.tick(dt, result.score);
              if (me.session.state.done) return finish();
            }
          }
          if (now - shown > 150) {
            shown = now;
            const { step, round } = me.session.state;
            const counting = me.count > 0;
            setView({
              status: me.paused ? 'paused' : counting ? 'countdown' : 'running',
              step,
              round,
              count: Math.ceil(me.count),
              accuracy: counting ? null : me.session.accuracy(),
              hint: me.paused ? 'Paused.' : counting ? 'Look straight ahead and relax.' : result.hint,
            });
          }
          me.frame = requestAnimationFrame(loop);
        } catch (e) {
          console.error(e);
          release();
          setView(IDLE);
          setError('Tracking stopped unexpectedly. Please start again.');
        }
      };
      me.frame = requestAnimationFrame(loop);
    } catch (e) {
      console.error(e);
      if (run.current !== me) return;
      release();
      setView(IDLE);
      setError(
        e.name === 'NotAllowedError'
          ? 'Camera permission was blocked. Allow it in your browser settings, then try again.'
          : e.name === 'NotFoundError'
            ? 'No camera was found on this device.'
            : 'Could not start. Check your internet connection and camera, then try again.',
      );
    }
  }, [mode, release, finish]);

  const togglePause = useCallback(() => {
    if (run.current) run.current.paused = !run.current.paused;
  }, []);

  // Changing exercise or leaving the page turns the camera off.
  useEffect(() => {
    setView(IDLE);
    setError('');
    return release;
  }, [mode, release]);

  return { videoRef, view, report, error, start, togglePause, stop: finish, closeReport: () => setReport(null) };
}
