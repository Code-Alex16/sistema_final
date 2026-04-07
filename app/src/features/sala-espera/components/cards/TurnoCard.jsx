import './TurnoCard.css';
import { enmascararDocumento } from '../../../../shared/utils/turnosHelpers';

function TurnoCard({ turno, esMedico }) {
  if (!turno) return null;

  const codigo = turno.turno_codigo || turno.codigo || turno.numero || '---';
  const destino = esMedico ? (turno.area || turno.modulo_nombre || 'CONSULTORIO') : 'TRIAJE';

  return (
    <div className="turno-alerta">
      <div className="nuevo-llamado">NUEVO LLAMADO</div>

      <div className="codigo-turno">
        {codigo}
        
        {esMedico && turno.documento && (
          <div style={{ fontSize: '22px', marginTop: '5px' }}>
            {enmascararDocumento(turno.documento)}
          </div>
        )}
      </div>

      <div className="mensaje">Diríjase a:</div>
      
      <div className="destino">
        {destino}
      </div>
    </div>
  );
}

export default TurnoCard;