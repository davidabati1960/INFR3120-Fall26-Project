// Preserve the same session and navigation on the temporary EJS incident pages.
const logoutForm = document.getElementById('logoutForm');
if (logoutForm) {
  logoutForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    const button = logoutForm.querySelector('button');
    const message = document.getElementById('navigationError');
    button.disabled = true;
    message.hidden = true;
    try {
      const response = await fetch('/api/auth/logout', {
        method: 'POST', credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' }, body: '{}'
      });
      if (!response.ok) throw new Error('Logout failed. Please try again.');
      window.location.assign('/login');
    } catch (error) {
      message.textContent = error.message || 'Cannot reach the server.';
      message.hidden = false;
      button.disabled = false;
    }
  });
}
