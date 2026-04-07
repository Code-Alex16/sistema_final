import "./TarjetaServicio.css";
function TarjetaServicio({ datos, estaSeleccionada, estaHabilitada, funcionAlHacerClic }) {
  let claseTarjeta = "tarjeta-servicio";
  
  if (!estaHabilitada) {
    claseTarjeta += " tarjeta-deshabilitada";
  } else if (estaSeleccionada) {
    claseTarjeta += " tarjeta-activa";
  }

  const manejarClic = () => {
    if (estaHabilitada) {
      funcionAlHacerClic(datos.id);
    }
  };

  return (
    <div 
      className={claseTarjeta} 
      style={{ backgroundColor: datos.colorBoton }}
      onClick={manejarClic}
    >
      <div className="tarjeta-textos">
        <h3>{datos.nombre}</h3>
        <p>{datos.descripcion}</p>
      </div>
      <div className="tarjeta-espera">
        <span className="numero-espera">{datos.espera}</span>
        <span className="texto-espera">En espera</span>
      </div>
    </div>
  );
}

export default TarjetaServicio;