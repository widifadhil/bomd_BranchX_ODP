import React, { useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap, Circle, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { X, MapPin, Briefcase, ChevronRight, UserCircle, Clock, Tag, ChevronDown, ChevronUp, Layers, LayoutDashboard, PieChart, Loader2 } from 'lucide-react';
import { getFollowUpStatus } from '../utils/followUp';
import { publicData } from '../data/publicData';
import { fetchAIPotentials } from '../services/aiService';

const CATEGORIES = ['Government', 'BUMN', 'Corporate', 'Education', 'Hospitality', 'Merchant', 'SME'];

// New Constants
const STATUS_COLORS = {
  'Not in Pipeline': '#D1D5DB', // Light Gray
  'Identified': '#FCD34D', // Light Yellow
  'Approached': '#FBBF24', // Yellow
  'Proposal Submitted': '#93C5FD', // Light Blue
  'Negotiation': '#3B82F6', // Blue
  'Active': '#1D4ED8', // Dark Blue
  'Closed Lost': '#4B5563'
};

const CATEGORY_ICONS = {
  'Government': '🏛',
  'Education': '🏫',
  'Hospitality': '🏨',
  'Corporate': '🏢',
  'Merchant': '🏪',
  'BUMN': '🏭',
  'SME': '🏬'
};

const BUSINESS_FOCUS_GROUPS = {
  'Funding': ['CASA', 'Giro'],
  'Transaction': ['Payroll', 'QRIS', 'Livin\'', 'Merchant'],
  'Lending': ['KSM', 'KPR', 'KKB', 'SME Lending'],
  'Investment': ['Wealth Management']
};

const SOURCE_OPTIONS = ['Existing Relationship', 'RM Mapping', 'Referral', 'Ecosystem / Value Chain'];

const CURRENT_USER_RM = "Sarah Maharani"; // TODO: Replace with actual auth context

const createCustomIcon = (status, category) => {
  const color = STATUS_COLORS[status] || '#CCCCCC';
  const icon = CATEGORY_ICONS[category] || '📍';
  return L.divIcon({
    className: 'custom-marker',
    html: `
      <div style="background-color: ${color}; width: 28px; height: 28px; border-radius: 50%; display: flex; align-items: center; justify-content: center; box-shadow: 0 2px 4px rgba(0,0,0,0.3); border: 2px solid white; font-size: 14px;">
        ${icon}
      </div>
    `,
    iconSize: [28, 28],
    iconAnchor: [14, 14]
  });
};

const calculateDistance = (lat1, lon1, lat2, lon2) => {
  const R = 6371; // Radius of the earth in km
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = 
    Math.sin(dLat/2) * Math.sin(dLat/2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * 
    Math.sin(dLon/2) * Math.sin(dLon/2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a)); 
  return R * c; // Distance in km
};

const MapEvents = ({ setMapCenter, onMapClick }) => {
  useMapEvents({
    click: (e) => {
      setMapCenter([e.latlng.lat, e.latlng.lng]);
      onMapClick(e.latlng.lat, e.latlng.lng);
    }
  });
  return null;
};

const EcosystemMap = ({ opportunities, onNavigate, currentPersona, mapCenter, setMapCenter }) => {
  const [aiPotentials, setAiPotentials] = useState([]);
  const [isLoadingAI, setIsLoadingAI] = useState(false);

  const combinedOpportunities = React.useMemo(() => {
    const oppNames = opportunities.map(o => o.name.toLowerCase());
    const sourceData = aiPotentials.length > 0 ? aiPotentials : publicData;
    const newPublic = sourceData
      .filter(p => !oppNames.includes(p.name.toLowerCase()))
      .map(p => ({
        ...p,
        coordinates: [p.coordinates.lat, p.coordinates.lng],
        status: 'Not in Pipeline',
        assignedRM: 'Unassigned',
      }));
    return [...opportunities, ...newPublic];
  }, [opportunities, aiPotentials]);

  const [activeFilters, setActiveFilters] = useState(CATEGORIES);
  const [activeBusinessFocus, setActiveBusinessFocus] = useState([]);
  const [activeSources, setActiveSources] = useState([]);
  const [quickFilter, setQuickFilter] = useState('Show All');
  const [selectedLocationId, setSelectedLocationId] = useState(null);
  const [viewMode, setViewMode] = useState('map'); // 'map' or 'list'
  const [radiusValue, setRadiusValue] = useState(1); // in KM, 0 means OFF

  const handleMapClick = async (lat, lng) => {
    setIsLoadingAI(true);
    const data = await fetchAIPotentials(lat, lng, radiusValue);
    setAiPotentials(data);
    setIsLoadingAI(false);
  };

  // Accordion State
  const [openSections, setOpenSections] = useState({
    categories: true,
    businessFocus: true,
    source: true
  });

  const selectedLocation = combinedOpportunities.find(o => o.id === selectedLocationId);

  const toggleSection = (section) => {
    setOpenSections(prev => ({ ...prev, [section]: !prev[section] }));
  };

  const toggleCategoryFilter = (category) => {
    if (activeFilters.includes(category)) {
      setActiveFilters(activeFilters.filter(c => c !== category));
    } else {
      setActiveFilters([...activeFilters, category]);
    }
  };

  const toggleBusinessFocusFilter = (focus) => {
    if (activeBusinessFocus.includes(focus)) {
      setActiveBusinessFocus(activeBusinessFocus.filter(f => f !== focus));
    } else {
      setActiveBusinessFocus([...activeBusinessFocus, focus]);
    }
  };

  const toggleSourceFilter = (source) => {
    if (activeSources.includes(source)) {
      setActiveSources(activeSources.filter(s => s !== source));
    } else {
      setActiveSources([...activeSources, source]);
    }
  };

  const filteredLocations = combinedOpportunities.filter(loc => {
    // 1. Category Filter (AND between groups)
    if (!activeFilters.includes(loc.category)) return false;

    // 2. Business Focus Filter (OR within group)
    if (activeBusinessFocus.length > 0) {
      if (!loc.businessFocus || !loc.businessFocus.some(bf => activeBusinessFocus.includes(bf))) return false;
    }

    // 3. Source Filter (OR within group)
    if (activeSources.length > 0) {
      if (!activeSources.includes(loc.source)) return false;
    }
    
    // 4. Radius Filter
    if (radiusValue > 0 && loc.coordinates) {
      const distance = calculateDistance(mapCenter[0], mapCenter[1], loc.coordinates[0], loc.coordinates[1]);
      if (distance > radiusValue) return false;
    }

    // 5. Quick Toggles
    if (quickFilter === 'Needs Attention') {
      const followUp = getFollowUpStatus(loc);
      if (followUp.status !== 'Warning' && followUp.status !== 'Critical') return false;
    } else if (quickFilter === 'Negotiation Stage') {
      if (loc.status !== 'Negotiation') return false;
    } else if (quickFilter === 'Active Only') {
      if (loc.status !== 'Active') return false;
    } else if (quickFilter === 'My Opportunities') {
      if (loc.assignedRM !== (currentPersona?.name || "Sarah Maharani")) return false;
    }

    return true;
  });

  // Calculate Summary Counts
  const summaryCounts = {
    total: filteredLocations.length,
    notInPipeline: filteredLocations.filter(l => l.status === 'Not in Pipeline').length,
    needsAttention: filteredLocations.filter(loc => {
      const fStatus = getFollowUpStatus(loc).status;
      return fStatus === 'Warning' || fStatus === 'Critical';
    }).length,
    active: filteredLocations.filter(l => l.status === 'Active').length,
    identified: filteredLocations.filter(l => l.status === 'Identified').length,
    approached: filteredLocations.filter(l => l.status === 'Approached').length,
    proposalSubmitted: filteredLocations.filter(l => l.status === 'Proposal Submitted').length,
    negotiation: filteredLocations.filter(l => l.status === 'Negotiation').length,
  };

  return (
    <div className="page-content" style={{ padding: '0', display: 'flex', flexDirection: 'column', height: '100%' }}>
      <div style={{ padding: '24px 32px 16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h2 className="section-title" style={{ margin: 0, fontSize: '20px' }}>Ecosystem Map - Gambir Area</h2>
        
        {/* Quick Filter Toggle Group */}
        <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
          <div style={{ display: 'flex', backgroundColor: 'var(--surface-color)', padding: '4px', borderRadius: '8px', border: '1px solid var(--border-color)' }}>
            {['Show All', 'Needs Attention', 'Negotiation Stage', 'Active Only', 'My Opportunities'].map(opt => (
              <button
                key={opt}
                onClick={() => setQuickFilter(opt)}
                style={{
                  padding: '6px 12px',
                  borderRadius: '6px',
                  border: 'none',
                  backgroundColor: quickFilter === opt ? (opt === 'Needs Attention' ? '#EF4444' : 'var(--mandiri-blue)') : 'transparent',
                  color: quickFilter === opt ? 'white' : 'var(--text-color)',
                  cursor: 'pointer',
                  fontWeight: '500',
                  fontSize: '13px',
                  transition: 'all 0.2s ease'
                }}
              >
                {opt}
              </button>
            ))}
          </div>

          {/* View Mode Toggle */}
          <div style={{ display: 'flex', backgroundColor: 'var(--surface-color)', padding: '4px', borderRadius: '8px', border: '1px solid var(--border-color)', marginLeft: '16px', alignItems: 'center' }}>
            <button 
              style={{ padding: '6px 16px', borderRadius: '6px', border: 'none', backgroundColor: viewMode === 'map' ? 'var(--mandiri-blue)' : 'transparent', color: viewMode === 'map' ? 'white' : 'var(--text-color)', cursor: 'pointer', fontWeight: '500', transition: 'all 0.2s ease' }}
              onClick={() => setViewMode('map')}
            >🗺 Map</button>
            <button 
              style={{ padding: '6px 16px', borderRadius: '6px', border: 'none', backgroundColor: viewMode === 'list' ? 'var(--mandiri-blue)' : 'transparent', color: viewMode === 'list' ? 'white' : 'var(--text-color)', cursor: 'pointer', fontWeight: '500', transition: 'all 0.2s ease' }}
              onClick={() => setViewMode('list')}
            >🗂 List</button>
          </div>
        </div>
      </div>
      
      <div style={{ padding: '0 32px 24px', flex: 1, overflow: 'hidden' }}>
        <div className="ecosystem-container" style={{ height: '100%', display: 'flex', gap: '16px' }}>
          
          {/* Left Sidebar Filters (Static Width, Accordion Style) */}
          <div className="map-sidebar" style={{ 
            width: '280px',
            minWidth: '280px',
            overflowY: 'auto', 
            overflowX: 'hidden',
            display: 'flex', 
            flexDirection: 'column', 
            gap: '12px',
            backgroundColor: 'var(--surface-color)',
            borderRight: '1px solid var(--border-color)',
            paddingRight: '12px'
          }}>
            
            {/* Category Accordion */}
            <div className="filter-section" style={{ backgroundColor: 'white', borderRadius: '8px', border: '1px solid var(--border-color)' }}>
              <div 
                style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px', cursor: 'pointer', userSelect: 'none' }}
                onClick={() => toggleSection('categories')}
              >
                <h3 className="filter-title" style={{ margin: 0, display: 'flex', alignItems: 'center', gap: '6px', fontSize: '14px' }}>
                  <Layers size={16}/> Categories
                </h3>
                {openSections.categories ? <ChevronUp size={16} color="var(--text-muted)" /> : <ChevronDown size={16} color="var(--text-muted)" />}
              </div>
              {openSections.categories && (
                <div className="filter-list" style={{ padding: '0 8px 8px 8px', marginTop: '-4px' }}>
                  {CATEGORIES.map(category => (
                    <label key={category} className="filter-item" style={{ fontSize: '13px', marginBottom: '6px' }}>
                      <input 
                        type="checkbox" 
                        className="filter-checkbox"
                        checked={activeFilters.includes(category)}
                        onChange={() => toggleCategoryFilter(category)}
                      />
                      <span style={{marginRight: '6px'}}>{CATEGORY_ICONS[category]}</span>
                      {category}
                    </label>
                  ))}
                </div>
              )}
            </div>

            {/* Business Focus Accordion */}
            <div className="filter-section" style={{ backgroundColor: 'white', borderRadius: '8px', border: '1px solid var(--border-color)' }}>
              <div 
                style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px', cursor: 'pointer', userSelect: 'none' }}
                onClick={() => toggleSection('businessFocus')}
              >
                <h3 className="filter-title" style={{ margin: 0, display: 'flex', alignItems: 'center', gap: '6px', fontSize: '14px' }}>
                  <Briefcase size={16}/> Business Focus
                </h3>
                {openSections.businessFocus ? <ChevronUp size={16} color="var(--text-muted)" /> : <ChevronDown size={16} color="var(--text-muted)" />}
              </div>
              {openSections.businessFocus && (
                <div style={{ padding: '0 8px 8px 8px' }}>
                  {Object.entries(BUSINESS_FOCUS_GROUPS).map(([groupName, items]) => (
                    <div key={groupName} style={{ marginBottom: '10px' }}>
                      <div style={{ fontSize: '11px', fontWeight: '600', color: 'var(--text-muted)', marginBottom: '4px', textTransform: 'uppercase' }}>{groupName}</div>
                      <div className="filter-list">
                        {items.map(focus => (
                          <label key={focus} className="filter-item" style={{ fontSize: '13px', marginBottom: '4px' }}>
                            <input 
                              type="checkbox" 
                              className="filter-checkbox"
                              checked={activeBusinessFocus.includes(focus)}
                              onChange={() => toggleBusinessFocusFilter(focus)}
                            />
                            {focus}
                          </label>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Source Accordion */}
            <div className="filter-section" style={{ backgroundColor: 'white', borderRadius: '8px', border: '1px solid var(--border-color)' }}>
              <div 
                style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px', cursor: 'pointer', userSelect: 'none' }}
                onClick={() => toggleSection('source')}
              >
                <h3 className="filter-title" style={{ margin: 0, display: 'flex', alignItems: 'center', gap: '6px', fontSize: '14px' }}>
                  <LayoutDashboard size={16}/> Source
                </h3>
                {openSections.source ? <ChevronUp size={16} color="var(--text-muted)" /> : <ChevronDown size={16} color="var(--text-muted)" />}
              </div>
              {openSections.source && (
                <div className="filter-list" style={{ padding: '0 8px 8px 8px', marginTop: '-4px' }}>
                  {SOURCE_OPTIONS.map(source => (
                    <label key={source} className="filter-item" style={{ fontSize: '13px', marginBottom: '6px' }}>
                      <input 
                        type="checkbox" 
                        className="filter-checkbox"
                        checked={activeSources.includes(source)}
                        onChange={() => toggleSourceFilter(source)}
                      />
                      {source}
                    </label>
                  ))}
                </div>
              )}
            </div>

            {/* Opportunity Summary Widget */}
            <div className="filter-section" style={{ 
              backgroundColor: 'var(--surface-color)', 
              padding: '16px', 
              borderRadius: '12px', 
              border: '1px solid var(--border-color)', 
              marginTop: 'auto'
            }}>
              <h3 className="filter-title" style={{ borderBottom: '1px solid var(--border-color)', paddingBottom: '8px', marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                <PieChart size={16}/> Summary
              </h3>
              
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', fontWeight: '600' }}>
                <span>Total Opportunities</span>
                <span>{summaryCounts.total}</span>
              </div>
              
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '16px', color: '#EF4444', fontWeight: '600' }}>
                <span>Needs Attention</span>
                <span>{summaryCounts.needsAttention}</span>
              </div>

              {[
                { label: 'Not in Pipeline', count: summaryCounts.notInPipeline, color: STATUS_COLORS['Not in Pipeline'] },
                { label: 'Active', count: summaryCounts.active, color: STATUS_COLORS['Active'] },
                { label: 'Identified', count: summaryCounts.identified, color: STATUS_COLORS['Identified'] },
                { label: 'Approached', count: summaryCounts.approached, color: STATUS_COLORS['Approached'] },
                { label: 'Proposal Submitted', count: summaryCounts.proposalSubmitted, color: STATUS_COLORS['Proposal Submitted'] },
                { label: 'Negotiation', count: summaryCounts.negotiation, color: STATUS_COLORS['Negotiation'] },
              ].map(stat => (
                <div key={stat.label} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px', fontSize: '13px', alignItems: 'center' }}>
                  <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <div style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: stat.color }}></div>
                    {stat.label}
                  </span>
                  <span style={{ fontWeight: '500' }}>{stat.count}</span>
                </div>
              ))}
            </div>

          </div>

          {/* Main Area */}
          <div className="map-main" style={{ position: 'relative' }}>
            {viewMode === 'map' ? (
              <>
                <MapContainer 
                  center={mapCenter} 
                  zoom={14} 
                  style={{ width: '100%', height: '100%', zIndex: 1, borderRadius: '12px' }}
                  zoomControl={false}
                >
                  <MapEvents setMapCenter={setMapCenter} onMapClick={handleMapClick} />
                  <TileLayer
                    url="https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png"
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OSM</a>'
                  />
                  <style>{`
                    @keyframes spin { 100% { transform: rotate(360deg); } }
                  `}</style>
                  {isLoadingAI && (
                    <div style={{ position: 'absolute', top: '16px', left: '50%', transform: 'translateX(-50%)', zIndex: 1000, backgroundColor: 'rgba(255,255,255,0.95)', padding: '10px 20px', borderRadius: '30px', boxShadow: '0 4px 12px rgba(0,0,0,0.15)', display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', fontWeight: '600', color: 'var(--mandiri-blue)' }}>
                      <Loader2 size={16} style={{ animation: 'spin 1s linear infinite' }} />
                      Mencari potensi dengan AI...
                    </div>
                  )}
                  {radiusValue > 0 && (
                    <Circle 
                      center={mapCenter} 
                      radius={radiusValue * 1000} // Convert KM to meters
                      pathOptions={{ color: 'var(--mandiri-blue)', fillColor: 'var(--mandiri-blue)', fillOpacity: 0.1 }} 
                    />
                  )}
                  {filteredLocations.map((loc) => (
                    <Marker 
                      key={loc.id} 
                      position={loc.coordinates}
                      icon={createCustomIcon(loc.status, loc.category)}
                      eventHandlers={{
                        click: () => setSelectedLocationId(loc.id),
                      }}
                    >
                      <Popup className="custom-popup">
                        <div style={{ minWidth: '180px' }}>
                          <h4 style={{ margin: '0 0 4px 0', fontSize: '14px', fontWeight: '600' }}>{loc.name}</h4>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', color: 'var(--text-muted)', marginBottom: '8px' }}>
                            <span>{CATEGORY_ICONS[loc.category]}</span> {loc.category}
                          </div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', marginBottom: '8px' }}>
                            <div style={{ width: '10px', height: '10px', borderRadius: '50%', backgroundColor: STATUS_COLORS[loc.status] }}></div>
                            <span style={{ fontWeight: '500' }}>{loc.status}</span>
                          </div>
                          {loc.status === 'Not in Pipeline' && loc.potentialScore && (
                            <div style={{ marginTop: '8px', padding: '8px', backgroundColor: '#F8FAFC', borderRadius: '6px', border: '1px solid #E2E8F0' }}>
                              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
                                <span style={{ fontSize: '11px', fontWeight: '600' }}>AI Score</span>
                                <div style={{ 
                                  backgroundColor: loc.potentialScore >= 80 ? '#FEE2E2' : '#FEF3C7', 
                                  color: loc.potentialScore >= 80 ? '#EF4444' : '#D97706', 
                                  padding: '2px 8px', borderRadius: '12px', fontWeight: 'bold' 
                                }}>
                                  {loc.potentialScore}/100
                                </div>
                              </div>
                              <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginBottom: '4px', fontStyle: 'italic', lineHeight: '1.4' }}>
                                "{loc.estimatedStatus}"
                              </div>
                            </div>
                          )}
                          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', color: 'var(--text-muted)' }}>
                            <UserCircle size={14} /> {loc.assignedRM}
                          </div>
                        </div>
                      </Popup>
                    </Marker>
                  ))}
                </MapContainer>

                <div style={{ position: 'absolute', top: '50%', right: '16px', transform: 'translateY(-50%)', zIndex: 1000, backgroundColor: 'rgba(255, 255, 255, 0.95)', padding: '16px 8px', borderRadius: '8px', boxShadow: '0 2px 10px rgba(0,0,0,0.1)', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '12px' }}>
                  <span style={{ fontSize: '11px', fontWeight: 'bold', color: 'var(--text-muted)' }}>{radiusValue === 0 ? 'OFF' : `${radiusValue}KM`}</span>
                  <input 
                    type="range" 
                    min="0" max="5" step="0.5" 
                    value={radiusValue} 
                    onChange={(e) => setRadiusValue(parseFloat(e.target.value))}
                    style={{ height: '150px', width: '8px', WebkitAppearance: 'slider-vertical', appearance: 'slider-vertical', accentColor: 'var(--mandiri-blue)' }}
                    orient="vertical"
                  />
                  <span style={{ fontSize: '11px', fontWeight: '600', color: 'var(--text-muted)' }}>Radius</span>
                </div>

                {/* Compact Map Legend */}
                <div style={{ position: 'absolute', bottom: '16px', left: '16px', zIndex: 1000, backgroundColor: 'rgba(255, 255, 255, 0.9)', padding: '8px 12px', borderRadius: '8px', boxShadow: '0 2px 10px rgba(0,0,0,0.1)', display: 'flex', gap: '12px', fontSize: '12px', fontWeight: '500' }}>
                  {Object.entries(STATUS_COLORS).map(([status, color]) => (
                    <div key={status} style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                      <div style={{ width: '10px', height: '10px', borderRadius: '50%', backgroundColor: color }}></div>
                      <span>{status}</span>
                    </div>
                  ))}
                </div>

                {/* Side Panel */}
                <div className={`map-side-panel ${selectedLocation ? 'open' : ''}`}>
                  {selectedLocation && (
                    <div className="panel-content">
                      <div className="panel-header" style={{ paddingBottom: '16px', borderBottom: '1px solid var(--border-color)' }}>
                        <div>
                          <h3 className="panel-title">{selectedLocation.name}</h3>
                          <span className="panel-category" style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--text-muted)' }}>
                            {CATEGORY_ICONS[selectedLocation.category]} {selectedLocation.category}
                          </span>
                        </div>
                        <button className="close-btn" onClick={() => setSelectedLocationId(null)}>
                          <X size={20} />
                        </button>
                      </div>
                      
                      <div className="panel-body" style={{ display: 'flex', flexDirection: 'column', gap: '12px', paddingTop: '12px' }}>
                        
                        {/* Status & Source */}
                        <div style={{ display: 'flex', gap: '12px' }}>
                          <span className="status-badge" style={{ backgroundColor: STATUS_COLORS[selectedLocation.status] + '20', color: STATUS_COLORS[selectedLocation.status] }}>
                            {selectedLocation.status}
                          </span>
                          <span className="status-badge" style={{ backgroundColor: 'var(--surface-color)', border: '1px solid var(--border-color)', color: 'var(--text-color)' }}>
                            {selectedLocation.source}
                          </span>
                        </div>

                        {selectedLocation.status === 'Closed Lost' && selectedLocation.lossReason && (
                          <div style={{ backgroundColor: '#FEE2E2', border: '1px solid #FECACA', borderRadius: '6px', padding: '12px', fontSize: '13px' }}>
                            <div style={{ fontWeight: '600', color: '#DC2626', marginBottom: '4px' }}>Final Outcome: Closed Lost</div>
                            <div style={{ color: '#991B1B' }}>Reason: {selectedLocation.lossReason}</div>
                            {selectedLocation.lossNotes && <div style={{ color: '#991B1B', marginTop: '4px' }}>Notes: {selectedLocation.lossNotes}</div>}
                          </div>
                        )}

                        {/* RM */}
                        <div>
                          <h4 className="panel-section-title" style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: '4px', textTransform: 'uppercase' }}>Assigned RM</h4>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontWeight: '500' }}>
                            <UserCircle size={16} /> {selectedLocation.assignedRM}
                          </div>
                        </div>

                        {/* Last Activity */}
                        {selectedLocation.activityLog && selectedLocation.activityLog.length > 0 && (
                          <div>
                            <h4 className="panel-section-title" style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: '4px', textTransform: 'uppercase' }}>Last Activity</h4>
                            <div style={{ display: 'flex', alignItems: 'flex-start', gap: '8px', fontSize: '14px' }}>
                              <Clock size={16} style={{ marginTop: '2px', color: 'var(--mandiri-blue)' }} />
                              <div>
                                {(() => {
                                  const sortedLogs = [...selectedLocation.activityLog].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
                                  const latest = sortedLogs[0];
                                  const formattedDate = new Date(latest.date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
                                  return `${latest.description} — ${formattedDate}`;
                                })()}
                              </div>
                            </div>
                          </div>
                        )}


                        
                        {/* Business Focus */}
                        <div>
                          <h4 className="panel-section-title" style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: '8px', textTransform: 'uppercase' }}><Briefcase size={14} style={{ display: 'inline', marginRight: '4px' }}/> Business Focus</h4>
                          <div className="opp-products">
                            {selectedLocation.businessFocus && selectedLocation.businessFocus.map(prod => (
                              <span key={prod} className="product-tag">{prod}</span>
                            ))}
                          </div>
                        </div>

                      </div>
                      
                      <div className="panel-actions">
                        <button 
                          className="btn-primary"
                          style={{ padding: '8px 12px', fontSize: '13px', width: '100%', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '6px' }}
                          onClick={() => onNavigate('opportunity', selectedLocation.id)}
                        >
                          View Opportunity Detail
                          <ChevronRight size={16} />
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </>
            ) : (
              <div className="list-view-container" style={{ width: '100%', height: '100%', overflowY: 'auto', backgroundColor: 'var(--surface-color)', borderRadius: '12px', padding: '24px', border: '1px solid var(--border-color)' }}>
                {filteredLocations.length > 0 ? filteredLocations.map(loc => (
                  <div key={loc.id} className="opportunity-card" style={{ marginBottom: '16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '8px' }}>
                        <h3 className="opp-title" style={{ margin: 0, fontSize: '18px' }}>{loc.name}</h3>
                        <span className="product-tag" style={{ backgroundColor: 'var(--surface-color)', border: `1px solid var(--border-color)` }}>
                          {CATEGORY_ICONS[loc.category]} {loc.category}
                        </span>
                        <span className="status-badge" style={{ backgroundColor: STATUS_COLORS[loc.status] + '20', color: STATUS_COLORS[loc.status] }}>
                          {loc.status}
                        </span>
                      </div>
                      
                      <div style={{ display: 'flex', gap: '24px', alignItems: 'center', fontSize: '14px', color: 'var(--text-muted)' }}>
                        <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                          <Briefcase size={16} /> 
                          {loc.businessFocus?.join(', ')}
                        </span>
                        <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                          <UserCircle size={16} />
                          {loc.assignedRM}
                        </span>
                      </div>
                    </div>
                    
                    <button className="btn-secondary" onClick={() => onNavigate('opportunity', loc.id)}>
                      View Detail <ChevronRight size={16} />
                    </button>
                  </div>
                )) : (
                  <div style={{ textAlign: 'center', color: 'var(--text-muted)', marginTop: '40px' }}>
                    No opportunities found matching selected filters.
                  </div>
                )}
              </div>
            )}
          </div>
          
        </div>
      </div>
    </div>
  );
};

export default EcosystemMap;
