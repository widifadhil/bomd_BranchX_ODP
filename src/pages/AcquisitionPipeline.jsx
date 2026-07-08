import React, { useState } from 'react';
import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd';
import { UserCircle, MoreHorizontal, AlertTriangle } from 'lucide-react';
import { getFollowUpStatus, getFollowUpColor } from '../utils/followUp';

const COLUMN_DEFS = [
  { id: 'Identified', title: 'Identified' },
  { id: 'Approached', title: 'Approached' },
  { id: 'Proposal Submitted', title: 'Proposal Submitted' },
  { id: 'Negotiation', title: 'Negotiation' },
  { id: 'Active', title: 'Active' },
  { id: 'Closed Lost', title: 'Closed Lost' }
];

const AcquisitionPipeline = ({ opportunities, setOpportunities, onNavigate }) => {
  const [isCloseModalOpen, setIsCloseModalOpen] = useState(false);
  const [pendingDrop, setPendingDrop] = useState(null);
  const [closeForm, setCloseForm] = useState({ reason: 'Selected Another Bank', notes: '' });

  const onDragEnd = (result) => {
    const { destination, source, draggableId } = result;

    if (!destination) return;
    if (
      destination.droppableId === source.droppableId &&
      destination.index === source.index
    ) {
      return;
    }

    const draggedItem = opportunities.find(o => o.id === draggableId);
    if (!draggedItem) return;

    let newOpps = opportunities.filter(o => o.id !== draggableId);
    const updatedItem = { ...draggedItem, status: destination.droppableId };

    const destItems = newOpps.filter(o => o.status === destination.droppableId);
    if (destination.index >= destItems.length) {
      newOpps.push(updatedItem);
    } else {
      const itemAtDest = destItems[destination.index];
      const mainArrayIndex = newOpps.findIndex(o => o.id === itemAtDest.id);
      newOpps.splice(mainArrayIndex, 0, updatedItem);
    }

    if (destination.droppableId === 'Closed Lost' && source.droppableId !== 'Closed Lost') {
      setPendingDrop({ newOpps, draggableId });
      setIsCloseModalOpen(true);
      return;
    }

    setOpportunities(newOpps);
  };

  const handleConfirmClose = () => {
    if (!pendingDrop) return;
    
    const { newOpps, draggableId } = pendingDrop;
    const finalOpps = newOpps.map(o => {
      if (o.id === draggableId) {
        return { ...o, lossReason: closeForm.reason, lossNotes: closeForm.notes };
      }
      return o;
    });

    setOpportunities(finalOpps);
    setIsCloseModalOpen(false);
    setPendingDrop(null);
    setCloseForm({ reason: 'Selected Another Bank', notes: '' });
  };

  const totalOpportunities = opportunities.length;
  const activeOpportunities = opportunities.filter(o => o.status === 'Active').length;
  const negotiationOpportunities = opportunities.filter(o => o.status === 'Negotiation').length;

  return (
    <div className="page-content" style={{ padding: '0', display: 'flex', flexDirection: 'column' }}>
      <div style={{ padding: '24px 32px 16px' }}>
        <h2 className="section-title" style={{ margin: 0, fontSize: '20px' }}>Acquisition Pipeline</h2>
      </div>

      <div style={{ padding: '0 32px 24px', flex: 1, display: 'flex', flexDirection: 'column' }}>
        
        {/* Pipeline Statistics */}
        <div className="pipeline-stats">
          <div className="stat-card">
            <span className="stat-title">Total Opportunities</span>
            <span className="stat-value">{totalOpportunities}</span>
          </div>
          <div className="stat-card">
            <span className="stat-title">In Negotiation</span>
            <span className="stat-value" style={{ color: '#F97316' }}>{negotiationOpportunities}</span>
          </div>
          <div className="stat-card">
            <span className="stat-title">Active (Won)</span>
            <span className="stat-value" style={{ color: '#10B981' }}>{activeOpportunities}</span>
          </div>
        </div>

        {/* Kanban Board */}
        <DragDropContext onDragEnd={onDragEnd}>
          <div className="board-container">
            {COLUMN_DEFS.map((column) => {
              const tasks = opportunities.filter(o => o.status === column.id);

              return (
                <div key={column.id} className="board-column">
                  <div className="column-header">
                    <span>{column.title}</span>
                    <span className="column-badge">{tasks.length}</span>
                  </div>
                  
                  <Droppable droppableId={column.id}>
                    {(provided, snapshot) => (
                      <div
                        className="task-list"
                        ref={provided.innerRef}
                        {...provided.droppableProps}
                        style={{
                          backgroundColor: snapshot.isDraggingOver ? '#E2E8F0' : 'transparent',
                          transition: 'background-color 0.2s ease',
                        }}
                      >
                        {tasks.map((task, index) => {
                          const followUp = getFollowUpStatus(task);
                          const showWarning = followUp.status !== 'Active';
                          
                          return (
                            <Draggable key={task.id} draggableId={task.id} index={index}>
                              {(provided, snapshot) => (
                                <div
                                  className="task-card"
                                  ref={provided.innerRef}
                                  {...provided.draggableProps}
                                  {...provided.dragHandleProps}
                                  onClick={() => onNavigate('opportunity', task.id)}
                                  style={{
                                    ...provided.draggableProps.style,
                                    transform: snapshot.isDragging ? provided.draggableProps.style.transform : 'translate(0px, 0px)',
                                  }}
                                >
                                  <div>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                                      <span className="task-category">{task.category}</span>
                                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                        {showWarning && <AlertTriangle size={16} color={getFollowUpColor(followUp.status)} title={`${followUp.days} days stagnant`} />}
                                        <MoreHorizontal size={16} color="var(--text-muted)" />
                                      </div>
                                    </div>
                                    <h4 className="task-title">{task.name}</h4>
                                  </div>
                                
                                <div className="task-products">
                                  {task.businessFocus.map(product => (
                                    <span key={product} className="product-tag">{product}</span>
                                  ))}
                                </div>
                                
                                <div className="task-footer">
                                  <span className="task-rm">
                                    <UserCircle size={14} />
                                    {task.assignedRM}
                                  </span>
                                </div>
                              </div>
                              )}
                            </Draggable>
                          );
                        })}
                        {provided.placeholder}
                      </div>
                    )}
                  </Droppable>
                </div>
              );
            })}
          </div>
        </DragDropContext>
      </div>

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
                setPendingDrop(null);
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

export default AcquisitionPipeline;
