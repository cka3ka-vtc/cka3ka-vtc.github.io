export function initFaq() {
  document.querySelectorAll('.faq details').forEach(details => {
    const summary = details.querySelector('summary');
    if (!summary) return;
    let anim = null;

    summary.addEventListener('click', (e) => {
      e.preventDefault();
      if (anim) anim.cancel();
      const isOpen = details.classList.contains('is-open');
      const h0 = details.offsetHeight;
      if (!isOpen) {
        details.open = true;
        details.classList.add('is-open');
      } else {
        details.classList.remove('is-open');
      }
      const h1 = isOpen ? summary.offsetHeight : details.offsetHeight;
      anim = details.animate(
        [{ height: h0 + 'px' }, { height: h1 + 'px' }],
        { duration: 220, easing: 'cubic-bezier(.22,1,.36,1)' }
      );
      anim.onfinish = () => {
        if (isOpen) details.open = false;
        anim = null;
      };

      const rect = summary.getBoundingClientRect();
      const size = Math.max(rect.width, rect.height);
      const x = e.clientX - rect.left - size / 2;
      const y = e.clientY - rect.top - size / 2;
      const ripple = document.createElement('span');
      ripple.className = 'ripple';
      ripple.style.width = size + 'px';
      ripple.style.height = size + 'px';
      ripple.style.left = x + 'px';
      ripple.style.top = y + 'px';
      summary.appendChild(ripple);
      setTimeout(() => ripple.remove(), 700);
    });
  });
}