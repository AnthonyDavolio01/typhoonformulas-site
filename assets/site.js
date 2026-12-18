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

const carousel = document.querySelector('.showcase');
if (carousel) {
  const tabs = [...carousel.querySelectorAll('.rail button')];
  const slides = [...carousel.querySelectorAll('.slide')];
  const [prev,next] = carousel.querySelectorAll('.controls button');
  const counter = carousel.querySelector('.controls span');
  const stage = carousel.querySelector('.stage');
  let active = 0;
  function show(index, focus = false) {
    active = (index + slides.length) % slides.length;
    slides.forEach((slide,i) => {
      slide.hidden = i !== active;
      tabs[i].setAttribute('aria-pressed', String(i === active));
    });
    counter.textContent = String(active + 1).padStart(2,'0') + ' / ' + String(slides.length).padStart(2,'0');
    const tab = tabs[active];
    if (focus) tab.focus({preventScroll:true});
    const list = tab.parentElement;
    list.scrollLeft += tab.getBoundingClientRect().left - list.getBoundingClientRect().left - (list.clientWidth - tab.offsetWidth) / 2;
  }
  tabs.forEach((tab,i) => tab.onclick = () => show(i));
  prev.onclick = () => show(active - 1);
  next.onclick = () => show(active + 1);
  carousel.onkeydown = e => {
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      e.preventDefault();
      show(active + (e.key === 'ArrowLeft' ? -1 : 1), true);
    }
  };
  let touch;
  stage.ontouchstart = e => { touch = e.touches.length === 1 ? e.touches[0] : null; };
  stage.ontouchend = e => {
    if (!touch) return;
    const dx = touch.clientX - e.changedTouches[0].clientX;
    const dy = touch.clientY - e.changedTouches[0].clientY;
    if (Math.abs(dx) > Math.max(48,Math.abs(dy)*1.5)) show(active + Math.sign(dx));
    touch = null;
  };
}
const filters = document.querySelectorAll('.filters button');
filters.forEach(button => {
  button.onclick = () => {
    filters.forEach(item => item.setAttribute('aria-pressed',String(item === button)));
    document.querySelectorAll('.catalog figure').forEach(item => {
      item.hidden = button.value !== 'All' && item.dataset.category !== button.value;
    });
    document.querySelectorAll('#catalog .brand-block').forEach(section => {
      section.hidden = !section.querySelector('figure:not([hidden])');
    });
  };
});
document.querySelectorAll('#catalog .brand-block').forEach(section => {
  document.querySelectorAll('a[href="#' + section.id + '"]').forEach(link => {
    link.onclick = () => filters[0].click();
  });
});
document.querySelectorAll('img[src^="https://jonescbd.com/"]').forEach(img => {
  img.onerror = () => {
    img.classList.add('failed');
    if (!img.parentElement.querySelector('span')) img.parentElement.textContent = 'Jones CBD';
  };
  if (img.complete && !img.naturalWidth) img.onerror();
});
if (form) {
  const type = new URLSearchParams(location.search).get('service');
  const index = {manufacturing:0,research:1,commerce:2,marketing:3,seo:3,shipping:4,fulfillment:4,support:5};
  if (Object.hasOwn(index,type)) form.elements.service.selectedIndex = index[type];
}
