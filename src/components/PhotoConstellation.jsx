import { Trash2 } from 'lucide-react';
import { createPhotoOrbit } from '../utils.js';

export default function PhotoConstellation({
  photos,
  activeIndex,
  selectedIndex,
  onSelect,
  onDelete,
  zoom,
  rotation,
  wallView,
  gestureTargetIndex,
  trail,
}) {
  if (!photos.length) {
    return (
      <section className="photo-space empty-photo-space" aria-label="3D 宇宙照片展示区">
        <div className="empty-orbit glass-panel">上传照片后，它们会像记忆星球一样漂浮在这里。</div>
      </section>
    );
  }

  const now = Date.now();
  const liveTrail = trail.filter((point) => now - point.t < 620);
  const trailPoints = liveTrail.map((point) => `${point.x * 100},${point.y * 100}`).join(' ');

  return (
    <section className="photo-space" aria-label="3D 宇宙照片展示区">
      <svg className="gesture-trail" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        {liveTrail.length > 1 && <polyline points={trailPoints} />}
        {liveTrail.slice(-12).map((point, index) => {
          const age = now - point.t;
          const opacity = Math.max(0, 1 - age / 620);
          return (
          <circle
            key={`${point.x}-${point.y}-${index}`}
            cx={point.x * 100}
            cy={point.y * 100}
            r={0.28 + index * 0.035}
            opacity={opacity}
          />
          );
        })}
      </svg>

      <div
        className={`photo-wall-stage ${selectedIndex === null ? 'wall-mode' : 'focus-mode'}`}
        style={{
          '--wall-rotate-x': `${wallView.x}deg`,
          '--wall-rotate-y': `${wallView.y}deg`,
          '--wall-z': `${wallView.z}px`,
        }}
      >
        {photos.map((photo, index) => {
          const layout = createPhotoOrbit(photo, index, photos.length);
          const selected = selectedIndex === index;
          const active = activeIndex === index;
          const aspectRatio = photo.aspectRatio || 1.58;
          const selectedWidth =
            aspectRatio < 0.9
              ? Math.min(440, Math.max(310, 430 * aspectRatio))
              : Math.min(690, Math.max(420, 470 * Math.min(aspectRatio, 1.7)));

          return (
            <article
              key={photo.id}
              data-photo-index={index}
              className={`cosmic-photo ${selected ? 'selected' : ''} ${active ? 'active' : ''} ${
                gestureTargetIndex === index ? 'gesture-target' : ''
              }`}
              style={{
                '--x': `${layout.x}%`,
                '--y': `${layout.y}%`,
                '--depth': layout.depth,
                '--depth-z': `${layout.depthZ}px`,
                '--card-size': `${layout.size}px`,
                '--selected-size': `${selectedWidth}px`,
                '--ratio': aspectRatio,
                '--rotate': `${layout.rotate}deg`,
                '--rotate-x': `${layout.rotateX}deg`,
                '--rotate-y': `${layout.rotateY}deg`,
                '--gesture-rotate-x': `${rotation.x}deg`,
                '--gesture-rotate-y': `${rotation.y}deg`,
                '--zoom': zoom,
                '--delay': `${layout.delay}s`,
              }}
            >
              <button type="button" className="cosmic-photo-button" onClick={() => onSelect(index)} title={photo.title}>
                <span className="photo-orbit-ring" />
                <img src={photo.src} alt={photo.title} />
                <span className="photo-shine" />
                <span className="photo-title-chip">{photo.title}</span>
              </button>
              <button
                type="button"
                className="photo-delete"
                onClick={(event) => {
                  event.stopPropagation();
                  onDelete(index);
                }}
                title="删除这张照片"
              >
                <Trash2 size={15} />
              </button>
            </article>
          );
        })}
      </div>
    </section>
  );
}
