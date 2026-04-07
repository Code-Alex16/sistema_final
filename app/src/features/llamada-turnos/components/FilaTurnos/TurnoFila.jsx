import { Volume2 } from "lucide-react";

const ESTADOS = [
  { value: 'llamado', label: 'Llamado' },
  { value: 'ausente', label: 'Ausente' },
  { value: 'atendido', label: 'Atendido' },
  { value: 'cancelado', label: 'Cancelado' },
];

function TurnoFila({ turno, vista, onLlamar, onOk, llamandoId, onCambiarEstado }) {
  const estaLlamando = llamandoId === turno.id ? "llamando" : "";
  
  const getCodigo = () => {
    return turno.turno_codigo || turno.codigo || turno.numero || '---';
  };

  const getCedula = () => {
    return turno.payload?.cedula || turno.cedula || '';
  };

  const getUltimos4Cedula = () => {
    const cedula = getCedula();
    return cedula.length >= 4 ? cedula.slice(-4) : cedula;
  };

  const getTriaje = () => {
    return turno.payload?.triaje || turno.triaje || null;
  };

  const getEstado = () => {
    return turno.estado || turno.payload?.estado || 'en_espera';
  };

  const triaje = getTriaje();
  const estadoActual = getEstado();
  
  let claseTriaje = "blanco";
  if (triaje) {
    const triajeNum = parseInt(triaje);
    if (triajeNum >= 1 && triajeNum <= 5) {
      claseTriaje = `triaje-${triajeNum}`;
    }
  }

  const formatearCodigoConCedula = () => {
    const codigo = getCodigo();
    const ultimos4 = getUltimos4Cedula();
    return ultimos4 ? `${codigo} ***${ultimos4}` : codigo;
  };

  const handleCambioEstado = (e) => {
    const nuevoEstado = e.target.value;
    if (onCambiarEstado) {
      onCambiarEstado(turno, nuevoEstado);
    }
  };

  return (
    <div className={`item ${claseTriaje} ${estaLlamando}`}>
      <span className="item-codigo">{formatearCodigoConCedula()}</span>

      <div className="acciones">
        <button 
          className="btn-llamar" 
          type="button" 
          onClick={() => onLlamar(turno)}
          disabled={llamandoId === turno.id}
        >
          <Volume2 size={18}/>
        </button>

        {vista === "medico" && (
          <button className="btn-ok" onClick={() => onOk(turno)}>
            OK
          </button>
        )}

        {vista === "triaje" && (
          <button className="btn-ok" onClick={() => onOk(turno)}>
            OK
          </button>
        )}

        {onCambiarEstado && (
          <select 
            className="select-estado" 
            value={estadoActual}
            onChange={handleCambioEstado}
          >
            {ESTADOS.map(estado => (
              <option key={estado.value} value={estado.value}>
                {estado.label}
              </option>
            ))}
          </select>
        )}
      </div>
    </div>
  );
}

export default TurnoFila;