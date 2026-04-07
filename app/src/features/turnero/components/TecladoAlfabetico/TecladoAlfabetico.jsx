import React from 'react';
import './TecladoAlfabetico.css';

function TecladoAlfabetico({ valorActual, alPresionarLetra, alBorrar, alCerrar }) {
  const teclas = [
    'A', 'B', 'C', 'D', 'E', 'F', 'G',
    'H', 'I', 'J', 'K', 'L', 'M', 'N',
    'O', 'P', 'Q', 'R', 'S', 'T', 'U',
    'V', 'W', 'X', 'Y', 'Z', '-', 'BORRAR'
  ];

  return (
    <div className="modal-overlay">
      <div className="teclado-alfa-contenido">
        <div className="teclado-alfa-header">
          <h2>Teclado alfabético</h2>
          <button className="btn-cerrar-x" onClick={alCerrar}>×</button>
        </div>
        
        <div className="teclado-alfa-input-container">
          <input 
            type="text" 
            value={valorActual} 
            readOnly 
            className="teclado-alfa-input" 
          />
        </div>

        <div className="teclado-alfa-grid">
          {teclas.map((tecla, index) => {
            if (tecla === 'BORRAR') {
              return (
                <button key={index} className="tecla-alfa-btn btn-alfa-borrar" onClick={alBorrar}>
                  {tecla}
                </button>
              );
            }
            if (tecla === '-') {
              return (
                <button key={index} className="tecla-alfa-btn btn-alfa-guion" onClick={() => alPresionarLetra(tecla)}>
                  {tecla}
                </button>
              );
            }
            return (
              <button key={index} className="tecla-alfa-btn" onClick={() => alPresionarLetra(tecla)}>
                {tecla}
              </button>
            );
          })}
        </div>

        <div className="teclado-alfa-footer">
          <button className="btn-alfa-volver" onClick={alCerrar}>VOLVER</button>
        </div>
      </div>
    </div>
  );
}

export default TecladoAlfabetico;