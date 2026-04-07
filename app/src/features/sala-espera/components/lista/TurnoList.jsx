import { getTurnoCodigo, getTurnoReactKey } from '../../../../shared/utils/turnosRealtime';
import './TurnoList.css';

function TurnoList({ turnos }) {
  return (
    <div className="lista-turnos-wrapper">
      <div className='titulo-turnos'>
        TURNOS
      </div>

      <div className="lista-turnos-items">
        {turnos && turnos.length > 0 ? (
          turnos.map((turno, index) => (
            <div key={getTurnoReactKey(turno, index)} className="turno-item">
              {getTurnoCodigo(turno)}
            </div>
          ))
        ) : (
          <div className='info-turnos'>
            No hay turnos pendientes
          </div>
        )}
      </div>
    </div>
  );
}

export default TurnoList;
