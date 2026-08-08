"use client";

import { createContext, useContext, useState, useCallback, useRef, useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";

/* ── Types ── */

interface HandState {
  x: number; // -1..1
  y: number;
  fingers: number;
  isPinching: boolean;
  isScrolling: boolean;
  screenX: number;
  screenY: number;
}

interface HandsfreeContextType {
  isEnabled: boolean;
  modelProgress: number;
  hand: HandState | null;
  setEnabled: (v: boolean) => void;
  requestEnable: () => void; // shows intro first if not seen
}

const HandsfreeContext = createContext<HandsfreeContextType>({
  isEnabled: false,
  modelProgress: 0,
  hand: null,
  setEnabled: () => {},
  requestEnable: () => {},
});

export function useHandsfree() {
  return useContext(HandsfreeContext);
}

/* ── Physics constants (from reference) ── */

const POSITION_SMOOTHING = 0.45;
const PINCH_THRESHOLD = 0.05;
const PINCH_RELEASE_THRESHOLD = 0.08;
const PINCH_COOLDOWN_MS = 300;
const PINCH_SCROLL_THRESHOLD = 15;
const GESTURE_DEBOUNCE = 3;
const SCROLL_SENSITIVITY = 8;
const MOMENTUM_DECAY = 0.95;
const MOMENTUM_MIN = 0.5;
const VELOCITY_SMOOTHING = 0.3;
const FIST_COOLDOWN_MS = 200;

/* ── Hand connections for skeleton drawing ── */
const HAND_CONNECTIONS = [
  [0,1],[1,2],[2,3],[3,4],[0,5],[5,6],[6,7],[7,8],
  [5,9],[9,10],[10,11],[11,12],[9,13],[13,14],[14,15],[15,16],
  [13,17],[17,18],[18,19],[19,20],[0,17],
];

/* ── Helpers ── */

function countExtendedFingers(lm: any[]): number {
  const wrist = lm[0];
  const tips = [4, 8, 12, 16, 20];
  const mcps = [2, 5, 9, 13, 17];
  let count = 0;
  for (let i = 0; i < 5; i++) {
    const tipDist = Math.hypot(lm[tips[i]].x - wrist.x, lm[tips[i]].y - wrist.y);
    const mcpDist = Math.hypot(lm[mcps[i]].x - wrist.x, lm[mcps[i]].y - wrist.y);
    if (tipDist > mcpDist * 1.15) count++;
  }
  return count;
}

function isFist(lm: any[]): boolean {
  return countExtendedFingers(lm) <= 1;
}

function detectPinch(lm: any[]): boolean {
  if (isFist(lm)) return false;
  const thumbTip = lm[4];
  const indexTip = lm[8];
  if (Math.hypot(thumbTip.x - indexTip.x, thumbTip.y - indexTip.y) >= PINCH_THRESHOLD) return false;
  // Confirm index is extended (not curled into fist)
  const palmCenter = lm[9];
  const wrist = lm[0];
  const palmSize = Math.hypot(palmCenter.x - wrist.x, palmCenter.y - wrist.y);
  const tipToPalm = Math.hypot(indexTip.x - palmCenter.x, indexTip.y - palmCenter.y);
  return tipToPalm >= palmSize * 0.4;
}

function isPinchReleased(lm: any[]): boolean {
  return Math.hypot(lm[4].x - lm[8].x, lm[4].y - lm[8].y) > PINCH_RELEASE_THRESHOLD;
}

function dispatchClick(screenX: number, screenY: number) {
  const el = document.elementFromPoint(screenX, screenY);
  if (!el) return;
  const shared = { bubbles: true, cancelable: true, clientX: screenX, clientY: screenY };
  el.dispatchEvent(new PointerEvent("pointerdown", { ...shared, pointerId: 1, pointerType: "mouse" }));
  el.dispatchEvent(new MouseEvent("mousedown", shared));
  el.dispatchEvent(new PointerEvent("pointerup", { ...shared, pointerId: 1, pointerType: "mouse" }));
  el.dispatchEvent(new MouseEvent("mouseup", shared));
  el.dispatchEvent(new MouseEvent("click", shared));
}

/* ── Provider ── */

const gestures = [
  { icon: "🖐", title: "Open Hand", desc: "Show your palm to move the cursor around" },
  { icon: "👌", title: "Pinch to Click", desc: "Quick pinch thumb + index to click buttons & links" },
  { icon: "👌↕", title: "Pinch & Drag", desc: "Pinch and drag up/down to scroll — with momentum!" },
  { icon: "✊", title: "Fist = Pause", desc: "Make a fist to pause gesture tracking" },
  { icon: "✋", title: "Skills Mode", desc: "Open hand in Skills section — icons follow your hand like a train" },
];

export function HandsfreeProvider({ children }: { children: React.ReactNode }) {
  const [isEnabled, setIsEnabled] = useState(false);
  const [modelProgress, setModelProgress] = useState(0);
  const [hand, setHand] = useState<HandState | null>(null);
  const [showIntro, setShowIntro] = useState(false);
  const [showTutorial, setShowTutorial] = useState(false);
  const hasSeenIntroRef = useRef(false);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const handLandmarkerRef = useRef<any>(null);
  const rafRef = useRef<number>(0);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Smoothed position
  const smoothedRef = useRef({ x: 0, y: 0, init: false });

  // Pinch state
  const pinchRef = useRef({
    isPinching: false,
    isScrolling: false,
    pinchFrames: 0,
    releaseFrames: 0,
    lastClickTime: 0,
    startScreenY: 0,
    lastScreenY: 0,
    smoothedScreenY: 0,
    velocity: 0,
    lastFistTime: 0,
  });

  // Momentum scroll
  const momentumRef = useRef({ velocity: 0, rafId: 0 as number });

  const startMomentum = useCallback(() => {
    const m = momentumRef.current;
    const coast = () => {
      m.velocity *= MOMENTUM_DECAY;
      if (Math.abs(m.velocity) < MOMENTUM_MIN) { m.velocity = 0; return; }
      window.scrollBy({ top: m.velocity, behavior: "instant" as ScrollBehavior });
      m.rafId = requestAnimationFrame(coast);
    };
    m.rafId = requestAnimationFrame(coast);
  }, []);

  const setEnabled = useCallback(async (enable: boolean) => {
    if (enable) {
      setIsEnabled(true);
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: "user", width: 640, height: 480 },
        });

        const video = document.createElement("video");
        video.srcObject = stream;
        video.autoplay = true;
        video.playsInline = true;
        video.style.cssText = "position:fixed;top:-9999px;left:-9999px;width:1px;height:1px;";
        document.body.appendChild(video);
        await video.play();
        videoRef.current = video;

        setModelProgress(10);

        const { HandLandmarker, FilesetResolver } = await import("@mediapipe/tasks-vision");
        setModelProgress(30);

        const fileset = await FilesetResolver.forVisionTasks(
          "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@latest/wasm"
        );
        setModelProgress(60);

        const handLandmarker = await HandLandmarker.createFromOptions(fileset, {
          baseOptions: {
            modelAssetPath: "https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task",
            delegate: "GPU",
          },
          runningMode: "VIDEO",
          numHands: 1,
        });
        setModelProgress(100);
        handLandmarkerRef.current = handLandmarker;
        // Show gesture tutorial after model loads
        setTimeout(() => setShowTutorial(true), 1500);

        // Detection loop
        const detect = () => {
          const vid = videoRef.current;
          const hl = handLandmarkerRef.current;
          if (!vid || !hl || vid.readyState < 2) {
            rafRef.current = requestAnimationFrame(detect);
            return;
          }

          let landmarks: any[] | null = null;

          try {
            const results = hl.detectForVideo(vid, performance.now());
            if (results.landmarks?.length > 0) {
              landmarks = results.landmarks[0];
              const palm = landmarks![9];
              const fingers = countExtendedFingers(landmarks!);

              // EMA position smoothing
              const s = smoothedRef.current;
              const rawX = -(palm.x * 2 - 1);
              const rawY = palm.y * 2 - 1;
              if (!s.init) { s.x = rawX; s.y = rawY; s.init = true; }
              else {
                s.x += (rawX - s.x) * POSITION_SMOOTHING;
                s.y += (rawY - s.y) * POSITION_SMOOTHING;
              }

              const screenX = ((s.x + 1) / 2) * window.innerWidth;
              const screenY = ((s.y + 1) / 2) * window.innerHeight;

              // Process pinch gesture
              const p = pinchRef.current;
              const now = performance.now();

              // Fist tracking
              if (isFist(landmarks!)) {
                p.lastFistTime = now;
                if (p.isPinching) {
                  if (p.isScrolling && Math.abs(p.velocity) > MOMENTUM_MIN) {
                    momentumRef.current.velocity = p.velocity;
                    startMomentum();
                  }
                  p.isPinching = false;
                  p.isScrolling = false;
                  p.velocity = 0;
                  p.pinchFrames = 0;
                  p.releaseFrames = 0;
                }
              } else if (now - p.lastFistTime >= FIST_COOLDOWN_MS) {
                const pinching = detectPinch(landmarks!);
                const released = isPinchReleased(landmarks!);

                if (pinching) { p.pinchFrames++; p.releaseFrames = 0; }
                else if (released) { p.releaseFrames++; p.pinchFrames = 0; }

                // Enter pinch
                if (!p.isPinching && p.pinchFrames >= GESTURE_DEBOUNCE) {
                  if (now - p.lastClickTime >= PINCH_COOLDOWN_MS) {
                    p.isPinching = true;
                    p.isScrolling = false;
                    p.startScreenY = screenY;
                    p.lastScreenY = screenY;
                    p.smoothedScreenY = screenY;
                    p.velocity = 0;
                    cancelAnimationFrame(momentumRef.current.rafId);
                  }
                }

                // Check for scroll
                if (p.isPinching && !p.isScrolling) {
                  if (Math.abs(screenY - p.startScreenY) > PINCH_SCROLL_THRESHOLD) {
                    p.isScrolling = true;
                    p.lastScreenY = screenY;
                    p.smoothedScreenY = screenY;
                  }
                }

                // Active scroll
                if (p.isPinching && p.isScrolling && p.releaseFrames === 0) {
                  p.smoothedScreenY = p.smoothedScreenY * 0.6 + screenY * 0.4;
                  const delta = p.smoothedScreenY - p.lastScreenY;
                  p.lastScreenY = p.smoothedScreenY;
                  const scrollAmt = -delta * SCROLL_SENSITIVITY;
                  p.velocity = p.velocity * (1 - VELOCITY_SMOOTHING) + scrollAmt * VELOCITY_SMOOTHING;
                  window.scrollBy({ top: scrollAmt, behavior: "instant" as ScrollBehavior });
                }

                // Release pinch
                if (p.isPinching && p.releaseFrames >= GESTURE_DEBOUNCE) {
                  if (p.isScrolling) {
                    if (Math.abs(p.velocity) > MOMENTUM_MIN) {
                      momentumRef.current.velocity = p.velocity;
                      startMomentum();
                    }
                  } else {
                    dispatchClick(screenX, screenY);
                  }
                  p.isPinching = false;
                  p.isScrolling = false;
                  p.lastClickTime = now;
                  p.velocity = 0;
                }
              }

              setHand({
                x: s.x, y: s.y,
                fingers,
                isPinching: p.isPinching,
                isScrolling: p.isScrolling,
                screenX, screenY,
              });

              // Dispatch mousemove for hover effects on elements
              const el = document.elementFromPoint(screenX, screenY);
              if (el) {
                el.dispatchEvent(new MouseEvent("mousemove", {
                  bubbles: true, clientX: screenX, clientY: screenY,
                }));
              }
            } else {
              setHand(null);
              smoothedRef.current.init = false;
              // Reset pinch on hand loss
              const p = pinchRef.current;
              if (p.isScrolling && Math.abs(p.velocity) > MOMENTUM_MIN) {
                momentumRef.current.velocity = p.velocity;
                startMomentum();
              }
              Object.assign(p, {
                isPinching: false, isScrolling: false,
                pinchFrames: 0, releaseFrames: 0,
                velocity: 0, lastFistTime: 0,
              });
            }
          } catch { /* skip frame */ }

          // Draw camera feedback
          if (canvasRef.current && vid) {
            const ctx = canvasRef.current.getContext("2d");
            if (ctx) {
              ctx.save();
              ctx.scale(-1, 1);
              ctx.drawImage(vid, -200, 0, 200, 150);
              ctx.restore();

              if (landmarks) {
                // Draw skeleton
                ctx.strokeStyle = "rgba(45, 200, 115, 0.8)";
                ctx.lineWidth = 2;
                for (const [a, b] of HAND_CONNECTIONS) {
                  ctx.beginPath();
                  ctx.moveTo((1 - landmarks[a].x) * 200, landmarks[a].y * 150);
                  ctx.lineTo((1 - landmarks[b].x) * 200, landmarks[b].y * 150);
                  ctx.stroke();
                }
                ctx.fillStyle = "rgba(45, 200, 115, 0.9)";
                for (const pt of landmarks) {
                  ctx.beginPath();
                  ctx.arc((1 - pt.x) * 200, pt.y * 150, 3, 0, Math.PI * 2);
                  ctx.fill();
                }
              }
            }
          }

          rafRef.current = requestAnimationFrame(detect);
        };

        rafRef.current = requestAnimationFrame(detect);
      } catch (err) {
        console.error("Handsfree init failed:", err);
        setIsEnabled(false);
        setModelProgress(0);
      }
    } else {
      cancelAnimationFrame(rafRef.current);
      cancelAnimationFrame(momentumRef.current.rafId);
      if (videoRef.current?.srcObject) {
        (videoRef.current.srcObject as MediaStream).getTracks().forEach(t => t.stop());
      }
      if (videoRef.current) videoRef.current.remove();
      videoRef.current = null;
      handLandmarkerRef.current?.close();
      handLandmarkerRef.current = null;
      smoothedRef.current.init = false;
      setIsEnabled(false);
      setModelProgress(0);
      setHand(null);
    }
  }, [startMomentum]);

  // Show intro modal on first click, then enable directly on subsequent clicks
  const requestEnable = useCallback(() => {
    if (isEnabled) {
      setEnabled(false);
      return;
    }
    if (!hasSeenIntroRef.current) {
      setShowIntro(true);
    } else {
      setEnabled(true);
    }
  }, [isEnabled, setEnabled]);

  const handleIntroEnable = useCallback(async () => {
    hasSeenIntroRef.current = true;
    setShowIntro(false);
    setEnabled(true);
  }, [setEnabled]);

  return (
    <HandsfreeContext.Provider value={{ isEnabled, modelProgress, hand, setEnabled, requestEnable }}>
      {children}

      {/* Loading overlay */}
      <AnimatePresence>
        {isEnabled && modelProgress > 0 && modelProgress < 100 && (
          <motion.div
            className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/50 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <div className="rounded-2xl bg-white p-8 text-center shadow-xl">
              <div className="mx-auto mb-4 h-10 w-10 animate-spin rounded-full border-4 border-accent border-t-transparent" />
              <p className="text-lg font-medium text-gray-900">Loading Model...</p>
              <div className="mt-3 h-2 w-48 overflow-hidden rounded-full bg-gray-200">
                <motion.div
                  className="h-full rounded-full bg-accent"
                  initial={{ width: 0 }}
                  animate={{ width: `${modelProgress}%` }}
                  transition={{ duration: 0.3 }}
                />
              </div>
              <p className="mt-2 text-sm text-gray-500">{Math.round(modelProgress)}%</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Camera feedback — bottom-left */}
      <AnimatePresence>
        {isEnabled && modelProgress >= 100 && (
          <motion.div
            className="fixed bottom-4 left-4 z-[9997] overflow-hidden rounded-xl shadow-lg"
            style={{ width: 200, height: 150, border: "2px solid rgba(240,115,45,0.6)" }}
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
          >
            <canvas
              ref={canvasRef}
              width={200}
              height={150}
              style={{ width: "100%", height: "100%", display: "block", background: "#000" }}
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Hand cursor dot */}
      {isEnabled && hand && (
        <div
          className="fixed z-[99999] pointer-events-none transition-all duration-100"
          style={{
            left: hand.screenX,
            top: hand.screenY,
            transform: "translate(-50%, -50%)",
            width: 22,
            height: 22,
            borderRadius: hand.isScrolling ? 8 : "50%",
            border: `2px solid ${
              hand.isScrolling
                ? "rgba(45,140,240,0.9)"
                : hand.isPinching
                  ? "rgba(240,115,45,1)"
                  : "rgba(240,115,45,0.8)"
            }`,
            background: hand.isScrolling
              ? "rgba(45,140,240,0.35)"
              : hand.isPinching
                ? "rgba(240,115,45,0.5)"
                : "rgba(240,115,45,0.15)",
            opacity: hand.fingers <= 2 ? 0.4 : 0.8,
          }}
        />
      )}

      {/* Intro modal — shown first time user clicks camera */}
      <AnimatePresence>
        {showIntro && (
          <motion.div
            className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/50 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setShowIntro(false)}
          >
            <motion.div
              className="mx-4 max-w-md rounded-2xl bg-white p-8 shadow-xl"
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              onClick={(e) => e.stopPropagation()}
            >
              <h2 className="text-xl font-bold text-gray-900">Handsfree Mode</h2>
              <p className="mt-2 text-sm text-gray-600">
                Control this portfolio with your hands — no mouse needed.
              </p>

              <div className="mt-5 space-y-3">
                <div className="flex items-center gap-3">
                  <span className="text-2xl">🖐</span>
                  <span className="text-sm text-gray-700">Move your hand to control the cursor</span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-2xl">👌</span>
                  <span className="text-sm text-gray-700">Pinch to click, pinch and drag to scroll</span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-2xl">✋</span>
                  <span className="text-sm text-gray-700">Open hand in Skills section to play with icons</span>
                </div>
              </div>

              <p className="mt-4 text-xs text-gray-400">
                Requires camera access. Video is processed locally and never leaves your device.
              </p>

              <div className="mt-6 flex gap-3">
                <button
                  onClick={handleIntroEnable}
                  className="flex-1 rounded-full bg-accent px-5 py-2.5 text-sm font-medium text-white transition-opacity hover:opacity-90"
                >
                  Enable Handsfree
                </button>
                <button
                  onClick={() => setShowIntro(false)}
                  className="rounded-full border border-gray-300 px-5 py-2.5 text-sm font-medium text-gray-600 transition-colors hover:bg-gray-100"
                >
                  Cancel
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Gesture tutorial — shows after model loads */}
      <AnimatePresence>
        {showTutorial && (
          <motion.div
            className="fixed inset-0 z-[9998] flex items-center justify-center bg-black/40 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setShowTutorial(false)}
          >
            <motion.div
              className="mx-4 max-w-lg rounded-2xl bg-white p-8 shadow-xl"
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              onClick={(e) => e.stopPropagation()}
            >
              <h2 className="text-xl font-bold text-gray-900">Hand Gestures</h2>
              <p className="mt-1 text-sm text-gray-500">Here&apos;s how to navigate hands-free</p>

              <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
                {gestures.map((g, i) => (
                  <motion.div
                    key={g.title}
                    className="flex items-start gap-3 rounded-xl bg-gray-50 p-3"
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 + i * 0.08 }}
                  >
                    <span className="text-2xl flex-shrink-0">{g.icon}</span>
                    <div>
                      <p className="text-sm font-semibold text-gray-900">{g.title}</p>
                      <p className="text-xs text-gray-500">{g.desc}</p>
                    </div>
                  </motion.div>
                ))}
              </div>

              <button
                onClick={() => setShowTutorial(false)}
                className="mt-6 w-full rounded-full bg-accent px-5 py-2.5 text-sm font-medium text-white transition-opacity hover:opacity-90"
              >
                Got it!
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </HandsfreeContext.Provider>
  );
}
