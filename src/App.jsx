import React, { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import Dashboard from './pages/Dashboard';
import EcosystemMap from './pages/EcosystemMap';
import OpportunityDetail from './pages/OpportunityDetail';
import AcquisitionPipeline from './pages/AcquisitionPipeline';
import InstitutionDirectory from './pages/InstitutionDirectory';
import InstitutionCatalog from './pages/InstitutionCatalog';
import OpportunityPrioritization from './pages/OpportunityPrioritization';
import RegionalIntelligence from './pages/RegionalIntelligence';
import FutureEnhancement from './pages/FutureEnhancement';
import { initialOpportunities } from './data/opportunities';
import Login from './pages/Login';
import './index.css';

export const PERSONAS = [
  { id: "bm", name: "Adrian Deka", role: "Branch Manager", branch: "KCP Gambir" },
  { id: "bsm", name: "Ayu Anggraini", role: "Business Sales Manager", branch: "KCP Gambir" },
  { id: "bom", name: "Ita Deviyanti", role: "Branch Operations Manager", branch: "KCP Gambir" },
  { id: "rm", name: "Sarah Maharani", role: "Relationship Manager", branch: "KCP Gambir" }
];

function App() {
  const [currentPath, setCurrentPath] = useState('dashboard');
  const [opportunities, setOpportunities] = useState(initialOpportunities);
  const [selectedOpportunityId, setSelectedOpportunityId] = useState(null);
  const [mapCenter, setMapCenter] = useState([-6.1750, 106.8275]);

  const [currentPersona, setCurrentPersona] = useState(() => {
    const saved = localStorage.getItem('bomd_persona');
    return saved ? JSON.parse(saved) : null;
  });

  useEffect(() => {
    if (currentPersona) {
      localStorage.setItem('bomd_persona', JSON.stringify(currentPersona));
    } else {
      localStorage.removeItem('bomd_persona');
    }
  }, [currentPersona]);

  const handleLogin = (persona) => {
    setCurrentPersona(persona);
    setCurrentPath('dashboard');
  };

  const handleLogout = () => {
    setCurrentPersona(null);
  };

  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(() => {
    if (typeof window !== 'undefined' && window.innerWidth <= 1024 && window.innerWidth > 768) {
      return true;
    }
    const saved = localStorage.getItem('sidebarCollapsed');
    return saved !== null ? JSON.parse(saved) : false;
  });
  const [isMobileDrawerOpen, setIsMobileDrawerOpen] = useState(false);

  useEffect(() => {
    localStorage.setItem('sidebarCollapsed', JSON.stringify(isSidebarCollapsed));
  }, [isSidebarCollapsed]);

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth > 768 && isMobileDrawerOpen) {
        setIsMobileDrawerOpen(false);
      }
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [isMobileDrawerOpen]);

  const [previousPath, setPreviousPath] = useState('dashboard');

  const handleNavigate = (path, id = null) => {
    if (id) setSelectedOpportunityId(id);
    
    if (path === 'back') {
      setCurrentPath(previousPath || 'dashboard');
    } else {
      if (path !== currentPath) {
        setPreviousPath(currentPath);
      }
      setCurrentPath(path);
    }
    
    setIsMobileDrawerOpen(false);
  };

  const renderContent = () => {
    switch (currentPath) {
      case 'dashboard':
        return <Dashboard opportunities={opportunities} onNavigate={handleNavigate} />;
      case 'ecosystem':
        return <EcosystemMap opportunities={opportunities} onNavigate={handleNavigate} currentPersona={currentPersona} mapCenter={mapCenter} setMapCenter={setMapCenter} />;
      case 'opportunity':
        return <OpportunityDetail opportunities={opportunities} setOpportunities={setOpportunities} selectedId={selectedOpportunityId} onNavigate={handleNavigate} />;
      case 'pipeline':
        return <AcquisitionPipeline opportunities={opportunities} setOpportunities={setOpportunities} onNavigate={handleNavigate} />;
      case 'directory':
        return <InstitutionDirectory opportunities={opportunities} setOpportunities={setOpportunities} onNavigate={handleNavigate} />;
      case 'catalog':
        return <InstitutionCatalog opportunities={opportunities} setOpportunities={setOpportunities} onNavigate={handleNavigate} mapCenter={mapCenter} setMapCenter={setMapCenter} />;
      case 'prioritization':
        return <OpportunityPrioritization opportunities={opportunities} onNavigate={handleNavigate} />;
      case 'regional':
        return <RegionalIntelligence />;
      case 'enhancement':
        return <FutureEnhancement />;
      default:
        return <Dashboard opportunities={opportunities} onNavigate={handleNavigate} />;
    }
  };

  if (!currentPersona) {
    return <Login onLogin={handleLogin} personas={PERSONAS} />;
  }

  return (
    <div className="app-container">
      <Sidebar 
        currentPath={currentPath} 
        onNavigate={handleNavigate} 
        isCollapsed={isSidebarCollapsed}
        toggleCollapse={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
        isMobileOpen={isMobileDrawerOpen}
        closeMobile={() => setIsMobileDrawerOpen(false)}
      />
      <div className="main-content">
        <Header 
          currentPath={currentPath} 
          toggleMobileDrawer={() => setIsMobileDrawerOpen(!isMobileDrawerOpen)}
          currentPersona={currentPersona}
          setCurrentPersona={setCurrentPersona}
          handleLogout={handleLogout}
          personas={PERSONAS}
        />
        {renderContent()}
      </div>
    </div>
  );
}

export default App;
