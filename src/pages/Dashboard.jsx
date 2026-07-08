import React from 'react';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from 'recharts';
import { Briefcase, Building, GraduationCap, MapPin, Target, Users, Navigation, Map as MapIcon, Clock, AlertTriangle } from 'lucide-react';
import { getFollowUpStatus, getFollowUpColor } from '../utils/followUp';

const COLORS = ['#003B7A', '#F5B400', '#10B981', '#F97316', '#3B82F6', '#8B5CF6'];

const Dashboard = ({ opportunities, onNavigate }) => {
  // Calculate KPIs dynamically
  const kpis = {
    totalOpportunities: opportunities.length,
    totalPipelineValue: opportunities.reduce((sum, opp) => sum + (opp.estimatedValue || 0), 0),
    activeOpportunities: opportunities.filter(o => o.status === 'Active').length,
    closedLostOpportunities: opportunities.filter(o => o.status === 'Closed Lost').length,
    governmentInstitutions: opportunities.filter(o => o.category === 'Government').length,
    merchantClusters: opportunities.filter(o => o.category === 'Merchant').length,
    corporateProspects: opportunities.filter(o => o.category === 'Corporate').length,
    educationalInstitutions: opportunities.filter(o => o.category === 'Education').length
  };

  // Calculate Team Performance
  const teamPerformanceMap = opportunities.reduce((acc, curr) => {
    const rm = curr.assignedRM || 'Unassigned';
    if (!acc[rm]) {
      acc[rm] = { count: 0, value: 0 };
    }
    acc[rm].count += 1;
    acc[rm].value += (curr.estimatedValue || 0);
    return acc;
  }, {});
  const teamPerformance = Object.keys(teamPerformanceMap)
    .map(rm => ({ rm, ...teamPerformanceMap[rm] }))
    .sort((a, b) => b.value - a.value);

  // Calculate Distribution
  const distributionMap = opportunities.reduce((acc, curr) => {
    acc[curr.category] = (acc[curr.category] || 0) + 1;
    return acc;
  }, {});
  const distribution = Object.keys(distributionMap).map(key => ({
    name: key,
    value: distributionMap[key]
  }));

  // Get Recent: Sort by last activity date descending
  const sortedByRecent = [...opportunities].sort((a, b) => {
    const getLastDate = (opp) => {
      if (!opp.activityLog || opp.activityLog.length === 0) return 0;
      const dates = opp.activityLog.map(t => new Date(t.date).getTime());
      return Math.max(...dates);
    };
    return getLastDate(b) - getLastDate(a);
  });
  const recentOpportunities = sortedByRecent.slice(0, 5);

  // Calculate Pipeline
  const pipelineStages = ['Identified', 'Approached', 'Proposal Submitted', 'Negotiation', 'Active', 'Closed Lost'];
  const pipeline = pipelineStages.map(stage => ({
    stage,
    count: opportunities.filter(o => o.status === stage).length
  }));

  // Calculate Sources
  const sourceDistributionMap = opportunities.reduce((acc, curr) => {
    if (curr.source) {
      acc[curr.source] = (acc[curr.source] || 0) + 1;
    }
    return acc;
  }, {});
  const sourceDistribution = Object.keys(sourceDistributionMap)
    .map(key => ({ name: key, count: sourceDistributionMap[key] }))
    .sort((a, b) => b.count - a.count);

  // Calculate Business Focus
  const businessFocusMap = opportunities.reduce((acc, curr) => {
    if (curr.businessFocus) {
      curr.businessFocus.forEach(bf => {
        acc[bf] = (acc[bf] || 0) + 1;
      });
    }
    return acc;
  }, {});
  const businessFocusDistribution = Object.keys(businessFocusMap)
    .map(key => ({ name: key, count: businessFocusMap[key] }))
    .sort((a, b) => b.count - a.count);

  // Collect all activities for Recent Activities widget
  const allActivities = opportunities.flatMap(opp => 
    (opp.activityLog || []).map(act => ({ ...act, oppName: opp.name, oppId: opp.id }))
  ).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()).slice(0, 5);

  const renderStatusBadge = (status) => {
    let className = 'status-badge ';
    let style = {};
    if (status === 'Identified' || status === 'Approached') className += 'status-info';
    else if (status === 'Negotiation' || status === 'Proposal Submitted') className += 'status-warning';
    else if (status === 'Active') className += 'status-success';
    else if (status === 'Closed Lost') style = { backgroundColor: '#FEE2E2', color: '#DC2626' };
    return <span className={className} style={style}>{status}</span>;
  };

  // Calculate Needs Attention
  const needsAttention = opportunities
    .map(opp => ({ ...opp, followUp: getFollowUpStatus(opp) }))
    .filter(opp => opp.followUp.status === 'Warning' || opp.followUp.status === 'Critical')
    .sort((a, b) => {
      const daysA = a.followUp.days === 'No Activity' ? 999 : a.followUp.days;
      const daysB = b.followUp.days === 'No Activity' ? 999 : b.followUp.days;
      return daysB - daysA;
    })
    .slice(0, 5);

  return (
    <div className="page-content">
      {/* KPI Cards */}
      <div className="kpi-section">
        <div className="kpi-card">
          <span className="kpi-title">Total Opportunities</span>
          <span className="kpi-value">{kpis.totalOpportunities}</span>
        </div>
        <div className="kpi-card" style={{ borderLeft: '4px solid var(--mandiri-blue)' }}>
          <span className="kpi-title">Pipeline Value (Est)</span>
          <span className="kpi-value" style={{ color: 'var(--mandiri-blue)' }}>Rp {(kpis.totalPipelineValue / 1000000000).toFixed(1)}B</span>
        </div>
        <div className="kpi-card">
          <span className="kpi-title">Active Opportunities</span>
          <span className="kpi-value">{kpis.activeOpportunities}</span>
        </div>
        <div className="kpi-card">
          <span className="kpi-title">Closed Lost</span>
          <span className="kpi-value" style={{ color: '#EF4444' }}>{kpis.closedLostOpportunities}</span>
        </div>
        <div className="kpi-card">
          <span className="kpi-title">Gov. Institutions</span>
          <span className="kpi-value" style={{ color: '#F59E0B' }}>{kpis.governmentInstitutions}</span>
        </div>
        <div className="kpi-card">
          <span className="kpi-title">Merchant Clusters</span>
          <span className="kpi-value" style={{ color: '#10B981' }}>{kpis.merchantClusters}</span>
        </div>
        <div className="kpi-card">
          <span className="kpi-title">Corporate</span>
          <span className="kpi-value" style={{ color: '#3B82F6' }}>{kpis.corporateProspects}</span>
        </div>
        <div className="kpi-card">
          <span className="kpi-title">Education</span>
          <span className="kpi-value" style={{ color: '#8B5CF6' }}>{kpis.educationalInstitutions}</span>
        </div>
      </div>

      <div className="dashboard-grid">
        {/* Left Section: Donut Chart */}
        <div className="dashboard-section left-section">
          <h2 className="section-title">Opportunity Distribution</h2>
          <div style={{ width: '100%', height: 300 }}>
            <ResponsiveContainer>
              <PieChart>
                <Pie
                  data={distribution}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={100}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {distribution.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip 
                  formatter={(value) => [`${value} Opportunities`, 'Count']}
                  contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
          
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', marginTop: '16px' }}>
            {distribution.map((item, index) => (
              <div key={item.name} style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px' }}>
                <div style={{ width: '12px', height: '12px', borderRadius: '3px', backgroundColor: COLORS[index % COLORS.length] }}></div>
                <span>{item.name}</span>
                <span style={{ marginLeft: 'auto', fontWeight: '600' }}>{item.value}</span>
              </div>
            ))}
          </div>

          <h2 className="section-title" style={{ marginTop: '32px' }}>Team Performance</h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginTop: '16px' }}>
            {teamPerformance.map((tp, idx) => (
              <div key={tp.rm} style={{ display: 'flex', flexDirection: 'column', gap: '4px', backgroundColor: 'var(--surface-color)', padding: '12px', borderRadius: '8px', border: '1px solid var(--border-color)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <span style={{ fontWeight: '600', color: idx < 3 ? 'var(--mandiri-blue)' : 'var(--text-color)', fontSize: '14px' }}>{tp.rm}</span>
                    {idx === 0 && <span style={{ fontSize: '12px' }}>🏆</span>}
                  </div>
                  <span style={{ fontSize: '13px', fontWeight: '500', color: 'var(--text-muted)' }}>{tp.count} Opps</span>
                </div>
                <div style={{ fontSize: '13px', color: 'var(--text-color)' }}>
                  Est. Value: <span style={{ fontWeight: '600' }}>Rp {(tp.value / 1000000000).toFixed(1)}B</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Center Section: Recent Opportunities */}
        <div className="dashboard-section center-section">
          <h2 className="section-title">Recent Opportunities</h2>
          <div className="opportunity-list">
            {recentOpportunities.map(opp => (
              <div key={opp.id} className="opportunity-card" onClick={() => onNavigate('opportunity', opp.id)}>
                <div className="opp-header">
                  <div>
                    <h3 className="opp-title">{opp.name}</h3>
                    <p className="opp-category">{opp.category}</p>
                  </div>
                  {renderStatusBadge(opp.status)}
                </div>
                <div className="opp-products">
                  {opp.businessFocus && opp.businessFocus.map(product => (
                    <span key={product} className="product-tag">{product}</span>
                  ))}
                </div>
              </div>
            ))}
          </div>

          <h2 className="section-title" style={{ marginTop: '32px' }}>Recent Activities</h2>
          <div className="activity-list" style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {allActivities.map((act, index) => (
              <div key={index} className="activity-card" style={{ padding: '12px', backgroundColor: 'var(--surface-color)', borderRadius: '8px', border: '1px solid var(--border-color)', fontSize: '13px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                  <span style={{ fontWeight: '600', color: 'var(--mandiri-blue)' }}>{act.oppName}</span>
                  <span style={{ color: 'var(--text-muted)' }}>{act.date}</span>
                </div>
                <div style={{ fontWeight: '500', marginBottom: '4px' }}>{act.activityType}</div>
                <div style={{ color: 'var(--text-muted)', marginBottom: '4px' }}>{act.description}</div>
                <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>By: {act.performedBy}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Right Section: Pipeline Summary */}
        <div className="dashboard-section right-section">
          <h2 className="section-title">Needs Attention</h2>
          <div className="needs-attention-list" style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginTop: '16px', marginBottom: '32px' }}>
            {needsAttention.length > 0 ? needsAttention.map(opp => (
              <div 
                key={opp.id} 
                onClick={() => onNavigate('opportunity', opp.id)}
                className="needs-attention-card"
                style={{ 
                  cursor: 'pointer',
                  display: 'flex', 
                  flexDirection: 'column', 
                  padding: '12px', 
                  backgroundColor: 'var(--surface-color)', 
                  borderRadius: '8px', 
                  borderLeft: `3px solid ${getFollowUpColor(opp.followUp.status)}`, 
                  borderTop: '1px solid var(--border-color)', 
                  borderRight: '1px solid var(--border-color)', 
                  borderBottom: '1px solid var(--border-color)',
                  transition: 'all 0.2s ease'
                }}
                onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = '#F8FAFC'; e.currentTarget.style.transform = 'translateY(-1px)'; e.currentTarget.style.boxShadow = 'var(--shadow-sm)'; }}
                onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = 'var(--surface-color)'; e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = 'none'; }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                  <span style={{ fontWeight: '600', fontSize: '14px', color: 'var(--text-color)' }}>{opp.name}</span>
                  <AlertTriangle size={16} color={getFollowUpColor(opp.followUp.status)} />
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px' }}>
                  <span style={{ color: 'var(--text-muted)' }}>
                    {opp.followUp.days === 'No Activity' ? 'No activity recorded' : `${opp.followUp.days} days stagnant`}
                  </span>
                  {renderStatusBadge(opp.status)}
                </div>
              </div>
            )) : (
              <div style={{ fontSize: '13px', color: 'var(--text-muted)', padding: '12px', backgroundColor: 'var(--surface-color)', borderRadius: '8px', border: '1px dashed var(--border-color)', textAlign: 'center' }}>
                All opportunities are actively managed!
              </div>
            )}
          </div>

          <h2 className="section-title">Pipeline Summary</h2>
          <div className="pipeline-list" style={{ marginTop: '16px', marginBottom: '32px' }}>
            {pipeline.map(item => (
              <div key={item.stage} className="pipeline-item">
                <span className="pipe-label">{item.stage}</span>
                <span className="pipe-value">{item.count}</span>
              </div>
            ))}
          </div>

          <h2 className="section-title">Sources Distribution</h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginTop: '16px', marginBottom: '32px' }}>
            {sourceDistribution.map(item => (
              <div key={item.name} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '13px', backgroundColor: 'var(--surface-color)', padding: '10px 12px', borderRadius: '6px', border: '1px solid var(--border-color)' }}>
                <span>{item.name}</span>
                <span style={{ fontWeight: '600', color: 'var(--mandiri-blue)' }}>{item.count}</span>
              </div>
            ))}
          </div>

          <h2 className="section-title">Business Focus Summary</h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginTop: '16px' }}>
            {businessFocusDistribution.map(item => (
              <div key={item.name} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '13px', backgroundColor: 'var(--surface-color)', padding: '10px 12px', borderRadius: '6px', border: '1px solid var(--border-color)' }}>
                <span>{item.name}</span>
                <span style={{ fontWeight: '600', color: 'var(--mandiri-blue)' }}>{item.count}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Bottom Section: Quick Access */}
        <div className="bottom-section">
          <div className="quick-card" onClick={() => onNavigate('pipeline')}>
            <div className="quick-content">
              <span className="quick-title">View Pipeline</span>
              <span className="quick-subtitle">Manage ongoing deals</span>
            </div>
            <Target size={32} opacity={0.8} />
          </div>
          <div className="quick-card" onClick={() => onNavigate('pipeline')}>
            <div className="quick-content">
              <span className="quick-title">View Active Opportunities</span>
              <span className="quick-subtitle">Review active accounts</span>
            </div>
            <Briefcase size={32} opacity={0.8} />
          </div>
          <div className="quick-card" onClick={() => onNavigate('pipeline')}>
            <div className="quick-content">
              <span className="quick-title">Requires Follow Up</span>
              <span className="quick-subtitle">Action needed soon</span>
            </div>
            <Clock size={32} opacity={0.8} />
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
