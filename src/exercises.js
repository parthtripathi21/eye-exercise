// Edit this file to change rounds, timings and instructions.
export const ROUNDS = 5;
export const SETTLE_SECONDS = 0.8; // time to react before a step is scored

const eyeShape = 'M3 24C9 14 15 11 24 11s15 3 21 13c-6 10-12 13-21 13S9 34 3 24z';
const pupil = (x) => `M${x} 18a6 6 0 1 0 0.01 0z`;
const face = 'M24 3a21 21 0 1 0 0.01 0zM16 17h0.5M32 17h0.5';
const palm = 'M13 28h22v8a11 9 0 0 1-22 0zM13 33L6 28';

export const EXERCISES = {
  eye: {
    label: 'Eye',
    name: 'Side to side',
    howTo: 'Keep your head still. Move only your eyes, as far to each side as is comfortable.',
    icon: 'M2 12s3.5-6.5 10-6.5S22 12 22 12s-3.5 6.5-10 6.5S2 12 2 12zM12 9a3 3 0 1 0 0 6 3 3 0 1 0 0-6z',
    steps: [
      { target: 'left', label: 'Look left', seconds: 2.5, line: eyeShape, solid: pupil(15) },
      { target: 'centre', label: 'Centre', seconds: 2, line: eyeShape, solid: pupil(24) },
      { target: 'right', label: 'Look right', seconds: 2.5, line: eyeShape, solid: pupil(33) },
    ],
  },
  jaw: {
    label: 'Jaw',
    name: 'Slow jaw opening',
    howTo: 'Relax your shoulders. Open and close your mouth gently, without forcing.',
    icon: 'M5 4v7a7 7 0 0 0 14 0V4M8 11h8M9 14.5h6',
    steps: [
      { target: 'half', label: 'Half open', seconds: 2.5, line: `${face}M17 33a7 3 0 1 0 14 0a7 3 0 1 0-14 0z` },
      { target: 'open', label: 'Open', seconds: 2.5, line: `${face}M18 32a6 7 0 1 0 12 0a6 7 0 1 0-12 0z` },
      { target: 'closed', label: 'Closed', seconds: 2.5, line: `${face}M17 32h14` },
    ],
  },
  hands: {
    label: 'Hands',
    name: 'Squeeze and spread',
    howTo: 'Show one hand to the camera. Make a gentle fist, then spread your fingers wide.',
    icon: 'M8 13V5.5a1.5 1.5 0 0 1 3 0V11V4a1.5 1.5 0 0 1 3 0v7V5.5a1.5 1.5 0 0 1 3 0V14a7 7 0 0 1-7 7c-3 0-4.5-1.5-6-4l-1.5-3a1.5 1.5 0 0 1 2.5-1.5L8 15',
    steps: [
      { target: 'fist', label: 'Fist', seconds: 2.5, line: `${palm}M13 28v-4a3 3 0 0 1 6 0a3 3 0 0 1 5 0a3 3 0 0 1 5 0a3 3 0 0 1 6 0v4` },
      { target: 'half', label: 'Half open', seconds: 2, line: `${palm}M15 28v-10M21 28v-13M27 28v-13M33 28v-10` },
      { target: 'spread', label: 'Spread', seconds: 2.5, line: `${palm}M15 28L9 9M21 28L18 5M27 28L30 5M33 28L40 9` },
    ],
  },
};
