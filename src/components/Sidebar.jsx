import React from 'react';
import { LayoutDashboard, Map, Target, Users, Settings, ChevronLeft, ChevronRight, Landmark, Globe } from 'lucide-react';
import logoSecondary from '../assets/logo-secondary.png';
import logoIcon from '../assets/logo-icon.png';

const Sidebar = ({ currentPath, onNavigate, isCollapsed, toggleCollapse, isMobileOpen, closeMobile }) => {
  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'pipeline', label: 'Acquisition Pipeline', icon: Target },
    { id: 'directory', label: 'Institution Directory', icon: Users },
    { id: 'catalog', label: 'Institution Catalog', icon: Landmark },
    { id: 'prioritization', label: 'Priority Matrix', icon: Target },
    { id: 'regional', label: 'Regional Intelligence', icon: Globe },
    { id: 'ecosystem', label: 'Ecosystem Map', icon: Map },
    { id: 'enhancement', label: 'Future Enhancement', icon: Settings }
  ];

  return (
    <>
      <div 
        className={`sidebar-overlay ${isMobileOpen ? 'mobile-open' : ''}`} 
        onClick={closeMobile}
      ></div>
      
      <aside className={`sidebar ${isCollapsed ? 'collapsed' : ''} ${isMobileOpen ? 'mobile-open' : ''}`} style={{ position: 'relative', display: 'flex', flexDirection: 'column' }}>
        
        {/* Boundary Toggle Button */}
        <button 
          className="sidebar-boundary-toggle hide-on-mobile" 
          onClick={toggleCollapse} 
          title={isCollapsed ? "Expand Sidebar" : "Collapse Sidebar"}
        >
          {isCollapsed ? <ChevronRight size={16} color="var(--text-main)" /> : <ChevronLeft size={16} color="var(--text-main)" />}
        </button>

        <div className="sidebar-header" style={{ display: 'flex', justifyContent: isCollapsed ? 'center' : 'flex-start', alignItems: 'center' }}>
          {/* Brand Logo Row */}
          <div style={{ display: 'flex', alignItems: 'center', width: '100%', justifyContent: isCollapsed ? 'center' : 'flex-start' }}>
            {isCollapsed ? (
              <img src={logoIcon} alt="BOMD Logo" style={{ width: '36px', height: '36px', objectFit: 'contain' }} />
            ) : (
              <img src={logoSecondary} alt="BOMD Logo" style={{ width: '100%', maxWidth: '150px', height: 'auto', objectFit: 'contain' }} />
            )}
          </div>
        </div>

        {/* Divider */}
        <div style={{ height: '1px', backgroundColor: '#334155', margin: '0 20px 16px 20px' }}></div>
        
        <nav className="sidebar-nav" style={{ flex: 1, overflowY: 'auto' }}>
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentPath === item.id;
            
            return (
              <a
                key={item.id}
                className={`nav-item ${isActive ? 'active' : ''}`}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate(item.id);
                }}
                href={`#${item.id}`}
                title={isCollapsed ? item.label : undefined}
              >
                <Icon size={20} style={{ flexShrink: 0 }} />
                <span style={{ display: isCollapsed ? 'none' : 'inline' }}>{item.label}</span>
              </a>
            );
          })}
        </nav>

        {/* Footer */}
        <div style={{ padding: '20px', borderTop: '1px solid #334155', marginTop: 'auto' }}>
          {!isCollapsed ? (
            <div>
              <div style={{ fontSize: '12px', fontWeight: '600', color: '#94A3B8' }}>BOMD v1.0</div>
              <div style={{ fontSize: '11px', color: '#64748B', marginTop: '4px' }}>ODP BranchX Prototype</div>
            </div>
          ) : (
            <div style={{ fontSize: '10px', fontWeight: '600', color: '#64748B', textAlign: 'center' }}>v1.0</div>
          )}
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
