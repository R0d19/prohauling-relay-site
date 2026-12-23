var CHROME_STORE_URL = 'https://chromewebstore.google.com/detail/prohauling-relay/kffhjamcojjcihbnakfehcogdcdknheb';

// Reject obvious test/placeholder/disposable emails AFTER the format check, so
// junk signups (test@test.com, mailinator, etc.) don't pollute the trial list
// with leads that only bounce. Domain OR local-part match = blocked.
function isJunkEmail(email) {
  var e = (email || '').toLowerCase().trim();
  var at = e.indexOf('@');
  if (at < 0) return true;
  var local = e.slice(0, at);
  var domain = e.slice(at + 1);
  var badDomains = [
    'test.com','test.test','test.org','test.net','example.com','example.net',
    'example.org','example.edu','domain.com','yourdomain.com','mydomain.com',
    'sample.com','fake.com','faker.com','notreal.com','nomail.com','localhost',
    'invalid','asdf.com','qwerty.com',
    'mailinator.com','guerrillamail.com','guerrillamail.info','grr.la',
    '10minutemail.com','tempmail.com','temp-mail.org','tempmail.dev','yopmail.com',
    'throwawaymail.com','trashmail.com','getnada.com','sharklasers.com','maildrop.cc',
    'dispostable.com','fakeinbox.com','mintemail.com','mohmal.com','emailondeck.com',
    'spam4.me','tmpmail.org','moakt.com','mailnesia.com'
  ];
  if (badDomains.indexOf(domain) !== -1) return true;
  var badLocals = ['test','testing','test123','asdf','asdfasdf','qwerty','example','fake','nobody','none','xxx','aaa','aaaa'];
  if (badLocals.indexOf(local) !== -1) return true;
  return false;
}

function submitWelcomeTrial(lang) {
  var emailEl  = document.getElementById('tw-email-' + lang);
  var btnEl    = document.getElementById('tw-btn-' + lang);
  var btnText  = document.getElementById('tw-btn-text-' + lang);
  var errEl    = document.getElementById('tw-error-' + lang);
  var email    = emailEl.value.trim();

  var emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  if (!email || !emailRe.test(email)) {
    errEl.textContent = lang === 'es'
      ? 'Por favor ingresa un correo válido.'
      : 'Please enter a valid email address.';
    errEl.style.display = 'block';
    return;
  }

  if (isJunkEmail(email)) {
    errEl.textContent = lang === 'es'
      ? 'Por favor usa un correo real para activar tu prueba.'
      : 'Please use a real email address to activate your trial.';
    errEl.style.display = 'block';
    return;
  }

  errEl.style.display = 'none';
  btnText.textContent = lang === 'es' ? 'Enviando…' : 'Sending…';
  btnEl.disabled = true;

  fetch('https://prohauling-backend-production.up.railway.app/api/license/trial-signup', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: email })
  })
  .then(function(r) { return r.json(); })
  .then(function(data) {
    if (data.success) {
      document.getElementById('twf-' + lang).style.display = 'none';
      document.getElementById('tw-success-' + lang).style.display = 'block';
      window.open(CHROME_STORE_URL, '_blank');
    } else {
      throw new Error(data.error || 'error');
    }
  })
  .catch(function() {
    btnText.textContent = lang === 'es' ? 'Activar Prueba' : 'Activate Trial';
    btnEl.disabled = false;
    errEl.textContent = lang === 'es'
      ? 'Algo salió mal. Inténtalo de nuevo.'
      : 'Something went wrong. Please try again.';
    errEl.style.display = 'block';
  });
}

function setLang(lang) {
  document.getElementById('lang-en').style.display = lang === 'en' ? 'flex' : 'none';
  document.getElementById('lang-es').style.display = lang === 'es' ? 'flex' : 'none';
  document.getElementById('btnEn').classList.toggle('active', lang === 'en');
  document.getElementById('btnEs').classList.toggle('active', lang === 'es');
  document.getElementById('backLink').textContent = lang === 'en' ? '← Back to home' : '← Inicio';
  localStorage.setItem('prh_lang', lang);
}

document.addEventListener('DOMContentLoaded', function() {
  document.getElementById('btnEn').addEventListener('click', function() { setLang('en'); });
  document.getElementById('btnEs').addEventListener('click', function() { setLang('es'); });
  document.getElementById('tw-btn-en').addEventListener('click', function() { submitWelcomeTrial('en'); });
  document.getElementById('tw-btn-es').addEventListener('click', function() { submitWelcomeTrial('es'); });

  // restore saved language
  var saved = localStorage.getItem('prh_lang');
  if (saved === 'es') setLang('es');
});
