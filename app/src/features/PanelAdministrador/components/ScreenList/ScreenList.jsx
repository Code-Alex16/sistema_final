import ScreenCard from '../ScreenCard/ScreenCard';
import { useNavigate } from 'react-router-dom';
import './ScreenList.css';

export default function ScreenList({ screens }) {
  const navigate = useNavigate();

  if (!screens || !screens.length) {
    return (
      <div className="screen-list__empty">
        No se encontraron pantallas con esos filtros.
      </div>
    );
  }

  return (
    <section className="screen-list">
      {screens.map((screen) => (
        <ScreenCard
          key={screen.id}
          screen={screen}
          onClick={() => navigate(`/admin/pantallas/${screen.id}`)}
        />
      ))}
    </section>
  );
}