import { ChevronLeft, ChevronRight, Trash2 } from 'lucide-react';

export default function ThumbnailRail({
  photos,
  activeIndex,
  selectedIndex,
  visible,
  onSelect,
  onDelete,
  onNext,
  onPrevious,
}) {
  return (
    <div className={`thumbnail-dock ${visible ? 'visible' : 'hidden'}`} aria-label="照片缩略图栏">
      <button className="rail-nav" type="button" onClick={onPrevious} title="上一张">
        <ChevronLeft size={22} />
      </button>
      <div className="thumbnail-track">
        {photos.map((photo, index) => (
          <span
            key={photo.id}
            className={`thumbnail-wrap ${index === selectedIndex ? 'selected' : ''} ${
              index === activeIndex ? 'active' : ''
            }`}
          >
            <button type="button" className="thumbnail" onClick={() => onSelect(index)} title={photo.title}>
              <img src={photo.src} alt={photo.title} />
            </button>
            <button
              type="button"
              className="thumbnail-delete"
              title="删除"
              onClick={(event) => {
                event.stopPropagation();
                onDelete(index);
              }}
            >
              <Trash2 size={12} />
            </button>
          </span>
        ))}
      </div>
      <button className="rail-nav" type="button" onClick={onNext} title="下一张">
        <ChevronRight size={22} />
      </button>
    </div>
  );
}
