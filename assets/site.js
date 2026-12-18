const toggle = document.querySelector('.toggle');
const menu = document.querySelector('#menu');
function setMenu(open) {
  toggle.setAttribute('aria-expanded', String(open));
  menu.classList.toggle('open', open);
}
toggle.onclick = () => setMenu(!menu.classList.contains('open'));
menu.onclick = () => setMenu(false);
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menu.classList.contains('open')) {
    setMenu(false);
    toggle.focus();
  }
});

const form = document.querySelector('#brief');
if (form) {
  const {service, format, details} = form.elements;
  const preset = new URLSearchParams(location.search).get('format');
  if ([...format.options].some(option => option.value === preset)) format.value = preset;
  const note = form.querySelector('[role=status]');
  const fallback = form.querySelector('[readonly]');
  const email = document.querySelector('.contact a').textContent;
  const brief = () => [...new FormData(form)].map(([key,value]) =>
    key[0].toUpperCase() + key.slice(1) + ': ' + value.trim()).join('\n');
  form.oninput = () => {
    fallback.hidden = true;
    details.setCustomValidity(details.value.trim() ? '' : 'Enter your project details.');
    note.textContent = 'Review and send in your email app, or copy the brief into webmail.';
  };
  form.onsubmit = event => {
    event.preventDefault();
    note.textContent = 'Send the draft in your email app. If nothing opened, copy your brief and email ' + email;
    location.href = 'mailto:' + email + '?subject=' + encodeURIComponent('Project inquiry – ' + service.value)
      + '&body=' + encodeURIComponent(brief());
  };
  document.querySelector('#copy').onclick = async () => {
    if (!form.reportValidity()) return;
    try {
      await navigator.clipboard.writeText(brief());
      note.textContent = 'Brief copied. Email it to ' + email;
    } catch {
      fallback.value = brief();
      fallback.hidden = false;
      fallback.select();
      note.textContent = 'Copy the selected text and email it to ' + email;
    }
  };
}

if (/^\/process\/?$/i.test(location.pathname) && location.pathname !== '/process/') {
  location.replace('/process/' + location.search + location.hash);
}
