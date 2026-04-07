import { useState, useEffect } from 'react';
import { syncApi, streamApi, screensApi } from '../../../../shared/api/apiService';
import './SyncPanel.css';

function SyncPanel() {
  const [syncStatus, setSyncStatus] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [selectedVideo, setSelectedVideo] = useState(null);
  const [volumen, setVolumen] = useState(50);
  const [successMessage, setSuccessMessage] = useState(null);
  const [videos, setVideos] = useState([]);
  const [screens, setScreens] = useState([]);

  const fetchVideos = async () => {
    try {
      const screensResponse = await screensApi.list();
      if (screensResponse && Array.isArray(screensResponse)) {
        setScreens(screensResponse);
        
        const firstScreen = screensResponse[0];
        if (firstScreen?.codigo) {
          const playlistResponse = await streamApi.playlist({ codigo: firstScreen.codigo });
          if (playlistResponse?.playlist && Array.isArray(playlistResponse.playlist)) {
            setVideos(playlistResponse.playlist);
          }
        }
      }
    } catch (err) {
      console.error('Error al obtener videos:', err);
    }
  };

  const fetchSyncStatus = async () => {
    try {
      const response = await syncApi.status();
      setSyncStatus(response);
      setError(null);
    } catch (err) {
      console.error('Error al obtener estado de sincronización:', err);
      setError('No se pudo conectar con el servidor de sincronización');
      setSyncStatus(null);
    }
  };

  useEffect(() => {
    fetchVideos();
    fetchSyncStatus();
    const intervalo = setInterval(fetchSyncStatus, 5000);
    return () => clearInterval(intervalo);
  }, []);

  const mostrarMensaje = (mensaje) => {
    setSuccessMessage(mensaje);
    setTimeout(() => setSuccessMessage(null), 3000);
  };

  const handleActivarVideo = async () => {
    if (!selectedVideo) {
      setError('Seleccione un video');
      return;
    }
    setLoading(true);
    setError(null);
    try {
      await syncApi.video(selectedVideo.id_video, volumen);
      await fetchSyncStatus();
      mostrarMensaje('Video reproducido en todas las pantallas');
    } catch (err) {
      console.error('Error al activar video:', err);
      setError('Error al reproducir video');
    } finally {
      setLoading(false);
    }
  };

  const handleActivarPlaylist = async () => {
    if (videos.length === 0) {
      setError('No hay videos disponibles para playlist');
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const items = videos.map((v, index) => ({ id_video: v.id_video, orden: index + 1 }));
      await syncApi.playlist(volumen, items);
      await fetchSyncStatus();
      mostrarMensaje('Playlist reproducida en todas las pantallas');
    } catch (err) {
      console.error('Error al activar playlist:', err);
      setError('Error al reproducir playlist');
    } finally {
      setLoading(false);
    }
  };

  const handleDesactivar = async () => {
    setLoading(true);
    setError(null);
    try {
      await syncApi.off();
      await fetchSyncStatus();
      mostrarMensaje('Sincronización desactivada');
    } catch (err) {
      console.error('Error al desactivar sincronización:', err);
      setError('Error al desactivar sincronización');
    } finally {
      setLoading(false);
    }
  };

  const isSyncActive = syncStatus && syncStatus.modo && syncStatus.modo !== 'off';

  return (
    <div className="sync-panel">
      <div className="sync-panel__header">
        <h2>Sincronización Global</h2>
        <p>Controla la reproducción de contenido en todas las pantallas</p>
      </div>

      {successMessage && (
        <div className="sync-panel__success">{successMessage}</div>
      )}

      {error && (
        <div className="sync-panel__error">{error}</div>
      )}

      <div className="sync-panel__status">
        <h3>Estado Actual</h3>
        <div className={`sync-status-badge ${isSyncActive ? 'active' : 'inactive'}`}>
          {isSyncActive ? 'SINCRO ACTIVA' : 'SINCRONIZACIÓN OFF'}
        </div>
        
        {isSyncActive && syncStatus && (
          <div className="sync-status-details">
            <p><strong>Modo:</strong> {syncStatus.modo}</p>
            {syncStatus.titulo && <p><strong>Contenido:</strong> {syncStatus.titulo}</p>}
            {syncStatus.volumen !== undefined && <p><strong>Volumen:</strong> {syncStatus.volumen}%</p>}
          </div>
        )}
      </div>

      <div className="sync-panel__controls">
        <h3>Reproducir Video</h3>
        <div className="control-group">
          <label>Seleccionar Video:</label>
          <select 
            value={selectedVideo?.id_video || ''} 
            onChange={(e) => setSelectedVideo(videos.find(v => v.id_video === e.target.value))}
            disabled={loading}
          >
            <option value="">-- Seleccionar --</option>
            {videos.map(video => (
              <option key={video.id_video} value={video.id_video}>{video.titulo}</option>
            ))}
          </select>
        </div>

        <div className="control-group">
          <label>Volumen: {volumen}%</label>
          <input 
            type="range" 
            min="0" 
            max="100" 
            value={volumen}
            onChange={(e) => setVolumen(Number(e.target.value))}
            disabled={loading}
          />
        </div>

        <button 
          className="btn-sync btn-video"
          onClick={handleActivarVideo}
          disabled={loading || !selectedVideo}
        >
          {loading ? 'Reproduciendo...' : 'Reproducir Video'}
        </button>
      </div>

      <div className="sync-panel__controls">
        <h3>Reproducir Playlist</h3>
        <p className="control-description">
          Reproducirá todos los videos disponibles en secuencia
        </p>
        
        <div className="control-group">
          <label>Volumen: {volumen}%</label>
          <input 
            type="range" 
            min="0" 
            max="100" 
            value={volumen}
            onChange={(e) => setVolumen(Number(e.target.value))}
            disabled={loading}
          />
        </div>

        <button 
          className="btn-sync btn-playlist"
          onClick={handleActivarPlaylist}
          disabled={loading}
        >
          {loading ? 'Reproduciendo...' : 'Reproducir Playlist'}
        </button>
      </div>

      <div className="sync-panel__actions">
        <button 
          className="btn-sync btn-stop"
          onClick={handleDesactivar}
          disabled={loading || !isSyncActive}
        >
          {loading ? 'Desactivando...' : 'Detener Sincronización'}
        </button>
      </div>
    </div>
  );
}

export default SyncPanel;