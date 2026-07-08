import React, { useState } from 'react';
import { MapContainer, TileLayer, CircleMarker, Popup, Tooltip as LeafletTooltip } from 'react-leaflet';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, Legend, ResponsiveContainer } from 'recharts';
import { Globe, Building, Target, TrendingUp, AlertCircle } from 'lucide-react';
import 'leaflet/dist/leaflet.css';

const regionalBranches = [
  { id: 'b1', name: 'KCP Jakarta Gambir', lat: -6.1750, lng: 106.8275, metrics: { totalOpps: 45, converted: 12, pipelineValue: 125, casaPotential: 85 } },
  { id: 'b2', name: 'KCP Jakarta Thamrin', lat: -6.1825, lng: 106.8225, metrics: { totalOpps: 38, converted: 15, pipelineValue: 150, casaPotential: 110 } },
  { id: 'b3', name: 'KCP Jakarta Menteng', lat: -6.1950, lng: 106.8325, metrics: { totalOpps: 28, converted: 8, pipelineValue: 90, casaPotential: 60 } },
  { id: 'b4', name: 'KCP Jakarta Senen', lat: -6.1760, lng: 106.8430, metrics: { totalOpps: 52, converted: 10, pipelineValue: 105, casaPotential: 75 } },
  { id: 'b5', name: 'KCP Jakarta Cikini', lat: -6.1900, lng: 106.8400, metrics: { totalOpps: 32, converted: 9, pipelineValue: 80, casaPotential: 50 } },
];

const ecosystemHotspots = [
  { name: 'Kawasan Perkantoran Thamrin', lat: -6.1850, lng: 106.8220, intensity: 90, type: 'Corporate' },
  { name: 'Pusat Pemerintahan Merdeka', lat: -6.1720, lng: 106.8250, intensity: 85, type: 'Government' },
  { name: 'Sentra Grosir Senen', lat: -6.1755, lng: 106.8430, intensity: 75, type: 'Merchant' },
  { name: 'Cluster Edukasi & Kesehatan Salemba', lat: -6.1930, lng: 106.8480, intensity: 80, type: 'Education/Healthcare' },
];

const RegionalIntelligence = () => {
  const [activeMetric, setActiveMetric] = useState('pipelineValue');

  const chartData = regionalBranches.map(branch => ({
    name: branch.name.replace('KCP Jakarta ', ''),
    PipelineValue: branch.metrics.pipelineValue,
    CasaPotential: branch.metrics.casaPotential,
    TotalOpps: branch.metrics.totalOpps,
    Converted: branch.metrics.converted
  })).sort((a, b) => b.PipelineValue - a.PipelineValue);

  const CustomBarTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div style={{ backgroundColor: 'white', padding: '12px', border: '1px solid #E2E8F0', borderRadius: '8px', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)' }}>
          <p style={{ margin: '0 0 8px 0', fontWeight: '600', color: '#0F172A' }}>KCP {label}</p>
          {payload.map((entry, index) => (
            <div key={index} style={{ color: entry.color, fontSize: '12px', marginBottom: '4px' }}>
              {entry.name}: {entry.value} {entry.name.includes('Opps') || entry.name === 'Converted' ? '' : 'M IDR'}
            </div>
          ))}
        </div>
      );
    }
    return null;
  };

  const getIntensityColor = (intensity) => {
    if (intensity >= 85) return '#EF4444'; // Red for high
    if (intensity >= 75) return '#F59E0B'; // Orange
    return '#3B82F6'; // Blue
  };

  return (
    <div className="page-content" style={{ padding: '0', display: 'flex', flexDirection: 'column', height: '100%' }}>
      <div style={{ padding: '24px 32px 16px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <div>
            <h2 className="section-title" style={{ margin: 0, fontSize: '24px' }}>Regional Ecosystem Intelligence</h2>
            <p style={{ color: 'var(--text-muted)', margin: '4px 0 16px 0', fontSize: '14px' }}>
              Pemantauan makro untuk Area Jakarta Pusat: Sebaran Ekosistem dan Benchmarking Cabang.
            </p>
          </div>
        </div>

        <div style={{ display: 'flex', gap: '16px', marginBottom: '16px' }}>
          <div style={{ backgroundColor: 'var(--surface-color)', padding: '16px', borderRadius: '12px', border: '1px solid var(--border-color)', flex: 1 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--text-muted)', marginBottom: '8px' }}>
              <Building size={16} /> <span style={{ fontSize: '13px', fontWeight: 500 }}>Total Branches in Area</span>
            </div>
            <div style={{ fontSize: '24px', fontWeight: 700, color: 'var(--text-main)' }}>5 <span style={{ fontSize: '14px', fontWeight: 400, color: 'var(--text-muted)' }}>Cabang</span></div>
          </div>
          <div style={{ backgroundColor: 'var(--surface-color)', padding: '16px', borderRadius: '12px', border: '1px solid var(--border-color)', flex: 1 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--text-muted)', marginBottom: '8px' }}>
              <Target size={16} /> <span style={{ fontSize: '13px', fontWeight: 500 }}>Total Regional Opportunities</span>
            </div>
            <div style={{ fontSize: '24px', fontWeight: 700, color: 'var(--text-main)' }}>195 <span style={{ fontSize: '14px', fontWeight: 400, color: 'var(--text-muted)' }}>Entities</span></div>
          </div>
          <div style={{ backgroundColor: 'var(--surface-color)', padding: '16px', borderRadius: '12px', border: '1px solid var(--border-color)', flex: 1 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--text-muted)', marginBottom: '8px' }}>
              <TrendingUp size={16} /> <span style={{ fontSize: '13px', fontWeight: 500 }}>Est. Pipeline Value</span>
            </div>
            <div style={{ fontSize: '24px', fontWeight: 700, color: 'var(--status-success)' }}>550 <span style={{ fontSize: '14px', fontWeight: 400, color: 'var(--text-muted)' }}>M IDR</span></div>
          </div>
        </div>
      </div>

      <div style={{ padding: '0 32px 24px', flex: 1, display: 'flex', gap: '24px', minHeight: 0 }}>
        {/* Map Section */}
        <div style={{ flex: 1, backgroundColor: 'var(--surface-color)', borderRadius: '12px', border: '1px solid var(--border-color)', overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
          <div style={{ padding: '16px', borderBottom: '1px solid var(--border-color)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h3 style={{ margin: 0, fontSize: '16px', color: 'var(--text-main)', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Globe size={18} color="var(--mandiri-blue)" /> Ecosystem Density Map
            </h3>
            <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Jakarta Pusat Area</div>
          </div>
          <div style={{ flex: 1, position: 'relative' }}>
            <MapContainer 
              center={[-6.1820, 106.8300]} 
              zoom={13} 
              style={{ height: '100%', width: '100%', zIndex: 1 }}
              zoomControl={false}
            >
              <TileLayer
                url="https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png"
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
              />
              
              {/* Hotspots */}
              {ecosystemHotspots.map((hotspot, idx) => (
                <CircleMarker
                  key={`hotspot-${idx}`}
                  center={[hotspot.lat, hotspot.lng]}
                  radius={hotspot.intensity / 3}
                  pathOptions={{
                    fillColor: getIntensityColor(hotspot.intensity),
                    fillOpacity: 0.2,
                    color: getIntensityColor(hotspot.intensity),
                    weight: 1
                  }}
                >
                  <Popup>
                    <div style={{ fontWeight: 600 }}>{hotspot.name}</div>
                    <div style={{ fontSize: '12px', color: '#64748B' }}>Cluster Type: {hotspot.type}</div>
                    <div style={{ fontSize: '12px', color: '#EF4444' }}>Density Intensity: {hotspot.intensity}%</div>
                  </Popup>
                </CircleMarker>
              ))}

              {/* Branches */}
              {regionalBranches.map((branch, idx) => (
                <CircleMarker
                  key={`branch-${idx}`}
                  center={[branch.lat, branch.lng]}
                  radius={6}
                  pathOptions={{
                    fillColor: '#0F172A',
                    fillOpacity: 1,
                    color: 'white',
                    weight: 2
                  }}
                >
                  <LeafletTooltip direction="top" offset={[0, -10]} opacity={1} permanent>
                    <span style={{ fontSize: '10px', fontWeight: 'bold' }}>{branch.name.replace('KCP ', '')}</span>
                  </LeafletTooltip>
                  <Popup>
                    <div style={{ fontWeight: 600 }}>{branch.name}</div>
                    <div style={{ fontSize: '12px', color: '#64748B' }}>Pipeline: {branch.metrics.pipelineValue}M</div>
                    <div style={{ fontSize: '12px', color: '#64748B' }}>CASA: {branch.metrics.casaPotential}M</div>
                  </Popup>
                </CircleMarker>
              ))}
            </MapContainer>
            
            {/* Map Legend */}
            <div style={{ position: 'absolute', bottom: '20px', left: '20px', zIndex: 1000, backgroundColor: 'rgba(255,255,255,0.9)', padding: '10px', borderRadius: '8px', boxShadow: '0 2px 4px rgba(0,0,0,0.1)', fontSize: '12px' }}>
              <div style={{ fontWeight: 600, marginBottom: '6px' }}>Legend</div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '4px' }}>
                <div style={{ width: '12px', height: '12px', borderRadius: '50%', backgroundColor: '#0F172A', border: '1px solid white' }}></div>
                <span>Branch Location</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <div style={{ width: '12px', height: '12px', borderRadius: '50%', backgroundColor: '#EF4444', opacity: 0.3 }}></div>
                <span>High Density Hub</span>
              </div>
            </div>
          </div>
        </div>

        {/* Benchmarking Section */}
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '24px' }}>
          
          <div style={{ flex: 1, backgroundColor: 'var(--surface-color)', borderRadius: '12px', border: '1px solid var(--border-color)', padding: '24px', display: 'flex', flexDirection: 'column' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
              <h3 style={{ margin: 0, fontSize: '16px', color: 'var(--text-main)' }}>Branch Value Benchmarking</h3>
              <div style={{ display: 'flex', backgroundColor: '#F1F5F9', padding: '4px', borderRadius: '6px' }}>
                <button 
                  style={{ padding: '4px 12px', fontSize: '12px', border: 'none', borderRadius: '4px', backgroundColor: activeMetric === 'pipelineValue' ? 'white' : 'transparent', fontWeight: activeMetric === 'pipelineValue' ? 600 : 400, boxShadow: activeMetric === 'pipelineValue' ? '0 1px 2px rgba(0,0,0,0.05)' : 'none', cursor: 'pointer' }}
                  onClick={() => setActiveMetric('pipelineValue')}
                >Value (M IDR)</button>
                <button 
                  style={{ padding: '4px 12px', fontSize: '12px', border: 'none', borderRadius: '4px', backgroundColor: activeMetric === 'totalOpps' ? 'white' : 'transparent', fontWeight: activeMetric === 'totalOpps' ? 600 : 400, boxShadow: activeMetric === 'totalOpps' ? '0 1px 2px rgba(0,0,0,0.05)' : 'none', cursor: 'pointer' }}
                  onClick={() => setActiveMetric('totalOpps')}
                >Volume (Entities)</button>
              </div>
            </div>
            
            <div style={{ flex: 1 }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 20 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} opacity={0.3} />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 12 }} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12 }} />
                  <RechartsTooltip content={<CustomBarTooltip />} cursor={{ fill: 'rgba(0,0,0,0.02)' }} />
                  <Legend wrapperStyle={{ fontSize: '12px' }} />
                  {activeMetric === 'pipelineValue' ? (
                    <>
                      <Bar dataKey="PipelineValue" name="Est. Pipeline Value" fill="var(--mandiri-blue)" radius={[4, 4, 0, 0]} barSize={30} />
                      <Bar dataKey="CasaPotential" name="CASA Potential" fill="var(--mandiri-yellow)" radius={[4, 4, 0, 0]} barSize={30} />
                    </>
                  ) : (
                    <>
                      <Bar dataKey="TotalOpps" name="Total Identified" fill="#94A3B8" radius={[4, 4, 0, 0]} barSize={30} />
                      <Bar dataKey="Converted" name="Converted (Active)" fill="var(--status-success)" radius={[4, 4, 0, 0]} barSize={30} />
                    </>
                  )}
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div style={{ backgroundColor: '#F8FAFC', borderRadius: '12px', border: '1px solid #E2E8F0', padding: '20px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
              <AlertCircle size={18} color="var(--mandiri-blue)" />
              <h4 style={{ margin: 0, fontSize: '14px', color: 'var(--text-main)' }}>Regional Insights</h4>
            </div>
            <ul style={{ margin: 0, paddingLeft: '20px', fontSize: '13px', color: 'var(--text-muted)', display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <li><strong>KCP Thamrin</strong> memimpin dalam estimasi <em>Pipeline Value</em> (150M) karena tingginya konsentrasi korporasi besar.</li>
              <li><strong>KCP Senen</strong> memiliki volume entitas tertinggi (52 institusi) namun didominasi oleh segmen Merchant dan SME.</li>
              <li>Peluang kolaborasi antara <strong>KCP Gambir</strong> dan <strong>Senen</strong> untuk menggarap <em>supply chain</em> pemerintahan.</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RegionalIntelligence;
