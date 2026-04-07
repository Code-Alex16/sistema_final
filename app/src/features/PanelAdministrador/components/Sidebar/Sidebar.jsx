import { LogOut, Menu, Monitor, RefreshCw, User } from 'lucide-react';
import { useNavigate } from "react-router-dom";
import { authApi } from '../../../../shared/api/apiService';
import './Sidebar.css';

const navItems = [
  { id: 'pantallas', label: 'Pantallas', icon: Monitor },
  { id: 'sincronizacion', label: 'Sincronización', icon: RefreshCw },
  { id: 'perfil', label: 'Perfil', icon: User },
  { id: 'salir', label: 'Salir', icon: LogOut },
];

const getUserFoto = () => localStorage.getItem('user_foto');
const getUserNombre = () => localStorage.getItem('user_nombre') || 'Administrador';
const getUserRol = () => localStorage.getItem('user_rol') || 'Panel de gestión';

export default function Sidebar({ active, setActive, collapsed, setCollapsed }) {
  const navigate = useNavigate();
  const userFoto = getUserFoto();

  const handleNavClick = (id) => {
    setActive(id);

    if (id === "pantallas") {
      navigate("/admin/pantallas");
    } else if (id === "sincronizacion") {
      navigate("/admin/sincronizacion");
    } else if (id === "perfil") {
      navigate("/admin/perfil");
    } else if (id === "salir") {
      authApi.logout();
      navigate("/login");
    }
  };

  return (
    <aside className={`sidebar ${collapsed ? 'sidebar--collapsed' : ''}`}>
      <div className="sidebar__top">
        {!collapsed ? (
          <>
            <div className="sidebar__user">
              <div className="sidebar__avatar">
                {userFoto ? (
                  <img src={userFoto} alt="Usuario" className="sidebar__avatar-img" />
                ) : (
                  <div className="sidebar__avatar-inner" />
                )}
              </div>
              <div>
                <p className="sidebar__name">{getUserNombre()}</p>
                <p className="sidebar__role">{getUserRol()}</p>
              </div>
            </div>

            <button
              className="sidebar__menu-btn"
              onClick={() => setCollapsed(true)}
            >
              <Menu size={18} />
            </button>
          </>
        ) : (
          <button
            className="sidebar__menu-btn sidebar__menu-btn--center"
            onClick={() => setCollapsed(false)}
          >
            <Menu size={20} />
          </button>
        )}
      </div>

      <nav className="sidebar__nav">
        {navItems.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            className={`sidebar__nav-item ${active === id ? 'sidebar__nav-item--active' : ''}`}
            onClick={() => handleNavClick(id)}
          >
            <Icon size={18} />
            {!collapsed && <span>{label}</span>}
          </button>
        ))}
      </nav>
    </aside>
  );
}