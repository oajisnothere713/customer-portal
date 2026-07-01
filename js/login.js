document.addEventListener('DOMContentLoaded', () => {
  let show = false;
  let remember = true;

  const pwInput = document.getElementById('pw');
  const toggleEye = document.getElementById('toggleEye');
  const eyeIcon = document.getElementById('eyeIcon');
  
  toggleEye.addEventListener('click', () => {
    show = !show;
    pwInput.type = show ? 'text' : 'password';
    eyeIcon.className = show ? 'ti ti-eye-off' : 'ti ti-eye';
  });

  const rememberCheck = document.getElementById('rememberCheck');
  const rememberIcon = document.getElementById('rememberIcon');
  const toggleRemember = document.getElementById('toggleRemember');

  toggleRemember.addEventListener('click', () => {
    remember = !remember;
    rememberCheck.className = remember ? 'check on' : 'check';
    rememberIcon.style.display = remember ? 'block' : 'none';
  });

  document.getElementById('signIn').addEventListener('click', () => {
    window.location.href = 'dashboard.html';
  });

  document.getElementById('sso').addEventListener('click', () => {
    alert('Redirecting to company SSO...');
  });

  document.getElementById('forgot').addEventListener('click', () => {
    alert('Password reset link sent to your registered email.');
  });

  document.getElementById('switchAccount').addEventListener('click', () => {
    alert('Switch account / customer.');
  });

  document.getElementById('support').addEventListener('click', () => {
    alert('Contact portal support.');
  });
});
