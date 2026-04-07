import { LogOut, Menu, Monitor, User } from 'lucide-react';
import { useNavigate } from "react-router-dom";
import { authApi } from '../../../shared/api/apiService';
import './Sidebar.css';

const navItems = [
  { id: 'pantallas', label: 'Pantallas', icon: Monitor },
  { id: 'salir', label: 'Salir', icon: LogOut },
];

export default function Sidebar({ active, setActive, collapsed, setCollapsed }) {
  const navigate = useNavigate();

  const handleNavClick = (id) => {
    setActive(id);

    if (id === "pantallas") {
      navigate("/admin/pantallas");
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
                <div className="sidebar__avatar-inner" />
              </div>
              <div>
                <p className="sidebar__name">Administrador</p>
                <p className="sidebar__role">Panel de gestión</p>
              </div>
            </div>

            <button
              className="sidebar__menu-btn"
              onClick={() => setCollapsed(true)}
            >
              <Menu size={24} />
            </button>
          </>
        ) : (
          <button
            className="sidebar__menu-btn sidebar__menu-btn--center"
            onClick={() => setCollapsed(false)}
          >
            <Menu size={28} />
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
            <Icon size={20} />
            {!collapsed && <span>{label}</span>}
          </button>
        ))}
      </nav>
    </aside>
  );
}