/* =========================================================
   Solar Industries – Customer Portal · Login Page JS
   ========================================================= */

document.addEventListener('DOMContentLoaded', () => {

  /* ---------- Password show / hide ---------- */
  const eyeToggle  = document.getElementById('eyeToggle');
  const eyeIcon    = document.getElementById('eyeIcon');
  const passwordEl = document.getElementById('password');

  if (eyeToggle && passwordEl && eyeIcon) {
    eyeToggle.addEventListener('click', () => {
      const isHidden = passwordEl.type === 'password';
      passwordEl.type = isHidden ? 'text' : 'password';
      eyeIcon.className = isHidden ? 'ti ti-eye-off' : 'ti ti-eye';
    });
  }

  /* ---------- Remember-me checkbox ---------- */
  const rememberLabel = document.getElementById('rememberLabel');
  const rememberBox   = document.getElementById('rememberBox');

  if (rememberLabel && rememberBox) {
    rememberLabel.addEventListener('click', (e) => {
      e.preventDefault();
      rememberBox.classList.toggle('on');
    });
  }

  /* ---------- Sign In button ---------- */
  const signInBtn = document.getElementById('signInBtn');
  if (signInBtn) {
    signInBtn.addEventListener('click', () => {
      window.location.href = 'dashboard.html';
    });
  }

  /* ---------- SSO button ---------- */
  const ssoBtn = document.getElementById('ssoBtn');
  if (ssoBtn) {
    ssoBtn.addEventListener('click', () => {
      alert('Redirecting to company SSO\u2026');
    });
  }

  /* ---------- Forgot password ---------- */
  const forgotLink = document.getElementById('forgotLink');
  if (forgotLink) {
    forgotLink.addEventListener('click', (e) => {
      e.preventDefault();
      alert('Password reset link sent to your registered email.');
    });
  }

  /* ---------- Switch account ---------- */
  const switchAccount = document.getElementById('switchAccount');
  if (switchAccount) {
    switchAccount.addEventListener('click', (e) => {
      e.preventDefault();
      alert('Switch account / customer.');
    });
  }

  /* ---------- Support link ---------- */
  const supportLink = document.getElementById('supportLink');
  if (supportLink) {
    supportLink.addEventListener('click', (e) => {
      e.preventDefault();
      alert('Contact portal support.');
    });
  }

});
