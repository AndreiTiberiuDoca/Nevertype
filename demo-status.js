(() => {
  const form = document.getElementById('demo-form');
  const submitButton = form.querySelector('button[type="submit"]');
  const status = document.getElementById('demo-submit-status');
  const confirmation = document.getElementById('demo-confirmation');

  form.addEventListener('submit', event => {
    if (submitButton.disabled) {
      event.preventDefault();
      return;
    }
    submitButton.disabled = true;
    confirmation.hidden = true;
    status.textContent = window.neverTypePreferences.text('Se trimite cererea…');
  });

  window.addEventListener('pageshow', () => {
    submitButton.disabled = false;
    status.textContent = '';
  });

  if (new URLSearchParams(location.search).get('cerere') === 'trimisa') {
    confirmation.hidden = false;
    confirmation.focus({ preventScroll: true });
  }
})();
