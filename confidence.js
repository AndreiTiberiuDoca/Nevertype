const reviewFragment=document.querySelector('#confidence-fragment');
const reviewStatus=document.querySelector('#confidence-status');
const reviewButton=document.querySelector('#review-example');
let isReviewed=false;
function setReviewState(reviewed){
  isReviewed=reviewed;
  reviewFragment.innerHTML=reviewed?'Dureri cronice la nivelul genunchilor, mai accentuate dimineața. Pacienta descrie redoare matinală.':'Dureri cronice la nivelul <mark class="confidence-red">jenunchilor</mark>, mai accentuate dimineața. <mark class="confidence-amber">Paciența</mark> descrie redoare matinală.';
  if (document.documentElement.lang === 'en') {
    reviewFragment.innerHTML = reviewed
      ? 'Chronic knee pain, worse in the morning. The patient reports morning stiffness.'
      : 'Chronic pain in the <mark class="confidence-red">knes</mark>, worse in the morning. <mark class="confidence-amber">The paitent</mark> reports morning stiffness.';
  }
  document.querySelector('.confidence-demo').classList.toggle('is-reviewed',reviewed);
  document.querySelectorAll('[data-review-state]').forEach(button=>button.setAttribute('aria-pressed',String((button.dataset.reviewState==='reviewed')===reviewed)));
  reviewStatus.textContent=siteText(reviewed ? 'Formulările din exemplu au fost revizuite.' : 'Două formulări de verificat în context.');
  reviewButton.firstChild.textContent=siteText(reviewed ? 'Arată marcajele' : 'Vezi varianta revizuită') + ' ';
}
document.querySelectorAll('[data-review-state]').forEach(button=>button.addEventListener('click',()=>setReviewState(button.dataset.reviewState==='reviewed')));
reviewButton.addEventListener('click',()=>setReviewState(!isReviewed));

document.addEventListener('site:language', () => setReviewState(isReviewed));
