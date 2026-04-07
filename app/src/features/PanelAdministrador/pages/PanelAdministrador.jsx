import ScreenList from "../components/ScreenList/ScreenList";
import ScreenFilters from "../components/ScreenFilters/ScreenFilters";
import { usePantallasAdmin } from "../context/PantallasAdminContext";
import "./PanelAdministrador.css";

export default function PanelAdministrador() {
  const {
    filteredScreens,
    query,
    setQuery,
    areaFiltro,
    setAreaFiltro,
    areas,
    loading,
    error,
  } = usePantallasAdmin();

  return (
    <div className="screens-admin-page">
      <div className="screens-admin-page__header">
        <h1>Pantallas</h1>
        <p>Administra las pantallas desplegadas y su configuración.</p>
      </div>

      {loading && <p>Cargando pantallas...</p>}
      {error && <p style={{color: 'red'}}>Error: {error}</p>}

      <ScreenFilters
        query={query}
        setQuery={setQuery}
        areaFiltro={areaFiltro}
        setAreaFiltro={setAreaFiltro}
        areas={areas}
      />

      {!loading && !error && (
        <ScreenList screens={filteredScreens} />
      )}
    </div>
  );
}