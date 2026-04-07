import { ChevronDown, Link2, ListVideo } from 'lucide-react';
import './VideoLibrary.css';

export default function VideoLibrary({
  videos,
  selectedUrl,
  onSelectVideo,
  open,
  setOpen,
}) {
  return (
    <div className="video-library">
      <button
        className="video-library__toggle"
        onClick={() => setOpen(!open)}
      >
        <div className="video-library__title-wrap">
          <ListVideo size={18} />
          <div>
            <p className="video-library__title">Biblioteca de recursos</p>
            <p className="video-library__subtitle">
              URLs disponibles en el datacenter
            </p>
          </div>
        </div>

        <ChevronDown
          size={18}
          className={open ? 'video-library__chevron video-library__chevron--open' : 'video-library__chevron'}
        />
      </button>

      {open && (
        <div className="video-library__list">
          {videos.map((video) => {
            const isActive = video.url === selectedUrl;

            return (
              <button
                key={video.id}
                className={`video-library__item ${isActive ? 'video-library__item--active' : ''}`}
                onClick={() => onSelectVideo(video.url)}
              >
                <div className="video-library__item-icon">
                  <Link2 size={16} />
                </div>

                <div className="video-library__item-content">
                  <p className="video-library__item-name">{video.name}</p>
                  <p className="video-library__item-url">{video.url}</p>
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}