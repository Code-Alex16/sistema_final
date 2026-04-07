import { useEffect, useMemo, useRef, useState } from "react";
import "./MediaPanel.css";

export function MediaPanel({
  mediaItems = [],
  videoUrl = null,
  imageUrl = null,
  volume = 0,
}) {
  const videoRef = useRef(null);
  const [currentIndex, setCurrentIndex] = useState(0);

  // 1. Armamos la lista de reproducción
  const resolvedItems = useMemo(() => {
    // Si pasamos un array con varios elementos (Carrusel)
    if (Array.isArray(mediaItems) && mediaItems.length > 0) {
      return mediaItems.filter((item) => item?.url);
    }
    // Compatibilidad si solo pasamos un video
    if (videoUrl) {
      return [{ id: "legacy-video", type: "video", url: videoUrl }];
    }
    // Compatibilidad si solo pasamos una imagen
    if (imageUrl) {
      return [{ id: "legacy-image", type: "image", url: imageUrl, duration: 8 }];
    }
    return [];
  }, [mediaItems, videoUrl, imageUrl]);

  // Si cambia la lista, volvemos al principio
  useEffect(() => {
    setCurrentIndex(0);
  }, [resolvedItems]);

  const currentItem = resolvedItems[currentIndex] || null;

  // Función para saltar al siguiente elemento
  const goToNext = () => {
    setCurrentIndex((prevIndex) => (prevIndex + 1) % resolvedItems.length);
  };

  // 2. Control del reproductor de Video
  useEffect(() => {
    if (videoRef.current && currentItem?.type === "video") {
      videoRef.current.volume = Math.max(0, Math.min(1, Number(volume) / 100));
      // Intentamos reproducir automáticamente
      videoRef.current.play().catch(e => console.warn("El navegador bloqueó el Autoplay", e));
    }
  }, [currentItem, volume]);

  // 3. Control de tiempo para Imágenes
  useEffect(() => {
    let timer;
    if (currentItem?.type === "image") {
      // Si la imagen no tiene duración especificada, le damos 8 segundos por defecto
      const durationMs = (currentItem.duration || 8) * 1000;
      timer = setTimeout(() => {
        goToNext();
      }, durationMs);
    }
    return () => clearTimeout(timer);
  }, [currentItem]);

  // Si no hay nada que mostrar
  if (!currentItem) {
    return (
      <section className="media-panel">
        <div className="media-panel__empty">Sin contenido multimedia</div>
      </section>
    );
  }

/* MediaPanel.jsx */
// ... (mismo código de lógica anterior)

return (
  <div className="media-panel">
    {currentItem.type === "iframe" || currentItem.type === "video" ? (
      <div className="panel-video">
        <iframe
          src={currentItem.url}
          allow="autoplay; fullscreen"
          title="Streaming institucional"
          className="media-panel__iframe"
        ></iframe>
      </div>
    ) : (
      <img
        key={currentItem.id || currentItem.url}
        className="media-panel__content"
        src={currentItem.url}
        alt="Media Content"
      />
    )}
  </div>
);
}