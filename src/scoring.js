// Turns tracker results into a "reading", then scores a reading against a target.
// These thresholds are starting values. Tune them after testing on real people.

// If "look left" scores when you look right, change this to true.
export const SWAP_GAZE = false;

const clamp = (v, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y, (a.z || 0) - (b.z || 0));
// 100 inside `ok` of the goal, falling to 0 over the next `fade`.
const near = (error, ok, fade) => Math.round(100 * (1 - clamp((error - ok) / fade)));

export function readFace(result) {
  const points = result?.faceLandmarks?.[0];
  const shapes = result?.faceBlendshapes?.[0]?.categories;
  if (!points || !shapes) return null;
  const s = Object.fromEntries(shapes.map((c) => [c.categoryName, c.score]));
  const toOwnRight = (s.eyeLookInLeft + s.eyeLookOutRight) / 2;
  const toOwnLeft = (s.eyeLookOutLeft + s.eyeLookInRight) / 2;
  const width = points[454].x - points[234].x || 1;
  const middle = (points[454].x + points[234].x) / 2;
  return {
    gaze: (toOwnRight - toOwnLeft) * (SWAP_GAZE ? -1 : 1), // negative = person's left
    jawOpen: s.jawOpen,
    turn: (points[1].x - middle) / width, // head turn
    chin: (points[152].x - points[1].x) / width, // chin drift
  };
}

export function readHand(result) {
  const p = result?.worldLandmarks?.[0];
  if (!p) return null;
  const fingers = [[5, 8], [9, 12], [13, 16], [17, 20]];
  const reach = fingers.reduce((sum, [base, tip]) => sum + dist(p[0], p[tip]) / (dist(p[0], p[base]) || 1), 0) / 4;
  return { open: clamp((reach - 1.0) / 0.85) }; // 0 = fist, 1 = spread
}

// `rest` is the person's neutral reading, taken during the countdown.
export function score(mode, target, reading, rest = {}) {
  if (!reading) {
    return { score: 0, hint: mode === 'hands' ? 'Show your whole hand to the camera.' : 'Keep your face in view.' };
  }
  if (mode === 'eye') return scoreEye(target, reading, rest);
  if (mode === 'jaw') return scoreJaw(target, reading, rest);
  return scoreHand(target, reading);
}

function scoreEye(target, r, rest) {
  const gaze = r.gaze - (rest.gaze || 0);
  let value;
  let hint = 'Good. Hold it there.';
  if (target === 'centre') {
    value = near(Math.abs(gaze), 0.1, 0.3);
    if (value < 70) hint = 'Look straight ahead.';
  } else {
    const reach = target === 'left' ? -gaze : gaze;
    value = Math.round(100 * clamp(reach / 0.4));
    if (value < 70) hint = `Look a little further to the ${target}.`;
  }
  if (Math.abs(r.turn - (rest.turn || 0)) > 0.07) {
    value = Math.round(value * 0.6);
    hint = 'Keep your head still. Move only your eyes.';
  }
  return { score: value, hint };
}

function scoreJaw(target, r, rest) {
  let value;
  let hint = 'Good. Keep it smooth.';
  if (target === 'closed') {
    value = near(r.jawOpen, 0.08, 0.25);
    if (value < 70) hint = 'Close your mouth gently.';
  } else if (target === 'half') {
    value = near(Math.abs(r.jawOpen - 0.3), 0.1, 0.25);
    if (value < 70) hint = r.jawOpen < 0.3 ? 'Open a little more.' : 'Not so wide. Stop halfway.';
  } else {
    value = Math.round(100 * clamp(r.jawOpen / 0.5));
    if (value < 70) hint = 'Open slowly, a bit wider if comfortable.';
  }
  if (Math.abs(r.chin - (rest.chin || 0)) > 0.05) {
    value = Math.round(value * 0.7);
    hint = 'Keep your chin in the middle.';
  }
  return { score: value, hint };
}

function scoreHand(target, r) {
  const goal = { fist: 0, half: 0.5, spread: 1 }[target];
  const value = near(Math.abs(r.open - goal), 0.15, 0.4);
  let hint = 'Well done. Hold it.';
  if (value < 70) hint = r.open > goal ? 'Curl your fingers in more.' : 'Stretch your fingers more.';
  return { score: value, hint };
}
