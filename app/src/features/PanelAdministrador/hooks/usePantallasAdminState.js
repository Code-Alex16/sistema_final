import { useEffect, useMemo, useState, useCallback } from 'react';
import { screensApi } from '../../../shared/api/apiService';

function normalizeScreenFromApi(apiScreen) {
  const canal = apiScreen.canal || {};
  // Convertimos el código a string de forma segura para evitar errores de toLowerCase
  const codigoSeguro = apiScreen.codigo ? String(apiScreen.codigo) : '';

  return {
    id: apiScreen.id_pantalla || apiScreen.id || apiScreen.codigo,
    codigo: apiScreen.codigo,
    nombre: apiScreen.nombre || apiScreen.codigo || 'Pantalla sin nombre',
    // Arreglado el slug para que siempre aplique minúsculas de forma segura
    slug: apiScreen.slug || codigoSeguro.toLowerCase().replace(/\s+/g, '-') || `pantalla-${Math.random().toString(36).substring(2, 7)}`,
    area: apiScreen.area_codigo || canal.area_codigo || canal.nombre || 'general',
    ubicacion: apiScreen.ubicacion || '',
    volumen: apiScreen.volumen ?? 70,
    tipo_pantalla: apiScreen.tipo_pantalla || 'display',
    mostrar_streaming: apiScreen.mostrar_streaming ?? true,
    mostrar_llamados: apiScreen.mostrar_llamados ?? true,
    ultima_conexion: apiScreen.ultima_conexion || null,
    online: apiScreen.online ?? false,
    canal: canal,
  };
}

export function usePantallasAdminState() {
  const [pantalla, setPantalla] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [query, setQuery] = useState('');
  const [areaFiltro, setAreaFiltro] = useState('Todas');
  const [selectedId, setSelectedId] = useState(null);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [activeNav, setActiveNav] = useState('pantallas');

  const fetchScreensFromApi = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      
      const apiResponse = await screensApi.list();
      
      // Lógica a prueba de balas para encontrar el arreglo sin importar cómo lo envíe el backend
      let apiScreens = [];
      if (Array.isArray(apiResponse)) {
        apiScreens = apiResponse;
      } else if (apiResponse?.data && Array.isArray(apiResponse.data)) {
        apiScreens = apiResponse.data;
      } else if (apiResponse?.data?.data && Array.isArray(apiResponse.data.data)) {
        apiScreens = apiResponse.data.data;
      } else if (apiResponse?.pantallas && Array.isArray(apiResponse.pantallas)) {
        apiScreens = apiResponse.pantallas;
      } else if (apiResponse?.data?.pantallas && Array.isArray(apiResponse.data.pantallas)) {
        apiScreens = apiResponse.data.pantallas;
      } else if (apiResponse && typeof apiResponse === 'object') {
        const possibleArray = Object.values(apiResponse).find(val => Array.isArray(val));
        if (possibleArray) apiScreens = possibleArray;
      }

      if (apiScreens.length > 0) {
        const normalizedScreens = apiScreens.map(normalizeScreenFromApi);
        setPantalla(normalizedScreens);
      } else {
        setPantalla([]);
      }
    } catch (err) {
      setError(err.message || 'Error al cargar pantallas');
      setPantalla([]);
    } finally {
      // ¡AQUÍ ESTÁ LA MAGIA! Nos aseguramos de que termine de cargar
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchScreensFromApi();
  }, [fetchScreensFromApi]);

  const areas = useMemo(() => {
    const uniqueAreas = new Set(pantalla.map(p => p.area).filter(Boolean));
    return ['Todas', ...Array.from(uniqueAreas).sort()];
  }, [pantalla]);

  const filteredScreens = useMemo(() => {
    return pantalla.filter((pantallaItem) => {
      const searchable =
        `${pantallaItem.nombre} ${pantallaItem.slug} ${pantallaItem.codigo} ${pantallaItem.id}`.toLowerCase();

      const matchesQuery =
        query.trim() === '' || searchable.includes(query.trim().toLowerCase());

      const matchesArea =
        areaFiltro === 'Todas' || pantallaItem.area === areaFiltro;

      return matchesQuery && matchesArea;
    });
  }, [pantalla, query, areaFiltro]);

  const selectedPantalla =
    pantalla.find((pantallaItem) => pantallaItem.id === selectedId) || null;

  const selectPantalla = (pantallaId) => setSelectedId(pantallaId);

  const closeConfig = () => setSelectedId(null);

  const guardarPantalla = (updatedPantalla) => {
    const normalizedPantalla = {
      ...updatedPantalla,
      ultimaActualizacion: new Date().toLocaleString('es-EC'),
    };

    setPantalla((prev) =>
      prev.map((pantallaItem) =>
        pantallaItem.id === normalizedPantalla.id ? normalizedPantalla : pantallaItem
      )
    );

    setSelectedId(normalizedPantalla.id);
  };

  const getPantallaBySlug = (slug) => {
    return pantalla.find((pantallaItem) => pantallaItem.slug === slug) || null;
  };

  const refreshScreens = () => {
    fetchScreensFromApi();
  };

  return {
    pantalla,
    setPantalla,
    areas,
    query,
    setQuery,
    areaFiltro,
    setAreaFiltro,
    filteredScreens,
    selectedPantalla,
    selectedId,
    setSelectedId,
    selectPantalla,
    closeConfig,
    guardarPantalla,
    getPantallaBySlug,
    sidebarCollapsed,
    setSidebarCollapsed,
    activeNav,
    setActiveNav,
    loading,
    error,
    refreshScreens,
  };
}