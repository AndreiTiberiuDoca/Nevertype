const $ = selector => document.querySelector(selector);
const { text: siteText, translate: translateSiteNode } = window.neverTypePreferences;
async function copyText(text,button,label){try{await navigator.clipboard.writeText(text);button.textContent=siteText(label)}catch{button.textContent=siteText('Copiere indisponibilă')}}

const menu = $('.menu-toggle');
const navigation = $('#navigation');

function setMenuOpen(open) {
  menu.setAttribute('aria-expanded', String(open));
  menu.setAttribute('aria-label', siteText(open ? 'Închide meniul' : 'Deschide meniul'));
  navigation.classList.toggle('open', open);
}

if (menu && navigation) {
  menu.addEventListener('click', () => setMenuOpen(menu.getAttribute('aria-expanded') !== 'true'));
  navigation.querySelectorAll('a').forEach(link => link.addEventListener('click', () => setMenuOpen(false)));
  document.querySelector('.site-header').addEventListener('keydown', event => {
    if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
      setMenuOpen(false);
      menu.focus();
    }
  });

  document.addEventListener('site:language', () => {
    setMenuOpen(menu.getAttribute('aria-expanded') === 'true');
  });
}
const legal={terms:{title:'Termeni și condiții',body:'<p>Documentul complet de termeni și condiții este în pregătire.</p><h3>Despre această prezentare</h3><p>Website-ul prezintă NeverType, un proiect Bookworm Development SRL. Demonstrațiile folosesc exemple fictive și ilustrează fluxuri de lucru; nu reprezintă un serviciu de consultație medicală.</p><p>Solicitarea unui demo nu creează un cont și nu constituie o comandă sau un angajament de plată. Configurația, disponibilitatea și condițiile comerciale se stabilesc direct cu echipa.</p><p>Pentru condițiile aplicabile produsului, contactează-ne înainte de implementare.</p>'},privacy:{title:'Politica de confidențialitate',body:'<p>Politica completă este în pregătire. Informațiile de mai jos descriu funcționarea acestei pagini.</p><h3>Cererea de demo</h3><p>Când trimiți formularul, datele introduse sunt procesate de FormSubmit pentru a livra cererea la ghepesdoru@yahoo.com. FormSubmit declară că păstrează cererile timp de 30 de zile. <a href="https://formsubmit.co/privacy.pdf">Informații despre confidențialitate la FormSubmit</a>.</p><p>Datele trimise sunt destinate discutării cererii de demonstrație. Nu transmite date de pacient sau documente medicale. Pentru detalii despre păstrarea corespondenței și prelucrarea datelor, contactează Bookworm Development SRL.</p><h3>Demonstrații și găzduire</h3><p>Demo-ul nu activează microfonul și folosește texte fictive. Exportul se pregătește în browser. Fonturile și logo-urile sunt găzduite împreună cu pagina. Serviciul de găzduire poate procesa date tehnice de acces potrivit propriilor condiții.</p>'},gdpr:{title:'GDPR / Protecția datelor',body:'<p>Această secțiune completează informațiile despre formular. Documentația completă a produsului se stabilește înainte de implementare.</p><h3>Date de contact</h3><p>Pentru întrebări despre datele transmise prin email sau o cerere de acces, rectificare ori ștergere, contactează Bookworm Development SRL la adresa de mai jos. Cererile se analizează în funcție de situație și de obligațiile aplicabile.</p><h3>Implementarea în clinică</h3><p>Locul stocării și procesării, persoanele autorizate, politica de retenție și responsabilitățile părților trebuie clarificate în documentația soluției Enterprise. Vizualul de server nu confirmă o anumită arhitectură sau certificare.</p><p>Nu introduce date de sănătate în cererea de demo. Protecția datelor medicale se discută separat, cu echipa organizației.</p>'}};
const dialog=$('#legal-dialog');document.querySelectorAll('[data-legal]').forEach(button=>button.addEventListener('click',()=>{const c=legal[button.dataset.legal];$('#legal-title').textContent=siteText(c.title);$('#legal-body').innerHTML=c.body;translateSiteNode($('#legal-body'));dialog.showModal()}));$('.dialog-close').addEventListener('click',()=>dialog.close());dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close()}});

