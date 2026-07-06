import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import '../styles/login.css';

export default function Login() {
  const [show, setShow] = useState(false);
  const [remember, setRemember] = useState(true);
  const navigate = useNavigate();

  const handleSignIn = () => {
    navigate('/dashboard');
  };

  const handleSSO = () => {
    alert('Redirecting to company SSO...');
  };

  const handleForgot = () => {
    alert('Password reset link sent to your registered email.');
  };

  const handleSwitchAccount = () => {
    alert('Switch account / customer.');
  };

  const handleSupport = () => {
    alert('Contact portal support.');
  };

  return (
    <div style={{ display: 'flex', height: '100vh', width: '100%', overflow: 'hidden' }}>
      
      {/* ══════════ LEFT: brand panel ══════════ */}
      <div style={{ width: '46%', minWidth: '420px', background: '#0F2440', position: 'relative', display: 'flex', flexDirection: 'column', padding: '44px 52px', overflow: 'hidden' }}>
        {/* subtle texture */}
        <div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(900px 500px at 80% -10%, rgba(232,89,12,.18), transparent 60%),radial-gradient(700px 500px at -10% 110%, rgba(46,83,144,.5), transparent 55%)', pointerEvents: 'none' }}></div>
        <div style={{ position: 'absolute', right: '-60px', top: '120px', width: '340px', height: '340px', border: '1px solid rgba(255,255,255,.05)', borderRadius: '50%', pointerEvents: 'none' }}></div>
        <div style={{ position: 'absolute', right: '10px', top: '200px', width: '200px', height: '200px', border: '1px solid rgba(255,255,255,.06)', borderRadius: '50%', pointerEvents: 'none' }}></div>

        {/* logo */}
        <div style={{ position: 'relative', display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{ width: '42px', height: '42px', borderRadius: '10px', background: '#E8590C', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '14px', fontWeight: 800, color: '#fff', letterSpacing: '-.3px' }}>SI</div>
          <div>
            <div style={{ fontSize: '15px', fontWeight: 800, color: '#fff', letterSpacing: '-.2px' }}>Solar Industries</div>
            <div style={{ fontSize: '11px', color: '#7E8CA0', fontWeight: 500, marginTop: '1px' }}>Customer Portal</div>
          </div>
        </div>

        {/* headline */}
        <div style={{ position: 'relative', marginTop: 'auto', marginBottom: 'auto', maxWidth: '420px' }}>
          <div style={{ fontSize: '13px', fontWeight: 700, color: '#E8590C', textTransform: 'uppercase', letterSpacing: '1.4px', marginBottom: '18px' }}>Field Operations Platform</div>
          <h1 style={{ fontSize: '38px', fontWeight: 800, color: '#fff', lineHeight: 1.18, letterSpacing: '-.8px' }}>Track every delivery.<br/>Sign every docket.<br/>One portal.</h1>
          <p style={{ fontSize: '14.5px', color: '#9CA9BD', lineHeight: 1.65, marginTop: '20px' }}>Monitor explosives deliveries to your mine sites, sign delivery dockets digitally, and keep your contract and invoices in view — in real time.</p>

          {/* feature ticks */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', marginTop: '32px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}><div style={{ width: '30px', height: '30px', borderRadius: '8px', background: 'rgba(255,255,255,.07)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}><i className="ti ti-truck-delivery" style={{ fontSize: '16px', color: '#E8590C' }}></i></div><span style={{ fontSize: '13.5px', color: '#C7D0DD', fontWeight: 500 }}>Live delivery tracking across all your sites</span></div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}><div style={{ width: '30px', height: '30px', borderRadius: '8px', background: 'rgba(255,255,255,.07)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}><i className="ti ti-signature" style={{ fontSize: '16px', color: '#E8590C' }}></i></div><span style={{ fontSize: '13.5px', color: '#C7D0DD', fontWeight: 500 }}>Secure digital docket sign-off</span></div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}><div style={{ width: '30px', height: '30px', borderRadius: '8px', background: 'rgba(255,255,255,.07)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}><i className="ti ti-file-invoice" style={{ fontSize: '16px', color: '#E8590C' }}></i></div><span style={{ fontSize: '13.5px', color: '#C7D0DD', fontWeight: 500 }}>Contract usage &amp; invoices at a glance</span></div>
          </div>
        </div>

        {/* footer */}
        <div style={{ position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '11.5px', color: '#5B6678' }}>
          <span>© 2026 Solar Industries India Ltd.</span>
          <span>Licensed explosives manufacturer</span>
        </div>
      </div>

      {/* ══════════ RIGHT: login form ══════════ */}
      <div style={{ flex: 1, background: '#F4F7FB', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '40px', overflowY: 'auto' }}>
        <div style={{ width: '100%', maxWidth: '392px' }}>
          <div style={{ marginBottom: '28px' }}>
            <h2 style={{ fontSize: '25px', fontWeight: 800, color: '#111827', letterSpacing: '-.5px' }}>Sign in to your portal</h2>
            <p style={{ fontSize: '13.5px', color: '#6B7280', marginTop: '6px' }}>Welcome back. Enter your credentials to continue.</p>
          </div>

          {/* customer badge */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '11px', background: '#fff', border: '1px solid #E8EDF3', borderRadius: '11px', padding: '11px 14px', marginBottom: '22px' }}>
            <div style={{ width: '34px', height: '34px', borderRadius: '8px', background: '#EEF3FA', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}><i className="ti ti-building-factory-2" style={{ fontSize: '18px', color: '#1E3A5C' }}></i></div>
            <div style={{ flex: 1, minWidth: 0 }}><div style={{ fontSize: '13px', fontWeight: 700, color: '#111827' }}>JK Cement Works</div><div style={{ fontSize: '11px', color: '#9CA3AF' }}>Panna, Madhya Pradesh · Customer ID 6201</div></div>
            <a className="link" style={{ fontSize: '12px', cursor: 'pointer' }} onClick={handleSwitchAccount}>Switch</a>
          </div>

          {/* form */}
          <div style={{ marginBottom: '16px' }}>
            <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 600, color: '#374151', marginBottom: '7px' }}>Email or User ID</label>
            <div className="inp-wrap"><i className="ti ti-user lead"></i><input className="inp" id="email" placeholder="rajesh.sharma@jkcement.com" /></div>
          </div>

          <div style={{ marginBottom: '14px' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '7px' }}><label style={{ fontSize: '12.5px', fontWeight: 600, color: '#374151' }}>Password</label><a className="link" style={{ fontSize: '12px', cursor: 'pointer' }} onClick={handleForgot}>Forgot password?</a></div>
            <div className="inp-wrap">
              <i className="ti ti-lock lead"></i>
              <input className="inp" type={show ? 'text' : 'password'} id="pw" placeholder="Enter your password" />
              <button className="eye" onClick={() => setShow(!show)}>
                <i className={show ? "ti ti-eye-off" : "ti ti-eye"}></i>
              </button>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '22px' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: '9px', cursor: 'pointer' }} onClick={() => setRemember(!remember)}>
              <span className={`check ${remember ? 'on' : ''}`}>
                <i className="ti ti-check" style={{ fontSize: '12px', color: '#fff', display: remember ? 'block' : 'none' }}></i>
              </span>
              <span style={{ fontSize: '12.5px', color: '#4B5563', fontWeight: 500 }}>Keep me signed in</span>
            </label>
          </div>

          <button className="login-btn" onClick={handleSignIn}><i className="ti ti-login-2" style={{ fontSize: '17px' }}></i>Sign in</button>

          {/* divider */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', margin: '22px 0' }}>
            <div style={{ flex: 1, height: '1px', background: '#E3E8EF' }}></div><span style={{ fontSize: '11px', color: '#9CA3AF', fontWeight: 500 }}>OR</span><div style={{ flex: 1, height: '1px', background: '#E3E8EF' }}></div>
          </div>

          <button className="btn-orange" style={{ background: '#fff', color: '#1E3A5C', border: '1.5px solid #D8E0EA' }} onClick={handleSSO}><i className="ti ti-shield-lock" style={{ fontSize: '17px' }}></i>Sign in with company SSO</button>

          <p style={{ fontSize: '12px', color: '#9CA3AF', textAlign: 'center', marginTop: '24px', lineHeight: 1.6 }}>Trouble signing in? Contact your Solar Industries<br/>account manager or <a className="link" style={{ cursor: 'pointer' }} onClick={handleSupport}>portal support</a>.</p>

          {/* security note */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px', marginTop: '20px', fontSize: '11px', color: '#9CA3AF' }}><i className="ti ti-lock-check" style={{ fontSize: '14px', color: '#16A34A' }}></i>Secured · 256-bit TLS encryption</div>
        </div>
      </div>
    </div>
  );
}
