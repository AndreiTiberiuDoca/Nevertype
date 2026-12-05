const $ = selector => document.querySelector(selector);
const consultation = [
  ['Motivul prezentării', 'Pacientul se prezintă pentru o consultație de control.'],
  ['Observații', 'Spune că simptomele s-au redus de la ultima consultație.'],
  ['Plan', 'Stabilim următorul control după ce revizuim rezultatele.'],
];
const dictatedConsultation = consultation.map(([, body]) => body).join(' ');
const externalText = 'Vă transmitem documentele aferente consultației de control. Vă rugăm să confirmați primirea acestora.';
const scenarios = {
  template: {
    label: 'NOTIȚE DICTATE',
    title: 'Notă de consultație',
    spoken: dictatedConsultation,
    help: 'Șablonul distribuie notițele în secțiunile documentului.',
    sections: consultation,
  },
  free: {
    label: 'NOTIȚE DICTATE',
    title: 'Notă fără șablon',
    spoken: dictatedConsultation,
    help: 'Dictarea rămâne un text continuu, pe care medicul îl poate ajusta în editor.',
    sections: [['', dictatedConsultation]],
  },
  external: {
    label: 'DICTARE ÎNTR-UN CÂMP EXTERN',
    title: 'Câmp de text într-o altă aplicație',
    spoken: externalText,
    help: 'Exemplul ilustrează dictarea într-un câmp activ. La demo verificăm compatibilitatea cu aplicația ta.',
    sections: [['', externalText]],
  },
};
const scenarioButtons = [...document.querySelectorAll('[data-scenario]')];
const play = $('#play');
const copy = $('#copy');
const result = $('#result');
const demoState = $('#demo-state');
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
let selected = 'template';
let replayTimer = null;
const templateFields = [];

function scenarioData(key) {
  const scenario = scenarios[key];
  if (key !== 'template') return scenario;
  const customSections = templateFields.map(field => [field.name, field.body.trim()]);
  const spoken = [scenario.spoken, ...customSections.map(([, body]) => body)].filter(Boolean).join(' ');
  return { ...scenario, spoken, sections: [...consultation, ...customSections] };
}

function addSection(target, [heading, body]) {
  const block = document.createElement('div');
  block.className = 'result-block';
  if (heading) {
    const title = document.createElement('h4');
    title.textContent = heading;
    block.append(title);
  }
  const text = document.createElement('p');
  text.textContent = body || 'Secțiune necompletată';
  block.append(text);
  target.append(block);
}

function renderSections(target, sections) {
  target.replaceChildren();
  sections.forEach(section => addSection(target, section));
}

function exportData() {
  const key = selected === 'external' ? 'template' : selected;
  return { ...scenarioData(key), key };
}

function finishDemo() {
  clearTimeout(replayTimer);
  replayTimer = null;
  renderSections(result, scenarioData(selected).sections);
  play.textContent = 'Redă simularea';
  copy.disabled = false;
  demoState.textContent = '';
}

function chooseScenario(key) {
  if (!Object.hasOwn(scenarios, key)) return;
  selected = key;
  finishDemo();
  const data = scenarioData(key);
  scenarioButtons.forEach(button => {
    const active = button.dataset.scenario === key;
    button.classList.toggle('active', active);
    button.setAttribute('aria-pressed', String(active));
  });
  $('#scenario-label').textContent = data.label;
  $('#spoken').textContent = '„' + data.spoken + '”';
  $('#scenario-help').textContent = data.help;
  $('#document-title').textContent = data.title;
  $('#demo-output-label').textContent = key === 'external' ? 'CÂMP COMPLETAT' : 'DOCUMENT REZULTAT';
  $('#demo-output-note').textContent = key === 'external'
    ? 'Exemplu de text afișat în câmpul activ.'
    : 'Documentul se actualizează când testezi șablonul.';
  copy.textContent = 'Copiază textul';
  const exported = exportData();
  $('#export-title').textContent = exported.title;
  renderSections($('#export-content'), exported.sections);
}

scenarioButtons.forEach(button => button.addEventListener('click', () => chooseScenario(button.dataset.scenario)));
$('#test-template').addEventListener('click', () => {
  chooseScenario('template');
  demoState.textContent = 'Șablon aplicat. Poți copia sau exporta documentul.';
  const target = templateFields.length ? result.lastElementChild : $('#document-title');
  target.tabIndex = -1;
  target.focus({ preventScroll: true });
  target.scrollIntoView({ block: 'center' });
});

play.addEventListener('click', () => {
  if (replayTimer !== null || reduceMotion.matches) {
    finishDemo();
    demoState.textContent = 'Exemplul este complet.';
    return;
  }
  const sections = scenarioData(selected).sections;
  result.replaceChildren();
  copy.disabled = true;
  play.textContent = 'Oprește simularea';
  demoState.textContent = 'Textul se așază în document…';
  let index = 0;
  function showNext() {
    addSection(result, sections[index++]);
    if (index === sections.length) {
      finishDemo();
      demoState.textContent = 'Exemplul este complet.';
      return;
    }
    replayTimer = setTimeout(showNext, 500);
  }
  replayTimer = setTimeout(showNext, 350);
});

reduceMotion.addEventListener('change', () => {
  if (reduceMotion.matches && replayTimer !== null) finishDemo();
});

async function copyText(text,button,label){try{await navigator.clipboard.writeText(text);button.textContent=label}catch{button.textContent='Copiere indisponibilă'}}

copy.addEventListener('click', () => {
  const text = scenarioData(selected).sections.map(([heading, body]) => [heading, body].filter(Boolean).join('\n')).join('\n\n');
  copyText(text, copy, 'Text copiat');
});
const fieldForm = $('#field-form');
const fieldInput = $('#field-name');
const fieldStatus = $('#field-status');

fieldInput.addEventListener('input', () => fieldInput.setCustomValidity(''));

fieldForm.addEventListener('submit', event => {
  event.preventDefault();
  const name = fieldInput.value.trim();
  if (!name) {
    fieldInput.setCustomValidity('Scrie denumirea secțiunii.');
    fieldInput.reportValidity();
    return;
  }
  if (consultation.length + templateFields.length >= 6) {
    fieldStatus.textContent = 'Exemplul permite cel mult șase secțiuni.';
    return;
  }
  const isDuplicate = scenarioData('template').sections.some(([heading]) =>
    heading.localeCompare(name, 'ro', { sensitivity: 'accent' }) === 0);
  if (isDuplicate) {
    fieldStatus.textContent = 'Această secțiune există deja.';
    return;
  }

  const field = { name, body: '' };
  templateFields.push(field);
  const row = document.createElement('div');
  row.className = 'template-field template-field-custom';
  const heading = document.createElement('strong');
  heading.textContent = name;
  const bodyInput = document.createElement('textarea');
  bodyInput.rows = 2;
  bodyInput.maxLength = 400;
  bodyInput.placeholder = 'Scrie un text fictiv pentru această secțiune';
  bodyInput.setAttribute('aria-label', 'Conținut pentru ' + name);
  bodyInput.addEventListener('input', () => {
    field.body = bodyInput.value;
    chooseScenario(selected);
  });

  const remove = document.createElement('button');
  remove.className = 'inline-link';
  remove.type = 'button';
  remove.textContent = 'Elimină';
  remove.setAttribute('aria-label', 'Elimină secțiunea ' + name);
  remove.addEventListener('click', () => {
    templateFields.splice(templateFields.indexOf(field), 1);
    row.remove();
    chooseScenario(selected);
    fieldStatus.textContent = 'Secțiunea a fost eliminată.';
    fieldInput.focus();
  });

  row.append(heading, remove, bodyInput);
  $('#template-fields').append(row);
  fieldInput.value = '';
  chooseScenario(selected);
  fieldStatus.textContent = 'Secțiune adăugată. Poți completa textul și testa șablonul.';
  bodyInput.focus();
});

const menu = $('.menu-toggle');
const navigation = $('#navigation');

function setMenuOpen(open) {
  menu.setAttribute('aria-expanded', String(open));
  menu.setAttribute('aria-label', open ? 'Închide meniul' : 'Deschide meniul');
  navigation.classList.toggle('open', open);
}

menu.addEventListener('click', () => setMenuOpen(menu.getAttribute('aria-expanded') !== 'true'));
navigation.querySelectorAll('a').forEach(link => link.addEventListener('click', () => setMenuOpen(false)));
document.querySelector('.site-header').addEventListener('keydown', event => {
  if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
    setMenuOpen(false);
    menu.focus();
  }
});
const legal={terms:{title:'Termeni și condiții',body:'<p>Documentul complet de termeni și condiții este în pregătire.</p><h3>Despre această prezentare</h3><p>Website-ul prezintă NeverType, un proiect Bookworm Development SRL. Demonstrațiile folosesc exemple fictive și ilustrează fluxuri de lucru; nu reprezintă un serviciu de consultație medicală.</p><p>Solicitarea unui demo nu creează un cont și nu constituie o comandă sau un angajament de plată. Configurația, disponibilitatea și condițiile comerciale se stabilesc direct cu echipa.</p><p>Pentru condițiile aplicabile produsului, contactează-ne înainte de implementare.</p>'},privacy:{title:'Politica de confidențialitate',body:'<p>Politica completă este în pregătire. Informațiile de mai jos descriu funcționarea acestei pagini.</p><h3>Cererea de demo</h3><p>Formularul pregătește local o cerere cu numele, emailul și organizația. Pagina nu o trimite automat și nu salvează câmpurile în stocarea browserului. Tu trimiți emailul către contact@bookworms.tech din aplicația ta de email.</p><p>Datele trimise sunt destinate discutării cererii de demonstrație. Nu transmite date de pacient sau documente medicale. Pentru detalii despre păstrarea corespondenței și prelucrarea datelor, contactează Bookworm Development SRL.</p><h3>Demonstrații și găzduire</h3><p>Demo-ul nu activează microfonul. Textele introduse se prelucrează local în pagină. Exportul se pregătește în browser. Fonturile și logo-urile sunt găzduite împreună cu pagina. Serviciul de găzduire poate procesa date tehnice de acces potrivit propriilor condiții.</p>'},gdpr:{title:'GDPR / Protecția datelor',body:'<p>Această secțiune completează informațiile despre formular. Documentația completă a produsului se stabilește înainte de implementare.</p><h3>Date de contact</h3><p>Pentru întrebări despre datele transmise prin email sau o cerere de acces, rectificare ori ștergere, contactează Bookworm Development SRL la adresa de mai jos. Cererile se analizează în funcție de situație și de obligațiile aplicabile.</p><h3>Implementarea în clinică</h3><p>Locul stocării și procesării, persoanele autorizate, politica de retenție și responsabilitățile părților trebuie clarificate în documentația soluției Enterprise. Vizualul de server nu confirmă o anumită arhitectură sau certificare.</p><p>Nu introduce date de sănătate în cererea de demo. Protecția datelor medicale se discută separat, cu echipa organizației.</p>'}};
const dialog=$('#legal-dialog');document.querySelectorAll('[data-legal]').forEach(button=>button.addEventListener('click',()=>{const c=legal[button.dataset.legal];$('#legal-title').textContent=c.title;$('#legal-body').innerHTML=c.body;dialog.showModal()}));$('.dialog-close').addEventListener('click',()=>dialog.close());dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close()}});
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
  const fields = [...form.querySelectorAll('input')];
  for (const field of fields) {
    field.value = field.value.trim();
    const invalid = !field.validity.valid;
    field.classList.toggle('invalid', invalid);
    if (invalid) field.setAttribute('aria-invalid', 'true');
    else field.removeAttribute('aria-invalid');
  }
  if (!form.reportValidity()) {
    formStatus.className = 'error';
    formStatus.textContent = 'Verifică datele din câmpurile evidențiate.';
    return;
  }

  const data = new FormData(form);
  requestText = [
    'Bună ziua,', '', 'Aș dori o demonstrație NeverType.',
    '', 'Nume: ' + data.get('name'), 'Clinică sau organizație: ' + data.get('company'),
    'Email: ' + data.get('email'), '', 'Vă mulțumesc.',
  ].join('\n');
  const recipient = 'contact@bookworms.tech';
  const subject = 'Solicitare demo NeverType';
  const headers = [
    'To: ' + recipient,
    'Subject: ' + subject,
    'MIME-Version: 1.0',
    'Content-Type: text/plain; charset=UTF-8',
    'Content-Transfer-Encoding: 8bit',
  ].join('\r\n');
  if (requestUrl) URL.revokeObjectURL(requestUrl);
  requestUrl = URL.createObjectURL(new Blob([headers, '\r\n\r\n', requestText.replaceAll('\n', '\r\n')], {type:'message/rfc822'}));
  $('#download-request').href = requestUrl;
  $('#email-fallback').hidden = false;
  $('#copy-request').textContent = 'Copiază cererea';
  formStatus.className = '';
  formStatus.textContent = 'Cererea este pregătită. Trimite-o din aplicația ta de email sau copiaz-o de mai jos.';
  formStatus.focus();
  window.location.href = 'mailto:' + recipient + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(requestText);
});

$('#copy-request').addEventListener('click', () => copyText(requestText, $('#copy-request'), 'Cerere copiată'));
function xmlEscape(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'}[c]))}
function crc32(bytes){let crc=0xffffffff;for(const byte of bytes){crc^=byte;for(let b=0;b<8;b++)crc=(crc>>>1)^(crc&1?0xedb88320:0)}return(crc^0xffffffff)>>>0}
function zipStored(files){const chunks=[],central=[];let offset=0,centralSize=0;const enc=new TextEncoder();for(const[name,content]of Object.entries(files)){const n=enc.encode(name),data=enc.encode(content),crc=crc32(data),header=new Uint8Array(30+n.length),v=new DataView(header.buffer);v.setUint32(0,0x04034b50,true);v.setUint16(4,20,true);v.setUint16(6,0x800,true);v.setUint32(14,crc,true);v.setUint32(18,data.length,true);v.setUint32(22,data.length,true);v.setUint16(26,n.length,true);header.set(n,30);chunks.push(header,data);const c=new Uint8Array(46+n.length),d=new DataView(c.buffer);d.setUint32(0,0x02014b50,true);d.setUint16(4,20,true);d.setUint16(6,20,true);d.setUint16(8,0x800,true);d.setUint32(16,crc,true);d.setUint32(20,data.length,true);d.setUint32(24,data.length,true);d.setUint16(28,n.length,true);d.setUint32(42,offset,true);c.set(n,46);central.push(c);centralSize+=c.length;offset+=header.length+data.length}const end=new Uint8Array(22),v=new DataView(end.buffer);v.setUint32(0,0x06054b50,true);v.setUint16(8,central.length,true);v.setUint16(10,central.length,true);v.setUint32(12,centralSize,true);v.setUint32(16,offset,true);return new Blob([...chunks,...central,end],{type:'application/vnd.openxmlformats-officedocument.wordprocessingml.document'})}
function createDocx(data){const para=(s,bold=false)=>'<w:p><w:r><w:rPr>'+(bold?'<w:b/>':'')+'<w:rFonts w:ascii="Calibri" w:hAnsi="Calibri"/><w:sz w:val="22"/></w:rPr><w:t xml:space="preserve">'+xmlEscape(s)+'</w:t></w:r></w:p>',body=para(data.title,true)+para('Exemplu fictiv NeverType — fără date de pacient')+data.sections.map(([h,b])=>(h?para(h,true):'')+para(b)).join('');return zipStored({'[Content_Types].xml':'<?xml version="1.0" encoding="UTF-8"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>','_rels/.rels':'<?xml version="1.0" encoding="UTF-8"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>','word/document.xml':'<?xml version="1.0" encoding="UTF-8"?><w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>'+body+'<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1440" w:right="1440" w:bottom="1440" w:left="1440"/></w:sectPr></w:body></w:document>'})}
$('#export-docx').addEventListener('click',()=>{try{const data=exportData(),url=URL.createObjectURL(createDocx(data)),a=document.createElement('a');a.href=url;a.download='nevertype-'+data.key+'-exemplu.docx';a.click();setTimeout(()=>URL.revokeObjectURL(url),30000);$('#export-status').textContent='Documentul DOCX a fost pregătit pentru descărcare.'}catch{$('#export-status').textContent='Exportul nu a reușit. Încearcă din nou.'}});
$('#export-pdf').addEventListener('click',()=>{const data=exportData(),win=window.open('','_blank');if(!win){$('#export-status').textContent='Permite deschiderea ferestrei pentru a pregăti PDF-ul.';return}const content='<h1>'+xmlEscape(data.title)+'</h1><p class="note">Exemplu fictiv NeverType · Fără date de pacient</p>'+data.sections.map(([h,b])=>(h?'<h2>'+xmlEscape(h)+'</h2>':'')+'<p>'+xmlEscape(b)+'</p>').join('');win.document.write('<!doctype html><html lang="ro"><head><meta charset="utf-8"><title>NeverType — document exemplu</title><style>body{font:0.9375rem Arial,sans-serif;line-height:1.8;max-width:43.75rem;margin:4.0625rem auto;color:#00081c;padding:0 1.875rem}h1{font-size:1.75rem}h2{font-size:1rem;margin:1.5625rem 0 0.5rem}.note{font-size:0.6875rem;color:#778398}.print-button{background:#0066ff;color:white;border:0;border-radius:0.3125rem;padding:0.75rem 1.125rem;cursor:pointer}aside{border-bottom:0.0625rem solid #dfe2e7;padding-bottom:1.25rem;margin-bottom:2.1875rem;font-size:0.75rem;color:#657087}@media print{aside{display:none}body{margin:0;max-width:none;padding:0}@page{size:A4;margin:25mm}}</style></head><body><aside>Alege „Salvează ca PDF” în fereastra de tipărire.<br><button class="print-button" onclick="window.print()">Tipărește / Salvează PDF</button></aside>'+content+'</body></html>');win.document.close();$('#export-status').textContent='Documentul s-a deschis într-o fereastră nouă. Folosește „Salvează ca PDF” din opțiunile de tipărire.'});
chooseScenario('template');
