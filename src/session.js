// Keeps time and scores for one exercise session. No UI code here.
import { ROUNDS, SETTLE_SECONDS } from './exercises.js';

const mean = (list) => (list.length ? Math.round(list.reduce((a, b) => a + b, 0) / list.length) : 0);

export function createSession(exercise, rounds = ROUNDS) {
  let round = 0;
  let step = 0;
  let inStep = 0;
  let elapsed = 0;
  let samples = [];
  let stepScores = [];
  const roundScores = [];
  let done = false;

  function closeStep() {
    if (samples.length) stepScores.push(mean(samples));
    samples = [];
  }

  return {
    get state() {
      return { round, step, rounds, done, elapsed, roundScores: [...roundScores] };
    },
    // Add `dt` seconds of exercise. `value` is this frame's score, 0 to 100.
    tick(dt, value) {
      if (done) return;
      elapsed += dt;
      inStep += dt;
      if (inStep > SETTLE_SECONDS) samples.push(value);
      if (inStep < exercise.steps[step].seconds) return;
      closeStep();
      inStep = 0;
      step += 1;
      if (step < exercise.steps.length) return;
      roundScores.push(mean(stepScores));
      stepScores = [];
      step = 0;
      round += 1;
      if (round === rounds) {
        done = true;
        round = rounds - 1;
      }
    },
    // Score so far. Counts only what was actually done.
    accuracy() {
      const current = samples.length ? [...stepScores, mean(samples)] : stepScores;
      return mean(current.length ? [...roundScores, mean(current)] : roundScores);
    },
    report(finishedAt = new Date()) {
      closeStep();
      const scores = [...roundScores];
      if (stepScores.length) scores.push(mean(stepScores)); // unfinished round
      return {
        exercise: `${exercise.label}: ${exercise.name}`,
        finishedAt,
        seconds: Math.round(elapsed),
        accuracy: mean(scores),
        rounds: scores,
        roundsDone: roundScores.length,
        roundsPlanned: rounds,
      };
    },
  };
}

export function reportText(r) {
  return [
    'Eye Exercise: session report',
    `Date: ${r.finishedAt.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}`,
    `Time: ${r.finishedAt.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}`,
    `Exercise: ${r.exercise}`,
    `Duration: ${Math.floor(r.seconds / 60)} min ${r.seconds % 60} s`,
    `Rounds completed: ${r.roundsDone} of ${r.roundsPlanned}`,
    `Accuracy: ${r.accuracy}%`,
    ...r.rounds.map((s, i) => `  Round ${i + 1}: ${s}%${i >= r.roundsDone ? ' (unfinished)' : ''}`),
  ].join('\n');
}
