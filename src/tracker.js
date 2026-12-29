// Camera and MediaPipe. Everything runs in the browser.
import { FaceLandmarker, FilesetResolver, HandLandmarker } from '@mediapipe/tasks-vision';
import { readFace, readHand } from './scoring.js';

const MODELS = 'https://storage.googleapis.com/mediapipe-models';
const cache = {};

async function build(kind) {
  const files = await FilesetResolver.forVisionTasks(`${import.meta.env.BASE_URL}wasm`);
  const face = kind === 'face';
  const Task = face ? FaceLandmarker : HandLandmarker;
  const path = face
    ? 'face_landmarker/face_landmarker/float16/1/face_landmarker.task'
    : 'hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task';
  const options = (delegate) => ({
    baseOptions: { modelAssetPath: `${MODELS}/${path}`, delegate },
    runningMode: 'VIDEO',
    ...(face ? { numFaces: 1, outputFaceBlendshapes: true } : { numHands: 1 }),
  });
  try {
    return await Task.createFromOptions(files, options('GPU'));
  } catch {
    return Task.createFromOptions(files, options('CPU'));
  }
}

export async function loadReader(mode) {
  const kind = mode === 'hands' ? 'hand' : 'face';
  cache[kind] ??= build(kind).catch((error) => {
    delete cache[kind]; // allow a retry
    throw error;
  });
  const model = await cache[kind];
  const read = kind === 'face' ? readFace : readHand;
  return (video) => read(model.detectForVideo(video, performance.now()));
}

export async function openCamera(video) {
  if (!navigator.mediaDevices?.getUserMedia) {
    throw new Error('The camera needs HTTPS or localhost, and a supported browser.');
  }
  const stream = await navigator.mediaDevices.getUserMedia({
    video: { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 480 } },
    audio: false,
  });
  const close = () => {
    stream.getTracks().forEach((track) => track.stop());
    if (video.srcObject === stream) video.srcObject = null;
  };
  video.srcObject = stream;
  try {
    await video.play();
  } catch (error) {
    close();
    throw error;
  }
  return close;
}
