const invitationLink = document.querySelector('[data-invitation-link]');
let redirectTimer;

invitationLink?.addEventListener('click', (event) => {
  const hasModifier = event.ctrlKey || event.metaKey || event.shiftKey || event.altKey;
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (hasModifier || reducedMotion) return;
  event.preventDefault();
  if (redirectTimer) return;

  document.body.classList.add('open');
  redirectTimer = setTimeout(() => location.assign(invitationLink.href), 1960);
});

window.addEventListener('pageshow', () => {
  clearTimeout(redirectTimer);
  redirectTimer = undefined;
  document.body.classList.remove('open');
});
