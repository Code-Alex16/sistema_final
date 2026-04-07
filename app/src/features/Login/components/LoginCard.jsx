import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { User, Lock } from "lucide-react";
import InputField from './InputField';
import Button from './Button';
import { authApi } from '../../../shared/api/apiService';

function LoginCard() {
  const navigate = useNavigate();

  const [cedula, setCedula] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleLogin = async () => {
    if (!cedula || !password) {
      setError('Por favor ingrese su cédula y contraseña');
      return;
    }

    try {
      setLoading(true);
      setError('');

      const response = await authApi.login(cedula, password);

      if (response?.token) {
        navigate('/admin/pantallas');
        return;
      }

      setError(response?.message || 'No se pudo iniciar sesión.');
    } catch (err) {
      console.error('LOGIN ERROR:', err);
      const message = err?.message || err?.error || `Error ${err?.status || ''} al iniciar sesión`;
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="card">
      <h2>Inicio de sesión</h2>
      <p className="subtitle">Ingrese sus credenciales para continuar</p>

      <InputField
        placeholder="Cédula"
        icon={<User size={18} />}
        value={cedula}
        onChange={(e) => setCedula(e.target.value)}
      />

      <InputField
        placeholder="Contraseña"
        type="password"
        icon={<Lock size={16} />}
        value={password}
        onChange={(e) => setPassword(e.target.value)}
      />

      {error && <p className="login-error">{error}</p>}

      <Button
        text={loading ? 'Ingresando...' : 'Ingresar al Sistema'}
        onClick={handleLogin}
        disabled={loading}
      />
    </div>
  );
}

export default LoginCard;