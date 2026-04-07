import './TecladoNumerico.css';
import { ArrowLeftToLine } from 'lucide-react';

function TecladoNumerico({ alPresionarNumero, alBorrar, alPresionarABC }) {
  const numeros = [1, 2, 3, 4, 5, 6, 7, 8, 9];

  return (
    <div className="teclado-contenedor">
      <div className="teclado-grid">
        {numeros.map((num) => (
          <button 
            key={num} 
            className="tecla-btn" 
            onClick={() => alPresionarNumero(num.toString())}
          >
            {num}
          </button>
        ))}
        <button 
          className="tecla-btn tecla-abc" 
          onClick={alPresionarABC}
        >
          ABC
        </button>
        <button 
          className="tecla-btn" 
          onClick={() => alPresionarNumero("0")}
        >
          0
        </button>
        <button 
          className="tecla-btn tecla-borrar" 
          onClick={alBorrar}
        >
          <ArrowLeftToLine size={30}/>
        </button>
      </div>
    </div>
  );
}

export default TecladoNumerico;    