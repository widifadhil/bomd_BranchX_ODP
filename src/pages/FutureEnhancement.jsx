import React from 'react';
import { Info } from 'lucide-react';

const roadmapData = [
  {
    phase: 'Rilis Saat Ini',
    title: 'Platform Penemuan & Manajemen Peluang',
    status: 'Sudah Diimplementasikan',
    description: (
      <>
        <p style={{ margin: '0 0 8px 0' }}>Platform terpusat untuk menemukan, melacak, memantau, dan mengelola peluang bisnis di seluruh ekosistem cabang.</p>
        <p style={{ margin: '8px 0 4px 0', fontWeight: 500 }}>Kemampuan saat ini meliputi:</p>
        <ul style={{ margin: '0 0 12px 0', paddingLeft: '20px' }}>
          <li>Katalog Institusi</li>
          <li>Penemuan Peluang</li>
          <li>Konversi ke Peluang Pipeline</li>
          <li>Direktori Institusi</li>
          <li>Pipeline Akuisisi</li>
          <li>Detail Peluang (Kanban)</li>
          <li>Pelacakan Aktivitas</li>
          <li>Peta Ekosistem</li>
          <li>Pemantauan Status "Needs Attention"</li>
          <li>Pelacakan Sumber Akuisisi</li>
          <li>Pemantauan Status Aktif / Closed Lost</li>
        </ul>
        <div style={{ margin: 0, padding: '12px', backgroundColor: '#F8FAFC', borderRadius: '6px', border: '1px solid #E2E8F0' }}>
          <strong style={{ color: '#0F172A' }}>Nilai Bisnis:</strong> Memberikan sumber data tunggal (single source of truth) untuk aktivitas akuisisi cabang dan meningkatkan visibilitas seluruh siklus peluang dari tahap penemuan hingga konversi.
        </div>
      </>
    )
  },
  {
    phase: 'Fase 2',
    title: 'Intelijen Teritori & Perluasan Penemuan',
    status: 'Sudah Diimplementasikan',
    description: (
      <>
        <p style={{ margin: '0 0 8px 0' }}>Memperluas Katalog Institusi melampaui data yang dikurasi secara manual dengan mengintegrasikan intelijen teritorial dan sumber data publik yang lebih luas.</p>
        <p style={{ margin: '8px 0 4px 0', fontWeight: 500 }}>Potensi kemampuan:</p>
        <ul style={{ margin: '0 0 12px 0', paddingLeft: '20px' }}>
          <li>Penemuan institusi pendidikan</li>
          <li>Penemuan institusi pemerintah</li>
          <li>Penemuan fasilitas kesehatan</li>
          <li>Penemuan kluster merchant (pusat perbelanjaan/pasar)</li>
          <li>Penemuan ekosistem UKM / SME</li>
          <li>Pencarian peluang berbasis wilayah dan jarak</li>
        </ul>
        <div style={{ margin: 0, padding: '12px', backgroundColor: '#F8FAFC', borderRadius: '6px', border: '1px solid #E2E8F0' }}>
          <strong style={{ color: '#0F172A' }}>Nilai Bisnis:</strong> Membantu Relationship Manager (RM) mengidentifikasi potensi peluang di wilayah yang belum dikenal sebelum melakukan aktivitas di luar cabang.
        </div>
      </>
    )
  },
  {
    phase: 'Fase 3',
    title: 'Penentuan Prioritas Peluang',
    status: 'Sudah Diimplementasikan',
    description: (
      <>
        <p style={{ margin: '0 0 8px 0' }}>Menyediakan penentuan prioritas peluang secara terstruktur berdasarkan pertimbangan bisnis dan target cabang.</p>
        <p style={{ margin: '8px 0 4px 0', fontWeight: 500 }}>Potensi kemampuan:</p>
        <ul style={{ margin: '0 0 12px 0', paddingLeft: '20px' }}>
          <li>Identifikasi institusi strategis utama</li>
          <li>Penandaan dan klasifikasi peluang ekosistem</li>
          <li>Pelacakan tingkat kematangan hubungan (Relationship Maturity)</li>
          <li>Penilaian tingkat kesiapan akuisisi</li>
        </ul>
        <div style={{ margin: 0, padding: '12px', backgroundColor: '#F8FAFC', borderRadius: '6px', border: '1px solid #E2E8F0' }}>
          <strong style={{ color: '#0F172A' }}>Nilai Bisnis:</strong> Mendukung Branch Manager (BM) dan BSM dalam mengalokasikan sumber daya dan fokus akuisisi ke peluang yang paling relevan dan bernilai tinggi.
        </div>
      </>
    )
  },
  {
    phase: 'Fase 4',
    title: 'Intelijen Ekosistem Regional',
    status: 'Sudah Diimplementasikan',
    description: (
      <>
        <p style={{ margin: '0 0 8px 0' }}>Memperluas visibilitas peluang melampaui tingkat cabang untuk mendukung pemantauan bisnis secara makro di tingkat Area dan Regional.</p>
        <p style={{ margin: '8px 0 4px 0', fontWeight: 500 }}>Potensi kemampuan:</p>
        <ul style={{ margin: '0 0 12px 0', paddingLeft: '20px' }}>
          <li>Peta sebaran (heatmap) peluang di skala regional</li>
          <li>Benchmarking ekosistem antar cabang</li>
          <li>Analisis konsentrasi dan kepadatan peluang</li>
          <li>Visibilitas bisnis gabungan di tingkat Area</li>
          <li>Pemantauan pergerakan ekosistem regional</li>
        </ul>
        <div style={{ margin: 0, padding: '12px', backgroundColor: '#F8FAFC', borderRadius: '6px', border: '1px solid #E2E8F0' }}>
          <strong style={{ color: '#0F172A' }}>Nilai Bisnis:</strong> Mendukung perencanaan berbasis data dan strategi pengembangan ekosistem di jajaran manajemen Area dan Regional.
        </div>
      </>
    )
  }
];

const FutureEnhancement = () => {
  return (
    <div className="page-content" style={{ padding: '0', display: 'flex', flexDirection: 'column' }}>
      <div style={{ padding: '24px 32px 16px' }}>
        <h2 className="section-title" style={{ margin: 0, fontSize: '20px' }}>Rencana Pengembangan</h2>
      </div>

      <div className="roadmap-container" style={{ padding: '0 32px 24px', flex: 1 }}>
        
        <div className="roadmap-message">
          <div style={{ display: 'flex', alignItems: 'flex-start', gap: '12px' }}>
            <Info size={24} style={{ flexShrink: 0, marginTop: '2px' }} />
            <div>
              Roadmap ini mengilustrasikan evolusi platform: <strong>Penemuan Peluang &rarr; Manajemen Peluang &rarr; Prioritas Peluang &rarr; Intelijen Ekosistem Regional</strong>. Fokus utamanya adalah menyelesaikan tantangan bisnis cabang dan mendukung perencanaan akuisisi yang berbasis pada ekosistem.
            </div>
          </div>
        </div>

        <div className="roadmap-timeline">
          {roadmapData.map((item, index) => {
            const isImplemented = item.status === 'Sudah Diimplementasikan';
            const statusClass = isImplemented ? 'implemented' : 'future';

            return (
              <div key={item.phase} className={`roadmap-phase ${statusClass}`}>
                <div className="phase-dot"></div>
                <div className="phase-card">
                  <span style={{ fontSize: '12px', color: 'var(--text-muted)', fontWeight: 600, marginBottom: '8px' }}>
                    {item.phase}
                  </span>
                  <h3 className="phase-title" style={{ marginTop: '4px', marginBottom: '8px' }}>{item.title}</h3>
                  <span className={`phase-status ${statusClass}`}>
                    {item.status}
                  </span>
                  <div className="phase-desc" style={{ marginTop: '16px', lineHeight: '1.6' }}>
                    {item.description}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default FutureEnhancement;

