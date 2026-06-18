import { useCallback, useEffect, useState } from 'react';
import {
  Eye,
  EyeOff,
  Keyboard,
  LogOut,
  RotateCcw,
  Trash2,
  Upload,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import GesturePanel from './components/GesturePanel.jsx';
import PhotoConstellation from './components/PhotoConstellation.jsx';
import SpaceParticles from './components/SpaceParticles.jsx';
import ThumbnailRail from './components/ThumbnailRail.jsx';
import UniverseScene from './components/UniverseScene.jsx';
import { useGestureControls } from './hooks/useGestureControls.js';
import { createSamplePhotos, formatFileName, readImageMeta } from './utils.js';

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

export default function App() {
  const [photos, setPhotos] = useState(() => createSamplePhotos());
  const [activeIndex, setActiveIndex] = useState(0);
  const [selectedIndex, setSelectedIndex] = useState(null);
  const [zoom, setZoom] = useState(1);
  const [rotation, setRotation] = useState({ x: 0, y: 0 });
  const [wallView, setWallView] = useState({ x: -8, y: 0, z: 0 });
  const [gestureTargetIndex, setGestureTargetIndex] = useState(null);
  const [showThumbnails, setShowThumbnails] = useState(true);

  const resetView = useCallback(() => {
    setZoom(1);
    setRotation({ x: 0, y: 0 });
    setWallView({ x: -8, y: 0, z: 0 });
  }, []);

  const selectPhoto = useCallback((index) => {
    if (index < 0) return;
    setGestureTargetIndex(null);
    setActiveIndex(index);
    setSelectedIndex(index);
    setZoom(1.16);
    setRotation({ x: 0, y: 0 });
  }, []);

  const clearSelection = useCallback(() => {
    setGestureTargetIndex(null);
    setSelectedIndex(null);
    resetView();
  }, [resetView]);

  const exitMode = useCallback(() => {
    setGestureTargetIndex(null);
    setSelectedIndex(null);
    setShowThumbnails(false);
    resetView();
  }, [resetView]);

  const chooseRelative = useCallback(
    (offset) => {
      if (!photos.length) return;
      const from = selectedIndex ?? activeIndex ?? 0;
      const next = (from + offset + photos.length) % photos.length;
      setActiveIndex(next);
      if (selectedIndex !== null) {
        setSelectedIndex(next);
        setZoom(1.16);
        setRotation({ x: 0, y: 0 });
      }
    },
    [activeIndex, photos.length, selectedIndex],
  );

  const nextPhoto = useCallback(() => chooseRelative(1), [chooseRelative]);
  const previousPhoto = useCallback(() => chooseRelative(-1), [chooseRelative]);

  const moveForward = useCallback((amount = 1) => {
    if (selectedIndex !== null) return;
    setWallView((value) => ({ ...value, z: clamp(value.z + 110 * amount, -900, 1100) }));
  }, [selectedIndex]);

  const moveBackward = useCallback((amount = 1) => {
    if (selectedIndex !== null) return;
    setWallView((value) => ({ ...value, z: clamp(value.z - 110 * amount, -900, 1100) }));
  }, [selectedIndex]);

  const rotateWall = useCallback(
    ({ dx, dy }) => {
      if (selectedIndex !== null) {
        setRotation((value) => ({
          x: clamp(value.x - dy * 120, -34, 34),
          y: clamp(value.y + dx * 150, -46, 46),
        }));
        return;
      }
      setWallView((value) => ({
        x: clamp(value.x - dy * 96, -32, 32),
        y: clamp(value.y + dx * 118, -64, 64),
        z: value.z,
      }));
    },
    [selectedIndex],
  );

  const hitTestGesturePoint = useCallback((point) => {
    if (!point) return null;
    const space = document.querySelector('.photo-space');
    if (!space) return null;
    const spaceRect = space.getBoundingClientRect();
    const clientX = spaceRect.left + point.x * spaceRect.width;
    const clientY = spaceRect.top + point.y * spaceRect.height;
    let nearest = null;
    let nearestScore = Number.POSITIVE_INFINITY;

    document.querySelectorAll('.cosmic-photo').forEach((item) => {
      if (item.classList.contains('selected')) return;
      const rect = item.getBoundingClientRect();
      const centerX = rect.left + rect.width / 2;
      const centerY = rect.top + rect.height / 2;
      const hitPad = Math.max(24, Math.min(rect.width, rect.height) * 0.5);
      const inside =
        clientX >= rect.left - hitPad &&
        clientX <= rect.right + hitPad &&
        clientY >= rect.top - hitPad &&
        clientY <= rect.bottom + hitPad;
      if (!inside) return;

      const score = Math.hypot(clientX - centerX, clientY - centerY);
      if (score < nearestScore) {
        nearestScore = score;
        nearest = Number(item.getAttribute('data-photo-index'));
      }
    });

    return Number.isInteger(nearest) ? nearest : null;
  }, []);

  const updateGestureTarget = useCallback(
    (point) => {
      if (selectedIndex !== null || !point) {
        setGestureTargetIndex(null);
        return null;
      }
      const hitIndex = hitTestGesturePoint(point);
      setGestureTargetIndex((current) => (current === hitIndex ? current : hitIndex));
      if (hitIndex !== null) {
        setActiveIndex((current) => (current === hitIndex ? current : hitIndex));
      }
      return hitIndex;
    },
    [hitTestGesturePoint, selectedIndex],
  );

  const toggleThumbnails = useCallback(() => {
    setShowThumbnails((value) => !value);
  }, []);

  const deletePhoto = useCallback(
    (index) => {
      const target = photos[index];
      if (!target) return;
      if (target.source === 'upload' && target.src.startsWith('blob:')) {
        URL.revokeObjectURL(target.src);
      }

      setPhotos((current) => current.filter((_, itemIndex) => itemIndex !== index));
      setActiveIndex((current) => {
        if (photos.length <= 1) return 0;
        if (current > index) return current - 1;
        if (current === index) return Math.min(index, photos.length - 2);
        return current;
      });
      setSelectedIndex((current) => {
        if (current === null) return null;
        if (current === index) return null;
        if (current > index) return current - 1;
        return current;
      });
      resetView();
    },
    [photos, resetView],
  );

  const deleteSelected = useCallback(() => {
    if (selectedIndex !== null) deletePhoto(selectedIndex);
  }, [deletePhoto, selectedIndex]);

  const selectGestureTarget = useCallback(() => {
    selectPhoto(selectedIndex ?? activeIndex);
  }, [activeIndex, selectPhoto, selectedIndex]);

  const gesture = useGestureControls({
    isFocusMode: selectedIndex !== null,
    onNext: nextPhoto,
    onPrevious: previousPhoto,
    onSelect: selectGestureTarget,
    onToggleThumbnails: toggleThumbnails,
    onBack: clearSelection,
    onExit: exitMode,
    onRotate: rotateWall,
    onMoveForward: moveForward,
    onMoveBackward: moveBackward,
    onPointMove: updateGestureTarget,
  });

  const handleUpload = useCallback(async (event) => {
    const files = Array.from(event.target.files || []);
    if (!files.length) return;

    const uploaded = await Promise.all(
      files
        .filter((file) => file.type.startsWith('image/'))
        .map(async (file, index) => {
          const src = URL.createObjectURL(file);
          const meta = await readImageMeta(src);
          return {
            id: `upload-${Date.now()}-${index}-${file.name}`,
            title: formatFileName(file.name),
            subtitle: 'Local upload',
            src,
            source: 'upload',
            ...meta,
          };
        }),
    );

    if (!uploaded.length) return;

    setPhotos((current) => {
      setActiveIndex(current.length);
      return [...current, ...uploaded];
    });
    setSelectedIndex(null);
    resetView();
    setShowThumbnails(true);
    event.target.value = '';
  }, [resetView]);

  useEffect(() => {
    function onKeyDown(event) {
      if (event.key === 'ArrowRight') nextPhoto();
      if (event.key === 'ArrowLeft') previousPhoto();
      if (event.key === '+' || event.key === '=') moveForward();
      if (event.key === '-' || event.key === '_') moveBackward();
      if (event.key === 'Escape') exitMode();
      if (event.key === 'Backspace') clearSelection();
      if (event.key === 'Delete') deleteSelected();
      if (event.key.toLowerCase() === 't') toggleThumbnails();
      if (event.key === 'Enter' && selectedIndex === null) selectPhoto(activeIndex);
    }

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    activeIndex,
    clearSelection,
    deleteSelected,
    exitMode,
    nextPhoto,
    previousPhoto,
    selectPhoto,
    selectedIndex,
    toggleThumbnails,
    moveForward,
    moveBackward,
  ]);

  return (
    <main className="app-shell">
      <UniverseScene photos={photos} activeIndex={activeIndex} onSelect={selectPhoto} zoom={zoom} />
      <SpaceParticles />
      <PhotoConstellation
        photos={photos}
        activeIndex={activeIndex}
        selectedIndex={selectedIndex}
        onSelect={selectPhoto}
        onDelete={deletePhoto}
        zoom={zoom}
        rotation={rotation}
        wallView={wallView}
        gestureTargetIndex={gestureTargetIndex}
        trail={gesture.status.trail}
      />

      <header className="topbar">
        <div className="welcome">
          <p>{selectedIndex === null ? '3D wall mode: rotate, advance, select.' : 'Focus mode: gesture to inspect.'}</p>
          <h1>人机交互式 3D 宇宙相册</h1>
        </div>

        <div className="top-actions glass-panel">
          <label className="upload-button" title="上传多张本地照片">
            <Upload size={18} />
            <span>上传照片</span>
            <input type="file" accept="image/*" multiple onChange={handleUpload} />
          </label>
          <button type="button" title="显示/隐藏缩略图" onClick={toggleThumbnails}>
            {showThumbnails ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
          <button type="button" title="在缩略图宇宙中前进" onClick={moveForward} disabled={selectedIndex !== null}>
            <ZoomIn size={18} />
          </button>
          <button type="button" title="在缩略图宇宙中后退" onClick={moveBackward} disabled={selectedIndex !== null}>
            <ZoomOut size={18} />
          </button>
          <button type="button" title="重置旋转和缩放" onClick={resetView}>
            <RotateCcw size={18} />
          </button>
          <button type="button" title="退出当前模式" onClick={exitMode}>
            <LogOut size={18} />
          </button>
          <button type="button" title="删除选中照片" onClick={deleteSelected} disabled={selectedIndex === null}>
            <Trash2 size={18} />
          </button>
        </div>
      </header>

      <GesturePanel
        videoRef={gesture.videoRef}
        canvasRef={gesture.canvasRef}
        status={gesture.status}
        interactionActive={gesture.interactionActive}
        onSimulate={gesture.simulateGesture}
      />

      <ThumbnailRail
        photos={photos}
        activeIndex={activeIndex}
        selectedIndex={selectedIndex}
        visible={showThumbnails}
        onSelect={selectPhoto}
        onDelete={deletePhoto}
        onNext={nextPhoto}
        onPrevious={previousPhoto}
      />

      <div className="keyboard-hint glass-panel">
        <Keyboard size={16} />
        <span>←/→ 切换，Enter 选中，+/- 在缩略图宇宙中前进后退，T 缩略图，Backspace 返回，Esc 退出，Delete 删除</span>
      </div>
    </main>
  );
}
