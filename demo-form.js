(() => {
  let requestText = '';
  let requestUrl = null;
  const form = $('#demo-form');
  const formStatus = $('#form-status');
  form.querySelector('[type=submit]').disabled = false;

  form.addEventListener('input', event => {
    const field = event.target;
    field.classList.remove('invalid');
    field.removeAttribute('aria-invalid');
    field.setCustomValidity('');
    formStatus.textContent = '';
    $('#email-fallback').hidden = true;
  });

  form.addEventListener('submit', event => {
    event.preventDefault();
    const fields = form.querySelectorAll('input, select, textarea');
    for (const field of fields) {
      field.value = field.value.trim();
      const invalid = !field.validity.valid;
      field.classList.toggle('invalid', invalid);
      if (invalid) field.setAttribute('aria-invalid', 'true');
      else field.removeAttribute('aria-invalid');
    }
    if (!form.reportValidity()) {
      formStatus.className = 'error';
      formStatus.textContent = siteText('Verifică datele din câmpurile evidențiate.');
      return;
    }

    const data = new FormData(form);
    const optionalDetails = [
      ['Telefon', data.get('phone')],
      ['Specialitate', data.get('specialty') ? form.elements.specialty.selectedOptions[0].textContent : ''],
      ['Număr de medici', data.get('doctorCount')],
      ['Mesaj', data.get('message')],
    ].filter(([, value]) => value)
      .map(([label, value]) => siteText(label) + ': ' + value);
    requestText = [
      siteText('Bună ziua,'), '', siteText('Aș dori o demonstrație NeverType.'),
      '', siteText('Nume:') + ' ' + data.get('name'), siteText('Clinică sau organizație:') + ' ' + data.get('company'),
      'Email: ' + data.get('email'), ...optionalDetails, '', siteText('Vă mulțumesc.'),
    ].join('\n');
    const recipient = 'contact@bookworms.tech';
    const subject = siteText('Solicitare demo NeverType');
    const headers = [
      'To: ' + recipient,
      'Subject: ' + subject,
      'MIME-Version: 1.0',
      'Content-Type: text/plain; charset=UTF-8',
      'Content-Transfer-Encoding: 8bit',
    ].join('\r\n');
    if (requestUrl) URL.revokeObjectURL(requestUrl);
    requestUrl = URL.createObjectURL(new Blob([headers, '\r\n\r\n', requestText.replace(/\r?\n/g, '\r\n')], {type:'message/rfc822'}));
    $('#download-request').href = requestUrl;
    $('#email-fallback').hidden = false;
    $('#copy-request').textContent = siteText('Copiază cererea');
    formStatus.className = '';
    formStatus.textContent = siteText('Cererea este pregătită. Trimite-o din aplicația ta de email sau copiaz-o de mai jos.');
    formStatus.focus();
    window.location.href = 'mailto:' + recipient + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(requestText);
  });

  $('#copy-request').addEventListener('click', () => copyText(requestText, $('#copy-request'), 'Cerere copiată'));

  document.addEventListener('site:language', () => {
    formStatus.textContent = '';
    $('#email-fallback').hidden = true;
  });
})();
