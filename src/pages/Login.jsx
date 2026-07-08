import React, { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import logoSecondary from '../assets/logo-secondary.png';

const Login = ({ onLogin, personas }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [selectedPersonaId, setSelectedPersonaId] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!selectedPersonaId) {
      setError('Silakan pilih peran Anda');
      return;
    }
    
    const persona = personas.find(p => p.id === selectedPersonaId);
    if (persona) {
      onLogin(persona);
    }
  };

  return (
    <div style={{ display: 'flex', minHeight: '100vh', width: '100vw', backgroundColor: '#F8FAFC', fontFamily: "'Inter', sans-serif" }}>
      {/* Left Side: Branding */}
      <div style={{ 
        flex: 1.2, 
        background: 'linear-gradient(135deg, #003B7A 0%, #001F40 100%)', 
        display: 'flex', 
        flexDirection: 'column', 
        justifyContent: 'center', 
        alignItems: 'center', 
        padding: '40px', 
        position: 'relative', 
        overflow: 'hidden' 
      }}>
        {/* Decorative Background Elements */}
        <div style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, opacity: 0.05, backgroundImage: 'radial-gradient(#ffffff 1px, transparent 1px)', backgroundSize: '24px 24px' }}></div>
        <div style={{ position: 'absolute', top: '-10%', left: '-10%', width: '500px', height: '500px', borderRadius: '50%', background: 'linear-gradient(135deg, rgba(245, 180, 0, 0.15) 0%, transparent 100%)', filter: 'blur(60px)' }}></div>
        <div style={{ position: 'absolute', bottom: '-10%', right: '-10%', width: '400px', height: '400px', borderRadius: '50%', background: 'linear-gradient(135deg, rgba(255, 255, 255, 0.05) 0%, transparent 100%)', filter: 'blur(40px)' }}></div>

        <div style={{ zIndex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', animation: 'fadeIn 0.8s ease-out' }}>
          <img src={logoSecondary} alt="BOMD Logo" style={{ maxWidth: '340px', marginBottom: '40px', filter: 'drop-shadow(0 10px 15px rgba(0,0,0,0.2))' }} />
          <h2 style={{ color: 'white', fontSize: '32px', fontWeight: '700', marginBottom: '20px', maxWidth: '85%', lineHeight: '1.3', letterSpacing: '-0.5px' }}>
            Opportunity Discovery & Management Platform
          </h2>
          <p style={{ color: '#E2E8F0', fontSize: '16px', maxWidth: '75%', lineHeight: '1.7', fontWeight: '400', opacity: 0.9 }}>
            Solusi cerdas untuk memetakan, mengelola, dan mengoptimalkan potensi bisnis ekosistem pada Cabang Bank Mandiri.
          </p>
        </div>
      </div>

      {/* Right Side: Login Form */}
      <div style={{ 
        flex: 1, 
        background: 'linear-gradient(135deg, #F8FAFC 0%, #F1F5F9 100%)', 
        display: 'flex', 
        flexDirection: 'column', 
        justifyContent: 'center', 
        alignItems: 'center', 
        padding: '40px' 
      }}>
        <div style={{ 
          width: '100%', 
          maxWidth: '420px', 
          backgroundColor: 'white', 
          borderRadius: '16px', 
          padding: '40px 32px', 
          boxShadow: '0 20px 40px -10px rgba(0, 0, 0, 0.1), 0 10px 15px -3px rgba(0, 0, 0, 0.05)', 
          border: '1px solid rgba(226, 232, 240, 0.8)' 
        }}>
          <div style={{ marginBottom: '36px', textAlign: 'center' }}>
            <h1 style={{ fontSize: '26px', fontWeight: '800', color: '#0F172A', marginBottom: '8px', letterSpacing: '-0.5px' }}>Selamat Datang</h1>
            <p style={{ fontSize: '15px', color: '#64748B' }}>Silakan masuk ke akun BOMD Anda</p>
          </div>

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '22px' }}>
            <div>
              <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', color: '#334155', marginBottom: '8px' }}>Email atau Username</label>
              <div style={{ position: 'relative' }}>
                <input 
                  type="text" 
                  className="modal-input" 
                  placeholder="Masukkan email/username"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  style={{ padding: '12px 16px', borderRadius: '8px', fontSize: '14px', backgroundColor: '#F8FAFC', border: '1px solid #E2E8F0', width: '100%', transition: 'all 0.2s', outline: 'none' }}
                  onFocus={(e) => { e.target.style.borderColor = '#003B7A'; e.target.style.backgroundColor = '#FFF'; e.target.style.boxShadow = '0 0 0 3px rgba(0, 59, 122, 0.1)'; }}
                  onBlur={(e) => { e.target.style.borderColor = '#E2E8F0'; e.target.style.backgroundColor = '#F8FAFC'; e.target.style.boxShadow = 'none'; }}
                />
              </div>
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', color: '#334155', marginBottom: '8px' }}>Password</label>
              <div style={{ position: 'relative' }}>
                <input 
                  type={showPassword ? "text" : "password"}
                  className="modal-input" 
                  placeholder="Masukkan password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  style={{ padding: '12px 40px 12px 16px', borderRadius: '8px', fontSize: '14px', backgroundColor: '#F8FAFC', border: '1px solid #E2E8F0', width: '100%', transition: 'all 0.2s', outline: 'none' }}
                  onFocus={(e) => { e.target.style.borderColor = '#003B7A'; e.target.style.backgroundColor = '#FFF'; e.target.style.boxShadow = '0 0 0 3px rgba(0, 59, 122, 0.1)'; }}
                  onBlur={(e) => { e.target.style.borderColor = '#E2E8F0'; e.target.style.backgroundColor = '#F8FAFC'; e.target.style.boxShadow = 'none'; }}
                />
                <button 
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  style={{ position: 'absolute', right: '14px', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: '#94A3B8', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '4px' }}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            <div style={{ marginTop: '4px' }}>
              <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', color: '#334155', marginBottom: '8px' }}>Login sebagai <span style={{ color: '#EF4444' }}>*</span></label>
              <select 
                className="modal-input" 
                value={selectedPersonaId}
                onChange={(e) => {
                  setSelectedPersonaId(e.target.value);
                  setError('');
                }}
                style={{ 
                  padding: '12px 16px', 
                  borderRadius: '8px', 
                  fontSize: '14px', 
                  backgroundColor: error ? '#FEF2F2' : '#F8FAFC', 
                  border: `1px solid ${error ? '#EF4444' : '#E2E8F0'}`, 
                  width: '100%', 
                  cursor: 'pointer',
                  color: selectedPersonaId ? '#0F172A' : '#94A3B8',
                  transition: 'all 0.2s', 
                  outline: 'none',
                  appearance: 'none',
                  backgroundImage: `url("data:image/svg+xml;charset=US-ASCII,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%22292.4%22%20height%3D%22292.4%22%3E%3Cpath%20fill%3D%22%2394A3B8%22%20d%3D%22M287%2069.4a17.6%2017.6%200%200%200-13-5.4H18.4c-5%200-9.3%201.8-12.9%205.4A17.6%2017.6%200%200%200%200%2082.2c0%205%201.8%209.3%205.4%2012.9l128%20127.9c3.6%203.6%207.8%205.4%2012.8%205.4s9.2-1.8%2012.8-5.4L287%2095c3.5-3.5%205.4-7.8%205.4-12.8%200-5-1.9-9.2-5.5-12.8z%22%2F%3E%3C%2Fsvg%3E")`,
                  backgroundRepeat: 'no-repeat',
                  backgroundPosition: 'right 16px top 50%',
                  backgroundSize: '10px auto'
                }}
                onFocus={(e) => { if(!error) { e.target.style.borderColor = '#003B7A'; e.target.style.backgroundColor = '#FFF'; e.target.style.boxShadow = '0 0 0 3px rgba(0, 59, 122, 0.1)'; } }}
                onBlur={(e) => { if(!error) { e.target.style.borderColor = '#E2E8F0'; e.target.style.backgroundColor = '#F8FAFC'; e.target.style.boxShadow = 'none'; } }}
              >
                <option value="" disabled>Pilih peran Anda</option>
                {personas.map(p => (
                  <option key={p.id} value={p.id}>{p.role} — {p.name}</option>
                ))}
              </select>
              {error && <div style={{ color: '#EF4444', fontSize: '12px', marginTop: '8px', fontWeight: '500', display: 'flex', alignItems: 'center', gap: '4px' }}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="8" x2="12" y2="12"></line><line x1="12" y1="16" x2="12.01" y2="16"></line></svg>
                {error}
              </div>}
            </div>

            <button 
              type="submit" 
              className="action-button primary" 
              style={{ 
                width: '100%', 
                padding: '14px', 
                marginTop: '12px', 
                fontSize: '15px', 
                fontWeight: '700', 
                justifyContent: 'center',
                borderRadius: '8px',
                background: 'linear-gradient(to right, #F5B400, #FBBF24)',
                color: '#003B7A',
                boxShadow: '0 4px 6px -1px rgba(245, 180, 0, 0.2), 0 2px 4px -1px rgba(245, 180, 0, 0.1)',
                border: 'none',
                cursor: 'pointer',
                transition: 'all 0.2s'
              }}
              onMouseEnter={(e) => { e.currentTarget.style.transform = 'translateY(-1px)'; e.currentTarget.style.boxShadow = '0 6px 8px -1px rgba(245, 180, 0, 0.3), 0 4px 6px -1px rgba(245, 180, 0, 0.2)'; }}
              onMouseLeave={(e) => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = '0 4px 6px -1px rgba(245, 180, 0, 0.2), 0 2px 4px -1px rgba(245, 180, 0, 0.1)'; }}
            >
              Masuk ke Dashboard
            </button>
          </form>

          <div style={{ marginTop: '32px', textAlign: 'center', borderTop: '1px solid #E2E8F0', paddingTop: '20px' }}>
            <span style={{ fontSize: '12px', color: '#94A3B8', fontWeight: '500', display: 'inline-flex', alignItems: 'center', gap: '6px', backgroundColor: '#F1F5F9', padding: '6px 12px', borderRadius: '100px' }}>
              <div style={{ width: '6px', height: '6px', borderRadius: '50%', backgroundColor: '#10B981' }}></div>
              Demo Environment — BOMD Prototype
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
