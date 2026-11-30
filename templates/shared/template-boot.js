/**
 * Lightweight template boot helper: reads optional URL query parameters
 * (?theme=dark&density=compact&dir=rtl) so any template can be previewed in
 * full-screen mode across themes, densities, and directions without coupling
 * to the gallery shell.
 */
export function bootTemplate() {
  const params = new URLSearchParams(window.location.search);
  const theme = params.get('theme') || 'light';
  const density = params.get('density') || 'comfortable';
  const dir = params.get('dir') || 'ltr';
  document.documentElement.setAttribute('data-lui-theme', theme);
  document.documentElement.setAttribute('data-lui-density', density);
  document.documentElement.dir = dir;
}

bootTemplate();
