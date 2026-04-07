import { Monitor, Settings } from 'lucide-react';
import "./ScreenCard.css";

export default function ScreenCard({ screen, onClick }) {
  const firstMedia = screen.mediaItems?.[0] || null;

  const mediaLabel = firstMedia
    ? `${firstMedia.type === "video" ? "Video" : "Imagen"}: ${firstMedia.url?.split("/").pop() || "Sin nombre"
    }`
    : "Sin medios";

  const ip = screen.configTecnica?.ip || "Sin IP";

  return (
    <button className="screen-card" onClick={onClick}>

      <div className="screen-card__icon">
        <Monitor size={20} />
      </div>

      <div className="screen-card__content">
        <div className="screen-card__header">
          <h3 className="screen-card__title">{screen.nombre}</h3>

          <div className="screen-card__badges">
            <span className="screen-card__badge screen-card__badge--area">
              {screen.area}
            </span>
          </div>
        </div>

        <p className="screen-card__meta">
          Área: {screen.area} · IP: {ip} · {mediaLabel}
        </p>
      </div>

      <div className="screen-card__settings">
        <Settings size={18} />
      </div>
    </button>
  );
}