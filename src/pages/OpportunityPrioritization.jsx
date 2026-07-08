import React, { useState, useMemo } from 'react';
import { ScatterChart, Scatter, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine, Cell } from 'recharts';
import { Target, TrendingUp, AlertCircle, Info, ChevronRight } from 'lucide-react';

const generateMockScores = (opp) => {
  // Generate consistent pseudo-random numbers based on ID
  let hash = 0;
  for (let i = 0; i < opp.id.length; i++) {
    hash = opp.id.charCodeAt(i) + ((hash << 5) - hash);
  }
  const randomVal = Math.abs(hash % 20); // 0 to 19

  // Relationship Maturity (X Axis)
  let maturityBase = 30;
  if (opp.status === 'Identified') maturityBase = 20;
  else if (opp.status === 'Approached') maturityBase = 45;
  else if (opp.status === 'Negotiation' || opp.status === 'Proposal Submitted') maturityBase = 70;
  else if (opp.status === 'Active') maturityBase = 85;

  // Business Value / Readiness (Y Axis)
  let valueBase = 50;
  if (opp.category === 'Government' || opp.category === 'BUMN') valueBase = 75;
  else if (opp.category === 'Hospitality') valueBase = 65;
  else if (opp.category === 'Education') valueBase = 70;

  valueBase += (opp.activityLog ? opp.activityLog.length * 5 : 0);

  return {
    ...opp,
    relationshipMaturity: Math.min(100, maturityBase + randomVal),
    businessValue: Math.min(100, valueBase + (randomVal / 2)),
    quadrant: getQuadrant(maturityBase + randomVal, valueBase + (randomVal / 2))
  };
};

const getQuadrant = (x, y) => {
  if (x >= 50 && y >= 50) return 'Q1'; // High Maturity, High Value (Prioritas Utama)
  if (x < 50 && y >= 50) return 'Q2';  // Low Maturity, High Value (Perlu Pendekatan)
  if (x >= 50 && y < 50) return 'Q3';  // High Maturity, Low Value (Maintenance)
  return 'Q4';                         // Low Maturity, Low Value (Low Priority)
};

const CustomTooltip = ({ active, payload }) => {
  if (active && payload && payload.length) {
    const data = payload[0].payload;
    return (
      <div style={{ backgroundColor: 'white', padding: '12px', border: '1px solid #E2E8F0', borderRadius: '8px', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)' }}>
        <p style={{ margin: '0 0 8px 0', fontWeight: '600', color: '#0F172A' }}>{data.name}</p>
        <p style={{ margin: '0 0 4px 0', fontSize: '12px', color: '#64748B' }}>Category: {data.category}</p>
        <p style={{ margin: '0 0 4px 0', fontSize: '12px', color: '#047857' }}>Relationship: {data.relationshipMaturity}%</p>
        <p style={{ margin: '0 0 0 0', fontSize: '12px', color: '#1D4ED8' }}>Business Value: {data.businessValue}%</p>
      </div>
    );
  }
  return null;
};

const OpportunityPrioritization = ({ opportunities, onNavigate }) => {
  const [activeFilter, setActiveFilter] = useState('All');

  const scoredOpportunities = useMemo(() => {
    let data = opportunities.map(generateMockScores);
    data = data.filter(opp => opp.status !== 'Active');

    if (activeFilter !== 'All') {
      data = data.filter(opp => opp.category === activeFilter);
    }
    return data;
  }, [opportunities, activeFilter]);

  const topPriorities = scoredOpportunities.filter(o => o.quadrant === 'Q1').sort((a, b) => (b.businessValue + b.relationshipMaturity) - (a.businessValue + a.relationshipMaturity));

  const getDotColor = (quadrant) => {
    switch(quadrant) {
      case 'Q1': return '#059669'; 
      case 'Q2': return '#D97706'; 
      case 'Q3': return '#3B82F6'; 
      case 'Q4': return '#94A3B8'; 
      default: return '#94A3B8';
    }
  };

  return (
    <div className="page-content" style={{ padding: '0', display: 'flex', flexDirection: 'column', height: '100%' }}>
      <div style={{ padding: '24px 32px 16px' }}>
        <h2 className="section-title" style={{ margin: 0, fontSize: '24px' }}>Opportunity Prioritization</h2>
        <p style={{ color: 'var(--text-muted)', margin: '4px 0 16px 0', fontSize: '14px' }}>
          Matriks Penentuan Prioritas berdasarkan tingkat kematangan hubungan dan estimasi nilai bisnis.
        </p>

        <div className="filter-chips" style={{ marginBottom: '24px' }}>
          {['All', 'Government', 'BUMN', 'Education', 'Hospitality', 'Merchant'].map(cat => (
            <button 
              key={cat} 
              className={`chip ${activeFilter === cat ? 'active' : ''}`}
              onClick={() => setActiveFilter(cat)}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      <div style={{ padding: '0 32px 24px', flex: 1, display: 'flex', gap: '24px', minHeight: 0 }}>
        {/* Chart Section */}
        <div style={{ flex: 2, backgroundColor: 'var(--surface-color)', borderRadius: '12px', border: '1px solid var(--border-color)', padding: '24px', display: 'flex', flexDirection: 'column' }}>
          <h3 style={{ margin: '0 0 24px 0', fontSize: '16px', color: 'var(--text-main)' }}>Prioritization Matrix</h3>
          <div style={{ flex: 1, position: 'relative' }}>
            <ResponsiveContainer width="100%" height="100%">
              <ScatterChart margin={{ top: 20, right: 20, bottom: 20, left: 20 }}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
                <XAxis 
                  type="number" 
                  dataKey="relationshipMaturity" 
                  name="Relationship Maturity" 
                  domain={[0, 100]} 
                  label={{ value: 'Relationship Maturity', position: 'bottom', offset: 0 }} 
                />
                <YAxis 
                  type="number" 
                  dataKey="businessValue" 
                  name="Business Value" 
                  domain={[0, 100]} 
                  label={{ value: 'Business Value', angle: -90, position: 'left' }} 
                />
                <Tooltip content={<CustomTooltip />} />
                
                <ReferenceLine x={50} stroke="#94A3B8" strokeDasharray="3 3" />
                <ReferenceLine y={50} stroke="#94A3B8" strokeDasharray="3 3" />

                <Scatter name="Opportunities" data={scoredOpportunities}>
                  {scoredOpportunities.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={getDotColor(entry.quadrant)} />
                  ))}
                </Scatter>
              </ScatterChart>
            </ResponsiveContainer>

            {/* Quadrant Labels */}
            <div style={{ position: 'absolute', top: '10px', right: '30px', fontSize: '12px', fontWeight: 'bold', color: '#059669', opacity: 0.7 }}>Q1: Prioritas Utama</div>
            <div style={{ position: 'absolute', top: '10px', left: '70px', fontSize: '12px', fontWeight: 'bold', color: '#D97706', opacity: 0.7 }}>Q2: Perlu Pendekatan</div>
            <div style={{ position: 'absolute', bottom: '40px', right: '30px', fontSize: '12px', fontWeight: 'bold', color: '#3B82F6', opacity: 0.7 }}>Q3: Peluang Cepat</div>
            <div style={{ position: 'absolute', bottom: '40px', left: '70px', fontSize: '12px', fontWeight: 'bold', color: '#94A3B8', opacity: 0.7 }}>Q4: Prioritas Rendah</div>
          </div>
        </div>

        {/* Priority List Section */}
        <div style={{ flex: 1, backgroundColor: 'var(--surface-color)', borderRadius: '12px', border: '1px solid var(--border-color)', padding: '24px', display: 'flex', flexDirection: 'column', overflowY: 'auto' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '20px' }}>
            <Target color="var(--status-success)" size={20} />
            <h3 style={{ margin: 0, fontSize: '16px', color: 'var(--text-main)' }}>Top Priorities (Q1)</h3>
          </div>

          {topPriorities.length === 0 ? (
            <div style={{ padding: '20px', textAlign: 'center', color: 'var(--text-muted)', fontSize: '14px' }}>
              Belum ada target di kuadran Prioritas Utama.
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {topPriorities.map((opp, idx) => (
                <div 
                  key={opp.id} 
                  style={{ padding: '16px', backgroundColor: '#F8FAFC', borderRadius: '8px', border: '1px solid #E2E8F0', cursor: 'pointer', transition: 'all 0.2s' }}
                  onClick={() => onNavigate('opportunity', opp.id)}
                  onMouseEnter={(e) => e.currentTarget.style.borderColor = 'var(--mandiri-blue)'}
                  onMouseLeave={(e) => e.currentTarget.style.borderColor = '#E2E8F0'}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '8px' }}>
                    <h4 style={{ margin: 0, fontSize: '14px', fontWeight: 600, color: '#0F172A' }}>{idx + 1}. {opp.name}</h4>
                    <ChevronRight size={16} color="var(--text-muted)" />
                  </div>
                  <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: '8px' }}>{opp.category} &bull; {opp.status}</div>
                  
                  <div style={{ display: 'flex', gap: '16px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                      <TrendingUp size={14} color="#047857" />
                      <span style={{ fontSize: '12px', fontWeight: 600, color: '#047857' }}>Rel: {opp.relationshipMaturity}%</span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                      <AlertCircle size={14} color="#1D4ED8" />
                      <span style={{ fontSize: '12px', fontWeight: 600, color: '#1D4ED8' }}>Val: {opp.businessValue}%</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default OpportunityPrioritization;
