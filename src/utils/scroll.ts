/** Jump to the top of the app. Inside an iframe this only scrolls the iframe, not the host page. */
export function scrollToTop(): void {
  window.scrollTo(0, 0);
}
