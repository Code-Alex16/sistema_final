import { PlayCircle } from 'lucide-react';
import { MediaPanel } from '../../../../shared/components/MediaPanel/MediaPanel'
import './ScreenPreview.css';

export default function ScreenPreview({ title, selectedVideo }) {
  return (
    <div className="screen-preview">
      <div className="screen-preview__header">
        <div>
          <p className="screen-preview__label">Vista previa</p>
          <h3>{title}</h3>
        </div>
        <PlayCircle size={30} />
      </div>

      <div className="screen-preview__box">
        {selectedVideo ? (
          <MediaPanel videoUrl={selectedVideo.url}/>
        ) : (
          <span>Sin video seleccionado</span>
        )}
      </div>
    </div>
  );
}