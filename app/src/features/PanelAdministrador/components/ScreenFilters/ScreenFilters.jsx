import { ChevronDown, Search } from 'lucide-react';
import './ScreenFilters.css';

export default function ScreenFilters({
  query,
  setQuery,
  areaFiltro,
  setAreaFiltro,
  areas,
}) {
  return (
    <section className="screen-filters">
      <label className="screen-filters__search">
        <Search size={18} />
        <input
          type="text"
          placeholder="Buscar por nombre o ID"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </label>

      <div className="screen-filters__select-wrap">
        <select
          value={areaFiltro}
          onChange={(e) => setAreaFiltro(e.target.value)}
        >
          {areas.map((area) => (
            <option key={area} value={area}>
              {area}
            </option>
          ))}
        </select>
        <ChevronDown size={18} />
      </div>

      <button className="screen-filters__button">Buscar</button>
    </section>
  );
}