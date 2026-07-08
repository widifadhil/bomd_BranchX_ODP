import React, { useState } from 'react';
import { ChevronLeft, Building2, UserCircle, Clock, MapPin, Tag, FileText, CheckCircle2, Circle, Navigation, Map, Edit, MessageSquare, AlertTriangle, Calendar, Sparkles } from 'lucide-react';
import { getFollowUpStatus, getFollowUpColor } from '../utils/followUp';
import { fetchNextBestAction } from '../services/aiService';

const ACTIVITY_TYPES = ['Initial Mapping', 'Initial Visit', 'Follow Up', 'Meeting', 'Proposal Submission', 'Negotiation', 'Internal Discussion', 'Deal Closed'];

const OpportunityDetail = ({ opportunities, setOpportunities, selectedId, onNavigate }) => {
  const data = opportunities.find(o => o.id === selectedId) || opportunities[0];
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isCompletedModalOpen, setIsCompletedModalOpen] = useState(false);
  const [isCloseModalOpen, setIsCloseModalOpen] = useState(false);
  const [closeForm, setCloseForm] = useState({ reason: 'Selected Another Bank', notes: '' });
  const [completedActivityData, setCompletedActivityData] = useState(null);
  const [newActivity, setNewActivity] = useState({ 
    date: new Date().toISOString().split('T')[0], 
    activityType: 'Initial Visit', 
    description: '', 
    performedBy: data.assignedRM || '',
    status: 'Completed'
  });

  const followUp = data ? getFollowUpStatus(data) : { status: 'Active', days: 0 };

  const [aiRecommendation, setAiRecommendation] = useState(null);
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [aiRecommendationForId, setAiRecommendationForId] = useState(selectedId);

  if (selectedId !== aiRecommendationForId) {
    setAiRecommendationForId(selectedId);
    setAiRecommendation(null);
    setIsAiLoading(false);
  }

  const handleGenerateRecommendation = async () => {
    setIsAiLoading(true);
    try {
      const recommendation = await fetchNextBestAction(data);
      setAiRecommendation(recommendation);
    } finally {
      setIsAiLoading(false);
    }
  };

  if (!data) return <div className="page-content">Loading...</div>;

  const handleStatusChange = (e) => {
    const newStatus = e.target.value;
    if (newStatus === 'Closed Lost') {
      setIsCloseModalOpen(true);
      return;
    }
    const updatedOpps = opportunities.map(opp => {
      if (opp.id === data.id) {
        return { ...opp, status: newStatus };
      }
      return opp;
    });
    setOpportunities(updatedOpps);
  };

  const handleConfirmClose = () => {
    const updatedOpps = opportunities.map(opp => {
      if (opp.id === data.id) {
        return { ...opp, status: 'Closed Lost', lossReason: closeForm.reason, lossNotes: closeForm.notes };
      }
      return opp;
    });
    setOpportunities(updatedOpps);
    setIsCloseModalOpen(false);
    setCloseForm({ reason: 'Selected Another Bank', notes: '' });
  };

  const handleAddActivity = () => {
    if (!newActivity.description.trim() || !newActivity.performedBy.trim()) return;
    
    const isEditing = !!newActivity.id;
    const actObj = isEditing ? { ...newActivity } : { id: Date.now(), ...newActivity };

    const updatedOpps = opportunities.map(opp => {
      if (opp.id === data.id) {
        const currentLogs = opp.activityLog || [];
        let newLogs;
        if (isEditing) {
          newLogs = currentLogs.map(log => log.id === actObj.id ? actObj : log);
        } else {
          newLogs = [actObj, ...currentLogs];
        }
        newLogs.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
        return { ...opp, activityLog: newLogs };
      }
      return opp;
    });

    setOpportunities(updatedOpps);
    setIsModalOpen(false);
    
    if (!isEditing && newActivity.status === 'Completed') {
      setCompletedActivityData({ ...newActivity });
      setIsCompletedModalOpen(true);
    }
    
    setNewActivity({ 
      date: new Date().toISOString().split('T')[0], 
      activityType: 'Initial Visit', 
      description: '', 
      performedBy: data.assignedRM || '',
      status: 'Completed'
    });
  };

  const handleEditActivity = (act) => {
    setNewActivity({ ...act });
    setIsModalOpen(true);
  };

  const [newCoachingNote, setNewCoachingNote] = useState('');

  const handleAddCoachingNote = () => {
    if (!newCoachingNote.trim()) return;
    
    const note = {
      id: Date.now(),
      date: new Date().toISOString().split('T')[0],
      text: newCoachingNote,
      author: 'Business Sales Manager'
    };

    const updatedOpps = opportunities.map(opp => {
      if (opp.id === data.id) {
        const currentNotes = opp.coachingNotes || [];
        return { ...opp, coachingNotes: [note, ...currentNotes] };
      }
      return opp;
    });

    setOpportunities(updatedOpps);
    setNewCoachingNote('');
  };

  return (
    <div className="page-content" style={{ padding: '0' }}>
      <div style={{ padding: '24px 32px 16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <button 
            onClick={() => onNavigate('back')} 
            style={{ 
              display: 'flex', 
              alignItems: 'center', 
              gap: '6px', 
              background: '#F1F5F9', 
              border: '1px solid var(--border-color)', 
              color: 'var(--text-main)', 
              cursor: 'pointer', 
              fontSize: '13px', 
              fontWeight: '600', 
              padding: '8px 12px', 
              borderRadius: '8px',
              transition: 'all 0.2s'
            }}
            onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = '#E2E8F0'; }}
            onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = '#F1F5F9'; }}
          >
            <ChevronLeft size={16} />
            Kembali
          </button>
          <h2 className="section-title" style={{ margin: 0, fontSize: '20px' }}>Opportunity Detail</h2>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <span style={{ fontSize: '14px', fontWeight: '500', color: 'var(--text-muted)' }}>Current Status:</span>
          <select 
            className="status-select" 
            value={data.status}
            onChange={handleStatusChange}
          >
            <option value="Identified">Identified</option>
            <option value="Approached">Approached</option>
            <option value="Proposal Submitted">Proposal Submitted</option>
            <option value="Negotiation">Negotiation</option>
            <option value="Active">Active</option>
            <option value="Closed Lost">Closed Lost</option>
          </select>
        </div>
      </div>
      
      <div style={{ padding: '0 32px 24px', height: 'calc(100% - 70px)' }}>
        <div className="detail-container">
          
          <div className="detail-main">
            <div className="detail-card">
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px', flexWrap: 'wrap' }}>
                <h2 className="section-title" style={{ margin: 0, fontSize: '20px', marginRight: '8px' }}>{data.name}</h2>
                <span className="product-tag" style={{ backgroundColor: 'var(--surface-color)', border: '1px solid var(--border-color)', padding: '4px 10px', fontSize: '12px', borderRadius: '100px' }}>
                  {data.category}
                </span>
                <span className="product-tag" style={{ backgroundColor: getFollowUpColor(followUp.status), color: 'white', border: 'none', padding: '4px 10px', fontSize: '12px', borderRadius: '100px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                  {followUp.status !== 'Active' && <AlertTriangle size={12} />}
                  {followUp.status === 'Active' ? '🟢 Active' : followUp.status === 'Warning' ? '🟡 Warning' : '🔴 Needs Attention'}
                </span>
                <span className="product-tag" style={{ backgroundColor: 'var(--mandiri-blue)', color: 'white', border: 'none', padding: '4px 10px', fontSize: '12px', borderRadius: '100px' }}>
                  Source: {data.source}
                </span>
              </div>
              
              {data.status === 'Closed Lost' && (
                <div style={{ backgroundColor: '#FEE2E2', border: '1px solid #FECACA', borderRadius: '8px', padding: '16px', marginBottom: '20px' }}>
                  <div style={{ fontWeight: '600', color: '#DC2626', marginBottom: '4px', fontSize: '15px' }}>Final Outcome: Closed Lost</div>
                  <div style={{ color: '#991B1B', fontSize: '14px' }}>Reason: {data.lossReason}</div>
                  {data.lossNotes && <div style={{ color: '#991B1B', marginTop: '4px', fontSize: '14px' }}>Notes: {data.lossNotes}</div>}
                </div>
              )}

              <div className="info-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '16px' }}>
                <div className="info-item">
                  <span className="info-label" style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: '4px', display: 'block' }}>Address</span>
                  <span className="info-value" style={{ display: 'flex', alignItems: 'flex-start', gap: '6px', fontSize: '13px' }}>
                    <MapPin size={16} color="var(--mandiri-yellow)" style={{ flexShrink: 0, marginTop: '2px' }} /> 
                    {data.address}
                  </span>
                </div>
                <div className="info-item">
                  <span className="info-label" style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: '4px', display: 'block' }}>Contact Person</span>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '13px' }}>
                    <UserCircle size={16} color="var(--text-muted)" />
                    <span style={{ color: 'var(--text-color)' }}>
                      {data.contactPerson ? `${data.contactPerson.name} (${data.contactPerson.role})` : 'No Contact Info'}
                    </span>
                  </div>
                </div>
                <div className="info-item">
                  <span className="info-label" style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: '4px', display: 'block' }}>Source</span>
                  <span style={{ fontSize: '13px', color: 'var(--text-color)' }}>{data.source}</span>
                </div>
                <div className="info-item">
                  <span className="info-label" style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: '4px', display: 'block' }}>Assigned RM</span>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '13px' }}>
                    <UserCircle size={16} color="var(--text-muted)" />
                    <select 
                      value={data.assignedRM || ''} 
                      onChange={(e) => {
                        const updatedOpps = opportunities.map(opp => {
                          if (opp.id === data.id) {
                            return { ...opp, assignedRM: e.target.value };
                          }
                          return opp;
                        });
                        setOpportunities(updatedOpps);
                      }}
                      style={{ border: 'none', background: 'transparent', color: 'var(--text-color)', fontSize: '13px', fontWeight: '500', cursor: 'pointer', outline: 'none', padding: 0 }}
                    >
                      <option value="Unassigned">Unassigned</option>
                      <option value="Sarah Maharani">Sarah Maharani</option>
                      <option value="Dina Mariana">Dina Mariana</option>
                      <option value="Ahmad Fauzi">Ahmad Fauzi</option>
                      <option value="Rizki Hidayat">Rizki Hidayat</option>
                      <option value="Dimas Pratama">Dimas Pratama</option>
                    </select>
                  </div>
                </div>
                <div className="info-item">
                  <span className="info-label" style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: '4px', display: 'block' }}>Estimated Value</span>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '13px' }}>
                    <Tag size={16} color="var(--mandiri-blue)" />
                    <span style={{ color: 'var(--text-color)', fontWeight: '600' }}>
                      Rp {data.estimatedValue ? (data.estimatedValue / 1000000000).toFixed(1) + 'B' : '0'}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <div className="detail-card" style={{ padding: '16px 20px' }}>
              <h3 className="section-title" style={{ margin: '0 0 12px 0', fontSize: '15px' }}>Business Opportunity Profile</h3>
              <div className="product-tags" style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                {data.businessFocus.map(product => (
                  <span key={product} className="product-tag" style={{ padding: '4px 10px', fontSize: '12px', display: 'inline-flex', alignItems: 'center', gap: '4px', backgroundColor: '#F8FAFC', border: '1px solid #E2E8F0', borderRadius: '100px', color: '#334155' }}>
                    <CheckCircle2 size={14} color="var(--mandiri-blue)" />
                    {product}
                  </span>
                ))}
              </div>
            </div>

            <div className="detail-card">
              <h3 className="section-title" style={{ margin: '0 0 12px 0', fontSize: '15px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <MessageSquare size={16} color="var(--mandiri-blue)" />
                Coaching Notes
              </h3>
              <div style={{ display: 'flex', gap: '8px', marginBottom: '16px' }}>
                <input 
                  type="text" 
                  placeholder="Add a coaching note or instruction for RM..." 
                  value={newCoachingNote}
                  onChange={e => setNewCoachingNote(e.target.value)}
                  style={{ flex: 1, padding: '8px 12px', border: '1px solid var(--border-color)', borderRadius: '6px', fontSize: '13px' }}
                />
                <button 
                  className="btn-primary" 
                  onClick={handleAddCoachingNote}
                  disabled={!newCoachingNote.trim()}
                  style={{ padding: '8px 16px', fontSize: '13px', width: 'auto' }}
                >
                  Add Note
                </button>
              </div>
              
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {data.coachingNotes && data.coachingNotes.length > 0 ? (
                  data.coachingNotes.map(note => (
                    <div key={note.id} style={{ backgroundColor: '#F0F9FF', border: '1px solid #BAE6FD', padding: '10px 12px', borderRadius: '6px' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                        <span style={{ fontSize: '12px', fontWeight: '600', color: '#0369A1' }}>{note.author}</span>
                        <span style={{ fontSize: '11px', color: '#0284C7' }}>{note.date}</span>
                      </div>
                      <div style={{ fontSize: '13px', color: '#0C4A6E' }}>{note.text}</div>
                    </div>
                  ))
                ) : (
                  <div style={{ fontSize: '13px', color: 'var(--text-muted)', fontStyle: 'italic' }}>No coaching notes yet.</div>
                )}
              </div>
            </div>

            <div className="detail-card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                <h3 className="section-title" style={{ margin: 0, fontSize: '15px' }}>Activity Log</h3>
                <button className="btn-primary" style={{ width: 'auto', padding: '6px 12px', fontSize: '12px', display: 'inline-flex', alignItems: 'center', gap: '6px' }} onClick={() => setIsModalOpen(true)}>
                  <Edit size={14} /> Add Activity
                </button>
              </div>
              <div className="activity-list" style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {data.activityLog && data.activityLog.length > 0 ? (
                  [...data.activityLog].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()).map((act) => (
                    <div key={act.id} style={{ borderLeft: '3px solid var(--mandiri-blue)', paddingLeft: '12px', backgroundColor: 'var(--surface-color)', padding: '12px', borderRadius: '0 8px 8px 0', border: '1px solid var(--border-color)', borderLeftWidth: '3px' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                        <div>
                          <span style={{ fontWeight: '600', color: 'var(--text-color)', marginRight: '8px' }}>{act.activityType}</span>
                          {act.status === 'Completed' ? (
                            <span style={{ fontSize: '11px', backgroundColor: '#E6F4EA', color: '#137333', padding: '2px 6px', borderRadius: '4px' }}>Completed</span>
                          ) : (
                            <span style={{ fontSize: '11px', backgroundColor: '#FEF7E0', color: '#B06000', padding: '2px 6px', borderRadius: '4px' }}>In Progress</span>
                          )}
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <span style={{ fontSize: '13px', color: 'var(--text-muted)' }}>{act.date}</span>
                          <button 
                            style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--mandiri-blue)', padding: '2px' }}
                            onClick={() => handleEditActivity(act)}
                            title="Edit Activity"
                          >
                            <Edit size={14} />
                          </button>
                        </div>
                      </div>
                      <p style={{ fontSize: '14px', margin: '0 0 8px 0', color: 'var(--text-color)', lineHeight: '1.5' }}>{act.description}</p>
                      <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                        <UserCircle size={12} style={{ display: 'inline', marginRight: '4px', verticalAlign: 'middle' }} />
                        Performed by: {act.performedBy}
                      </div>
                    </div>
                  ))
                ) : (
                  <div style={{ color: 'var(--text-muted)', fontSize: '14px', padding: '20px', textAlign: 'center', backgroundColor: 'var(--surface-color)', borderRadius: '8px', border: '1px dashed var(--border-color)' }}>
                    No activities recorded yet. Click 'Add Activity' to start tracking.
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="detail-sidebar">
            <div className="detail-card" style={{ flex: 1, padding: '20px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
                <Clock size={20} color="var(--mandiri-blue)" />
                <h3 className="section-title" style={{ margin: 0 }}>Quick Actions</h3>
              </div>
              <p style={{ fontSize: '13px', color: 'var(--text-muted)', marginBottom: '24px' }}>
                Update the current status of this opportunity or navigate to other views to see how it fits into your overall pipeline.
              </p>
              
              {/* Last Activity Section */}
              <div>
                <h4 style={{ fontSize: '13px', color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '8px', letterSpacing: '0.5px' }}>Last Activity</h4>
                {data.activityLog && data.activityLog.length > 0 ? (
                  <div style={{ backgroundColor: 'var(--surface-color)', border: '1px solid var(--border-color)', borderRadius: '6px', padding: '12px' }}>
                    {(() => {
                      const latest = [...data.activityLog].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())[0];
                      return (
                        <>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
                            <div style={{ fontWeight: '500', color: 'var(--text-color)' }}>{latest.activityType}</div>
                            <button 
                              style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--mandiri-blue)', padding: '2px' }}
                              onClick={() => handleEditActivity(latest)}
                              title="Edit Activity"
                            >
                              <Edit size={14} />
                            </button>
                          </div>
                          <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: '8px' }}>
                            {new Date(latest.date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}
                          </div>
                          <div style={{ fontSize: '13px', color: 'var(--text-color)', lineHeight: '1.4' }}>{latest.description}</div>
                        </>
                      );
                    })()}
                  </div>
                ) : (
                  <div style={{ fontSize: '13px', color: 'var(--text-muted)' }}>No activities recorded yet.</div>
                )}
              </div>

            </div>

            <div className="detail-card" style={{ padding: '20px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
                <Sparkles size={20} color="var(--mandiri-blue)" />
                <h3 className="section-title" style={{ margin: 0 }}>AI Recommendation</h3>
              </div>

              {!aiRecommendation && !isAiLoading && (
                <>
                  <p style={{ fontSize: '13px', color: 'var(--text-muted)', marginBottom: '16px' }}>
                    Dapatkan rekomendasi langkah berikutnya dari AI berdasarkan profil dan riwayat aktivitas opportunity ini.
                  </p>
                  <button
                    className="btn-primary"
                    style={{ width: '100%', padding: '10px', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '6px' }}
                    onClick={handleGenerateRecommendation}
                  >
                    <Sparkles size={16} /> Generate Insight
                  </button>
                </>
              )}

              {isAiLoading && (
                <div style={{ fontSize: '13px', color: 'var(--text-muted)', textAlign: 'center', padding: '12px 0' }}>
                  Menganalisis opportunity...
                </div>
              )}

              {aiRecommendation && !isAiLoading && (
                <div>
                  <div style={{ backgroundColor: 'var(--surface-color)', border: '1px solid var(--border-color)', borderRadius: '6px', padding: '12px', marginBottom: '12px' }}>
                    <div style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-color)', marginBottom: '6px' }}>{aiRecommendation.recommendedAction}</div>
                    <div style={{ fontSize: '12px', color: 'var(--text-muted)', lineHeight: '1.5' }}>{aiRecommendation.reasoning}</div>
                  </div>

                  {aiRecommendation.suggestedProducts && aiRecommendation.suggestedProducts.length > 0 && (
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginBottom: '16px' }}>
                      {aiRecommendation.suggestedProducts.map(product => (
                        <span key={product} className="product-tag" style={{ padding: '4px 10px', fontSize: '12px', display: 'inline-flex', alignItems: 'center', gap: '4px', backgroundColor: '#F8FAFC', border: '1px solid #E2E8F0', borderRadius: '100px', color: '#334155' }}>
                          <CheckCircle2 size={14} color="var(--mandiri-blue)" />
                          {product}
                        </span>
                      ))}
                    </div>
                  )}

                  <button
                    className="btn-secondary"
                    style={{ width: '100%', padding: '8px', fontSize: '13px', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '6px' }}
                    onClick={handleGenerateRecommendation}
                  >
                    <Sparkles size={14} /> Regenerate
                  </button>
                </div>
              )}
            </div>

            {/* Bottom Buttons */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <button 
                className="btn-secondary"
                style={{ padding: '8px 12px', fontSize: '13px', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '6px' }}
                onClick={() => onNavigate('pipeline')}
              >
                <Navigation size={16} /> Open Pipeline
              </button>
              <button 
                className="btn-secondary"
                style={{ padding: '8px 12px', fontSize: '13px', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '6px' }}
                onClick={() => onNavigate('ecosystem')}
              >
                <Map size={16} /> Back to Ecosystem Map
              </button>
            </div>
          </div>
          
        </div>
      </div>

      {/* Add Activity Modal */}
      {isModalOpen && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
          <div style={{ backgroundColor: 'white', borderRadius: '12px', padding: '24px', width: '400px', maxWidth: '90%', boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)' }}>
            <h3 style={{ margin: '0 0 16px 0', fontSize: '18px', fontWeight: '600', color: 'var(--text-color)' }}>{newActivity.id ? 'Edit Activity' : 'Add New Activity'}</h3>
            
            <div style={{ marginBottom: '12px' }}>
              <label style={{ display: 'block', marginBottom: '6px', fontSize: '13px', fontWeight: '500', color: 'var(--text-color)' }}>Date</label>
              <input type="date" className="search-input" style={{ width: '100%', backgroundColor: 'var(--background-color)', padding: '8px 12px', border: '1px solid var(--border-color)', borderRadius: '6px' }} value={newActivity.date} onChange={e => setNewActivity({...newActivity, date: e.target.value})} />
            </div>

            <div style={{ marginBottom: '12px' }}>
              <label style={{ display: 'block', marginBottom: '6px', fontSize: '13px', fontWeight: '500', color: 'var(--text-color)' }}>Activity Type</label>
              <select className="search-input" style={{ width: '100%', backgroundColor: 'var(--background-color)', padding: '8px 12px', border: '1px solid var(--border-color)', borderRadius: '6px' }} value={newActivity.activityType} onChange={e => setNewActivity({...newActivity, activityType: e.target.value})}>
                {ACTIVITY_TYPES.map(type => <option key={type} value={type}>{type}</option>)}
              </select>
            </div>

            <div style={{ marginBottom: '12px' }}>
              <label style={{ display: 'block', marginBottom: '6px', fontSize: '13px', fontWeight: '500', color: 'var(--text-color)' }}>Description</label>
              <textarea className="textarea-field" style={{ minHeight: '80px', backgroundColor: 'var(--background-color)', padding: '8px 12px', border: '1px solid var(--border-color)', borderRadius: '6px', width: '100%', resize: 'vertical' }} placeholder="Notes from meeting, next steps..." value={newActivity.description} onChange={e => setNewActivity({...newActivity, description: e.target.value})}></textarea>
            </div>

            <div style={{ marginBottom: '24px' }}>
              <label style={{ display: 'block', marginBottom: '6px', fontSize: '13px', fontWeight: '500', color: 'var(--text-color)' }}>Performed By (RM Name)</label>
              <input type="text" className="search-input" style={{ width: '100%', backgroundColor: 'var(--background-color)', padding: '8px 12px', border: '1px solid var(--border-color)', borderRadius: '6px' }} placeholder="RM Name" value={newActivity.performedBy} onChange={e => setNewActivity({...newActivity, performedBy: e.target.value})} />
            </div>

            <div style={{ marginBottom: '24px' }}>
              <label style={{ display: 'block', marginBottom: '6px', fontSize: '13px', fontWeight: '500', color: 'var(--text-color)' }}>Activity Status</label>
              <select className="search-input" style={{ width: '100%', backgroundColor: 'var(--background-color)', padding: '8px 12px', border: '1px solid var(--border-color)', borderRadius: '6px' }} value={newActivity.status} onChange={e => setNewActivity({...newActivity, status: e.target.value})}>
                <option value="In Progress">In Progress</option>
                <option value="Completed">Completed</option>
              </select>
            </div>

            <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
              <button className="btn-secondary" onClick={() => {
                setIsModalOpen(false);
                setNewActivity({ 
                  date: new Date().toISOString().split('T')[0], 
                  activityType: 'Initial Visit', 
                  description: '', 
                  performedBy: data.assignedRM || '',
                  status: 'Completed'
                });
              }}>Cancel</button>
              <button className="btn-primary" onClick={handleAddActivity} disabled={!newActivity.description || !newActivity.performedBy}>Save Activity</button>
            </div>
          </div>
        </div>
      )}

      {/* Activity Completed Modal */}
      {isCompletedModalOpen && completedActivityData && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
          <div style={{ backgroundColor: 'white', borderRadius: '12px', padding: '24px', width: '400px', maxWidth: '90%', boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)', textAlign: 'center' }}>
            <div style={{ width: '48px', height: '48px', borderRadius: '50%', backgroundColor: 'var(--status-success)', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px' }}>
              <CheckCircle2 size={24} />
            </div>
            <h3 style={{ margin: '0 0 8px 0', fontSize: '18px', fontWeight: '600', color: 'var(--text-color)' }}>Activity Completed</h3>
            <p style={{ margin: '0 0 16px 0', fontSize: '14px', color: 'var(--text-muted)' }}>The activity has been successfully recorded.</p>
            
            <div style={{ backgroundColor: 'var(--background-color)', border: '1px solid var(--border-color)', borderRadius: '8px', padding: '16px', marginBottom: '24px', textAlign: 'left' }}>
              <div style={{ fontWeight: '500', color: 'var(--text-color)' }}>{completedActivityData.activityType}</div>
              <div style={{ fontSize: '13px', color: 'var(--text-muted)' }}>{new Date(completedActivityData.date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}</div>
            </div>

            <p style={{ margin: '0 0 24px 0', fontSize: '14px', color: 'var(--text-color)', fontWeight: '500' }}>Would you like to create the next activity for this opportunity?</p>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <button 
                className="btn-primary" 
                style={{ width: '100%', padding: '10px' }} 
                onClick={() => {
                  setIsCompletedModalOpen(false);
                  setIsModalOpen(true);
                }}
              >
                Add New Activity
              </button>
              <button 
                className="btn-secondary" 
                style={{ width: '100%', padding: '10px' }} 
                onClick={() => setIsCompletedModalOpen(false)}
              >
                Maybe Later
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Close Opportunity Modal */}
      {isCloseModalOpen && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
          <div style={{ backgroundColor: 'white', borderRadius: '12px', padding: '24px', width: '400px', maxWidth: '90%', boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)' }}>
            <h3 style={{ margin: '0 0 16px 0', fontSize: '18px', fontWeight: '600', color: 'var(--text-color)' }}>Close Opportunity</h3>
            
            <div style={{ marginBottom: '12px' }}>
              <label style={{ display: 'block', marginBottom: '6px', fontSize: '13px', fontWeight: '500', color: 'var(--text-color)' }}>Reason for Loss *</label>
              <select className="search-input" style={{ width: '100%', backgroundColor: 'var(--background-color)', padding: '8px 12px', border: '1px solid var(--border-color)', borderRadius: '6px' }} value={closeForm.reason} onChange={e => setCloseForm({...closeForm, reason: e.target.value})}>
                <option value="Selected Another Bank">Selected Another Bank</option>
                <option value="No Budget">No Budget</option>
                <option value="No Business Need">No Business Need</option>
                <option value="No Response">No Response</option>
                <option value="Internal Decision">Internal Decision</option>
                <option value="Other">Other</option>
              </select>
            </div>

            <div style={{ marginBottom: '24px' }}>
              <label style={{ display: 'block', marginBottom: '6px', fontSize: '13px', fontWeight: '500', color: 'var(--text-color)' }}>Additional Notes</label>
              <textarea className="textarea-field" style={{ minHeight: '80px', backgroundColor: 'var(--background-color)', padding: '8px 12px', border: '1px solid var(--border-color)', borderRadius: '6px', width: '100%', resize: 'vertical' }} placeholder="Optional notes..." value={closeForm.notes} onChange={e => setCloseForm({...closeForm, notes: e.target.value})}></textarea>
            </div>

            <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
              <button className="btn-secondary" onClick={() => {
                setIsCloseModalOpen(false);
                setCloseForm({ reason: 'Selected Another Bank', notes: '' });
              }}>Cancel</button>
              <button className="btn-primary" onClick={handleConfirmClose}>Save</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default OpportunityDetail;
