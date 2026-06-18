import { useCallback, useEffect, useRef, useState } from 'react';

const GESTURE_LABELS = {
  idle: '等待手势',
  loading: '正在启动摄像头',
  settling: '手势稳定中',
  fistSelect: '握拳：选中照片星球',
  waveLeft: '向左挥手：上一张',
  waveRight: '向右挥手：下一张',
  singleFingerWall: '单指移动：旋转缩略图墙',
  singleFingerFocus: '单指移动：旋转主照片',
  palmForward: '张掌靠近摄像头：向前遨游',
  palmBackward: '张掌远离摄像头：向后退回',
  fist: '握拳：退出当前模式',
  simulated: '模拟手势',
  unavailable: '摄像头不可用',
};

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

const HAND_CONNECTIONS = [
  [0, 1],
  [1, 2],
  [2, 3],
  [3, 4],
  [0, 5],
  [5, 6],
  [6, 7],
  [7, 8],
  [5, 9],
  [9, 10],
  [10, 11],
  [11, 12],
  [9, 13],
  [13, 14],
  [14, 15],
  [15, 16],
  [13, 17],
  [0, 17],
  [17, 18],
  [18, 19],
  [19, 20],
];

function getFingerState(landmarks) {
  const index = landmarks[8].y < landmarks[6].y + 0.012;
  const middle = landmarks[12].y < landmarks[10].y + 0.012;
  const ring = landmarks[16].y < landmarks[14].y + 0.012;
  const pinky = landmarks[20].y < landmarks[18].y + 0.012;
  const thumb = Math.abs(landmarks[4].x - landmarks[2].x) > 0.045;
  const openCount = [thumb, index, middle, ring, pinky].filter(Boolean).length;
  return {
    thumb,
    index,
    middle,
    ring,
    pinky,
    openCount,
    indexOnly: index && !middle && !ring && !pinky,
  };
}

function getPalmCenter(landmarks) {
  const points = [landmarks[0], landmarks[5], landmarks[9], landmarks[13], landmarks[17]];
  return points.reduce(
    (center, point) => ({
      x: center.x + point.x / points.length,
      y: center.y + point.y / points.length,
    }),
    { x: 0, y: 0 },
  );
}

function getPalmScale(landmarks) {
  const pairs = [
    [0, 5],
    [0, 9],
    [0, 17],
    [5, 17],
    [5, 9],
    [9, 13],
    [13, 17],
  ];
  const total = pairs.reduce((sum, [start, end]) => {
    const a = landmarks[start];
    const b = landmarks[end];
    return sum + Math.hypot(a.x - b.x, a.y - b.y);
  }, 0);
  return total / pairs.length;
}

function drawHand(canvas, landmarks) {
  if (!canvas) return;
  const rect = canvas.getBoundingClientRect();
  const dpr = window.devicePixelRatio || 1;
  const width = Math.max(1, Math.round(rect.width * dpr));
  const height = Math.max(1, Math.round(rect.height * dpr));
  if (canvas.width !== width || canvas.height !== height) {
    canvas.width = width;
    canvas.height = height;
  }

  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, width, height);
  if (!landmarks) return;

  const toPoint = (landmark) => ({
    x: (1 - landmark.x) * width,
    y: landmark.y * height,
  });

  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.shadowBlur = 16 * dpr;
  ctx.shadowColor = 'rgba(143, 246, 255, 0.9)';

  HAND_CONNECTIONS.forEach(([start, end]) => {
    const a = toPoint(landmarks[start]);
    const b = toPoint(landmarks[end]);
    ctx.beginPath();
    ctx.moveTo(a.x, a.y);
    ctx.lineTo(b.x, b.y);
    ctx.strokeStyle = 'rgba(143, 246, 255, 0.92)';
    ctx.lineWidth = 2.1 * dpr;
    ctx.stroke();
  });

  landmarks.forEach((landmark, index) => {
    const point = toPoint(landmark);
    ctx.beginPath();
    ctx.fillStyle = [4, 8, 12, 16, 20].includes(index) ? '#ffd47a' : '#f5fbff';
    ctx.arc(point.x, point.y, ([4, 8, 12, 16, 20].includes(index) ? 4.1 : 2.8) * dpr, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(7, 15, 37, 0.88)';
    ctx.lineWidth = 1.2 * dpr;
    ctx.stroke();
  });

  ctx.restore();
}

export function useGestureControls({
  isFocusMode,
  onNext,
  onPrevious,
  onSelect,
  onToggleThumbnails,
  onBack,
  onExit,
  onRotate,
  onMoveForward,
  onMoveBackward,
  onPointMove,
}) {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const callbacksRef = useRef({});
  const lastActionRef = useRef({});
  const candidateActionRef = useRef(null);
  const handSeenAtRef = useRef(0);
  const waveAnchorRef = useRef(null);
  const palmDepthAnchorRef = useRef(null);
  const previousFocusModeRef = useRef(isFocusMode);
  const suppressFistUntilRef = useRef(0);
  const indexPointRef = useRef(null);
  const mountedRef = useRef(false);
  const [status, setStatus] = useState({
    enabled: false,
    ready: false,
    gesture: GESTURE_LABELS.idle,
    confidence: 0,
    error: '',
    activeUntil: 0,
    isSimulated: false,
    trail: [],
  });

  useEffect(() => {
    callbacksRef.current = {
      isFocusMode,
      onNext,
      onPrevious,
      onSelect,
      onToggleThumbnails,
      onBack,
      onExit,
      onRotate,
      onMoveForward,
      onMoveBackward,
      onPointMove,
    };
  }, [
    isFocusMode,
    onBack,
    onExit,
    onMoveBackward,
    onMoveForward,
    onNext,
    onPointMove,
    onPrevious,
    onRotate,
    onSelect,
    onToggleThumbnails,
  ]);

  useEffect(() => {
    if (previousFocusModeRef.current === isFocusMode) return;
    candidateActionRef.current = null;
    previousFocusModeRef.current = isFocusMode;
    if (!isFocusMode) {
      suppressFistUntilRef.current = performance.now() + 1100;
    }
  }, [isFocusMode]);

  const setGesture = useCallback((gesture, confidence = 0.75, options = {}) => {
    setStatus((current) => ({
      ...current,
      gesture,
      confidence,
      activeUntil: options.activate ? Date.now() + 1600 : current.activeUntil,
      isSimulated: Boolean(options.simulated),
    }));
  }, []);

  const trigger = useCallback(
    (key, gesture, action, confidence = 0.85, cooldown = 760) => {
      const now = performance.now();
      if ((lastActionRef.current[key] || 0) + cooldown > now) return false;
      lastActionRef.current[key] = now;
      action?.();
      setGesture(gesture, confidence, { activate: true });
      return true;
    },
    [setGesture],
  );

  const stageTrigger = useCallback(
    (key, gesture, action, confidence = 0.85, cooldown = 900, holdMs = 260) => {
      const now = performance.now();
      if ((lastActionRef.current[key] || 0) + cooldown > now) return false;

      const candidate = candidateActionRef.current;
      const gestureName = gesture.split('：')[0];
      if (!candidate || candidate.key !== key) {
        candidateActionRef.current = { key, started: now };
        setGesture(`${GESTURE_LABELS.settling}：${gestureName}`, 0.48);
        return false;
      }

      const elapsed = now - candidate.started;
      if (elapsed < holdMs) {
        setGesture(`${GESTURE_LABELS.settling}：${gestureName}`, Math.min(0.76, 0.48 + (elapsed / holdMs) * 0.26));
        return false;
      }

      candidateActionRef.current = null;
      return trigger(key, gesture, action, confidence, cooldown);
    },
    [setGesture, trigger],
  );

  const addTrailPoint = useCallback((point) => {
    const now = Date.now();
    setStatus((current) => ({
      ...current,
      trail: [...current.trail.filter((item) => now - item.t < 620).slice(-18), { ...point, t: now }],
    }));
  }, []);

  const simulateGesture = useCallback(
    (type) => {
      const c = callbacksRef.current;
      const simulated = (label, action) => {
        action?.();
        setGesture(`${GESTURE_LABELS.simulated}: ${label}`, 1, { activate: true, simulated: true });
      };

      if (type === 'next') simulated('下一张', c.onNext);
      if (type === 'previous') simulated('上一张', c.onPrevious);
      if (type === 'select') simulated('握拳选中', c.onSelect);
      if (type === 'forward') simulated('照片墙前进', c.onMoveForward);
      if (type === 'backward') simulated('照片墙后退', c.onMoveBackward);
      if (type === 'thumbnails') simulated('显示/隐藏缩略图', c.onToggleThumbnails);
      if (type === 'back') simulated('返回星群', c.onBack);
      if (type === 'exit') simulated('退出当前模式', c.onExit);
      if (type === 'rotate') {
        c.onRotate?.({ dx: 0.16, dy: -0.08 });
        addTrailPoint({ x: 0.38, y: 0.42 });
        addTrailPoint({ x: 0.48, y: 0.38 });
        addTrailPoint({ x: 0.6, y: 0.46 });
        setGesture(`${GESTURE_LABELS.simulated}: 单指旋转`, 1, { activate: true, simulated: true });
      }
    },
    [addTrailPoint, setGesture],
  );

  useEffect(() => {
    const interval = window.setInterval(() => {
      const now = Date.now();
      setStatus((current) => {
        const trail = current.trail.filter((point) => now - point.t < 620);
        return trail.length === current.trail.length ? current : { ...current, trail };
      });
    }, 100);
    return () => window.clearInterval(interval);
  }, []);

  useEffect(() => {
    mountedRef.current = true;
    let camera = null;
    let hands = null;

    async function bootMediaPipe() {
      if (!navigator.mediaDevices?.getUserMedia) {
        setStatus((current) => ({
          ...current,
          enabled: false,
          ready: false,
          gesture: GESTURE_LABELS.unavailable,
          error: '当前浏览器不支持摄像头访问，可以使用模拟手势。',
        }));
        return;
      }

      setStatus((current) => ({
        ...current,
        enabled: true,
        ready: false,
        gesture: GESTURE_LABELS.loading,
        error: '',
      }));

      try {
        const [{ Hands }, { Camera }] = await Promise.all([
          import('@mediapipe/hands'),
          import('@mediapipe/camera_utils'),
        ]);

        if (!mountedRef.current || !videoRef.current) return;

        hands = new Hands({
          locateFile: (file) => `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}`,
        });

        hands.setOptions({
          maxNumHands: 1,
          modelComplexity: 1,
          minDetectionConfidence: 0.55,
          minTrackingConfidence: 0.55,
        });

        hands.onResults((results) => {
          if (!mountedRef.current) return;

          const c = callbacksRef.current;
          const landmarks = results.multiHandLandmarks?.[0];
          drawHand(canvasRef.current, landmarks);

          if (!landmarks) {
            handSeenAtRef.current = 0;
            candidateActionRef.current = null;
            indexPointRef.current = null;
            waveAnchorRef.current = null;
            palmDepthAnchorRef.current = null;
            c.onPointMove?.(null);
            setStatus((current) => ({
              ...current,
              ready: true,
              gesture: GESTURE_LABELS.idle,
              confidence: Math.max(0, current.confidence - 0.04),
            }));
            return;
          }

          const now = performance.now();
          const fingers = getFingerState(landmarks);
          const palmCenter = getPalmCenter(landmarks);
          const palmScale = getPalmScale(landmarks);
          const indexTip = landmarks[8];
          const point = { x: 1 - indexTip.x, y: indexTip.y };

          if (!handSeenAtRef.current) {
            handSeenAtRef.current = now;
          }

          if (now - handSeenAtRef.current < 430) {
            candidateActionRef.current = null;
            setGesture(GESTURE_LABELS.settling, 0.36);
            return;
          }

          if (!waveAnchorRef.current || now - waveAnchorRef.current.t > 720) {
            waveAnchorRef.current = { x: palmCenter.x, y: palmCenter.y, t: now };
          }

          const palmDriftX = palmCenter.x - waveAnchorRef.current.x;
          const palmDriftY = palmCenter.y - waveAnchorRef.current.y;

          if (fingers.openCount >= 4) {
            if (c.isFocusMode && Math.abs(palmDriftX) > 0.055 && Math.abs(palmDriftX) > Math.abs(palmDriftY) * 0.9) {
              const didSwipe =
                palmDriftX < 0
                  ? trigger('swipe-right', GESTURE_LABELS.waveRight, c.onNext, 0.9, 560)
                  : trigger('swipe-left', GESTURE_LABELS.waveLeft, c.onPrevious, 0.9, 560);
              if (didSwipe) {
                waveAnchorRef.current = { x: palmCenter.x, y: palmCenter.y, t: now };
                return;
              }
            }

            if (!c.isFocusMode) {
              c.onPointMove?.(null);
              if (!palmDepthAnchorRef.current || now - palmDepthAnchorRef.current.t > 1200) {
                palmDepthAnchorRef.current = { scale: palmScale, t: now };
              }

              const relativeDepth = (palmScale - palmDepthAnchorRef.current.scale) / palmDepthAnchorRef.current.scale;
              const travel = Math.abs(relativeDepth);
              if (relativeDepth > 0.025) {
                const amount = clamp(0.35 + (travel - 0.025) * 15, 0.35, 2.8);
                c.onMoveForward?.(amount);
                palmDepthAnchorRef.current = { scale: palmScale, t: now };
                setGesture(GESTURE_LABELS.palmForward, clamp(0.52 + travel * 2.4, 0.52, 0.92), { activate: true });
                return;
              }
              if (relativeDepth < -0.025) {
                const amount = clamp(0.35 + (travel - 0.025) * 15, 0.35, 2.8);
                c.onMoveBackward?.(amount);
                palmDepthAnchorRef.current = { scale: palmScale, t: now };
                setGesture(GESTURE_LABELS.palmBackward, clamp(0.52 + travel * 2.4, 0.52, 0.92), { activate: true });
                return;
              }
              candidateActionRef.current = null;
              setGesture('张掌前后挥动：靠近前进，远离后退', Math.min(0.72, 0.42 + Math.abs(relativeDepth) * 2));
              return;
            }
          }

          if (fingers.openCount === 0) {
            if (c.isFocusMode) {
              stageTrigger('fist', GESTURE_LABELS.fist, c.onExit, 0.82, 1400, 1000);
              return;
            }
            if (now < suppressFistUntilRef.current) {
              candidateActionRef.current = null;
              setGesture('握拳确认冷却中', 0.44);
              return;
            }
            stageTrigger('fist-select', GESTURE_LABELS.fistSelect, c.onSelect, 0.86, 1200, 1000);
            return;
          }

          if (fingers.indexOnly) {
            candidateActionRef.current = null;
            palmDepthAnchorRef.current = null;
            c.onPointMove?.(c.isFocusMode ? null : point);
            addTrailPoint(point);
            if (indexPointRef.current) {
              const dx = point.x - indexPointRef.current.x;
              const dy = point.y - indexPointRef.current.y;
              if (Math.abs(dx) + Math.abs(dy) > 0.004) {
                c.onRotate?.({ dx, dy });
                setGesture(c.isFocusMode ? GESTURE_LABELS.singleFingerFocus : GESTURE_LABELS.singleFingerWall, 0.78, {
                  activate: true,
                });
              }
            }
            indexPointRef.current = point;
            return;
          }

          indexPointRef.current = null;
          candidateActionRef.current = null;
          palmDepthAnchorRef.current = null;
          c.onPointMove?.(null);
          setStatus((current) => ({
            ...current,
            ready: true,
            confidence: Math.max(0.2, current.confidence - 0.02),
          }));
        });

        camera = new Camera(videoRef.current, {
          width: 420,
          height: 300,
          onFrame: async () => {
            if (videoRef.current && hands) {
              await hands.send({ image: videoRef.current });
            }
          },
        });

        await camera.start();
        setStatus((current) => ({
          ...current,
          ready: true,
          enabled: true,
          gesture: GESTURE_LABELS.idle,
          error: '',
        }));
      } catch (error) {
        drawHand(canvasRef.current, null);
        setStatus((current) => ({
          ...current,
          enabled: false,
          ready: false,
          gesture: GESTURE_LABELS.unavailable,
          error: error?.message
            ? `摄像头或 MediaPipe 暂不可用：${error.message}`
            : '摄像头或 MediaPipe 暂不可用，可以使用模拟手势。',
        }));
      }
    }

    bootMediaPipe();

    return () => {
      mountedRef.current = false;
      if (camera?.stop) camera.stop();
      if (hands?.close) hands.close();
    };
  }, [addTrailPoint, setGesture, stageTrigger]);

  const interactionActive = status.activeUntil > Date.now();

  return {
    videoRef,
    canvasRef,
    status,
    interactionActive,
    simulateGesture,
  };
}
