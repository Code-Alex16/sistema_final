import { configKiosko } from "../../config/kioskoConfig";
import ClockDisplay from "../../../../shared/components/Clock/ClockDisplay";
import "./Headerkiosko.css"

function HeaderKiosko() {
  return (
    <header className="kiosko-encabezado">
      <div className="encabezado-logo">
        <div className="logo-caja">
          <img src={configKiosko.urlLogo} alt="Ministerio de salud publica"/>
        </div>
      </div>
      
      <div className="encabezado-textos">
        <h1 className="titulo-principal">
          <span className="cruz-roja">+</span> {configKiosko.tituloSistema}
        </h1>
        <h2 className="subtitulo-principal">{configKiosko.subtituloSistema}</h2>
      </div>

      <ClockDisplay/>
    </header>
  );
}

export default HeaderKiosko;