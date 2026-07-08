import React, { useState, useEffect } from 'react';
import { X, MapPin, Briefcase, UserCircle, AlignLeft, CheckCircle2, Loader2 } from 'lucide-react';
import { MapContainer, TileLayer, Marker, useMapEvents, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

const CATEGORIES = ['Government', 'BUMN', 'Corporate', 'Education', 'Hospitality', 'Merchant', 'SME'];
const SOURCES = ['Existing Relationship', 'RM Mapping', 'Referral', 'Ecosystem / Value Chain'];
const RMS = ['Sarah Maharani', 'Ahmad Fauzi', 'Dimas Pratama', 'Rizki Hidayat'];

const BUSINESS_FOCUS_GROUPS = {
  'Funding': ['CASA', 'Giro'],
  'Transaction': ['Payroll', 'QRIS', 'Livin\'', 'Merchant'],
  'Lending': ['KSM', 'KPR', 'KKB', 'SME Lending'],
  'Investment': ['Wealth Management']
};

const defaultPinIcon = L.divIcon({
  className: 'custom-pin',
  html: `<div style="background-color: #3B82F6; width: 24px; height: 24px; border-radius: 50% 50% 50% 0; transform: rotate(-45deg); border: 2px solid white; box-shadow: 0 2px 4px rgba(0,0,0,0.3);"></div>`,
  iconSize: [24, 24],
  iconAnchor: [12, 24]
});

const LocationPickerMap = ({ position, setPosition }) => {
  const map = useMap();

  useEffect(() => {
    if (position && position.lat && position.lng) {
      const currentCenter = map.getCenter();
      if (Math.abs(currentCenter.lat - position.lat) > 0.0001 || Math.abs(currentCenter.lng - position.lng) > 0.0001) {
        map.flyTo([position.lat, position.lng], 15);
      }
    }
  }, [position, map]);

  useMapEvents({
    click(e) {
      setPosition({ lat: e.latlng.lat, lng: e.latlng.lng });
    },
  });

  return position ? <Marker position={[position.lat, position.lng]} icon={defaultPinIcon} /> : null;
};

const AddOpportunityModal = ({ isOpen, onClose, onSave, initialData }) => {
  const [formData, setFormData] = useState({
    name: '',
    category: '',
    address: '',
    latitude: '',
    longitude: '',
    contactName: '',
    contactRole: '',
    source: '',
    assignedRM: '',
    businessFocus: [],
    notes: ''
  });

  const [errors, setErrors] = useState({});
  const [isGeocoding, setIsGeocoding] = useState(false);
  const [geocodeStatus, setGeocodeStatus] = useState('idle'); // 'idle' | 'success' | 'error' | 'manual'

  useEffect(() => {
    if (isOpen) {
      if (initialData) {
        setFormData({
          name: initialData.name || '',
          category: initialData.category || '',
          address: initialData.address || '',
          latitude: initialData.coordinates?.lat || '',
          longitude: initialData.coordinates?.lng || '',
          contactName: '',
          contactRole: '',
          source: initialData.source || 'RM Mapping',
          assignedRM: '',
          businessFocus: initialData.businessFocus || [],
          notes: ''
        });
        if (initialData.coordinates?.lat && initialData.coordinates?.lng) {
          setGeocodeStatus('manual');
        } else {
          setGeocodeStatus('idle');
        }
      } else {
        setFormData({
          name: '',
          category: '',
          address: '',
          latitude: '',
          longitude: '',
          contactName: '',
          contactRole: '',
          source: '',
          assignedRM: '',
          businessFocus: [],
          notes: ''
        });
        setGeocodeStatus('idle');
      }
      setErrors({});
      setIsGeocoding(false);
    }
  }, [isOpen, initialData]);

  if (!isOpen) return null;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    // Clear error on typing
    if (errors[name]) setErrors(prev => ({ ...prev, [name]: '' }));
  };

  const toggleBusinessFocus = (focus) => {
    setFormData(prev => {
      const current = prev.businessFocus;
      const updated = current.includes(focus) 
        ? current.filter(f => f !== focus)
        : [...current, focus];
      
      if (errors.businessFocus && updated.length > 0) {
        setErrors(errs => ({ ...errs, businessFocus: '' }));
      }
      return { ...prev, businessFocus: updated };
    });
  };

  const validate = () => {
    const newErrors = {};
    if (!formData.name.trim()) newErrors.name = 'Institution name is required';
    if (!formData.category) newErrors.category = 'Category is required';
    if (!formData.address.trim()) newErrors.address = 'Address is required';
    
    if (!formData.latitude || !formData.longitude) {
      newErrors.coordinates = 'Please select a location on the map.';
    }
    
    if (!formData.source) newErrors.source = 'Source is required';
    if (!formData.assignedRM) newErrors.assignedRM = 'Assigned RM is required';
    
    if (formData.businessFocus.length === 0) newErrors.businessFocus = 'Select at least one business focus';

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;

    // Generate ID
    const slugifiedName = formData.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '');
    const randomSuffix = Math.floor(1000 + Math.random() * 9000);
    const newId = `${slugifiedName}-${randomSuffix}`;

    // Construct Activity Log
    const today = new Date().toISOString().split('T')[0];
    const initialActivity = {
      id: 1,
      date: today,
      activityType: "Initial Mapping",
      description: formData.notes.trim() ? formData.notes.trim() : "Opportunity created and added to BOMD",
      performedBy: formData.assignedRM
    };

    // Construct Opportunity Object
    const newOpportunity = {
      id: newId,
      name: formData.name.trim(),
      category: formData.category,
      address: formData.address.trim(),
      coordinates: [Number(formData.latitude), Number(formData.longitude)],
      contactPerson: {
        name: formData.contactName.trim() || undefined,
        role: formData.contactRole.trim() || undefined,
        phone: undefined
      },
      assignedRM: formData.assignedRM,
      source: formData.source,
      businessFocus: formData.businessFocus,
      status: "Identified",
      nextAction: null,
      activityLog: [initialActivity]
    };

    onSave(newOpportunity);
  };

  const handleAddressBlur = async () => {
    const address = formData.address.trim();
    if (!address) return;

    setIsGeocoding(true);
    setGeocodeStatus('idle');
    try {
      const response = await fetch(`https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(address)}&format=json&limit=1`, {
        headers: {
          'Accept-Language': 'id'
        }
      });
      const data = await response.json();
      
      if (data && data.length > 0) {
        const { lat, lon } = data[0];
        setFormData(prev => ({ ...prev, latitude: parseFloat(lat), longitude: parseFloat(lon) }));
        setErrors(prev => ({ ...prev, coordinates: '' }));
        setGeocodeStatus('success');
      } else {
        setGeocodeStatus('error');
      }
    } catch (error) {
      console.error('Geocoding error:', error);
      setGeocodeStatus('error');
    } finally {
      setIsGeocoding(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-container" onClick={e => e.stopPropagation()}>
        
        <div className="modal-header">
          <h2 className="modal-title">Add New Opportunity</h2>
          <button className="modal-close-btn" onClick={onClose}>
            <X size={20} />
          </button>
        </div>

        <div className="modal-body">
          <form id="add-opportunity-form" onSubmit={handleSubmit}>
            
            {/* SECTION 1: Institution Information */}
            <div className="form-section">
              <h3 className="form-section-title">
                <MapPin size={16} /> Institution Information
              </h3>
              
              <div className="form-grid">
                <div className="form-group full-width">
                  <label className="form-label">Institution Name *</label>
                  <input 
                    type="text" 
                    name="name" 
                    className={`form-input ${errors.name ? 'error' : ''}`} 
                    value={formData.name} 
                    onChange={handleChange}
                    placeholder="e.g. PT KAI (Persero)"
                  />
                  {errors.name && <span className="error-text">{errors.name}</span>}
                </div>

                <div className="form-group">
                  <label className="form-label">Category *</label>
                  <select 
                    name="category" 
                    className={`form-select ${errors.category ? 'error' : ''}`}
                    value={formData.category}
                    onChange={handleChange}
                  >
                    <option value="">Select Category</option>
                    {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                  {errors.category && <span className="error-text">{errors.category}</span>}
                </div>

                <div className="form-group">
                  <label className="form-label">Source *</label>
                  <select 
                    name="source" 
                    className={`form-select ${errors.source ? 'error' : ''}`}
                    value={formData.source}
                    onChange={handleChange}
                  >
                    <option value="">Select Source</option>
                    {SOURCES.map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                  {errors.source && <span className="error-text">{errors.source}</span>}
                </div>

                <div className="form-group full-width">
                  <label className="form-label">Address *</label>
                  <div style={{ position: 'relative' }}>
                    <input 
                      type="text" 
                      name="address" 
                      className={`form-input ${errors.address ? 'error' : ''}`} 
                      style={{ width: '100%', paddingRight: isGeocoding ? '36px' : '12px' }}
                      value={formData.address} 
                      onChange={handleChange}
                      onBlur={handleAddressBlur}
                      placeholder="e.g. Jl. Merdeka No. 1, Jakarta Pusat"
                    />
                    {isGeocoding && (
                      <Loader2 size={16} className="text-muted" style={{ position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)', animation: 'spin 1s linear infinite' }} />
                    )}
                  </div>
                  {errors.address && <span className="error-text">{errors.address}</span>}
                </div>

                <div className="form-group full-width">
                  <label className="form-label" style={{ display: 'flex', justifyContent: 'space-between' }}>
                    Tentukan Lokasi di Peta *
                    {formData.latitude && (
                      <span 
                        style={{ fontSize: '12px', fontWeight: 'normal', color: 'var(--mandiri-blue)', cursor: 'pointer' }} 
                        onClick={() => setFormData(p => ({ ...p, latitude: '', longitude: '' }))}
                      >
                        Reset
                      </span>
                    )}
                  </label>
                  <div style={{ 
                    height: '250px', 
                    width: '100%', 
                    borderRadius: '6px', 
                    overflow: 'hidden', 
                    border: `1px solid ${errors.coordinates ? 'var(--status-warning)' : 'var(--border-color)'}`,
                    zIndex: 0 
                  }}>
                    <MapContainer center={[-6.1754, 106.8272]} zoom={14} style={{ height: '100%', width: '100%', zIndex: 1 }}>
                      <TileLayer url="https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png" />
                      <LocationPickerMap 
                        position={formData.latitude ? { lat: formData.latitude, lng: formData.longitude } : null} 
                        setPosition={(pos) => {
                          setFormData(p => ({ ...p, latitude: pos.lat, longitude: pos.lng }));
                          setErrors(p => ({ ...p, coordinates: '' }));
                          setGeocodeStatus('manual');
                        }} 
                      />
                    </MapContainer>
                  </div>
                  
                  {/* Status Helper Text */}
                  {geocodeStatus === 'success' && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '13px', color: 'var(--status-success)', marginTop: '4px' }}>
                      <CheckCircle2 size={14} /> 📍 Location detected automatically. Adjust if needed.
                    </div>
                  )}
                  {geocodeStatus === 'error' && (
                    <div style={{ fontSize: '13px', color: 'var(--status-warning)', marginTop: '4px' }}>
                      Location could not be detected automatically. Please select the location manually on the map.
                    </div>
                  )}
                  {geocodeStatus === 'manual' && formData.latitude && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '13px', color: 'var(--status-success)', marginTop: '4px' }}>
                      <CheckCircle2 size={14} /> 📍 Lokasi dipilih
                    </div>
                  )}
                  {geocodeStatus === 'idle' && !formData.latitude && (
                    <div className="form-hint">Klik di mana saja pada peta untuk menempatkan pin.</div>
                  )}
                  
                  {errors.coordinates && <span className="error-text">{errors.coordinates}</span>}
                </div>

                <div className="form-group">
                  <label className="form-label">Contact Person Name</label>
                  <input 
                    type="text" 
                    name="contactName" 
                    className="form-input" 
                    value={formData.contactName} 
                    onChange={handleChange}
                    placeholder="e.g. Budi Santoso"
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Contact Person Role</label>
                  <input 
                    type="text" 
                    name="contactRole" 
                    className="form-input" 
                    value={formData.contactRole} 
                    onChange={handleChange}
                    placeholder="e.g. Direktur Keuangan"
                  />
                </div>

                <div className="form-group full-width">
                  <label className="form-label">Assigned RM *</label>
                  <select 
                    name="assignedRM" 
                    className={`form-select ${errors.assignedRM ? 'error' : ''}`}
                    value={formData.assignedRM}
                    onChange={handleChange}
                  >
                    <option value="">Select Relationship Manager</option>
                    {RMS.map(rm => <option key={rm} value={rm}>{rm}</option>)}
                  </select>
                  {errors.assignedRM && <span className="error-text">{errors.assignedRM}</span>}
                </div>

              </div>
            </div>

            <hr className="modal-divider" />

            {/* SECTION 2: Business Focus */}
            <div className="form-section">
              <h3 className="form-section-title" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Briefcase size={16} /> Business Focus *
                </span>
                {errors.businessFocus && <span className="error-text" style={{ fontSize: '12px', marginTop: 0 }}>{errors.businessFocus}</span>}
              </h3>
              
              <div className="business-focus-grid">
                {Object.entries(BUSINESS_FOCUS_GROUPS).map(([group, products]) => (
                  <div key={group} className="focus-group">
                    <h4 className="focus-group-title">{group}</h4>
                    <div className="focus-chips">
                      {products.map(product => {
                        const isSelected = formData.businessFocus.includes(product);
                        return (
                          <div 
                            key={product} 
                            className={`focus-chip ${isSelected ? 'selected' : ''}`}
                            onClick={() => toggleBusinessFocus(product)}
                          >
                            {isSelected && <CheckCircle2 size={14} />}
                            {product}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <hr className="modal-divider" />

            {/* SECTION 3: Opportunity Notes */}
            <div className="form-section">
              <h3 className="form-section-title">
                <AlignLeft size={16} /> Initial Notes / Observation
              </h3>
              
              <div className="form-group full-width" style={{ margin: 0 }}>
                <textarea 
                  name="notes"
                  className="form-textarea"
                  placeholder="Add any initial observation, field mapping details, or referral context..."
                  value={formData.notes}
                  onChange={handleChange}
                ></textarea>
                <p className="form-hint">This will be saved as the first entry in the Activity Log.</p>
              </div>
            </div>

          </form>
        </div>

        <div className="modal-footer">
          <button type="button" className="btn-secondary" onClick={onClose} style={{ width: 'auto', marginBottom: 0 }}>
            Cancel
          </button>
          <button type="submit" form="add-opportunity-form" className="btn-primary" style={{ width: 'auto', paddingLeft: '32px', paddingRight: '32px' }}>
            Save Opportunity
          </button>
        </div>

      </div>
    </div>
  );
};

export default AddOpportunityModal;
