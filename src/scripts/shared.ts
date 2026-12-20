export {};

const rules = document.querySelector<HTMLDialogElement>('#rules')!;
document.querySelector('[data-help]')!.addEventListener('click', () => {
  rules.showModal();
});

document.querySelectorAll('dialog').forEach((dialog) => {
  dialog.querySelectorAll('[data-close]').forEach((button) => {
    button.addEventListener('click', () => dialog.close());
  });
  dialog.addEventListener('click', (event) => {
    if (event.target !== dialog) return;
    const bounds = dialog.getBoundingClientRect();
    if (event.clientX < bounds.left || event.clientX > bounds.right ||
        event.clientY < bounds.top || event.clientY > bounds.bottom) {
      dialog.close();
    }
  });
});

// A page restored from browser history can predate the last saved move.
window.addEventListener('pageshow', (event) => {
  if (event.persisted) location.reload();
});
