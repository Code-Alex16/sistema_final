import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from '../features/PanelAdministrador/components/Sidebar/Sidebar';
import './LayoutAdmin.css';

export default function LayoutAdmin() {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [activeNav, setActiveNav] = useState('pantallas');

  return (
    <div className="layout-admin">
      <div className="layout-admin__sidebar">
        <Sidebar
          collapsed={sidebarCollapsed}
          setCollapsed={setSidebarCollapsed}
          active={activeNav}
          setActive={setActiveNav}
        />
      </div>
      <div className="layout-admin__content">
        <Outlet />
      </div>
    </div>
  );
}
