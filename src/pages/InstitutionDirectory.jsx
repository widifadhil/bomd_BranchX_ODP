import React, { useState, useMemo } from 'react';
import { Search, ChevronUp, ChevronDown, ChevronLeft, ChevronRight, Plus } from 'lucide-react';
import AddOpportunityModal from '../components/AddOpportunityModal';

const CATEGORIES = ['All', 'Government', 'Corporate', 'Education', 'Hospitality', 'Merchant', 'SME', 'BUMN'];
const ITEMS_PER_PAGE = 7;

const InstitutionDirectory = ({ opportunities, setOpportunities, onNavigate }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [showSuccessToast, setShowSuccessToast] = useState(false);

  const handleSaveOpportunity = (newOpp) => {
    setOpportunities(prev => [newOpp, ...prev]);
    setIsAddModalOpen(false);
    setShowSuccessToast(true);
    setTimeout(() => setShowSuccessToast(false), 3000);
  };
  const [activeCategory, setActiveCategory] = useState('All');
  const [sortConfig, setSortConfig] = useState({ key: 'name', direction: 'asc' });
  const [currentPage, setCurrentPage] = useState(1);
  const [activeSource, setActiveSource] = useState('All');
  const [activeBusinessFocus, setActiveBusinessFocus] = useState('All');

  // Filter and Sort Logic
  const processedData = useMemo(() => {
    let filtered = opportunities.filter(item => {
      const matchesSearch = item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                            item.assignedRM.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesCategory = activeCategory === 'All' || item.category === activeCategory;
      const matchesSource = activeSource === 'All' || item.source === activeSource;
      const matchesBusinessFocus = activeBusinessFocus === 'All' || item.businessFocus?.includes(activeBusinessFocus);
      return matchesSearch && matchesCategory && matchesSource && matchesBusinessFocus;
    });

    if (sortConfig.key) {
      filtered.sort((a, b) => {
        if (a[sortConfig.key] < b[sortConfig.key]) {
          return sortConfig.direction === 'asc' ? -1 : 1;
        }
        if (a[sortConfig.key] > b[sortConfig.key]) {
          return sortConfig.direction === 'asc' ? 1 : -1;
        }
        return 0;
      });
    }

    return filtered;
  }, [opportunities, searchTerm, activeCategory, activeSource, activeBusinessFocus, sortConfig]);

  // Pagination Logic
  const totalPages = Math.ceil(processedData.length / ITEMS_PER_PAGE);
  const currentData = processedData.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE
  );

  const handleSort = (key) => {
    let direction = 'asc';
    if (sortConfig.key === key && sortConfig.direction === 'asc') {
      direction = 'desc';
    }
    setSortConfig({ key, direction });
  };

  const renderSortIcon = (key) => {
    if (sortConfig.key !== key) return <ChevronDown size={14} opacity={0.3} />;
    return sortConfig.direction === 'asc' ? <ChevronUp size={14} /> : <ChevronDown size={14} />;
  };

  const renderStatusBadge = (status) => {
    let className = 'status-badge ';
    if (status === 'Identified' || status === 'Approached') className += 'status-info';
    else if (status === 'Proposal Submitted' || status === 'Negotiation') className += 'status-warning';
    else className += 'status-active';
    
    return <span className={className}>{status}</span>;
  };

  return (
    <div className="page-content" style={{ padding: '0', display: 'flex', flexDirection: 'column' }}>
      <div style={{ padding: '24px 32px 16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h2 className="section-title" style={{ margin: 0, fontSize: '20px' }}>Institution Directory</h2>
        <button 
          className="btn-primary" 
          style={{ width: 'auto', padding: '10px 16px', display: 'flex', alignItems: 'center', gap: '8px', margin: 0 }}
          onClick={() => setIsAddModalOpen(true)}
        >
          <Plus size={16} /> Add Opportunity
        </button>
      </div>

      <div className="directory-container" style={{ padding: '0 32px 24px', flex: 1 }}>
        
        {/* Controls Section */}
        <div className="directory-controls">
          <div style={{ display: 'flex', gap: '16px', width: '100%', alignItems: 'center' }}>
            <div className="search-bar-container" style={{ flex: 1, margin: 0 }}>
              <Search className="search-icon" size={18} />
              <input 
                type="text" 
                className="search-input" 
                placeholder="Search institution name or RM..." 
                value={searchTerm}
                onChange={(e) => {
                  setSearchTerm(e.target.value);
                  setCurrentPage(1);
                }}
              />
            </div>
            
            <select 
              className="search-input" 
              style={{ width: '240px', backgroundColor: 'var(--surface-color)', border: '1px solid var(--border-color)', borderRadius: '8px', padding: '10px 16px', color: 'var(--text-color)', outline: 'none' }}
              value={activeSource}
              onChange={(e) => {
                setActiveSource(e.target.value);
                setCurrentPage(1);
              }}
            >
              <option value="All">All Sources</option>
              <option value="Existing Relationship">Existing Relationship</option>
              <option value="RM Mapping">RM Mapping</option>
              <option value="Referral">Referral</option>
              <option value="Ecosystem / Value Chain">Ecosystem / Value Chain</option>
            </select>

            <select 
              className="search-input" 
              style={{ width: '200px', backgroundColor: 'var(--surface-color)', border: '1px solid var(--border-color)', borderRadius: '8px', padding: '10px 16px', color: 'var(--text-color)', outline: 'none' }}
              value={activeBusinessFocus}
              onChange={(e) => {
                setActiveBusinessFocus(e.target.value);
                setCurrentPage(1);
              }}
            >
              <option value="All">All Business Focus</option>
              {['Payroll', 'CASA', 'Giro', 'QRIS', "Livin'", 'Merchant', 'KSM', 'KPR', 'KKB', 'SME Lending', 'Wealth Management'].map(bf => (
                <option key={bf} value={bf}>{bf}</option>
              ))}
            </select>
          </div>
          
          <div className="filter-chips">
            {CATEGORIES.map(cat => (
              <button 
                key={cat} 
                className={`chip ${activeCategory === cat ? 'active' : ''}`}
                onClick={() => {
                  setActiveCategory(cat);
                  setCurrentPage(1);
                }}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Data Table */}
        <div className="table-container">
          <div className="table-wrapper">
            <table className="directory-table">
              <thead>
                <tr>
                  <th onClick={() => handleSort('name')} style={{ width: '30%' }}>
                    <div className="th-content">Institution Name {renderSortIcon('name')}</div>
                  </th>
                  <th onClick={() => handleSort('category')}>
                    <div className="th-content">Category {renderSortIcon('category')}</div>
                  </th>
                  <th onClick={() => handleSort('source')}>
                    <div className="th-content">Source {renderSortIcon('source')}</div>
                  </th>
                  <th>
                    <div className="th-content">Business Focus</div>
                  </th>
                  <th onClick={() => handleSort('assignedRM')}>
                    <div className="th-content">Assigned RM {renderSortIcon('assignedRM')}</div>
                  </th>
                  <th onClick={() => handleSort('status')}>
                    <div className="th-content">Pipeline Status {renderSortIcon('status')}</div>
                  </th>
                </tr>
              </thead>
              <tbody>
                {currentData.length > 0 ? (
                  currentData.map((row) => (
                    <tr key={row.id} className="table-row" onClick={() => onNavigate('opportunity', row.id)}>
                      <td className="inst-name">{row.name}</td>
                      <td>{row.category}</td>
                      <td><span style={{ fontSize: '13px', color: 'var(--text-muted)' }}>{row.source}</span></td>
                      <td>
                        <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                          {row.businessFocus.map(prod => (
                            <span key={prod} className="product-tag" style={{ backgroundColor: 'var(--surface-color)', border: '1px solid var(--border-color)' }}>{prod}</span>
                          ))}
                        </div>
                      </td>
                      <td>{row.assignedRM}</td>
                      <td>{renderStatusBadge(row.status)}</td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="5" style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)' }}>
                      No institutions found matching your search.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          <div className="pagination">
            <span className="page-info">
              Showing {currentData.length > 0 ? (currentPage - 1) * ITEMS_PER_PAGE + 1 : 0} to {Math.min(currentPage * ITEMS_PER_PAGE, processedData.length)} of {processedData.length} entries
            </span>
            <div className="page-controls">
              <button 
                className="page-btn" 
                onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                disabled={currentPage === 1 || processedData.length === 0}
              >
                <ChevronLeft size={16} /> Prev
              </button>
              <button 
                className="page-btn" 
                onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                disabled={currentPage === totalPages || processedData.length === 0}
              >
                Next <ChevronRight size={16} />
              </button>
            </div>
          </div>
        </div>

      </div>

      <AddOpportunityModal 
        isOpen={isAddModalOpen} 
        onClose={() => setIsAddModalOpen(false)} 
        onSave={handleSaveOpportunity} 
      />

      {showSuccessToast && (
        <div style={{
          position: 'fixed',
          bottom: '24px',
          right: '24px',
          backgroundColor: 'var(--status-success)',
          color: 'white',
          padding: '12px 24px',
          borderRadius: '8px',
          boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          zIndex: 9999,
          fontWeight: '500'
        }}>
          Opportunity successfully added!
        </div>
      )}
    </div>
  );
};

export default InstitutionDirectory;
