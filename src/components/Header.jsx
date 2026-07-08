import React, { useState, useEffect, useRef } from 'react';
import { Search, Bell, MapPin, Menu, ChevronDown, Check } from 'lucide-react';

const Header = ({ currentPath, toggleMobileDrawer, currentPersona, setCurrentPersona, personas, handleLogout }) => {
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const getInitials = (name) => {
    if (!name) return 'B';
    return name.charAt(0).toUpperCase();
  };

  return (
    <header className="top-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
      <div className="header-left" style={{ display: 'flex', alignItems: 'center', gap: '16px', flexDirection: 'row' }}>
        <button className="mobile-menu-btn" onClick={toggleMobileDrawer}>
          <Menu size={24} />
        </button>
        <div>
          <h1 className="header-title" style={{ fontSize: '20px', margin: '0 0 4px 0' }}>Welcome back, {currentPersona?.name || 'Budi'}</h1>
          <p className="header-subtitle" style={{ margin: 0, color: 'var(--text-muted)', fontSize: '13px' }}>
            {currentPersona ? `${currentPersona.role} • ${currentPersona.branch}` : 'Branch Manager • KCP Gambir'}
          </p>
        </div>
      </div>
      
      <div className="header-right" style={{ display: 'flex', alignItems: 'center', gap: '24px' }}>
        <div className="branch-badge hide-on-mobile" style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--text-muted)' }}>
          <MapPin size={16} />
          <span>{currentPersona?.branch || 'KCP Gambir'}</span>
        </div>
        
        <Bell size={20} className="text-muted" style={{ cursor: 'pointer', color: 'var(--text-muted)' }} />
        
        <div className="user-profile" ref={dropdownRef} style={{ position: 'relative' }}>
          <div 
            style={{ cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px' }}
            onClick={() => setIsDropdownOpen(!isDropdownOpen)}
          >
            <div className="avatar" style={{ width: '36px', height: '36px', borderRadius: '50%', backgroundColor: 'var(--mandiri-blue)', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold' }}>
              {getInitials(currentPersona?.name)}
            </div>
            <ChevronDown size={14} color="var(--text-main)" />
          </div>

          {isDropdownOpen && (
            <div className="dropdown-menu" style={{ position: 'absolute', top: '100%', right: '0', marginTop: '12px', width: '280px', backgroundColor: 'white', borderRadius: '8px', boxShadow: '0 4px 20px rgba(0,0,0,0.15)', zIndex: 100, border: '1px solid var(--border-color)', overflow: 'hidden' }}>
              <div style={{ padding: '16px', borderBottom: '1px solid var(--border-color)', backgroundColor: '#F8FAFC' }}>
                <div style={{ fontSize: '11px', fontWeight: '600', color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '8px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  Current Persona
                  <span style={{ backgroundColor: '#DBEAFE', color: '#1E3A8A', padding: '2px 6px', borderRadius: '4px', fontSize: '9px', fontWeight: 'bold', letterSpacing: '0.5px' }}>BranchX Prototype</span>
                </div>
                <div style={{ fontSize: '14px', fontWeight: '600', color: 'var(--text-color)', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <Check size={16} color="var(--mandiri-blue)" /> {currentPersona?.role}
                </div>
                <div style={{ fontSize: '13px', color: 'var(--text-muted)', marginTop: '4px', paddingLeft: '22px' }}>
                  {currentPersona?.name}
                </div>
              </div>

              <div style={{ padding: '8px 0', borderBottom: '1px solid var(--border-color)' }}>
                <div style={{ fontSize: '11px', fontWeight: '600', color: 'var(--text-muted)', textTransform: 'uppercase', padding: '8px 16px' }}>
                  Available Personas
                </div>
                {personas && personas.map(p => (
                  <div 
                    key={p.id}
                    style={{ padding: '12px 16px', cursor: 'pointer', backgroundColor: currentPersona?.id === p.id ? '#F1F5F9' : 'transparent', borderLeft: `3px solid ${currentPersona?.id === p.id ? 'var(--mandiri-blue)' : 'transparent'}`, transition: 'background-color 0.2s ease' }}
                    onClick={() => {
                      setCurrentPersona(p);
                      setIsDropdownOpen(false);
                    }}
                  >
                    <div style={{ fontSize: '13px', fontWeight: '600', color: 'var(--text-color)' }}>{p.role}</div>
                    <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '2px' }}>{p.name}</div>
                  </div>
                ))}
              </div>

              <div style={{ padding: '8px 0', backgroundColor: '#F8FAFC' }}>
                <div 
                  style={{ padding: '10px 16px', cursor: 'pointer', color: '#EF4444', fontSize: '13px', fontWeight: '600', textAlign: 'center' }}
                  onClick={() => {
                    setIsDropdownOpen(false);
                    if (handleLogout) handleLogout();
                  }}
                >
                  Logout (Return to Login Screen)
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default Header;
