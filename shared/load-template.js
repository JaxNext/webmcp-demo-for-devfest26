// shared/load-template.js — fetch a component's template and parse it once.
//
// Components are module scripts, so each one resolves its own template
// relative to its own file and hands the URL here:
//
//   loadTemplate(new URL('./my-component.template.html', import.meta.url))

export async function loadTemplate(url) {
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(new URL(url).pathname.split('/').pop() + ' → HTTP ' + res.status);
  }

  const html = await res.text();

  // Parse as a full document: dev servers (live-server) inject their reload
  // script into text/html responses, and this keeps any such trailing junk
  // out of the cloned markup.
  const doc = new DOMParser().parseFromString(html, 'text/html');
  doc.body.querySelectorAll('script').forEach((node) => node.remove());

  const template = document.createElement('template');
  template.innerHTML = doc.body.innerHTML;
  return template;
}
