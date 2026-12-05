let paperContainerId = "pcontent-container";
function setPaperContainer(id) { paperContainerId = id; }

// Shared by legacy News and BibTeX buttons.
function show(id) {
  const panel = document.getElementById(id);
  if (!panel) return;
  const open = panel.classList.contains('bib-popup')
    ? panel.classList.toggle('open')
    : panel.style.display !== 'block';
  if (!panel.classList.contains('bib-popup')) panel.style.display = open ? 'block' : 'none';
  document.querySelectorAll('[aria-controls]').forEach(button => {
    if (button.getAttribute('aria-controls') === id) {
      button.setAttribute('aria-expanded', String(open));
      if (!panel.classList.contains('bib-popup')) button.classList.toggle('is-open', open);
    }
  });
}

document.addEventListener('DOMContentLoaded', async () => {
  const navbar = document.getElementById('navbar');
  if (!navbar) return;
  try {
    const response = await fetch('navbar.html');
    if (!response.ok) throw new Error(`Navigation: HTTP ${response.status}`);
    navbar.innerHTML = await response.text();
    document.dispatchEvent(new Event('navbar:loaded'));
  } catch (error) {
    console.error('Unable to load navigation:', error);
  }
});
