/** Call from anywhere to open the ZAM chat widget */
export function openZAM() {
  window.dispatchEvent(new CustomEvent('zam:open'));
}
