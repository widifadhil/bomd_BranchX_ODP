import React, { useState, useMemo } from 'react';
import { Search, ChevronDown, ChevronUp, Plus, MapPin, Check, LayoutGrid, List, Info, Radar } from 'lucide-react';
import AddOpportunityModal from '../components/AddOpportunityModal';
import { publicData } from '../data/publicData';

const institutionCatalog = [
  // GOVERNMENT INSTITUTION
  { id: "cat-kemenbumn", name: "Kementerian BUMN RI", category: "Government Institution", address: "Jl. Medan Merdeka Selatan No.13, Gambir, Jakarta Pusat", coordinates: { lat: -6.1714, lng: 106.8269 }, businessFocus: ["Payroll","Giro","CASA"], pipelineStatus: "Not in Pipeline", opportunityInsight: "Potensi <strong>Payroll</strong> untuk pegawai yang masif, <strong>Giro</strong> operasional, dan peningkatan <strong>CASA</strong> dari transaksi rutin kementerian." },
  { id: "cat-kemenhub", name: "Kementerian Perhubungan RI", category: "Government Institution", address: "Jl. Medan Merdeka Barat No.8, Gambir, Jakarta Pusat", coordinates: { lat: -6.1703, lng: 106.8222 }, businessFocus: ["Payroll","Giro","CASA"], pipelineStatus: "Not in Pipeline", opportunityInsight: "Menargetkan <strong>Payroll</strong> staf kementerian dan pembukaan rekening <strong>Giro</strong> operasional." },
  { id: "cat-kemenkumham", name: "Kementerian Hukum & HAM RI", category: "Government Institution", address: "Jl. HR Rasuna Said Kav.6-7, Kuningan, Jakarta Selatan", coordinates: { lat: -6.2261, lng: 106.8310 }, businessFocus: ["Payroll","KSM","Giro"], pipelineStatus: "Not in Pipeline", opportunityInsight: "Potensi fasilitas kredit <strong>KSM</strong> dan layanan <strong>Payroll</strong> untuk para Pegawai Negeri Sipil." },
  { id: "cat-bpkp", name: "BPKP RI", category: "Government Institution", address: "Jl. Pramuka No.33, Matraman, Jakarta Timur", coordinates: { lat: -6.1932, lng: 106.8631 }, businessFocus: ["Payroll","Giro"], pipelineStatus: "Not in Pipeline", opportunityInsight: "Peluang untuk <strong>Giro</strong> operasional dan layanan <strong>Payroll</strong> karyawan." },
  { id: "cat-bps", name: "Badan Pusat Statistik (BPS) RI", category: "Government Institution", address: "Jl. Dr. Sutomo No.6-8, Senen, Jakarta Pusat", coordinates: { lat: -6.1756, lng: 106.8456 }, businessFocus: ["Payroll","Giro","CASA"], pipelineStatus: "Not in Pipeline", opportunityInsight: "Potensi akuisisi <strong>Payroll</strong> dan <strong>CASA</strong> dari anggota staf dan pegawai instansi." },
  { id: "cat-kemenag", name: "Kementerian Agama RI", category: "Government Institution", address: "Jl. Lapangan Banteng Barat No.3-4, Gambir, Jakarta Pusat", coordinates: { lat: -6.1697, lng: 106.8308 }, businessFocus: ["Payroll","KSM","CASA"], pipelineStatus: "Not in Pipeline", opportunityInsight: "Peluang untuk pinjaman <strong>KSM</strong> dan layanan perbankan <strong>Payroll</strong>." },
  { id: "cat-setneg", name: "Sekretariat Negara RI", category: "Government Institution", address: "Jl. Veteran No.18, Gambir, Jakarta Pusat", coordinates: { lat: -6.1688, lng: 106.8283 }, businessFocus: ["Payroll","Giro","Wealth Management"], pipelineStatus: "Not in Pipeline", opportunityInsight: "Potensi tinggi untuk layanan <strong>Wealth Management</strong> dan <strong>Payroll</strong> bagi pejabat sekretariat negara." },
  // BUMN
  { id: "cat-kai", name: "PT Kereta Api Indonesia (KAI)", category: "BUMN", address: "Jl. Perintis Kemerdekaan No.1, Gambir, Jakarta Pusat", coordinates: { lat: -6.1762, lng: 106.8303 }, businessFocus: ["Payroll","Giro","QRIS"], pipelineStatus: "Not in Pipeline", opportunityInsight: "Potensi implementasi <strong>QRIS</strong> di berbagai stasiun dan <strong>Payroll</strong> karyawan." },
  { id: "cat-pos", name: "PT Pos Indonesia", category: "BUMN", address: "Jl. Pos No.2, Pasar Baru, Sawah Besar, Jakarta Pusat", coordinates: { lat: -6.1588, lng: 106.8387 }, businessFocus: ["Payroll","QRIS","Merchant"], pipelineStatus: "Not in Pipeline", opportunityInsight: "Solusi <strong>Merchant</strong> dan <strong>QRIS</strong> untuk cabang kantor pos, ditambah layanan <strong>Payroll</strong>." },
  { id: "cat-pln", name: "PT PLN (Persero) Distribusi Jakarta", category: "BUMN", address: "Jl. M.I. Ridwan Rais No.1, Gambir, Jakarta Pusat", coordinates: { lat: -6.1721, lng: 106.8276 }, businessFocus: ["Payroll","Giro","CASA"], pipelineStatus: "Not in Pipeline", opportunityInsight: "<strong>Giro</strong> operasional dan <strong>Payroll</strong> untuk karyawan PLN regional." },
  { id: "cat-telkom", name: "PT Telkom Indonesia Witel Jakarta Pusat", category: "BUMN", address: "Jl. Kebon Sirih No.36, Menteng, Jakarta Pusat", coordinates: { lat: -6.1831, lng: 106.8302 }, businessFocus: ["Payroll","Giro","SME Lending"], pipelineStatus: "Not in Pipeline", opportunityInsight: "Penyediaan rekening <strong>Giro</strong> dan potensi kemitraan <strong>SME Lending</strong>." },
  // EDUCATIONAL INSTITUTION
  { id: "cat-ipb", name: "IPB University (Institut Pertanian Bogor)", category: "Educational Institution", address: "Jl. Raya Dramaga, Kampus IPB Dramaga, Bogor, Jawa Barat", coordinates: { lat: -6.5595, lng: 106.7245 }, businessFocus: ["Payroll","CASA","Livin'","Merchant"], pipelineStatus: "Not in Pipeline", isEcosystem: true, opportunityInsight: "IPB University memiliki ekosistem yang luas yang terdiri dari dosen, tenaga kependidikan, mahasiswa, organisasi mahasiswa, koperasi, merchant kampus, serta program pengabdian masyarakat melalui KKN.<br><br>Potensi yang dapat dikembangkan meliputi:<br><br>&bull; Payroll dosen dan tenaga kependidikan<br>&bull; Pertumbuhan CASA melalui akuisisi mahasiswa<br>&bull; Aktivasi Livin' pada ekosistem kampus<br>&bull; Akuisisi merchant dan QRIS pada kantin maupun tenant kampus<br>&bull; Kolaborasi dengan organisasi mahasiswa dan koperasi kampus<br>&bull; Perluasan inklusi keuangan melalui program KKN di berbagai wilayah" },
  { id: "cat-ubk", name: "Universitas Bung Karno", category: "Educational Institution", address: "Jl. Kimia No.20, Pegangsaan, Menteng, Jakarta Pusat", coordinates: { lat: -6.1954, lng: 106.8421 }, businessFocus: ["Payroll","CASA","Livin'"], pipelineStatus: "Not in Pipeline", opportunityInsight: "Potensi akuisisi <strong>Payroll</strong> untuk dosen dan staf, pertumbuhan <strong>CASA</strong> dari mahasiswa, serta aktivasi <strong>Livin'</strong> di dalam ekosistem kampus." },
  { id: "cat-yarsi", name: "Universitas YARSI", category: "Educational Institution", address: "Jl. Letjen Suprapto, Cempaka Putih, Jakarta Pusat", coordinates: { lat: -6.1612, lng: 106.8601 }, businessFocus: ["Payroll","CASA","Livin'","KSM"], pipelineStatus: "Not in Pipeline", opportunityInsight: "Potensi penyaluran fasilitas kredit <strong>KSM</strong> untuk dosen, <strong>CASA</strong> mahasiswa, dan adopsi <strong>Livin'</strong>." },
  { id: "cat-moestopo", name: "Universitas Prof. Dr. Moestopo", category: "Educational Institution", address: "Jl. Hang Lekir I No.8, Gelora, Tanah Abang, Jakarta Pusat", coordinates: { lat: -6.2101, lng: 106.8198 }, businessFocus: ["Payroll","CASA","Livin'"], pipelineStatus: "Not in Pipeline", opportunityInsight: "Tabungan pelajar (<strong>CASA</strong>) dan kampanye aktivasi <strong>Livin'</strong> di seluruh lingkungan kampus." },
  { id: "cat-sman1", name: "SMA Negeri 1 Jakarta", category: "Educational Institution", address: "Jl. Budi Utomo No.7, Gambir, Jakarta Pusat", coordinates: { lat: -6.1681, lng: 106.8347 }, businessFocus: ["Payroll","CASA"], pipelineStatus: "Not in Pipeline", opportunityInsight: "Potensi program tabungan siswa, layanan <strong>Payroll</strong> untuk guru, dan akuisisi <strong>CASA</strong>." },
  { id: "cat-sman68", name: "SMA Negeri 68 Jakarta", category: "Educational Institution", address: "Jl. Cempaka Putih Timur No.14, Cempaka Putih, Jakarta Pusat", coordinates: { lat: -6.1544, lng: 106.8598 }, businessFocus: ["Payroll","CASA"], pipelineStatus: "Not in Pipeline", opportunityInsight: "Rekening tabungan <strong>CASA</strong> pelajar dan layanan <strong>Payroll</strong> bagi pengajar." },
  // HOSPITAL
  { id: "cat-rsudtarakan", name: "RSUD Tarakan Jakarta", category: "Hospital", address: "Jl. Kyai Caringin No.7, Cideng, Gambir, Jakarta Pusat", coordinates: { lat: -6.1698, lng: 106.8178 }, businessFocus: ["Payroll","KSM","QRIS"], pipelineStatus: "Not in Pipeline", opportunityInsight: "Penyediaan <strong>QRIS</strong> untuk loket pembayaran dan fasilitas kredit <strong>KSM</strong> untuk staf medis." },
  { id: "cat-rspelni", name: "RS Pelni Jakarta", category: "Hospital", address: "Jl. Aipda KS Tubun No.92-94, Palmerah, Jakarta Barat", coordinates: { lat: -6.1984, lng: 106.7978 }, businessFocus: ["Payroll","KSM","CASA"], pipelineStatus: "Not in Pipeline", opportunityInsight: "Layanan <strong>Payroll</strong> staf dan akuisisi <strong>CASA</strong> dari para pekerja rumah sakit." },
  { id: "cat-klinikgambir", name: "Klinik Pratama Gambir", category: "Hospital", address: "Jl. Medan Merdeka Timur, Gambir, Jakarta Pusat", coordinates: { lat: -6.1744, lng: 106.8298 }, businessFocus: ["QRIS","Merchant"], pipelineStatus: "Not in Pipeline", opportunityInsight: "Layanan <strong>QRIS</strong> dan mesin <strong>Merchant</strong> untuk transaksi pembayaran rawat jalan klinik." },
  // HOTEL
  { id: "cat-borobudur", name: "Hotel Borobudur Jakarta", category: "Hotel", address: "Jl. Lapangan Banteng Selatan, Gambir, Jakarta Pusat", coordinates: { lat: -6.1703, lng: 106.8328 }, businessFocus: ["Giro","Merchant","QRIS"], pipelineStatus: "Not in Pipeline", opportunityInsight: "Potensi rekening <strong>Giro</strong> operasional, layanan mesin <strong>Merchant</strong>, dan adopsi <strong>QRIS</strong> di berbagai fasilitas hotel." },
  { id: "cat-grandhyatt", name: "Grand Hyatt Jakarta", category: "Hotel", address: "Jl. MH Thamrin No.28, Menteng, Jakarta Pusat", coordinates: { lat: -6.1935, lng: 106.8229 }, businessFocus: ["Giro","Merchant","QRIS"], pipelineStatus: "Not in Pipeline", opportunityInsight: "Layanan <strong>Merchant</strong> untuk restoran hotel dan <strong>Giro</strong> untuk transaksi operasional." },
  { id: "cat-millenium", name: "Millenium Hotel Sirih Jakarta", category: "Hotel", address: "Jl. Fachrudin No.3, Tanah Abang, Jakarta Pusat", coordinates: { lat: -6.1972, lng: 106.8201 }, businessFocus: ["Giro","Merchant","QRIS"], pipelineStatus: "Not in Pipeline", opportunityInsight: "Sistem pembayaran <strong>QRIS</strong> untuk pemesanan dan layanan <strong>Merchant</strong> untuk penyelenggaraan acara/event." },
  // MERCHANT CLUSTER
  { id: "cat-tanahAbang", name: "Pasar Tanah Abang Blok A", category: "Merchant Cluster", address: "Jl. KH Wahid Hasyim, Tanah Abang, Jakarta Pusat", coordinates: { lat: -6.1878, lng: 106.8121 }, businessFocus: ["QRIS","Merchant","KUM"], pipelineStatus: "Not in Pipeline", opportunityInsight: "Potensi masif untuk adopsi <strong>QRIS</strong> dan penyaluran <strong>KUM</strong> (Kredit Usaha Mikro) di kalangan pedagang grosir." },
  { id: "cat-pasarbaru", name: "Pasar Baru Trade Center", category: "Merchant Cluster", address: "Jl. Pintu Air, Sawah Besar, Jakarta Pusat", coordinates: { lat: -6.1601, lng: 106.8398 }, businessFocus: ["QRIS","Merchant","KUM"], pipelineStatus: "Not in Pipeline", opportunityInsight: "Penempatan mesin EDC <strong>Merchant</strong> dan pinjaman <strong>KUM</strong> untuk para pemilik toko ritel." },
  // SME CLUSTER
  { id: "cat-jonggol", name: "Kawasan UMKM Jonggol", category: "SME Cluster", address: "Kec. Jonggol, Kab. Bogor, Jawa Barat", coordinates: { lat: -6.5321, lng: 107.0612 }, businessFocus: ["QRIS","KUM","Merchant"], pipelineStatus: "Not in Pipeline", opportunityInsight: "Pembiayaan SME melalui <strong>KUM</strong> dan implementasi <strong>QRIS</strong> secara luas untuk bisnis lokal." }
];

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

const InstitutionCatalog = ({ opportunities, setOpportunities, mapCenter }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [activeCategory, setActiveCategory] = useState('All');
  const [activeBusinessFocus, setActiveBusinessFocus] = useState('All');
  const [activePipelineStatus, setActivePipelineStatus] = useState('All');
  const [sortConfig, setSortConfig] = useState('name-asc');
  
  const [activeTab, setActiveTab] = useState('curated'); // 'curated' or 'discovery'
  const [activeRadius, setActiveRadius] = useState(3);

  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [selectedCatalogItem, setSelectedCatalogItem] = useState(null);
  const [showSuccessToast, setShowSuccessToast] = useState(false);
  const [expandedInsights, setExpandedInsights] = useState({});
  const [hoveredTooltip, setHoveredTooltip] = useState(null);

  const toggleInsight = (id) => {
    setExpandedInsights(prev => ({...prev, [id]: !prev[id]}));
  };

  const catalogData = useMemo(() => {
    const sourceData = activeTab === 'curated' ? institutionCatalog : publicData;
    return sourceData.map(catItem => {
      // Find matching institution name in opportunities
      const isAlreadyInPipeline = opportunities.some(
        opp => opp.name.toLowerCase() === catItem.name.toLowerCase()
      );
      
      // Calculate dynamic distance if coordinates exist
      let dynamicDistance = catItem.distance;
      if (catItem.coordinates && mapCenter) {
        dynamicDistance = calculateDistance(mapCenter[0], mapCenter[1], catItem.coordinates.lat, catItem.coordinates.lng);
      }

      return {
        ...catItem,
        distance: dynamicDistance,
        pipelineStatus: isAlreadyInPipeline ? "In Pipeline" : "Not in Pipeline"
      };
    });
  }, [opportunities, activeTab, mapCenter]);

  const processedData = useMemo(() => {
    let filtered = catalogData.filter(item => {
      const matchesSearch = item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                            item.address.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesCategory = activeCategory === 'All' || item.category === activeCategory;
      const matchesBusinessFocus = activeBusinessFocus === 'All' || item.businessFocus.includes(activeBusinessFocus);
      const matchesPipelineStatus = activePipelineStatus === 'All' || item.pipelineStatus === activePipelineStatus;
      
      let matchesRadius = true;
      if (activeTab === 'discovery') {
         matchesRadius = item.distance <= activeRadius;
      }
      
      return matchesSearch && matchesCategory && matchesBusinessFocus && matchesPipelineStatus && matchesRadius;
    });

    filtered.sort((a, b) => {
      if (sortConfig === 'name-asc') {
        return a.name.localeCompare(b.name);
      } else if (sortConfig === 'category-asc') {
        return a.category.localeCompare(b.category) || a.name.localeCompare(b.name);
      }
      return 0;
    });

    return filtered;
  }, [catalogData, searchTerm, activeCategory, activeBusinessFocus, activePipelineStatus, sortConfig, activeTab, activeRadius]);

  const stats = useMemo(() => {
    const total = catalogData.length;
    const inPipeline = catalogData.filter(i => i.pipelineStatus === 'In Pipeline').length;
    const notInPipeline = catalogData.filter(i => i.pipelineStatus === 'Not in Pipeline').length;
    return { total, inPipeline, notInPipeline };
  }, [catalogData]);

  const handleAddToPipeline = (item) => {
    let mappedCategory = item.category;
    if (item.category === 'Government Institution') mappedCategory = 'Government';
    else if (item.category === 'Educational Institution') mappedCategory = 'Education';
    else if (item.category === 'Hospital') mappedCategory = 'Hospitality';
    else if (item.category === 'Hotel') mappedCategory = 'Hospitality';
    else if (item.category === 'Merchant Cluster') mappedCategory = 'Merchant';
    else if (item.category === 'SME Cluster') mappedCategory = 'SME';

    setSelectedCatalogItem({
      ...item,
      category: mappedCategory
    });
    setIsAddModalOpen(true);
  };

  const handleSaveOpportunity = (newOpp) => {
    setOpportunities(prev => [newOpp, ...prev]);
    setIsAddModalOpen(false);
    setSelectedCatalogItem(null);
    setShowSuccessToast(true);
    setTimeout(() => setShowSuccessToast(false), 3000);
  };

  const renderBadgeColor = (category) => {
    switch (category) {
      case 'Government Institution': return { bg: '#EBF5FF', color: '#1D4ED8' };
      case 'BUMN': return { bg: '#FEF3C7', color: '#D97706' };
      case 'Educational Institution': return { bg: '#ECFDF5', color: '#059669' };
      case 'Hospital': return { bg: '#FEE2E2', color: '#DC2626' };
      case 'Hotel': return { bg: '#F3E8FF', color: '#7E22CE' };
      case 'Merchant Cluster': return { bg: '#E0E7FF', color: '#4338CA' };
      case 'SME Cluster': return { bg: '#FCE7F3', color: '#DB2777' };
      default: return { bg: '#F3F4F6', color: '#374151' };
    }
  };

  return (
    <div className="page-content" style={{ padding: '0', display: 'flex', flexDirection: 'column' }}>
      
      {/* Header Section */}
      <div style={{ padding: '24px 32px 16px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <div>
            <h2 className="section-title" style={{ margin: 0, fontSize: '24px' }}>Institution Catalog</h2>
            <p style={{ color: 'var(--text-muted)', margin: '4px 0 16px 0', fontSize: '14px' }}>
              Referensi institusi potensial di area coverage KCP Gambir
            </p>
          </div>
          
          {/* Tabs */}
          <div style={{ display: 'flex', backgroundColor: 'var(--surface-color)', padding: '4px', borderRadius: '8px', border: '1px solid var(--border-color)' }}>
            <button 
              style={{ padding: '8px 16px', borderRadius: '6px', border: 'none', backgroundColor: activeTab === 'curated' ? 'var(--mandiri-blue)' : 'transparent', color: activeTab === 'curated' ? 'white' : 'var(--text-color)', cursor: 'pointer', fontWeight: '500', transition: 'all 0.2s ease' }}
              onClick={() => { setActiveTab('curated'); setActiveCategory('All'); }}
            >
              Curated Catalog
            </button>
            <button 
              style={{ padding: '8px 16px', borderRadius: '6px', border: 'none', backgroundColor: activeTab === 'discovery' ? 'var(--mandiri-blue)' : 'transparent', color: activeTab === 'discovery' ? 'white' : 'var(--text-color)', cursor: 'pointer', fontWeight: '500', transition: 'all 0.2s ease', display: 'flex', alignItems: 'center', gap: '6px' }}
              onClick={() => { setActiveTab('discovery'); setActiveCategory('All'); }}
            >
              <Radar size={16} /> Public Data Discovery
            </button>
          </div>
        </div>
        
        {/* Stat Row */}
        <div style={{ display: 'flex', gap: '16px', marginBottom: '16px' }}>
          <div style={{ backgroundColor: 'var(--surface-color)', padding: '12px 20px', borderRadius: '8px', border: '1px solid var(--border-color)', flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <span style={{ color: 'var(--text-muted)', fontSize: '13px', fontWeight: 500 }}>Total Institutions</span>
            <span style={{ fontSize: '20px', fontWeight: 700, color: 'var(--text-main)' }}>{stats.total}</span>
          </div>
          <div style={{ backgroundColor: 'var(--surface-color)', padding: '12px 20px', borderRadius: '8px', border: '1px solid var(--border-color)', flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <span style={{ color: 'var(--text-muted)', fontSize: '13px', fontWeight: 500 }}>Already in Pipeline</span>
            <span style={{ fontSize: '20px', fontWeight: 700, color: 'var(--status-success)' }}>{stats.inPipeline}</span>
          </div>
          <div style={{ backgroundColor: 'var(--surface-color)', padding: '12px 20px', borderRadius: '8px', border: '1px solid var(--border-color)', flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <span style={{ color: 'var(--text-muted)', fontSize: '13px', fontWeight: 500 }}>Not Yet Approached</span>
            <span style={{ fontSize: '20px', fontWeight: 700, color: 'var(--mandiri-gold)' }}>{stats.notInPipeline}</span>
          </div>
        </div>
      </div>

      <div className="directory-container" style={{ padding: '0 32px 24px', flex: 1 }}>
        
        {/* Filters */}
        <div className="directory-controls">
          <div style={{ display: 'flex', gap: '16px', width: '100%', alignItems: 'center' }}>
            <div className="search-bar-container" style={{ flex: 1, margin: 0 }}>
              <Search className="search-icon" size={18} />
              <input 
                type="text" 
                className="search-input" 
                placeholder="Search by name or address..." 
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>

            <select 
              className="search-input" 
              style={{ width: '200px', backgroundColor: 'var(--surface-color)', border: '1px solid var(--border-color)', borderRadius: '8px', padding: '10px 16px', color: 'var(--text-color)', outline: 'none' }}
              value={activeBusinessFocus}
              onChange={(e) => setActiveBusinessFocus(e.target.value)}
            >
              <option value="All">All Potential Opportunities</option>
              {['Payroll', 'CASA', 'Giro', 'QRIS', "Livin'", 'Merchant', 'KSM', 'SME Lending'].map(bf => (
                <option key={bf} value={bf}>{bf}</option>
              ))}
            </select>
            
            <select 
              className="search-input" 
              style={{ width: '180px', backgroundColor: 'var(--surface-color)', border: '1px solid var(--border-color)', borderRadius: '8px', padding: '10px 16px', color: 'var(--text-color)', outline: 'none' }}
              value={activePipelineStatus}
              onChange={(e) => setActivePipelineStatus(e.target.value)}
            >
              <option value="All">All Status</option>
              <option value="Not in Pipeline">Not in Pipeline</option>
              <option value="In Pipeline">In Pipeline</option>
            </select>

            {activeTab === 'discovery' && (
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', backgroundColor: 'var(--surface-color)', border: '1px solid var(--border-color)', borderRadius: '8px', padding: '6px 16px', height: '40px' }}>
                <span style={{ fontSize: '13px', fontWeight: 500, color: 'var(--text-muted)' }}>Radius:</span>
                <input 
                  type="range" 
                  min="0.5" max="5" step="0.5" 
                  value={activeRadius} 
                  onChange={(e) => setActiveRadius(parseFloat(e.target.value))}
                  style={{ width: '100px', accentColor: 'var(--mandiri-blue)' }}
                />
                <span style={{ fontSize: '13px', fontWeight: 600, width: '45px', color: 'var(--text-main)' }}>{activeRadius} KM</span>
              </div>
            )}

            <select 
              className="search-input" 
              style={{ width: '160px', backgroundColor: 'var(--surface-color)', border: '1px solid var(--border-color)', borderRadius: '8px', padding: '10px 16px', color: 'var(--text-color)', outline: 'none' }}
              value={sortConfig}
              onChange={(e) => setSortConfig(e.target.value)}
            >
              <option value="name-asc">Sort A-Z</option>
              <option value="category-asc">Sort by Category</option>
            </select>
          </div>
          
          <div className="filter-chips">
            {['All', 'Government Institution', 'BUMN', 'Educational Institution', 'Hospital', 'Hotel', 'Merchant Cluster', 'SME Cluster'].map(cat => (
              <button 
                key={cat} 
                className={`chip ${activeCategory === cat ? 'active' : ''}`}
                onClick={() => setActiveCategory(cat)}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Card Grid */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '20px' }}>
          {processedData.length > 0 ? processedData.map(item => {
            const isAdded = item.pipelineStatus === 'In Pipeline';
            const catColors = renderBadgeColor(item.category);
            
            return (
              <div key={item.id} style={{ 
                backgroundColor: 'var(--surface-color)', 
                borderRadius: '12px', 
                border: '1px solid var(--border-color)',
                padding: '20px',
                display: 'flex',
                flexDirection: 'column',
                boxShadow: '0 2px 4px rgba(0,0,0,0.02)'
              }}>
                <div style={{ marginBottom: '12px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '8px' }}>
                    <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 600, color: 'var(--text-main)', lineHeight: 1.3 }}>{item.name}</h3>
                  </div>
                  <span style={{ 
                    display: 'inline-block',
                    padding: '4px 8px', 
                    borderRadius: '4px', 
                    fontSize: '12px', 
                    fontWeight: 500,
                    backgroundColor: catColors.bg,
                    color: catColors.color,
                    marginBottom: '8px'
                  }}>
                    {item.category}
                  </span>
                  <div style={{ display: 'flex', alignItems: 'flex-start', gap: '6px', color: 'var(--text-muted)', fontSize: '13px' }}>
                    <MapPin size={14} style={{ marginTop: '2px', flexShrink: 0 }} />
                    <span style={{ display: '-webkit-box', WebkitLineClamp: 1, WebkitBoxOrient: 'vertical', overflow: 'hidden' }} title={item.address}>
                      {item.address}
                    </span>
                  </div>
                </div>

                <div style={{ margin: '12px 0', flex: 1, display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '8px' }}>
                      <span style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-main)' }}>Potential Banking Opportunities</span>
                      <div 
                        className="tooltip-container" 
                        style={{ position: 'relative', display: 'inline-flex' }}
                        onMouseEnter={() => setHoveredTooltip(item.id)}
                        onMouseLeave={() => setHoveredTooltip(null)}
                      >
                        <Info size={14} color="var(--text-muted)" style={{ cursor: 'help' }} />
                        {hoveredTooltip === item.id && (
                          <div style={{
                            position: 'absolute',
                            bottom: '100%',
                            left: '50%',
                            transform: 'translateX(-50%)',
                            marginBottom: '8px',
                            backgroundColor: '#1E293B',
                            color: 'white',
                            padding: '12px',
                            borderRadius: '6px',
                            fontSize: '12px',
                            width: '260px',
                            zIndex: 100,
                            boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
                            lineHeight: '1.5',
                            fontWeight: 'normal',
                            textAlign: 'left'
                          }}>
                            Produk dan layanan perbankan yang mungkin relevan untuk institusi ini berdasarkan karakteristik organisasi dan aktivitas bisnisnya.
                            <div style={{ marginTop: '8px' }}>
                              Ini hanya sebagai referensi peluang dan belum tentu merupakan kebutuhan bisnis yang sudah terkonfirmasi.
                            </div>
                            <div style={{
                              position: 'absolute',
                              top: '100%',
                              left: '50%',
                              transform: 'translateX(-50%)',
                              borderWidth: '6px',
                              borderStyle: 'solid',
                              borderColor: '#1E293B transparent transparent transparent'
                            }}></div>
                          </div>
                        )}
                      </div>
                    </div>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                      {item.businessFocus.map(focus => (
                        <span key={focus} style={{ 
                          fontSize: '12px', 
                          padding: '4px 8px', 
                          backgroundColor: 'var(--background-color)', 
                          border: '1px solid var(--border-color)', 
                          borderRadius: '4px',
                          color: 'var(--text-secondary)'
                        }}>
                          {focus}
                        </span>
                      ))}
                    </div>
                  </div>
                  
                  {item.opportunityInsight && (
                    <div style={{ backgroundColor: '#F8FAFC', borderRadius: '6px', border: '1px solid #E2E8F0', overflow: 'hidden' }}>
                      <div 
                        onClick={() => toggleInsight(item.id)}
                        style={{ padding: '10px 12px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer', backgroundColor: '#F1F5F9', transition: 'background-color 0.2s ease' }}
                        onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#E2E8F0'}
                        onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#F1F5F9'}
                      >
                        <span style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-main)', display: 'flex', alignItems: 'center', gap: '6px' }}>
                          💡 Opportunity Insight
                        </span>
                        <div style={{ display: 'flex', alignItems: 'center', transform: expandedInsights[item.id] ? 'rotate(180deg)' : 'rotate(0deg)', transition: 'transform 0.3s ease' }}>
                          <ChevronDown size={16} color="var(--text-muted)" />
                        </div>
                      </div>
                      <div style={{
                        display: 'grid',
                        gridTemplateRows: expandedInsights[item.id] ? '1fr' : '0fr',
                        transition: 'grid-template-rows 0.3s ease-in-out'
                      }}>
                        <div style={{ overflow: 'hidden' }}>
                          <div style={{ padding: expandedInsights[item.id] ? '12px' : '0 12px', fontSize: '13px', color: 'var(--text-muted)', lineHeight: '1.5', transition: 'padding 0.3s ease-in-out, opacity 0.3s ease-in-out', opacity: expandedInsights[item.id] ? 1 : 0 }}>
                            {item.isEcosystem && (
                              <div style={{ marginBottom: '12px', padding: '10px', backgroundColor: '#EFF6FF', border: '1px solid #BFDBFE', borderRadius: '6px' }}>
                                <div style={{ fontWeight: 600, color: '#1E3A8A', marginBottom: '4px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                                  🏛 Ecosystem Opportunity
                                </div>
                                <div style={{ fontSize: '12px', color: '#1E40AF' }}>
                                  Institusi ini memiliki potensi pengembangan ekosistem yang melibatkan berbagai kelompok dan komunitas di luar institusi utama.
                                </div>
                              </div>
                            )}
                            <div dangerouslySetInnerHTML={{ __html: item.opportunityInsight }} />
                            {item.estimatedStatus && (
                              <div style={{ marginTop: '12px', paddingTop: '12px', borderTop: '1px dashed #CBD5E1', color: 'var(--text-main)', fontStyle: 'italic' }}>
                                <strong>AI Estimate:</strong> {item.estimatedStatus}
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: '16px', paddingTop: '16px', borderTop: '1px solid var(--border-color)' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <span style={{ 
                      fontSize: '12px', 
                      fontWeight: 500, 
                      display: 'flex',
                      alignItems: 'center',
                      gap: '4px',
                      color: isAdded ? 'var(--status-success)' : 'var(--text-muted)' 
                    }}>
                      <div style={{ width: 8, height: 8, borderRadius: '50%', backgroundColor: isAdded ? 'var(--status-success)' : 'var(--text-muted)' }}></div>
                      {isAdded ? 'Sudah di Pipeline' : 'Belum di Pipeline'}
                    </span>
                    
                    {item.pipelineStatus === 'Not in Pipeline' && item.potentialScore && (
                      <span style={{ 
                        padding: '2px 8px', 
                        borderRadius: '12px', 
                        fontSize: '11px', 
                        fontWeight: 'bold',
                        backgroundColor: item.potentialScore >= 80 ? '#FEE2E2' : '#FEF3C7',
                        color: item.potentialScore >= 80 ? '#EF4444' : '#D97706'
                      }}>
                        AI Score: {item.potentialScore}
                      </span>
                    )}
                  </div>
                  
                  <button 
                    onClick={() => !isAdded && handleAddToPipeline(item)}
                    disabled={isAdded}
                    style={{ 
                      padding: '8px 12px', 
                      borderRadius: '6px', 
                      fontSize: '13px', 
                      fontWeight: 600,
                      display: 'flex', 
                      alignItems: 'center', 
                      gap: '6px',
                      cursor: isAdded ? 'not-allowed' : 'pointer',
                      border: 'none',
                      backgroundColor: isAdded ? 'var(--background-color)' : 'var(--mandiri-yellow)',
                      color: isAdded ? 'var(--text-muted)' : 'var(--mandiri-blue-dark)',
                      opacity: isAdded ? 0.7 : 1
                    }}
                  >
                    {isAdded ? <><Check size={14} /> Sudah di Pipeline</> : <><Plus size={14} /> Tambah ke Pipeline</>}
                  </button>
                </div>
              </div>
            );
          }) : (
            <div style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '40px', color: 'var(--text-muted)' }}>
              No catalog items found matching your filters.
            </div>
          )}
        </div>
      </div>

      <AddOpportunityModal 
        isOpen={isAddModalOpen} 
        onClose={() => setIsAddModalOpen(false)} 
        onSave={handleSaveOpportunity}
        initialData={selectedCatalogItem}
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
          Opportunity successfully added from Catalog!
        </div>
      )}
    </div>
  );
};

export default InstitutionCatalog;
