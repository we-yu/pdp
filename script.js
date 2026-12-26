'use strict';

const lang = document.documentElement.lang;
const locale = document.querySelector('[data-locale="' + lang + '"]');
locale.setAttribute('aria-current', 'page');

for (const link of document.querySelectorAll('[data-locale]')) {
  link.addEventListener('click', () => {
    link.hash = location.hash;
  });
}

// Build the clipboard text directly from the printed edition, retaining its line breaks.
const lines = [];
for (const part of document.querySelectorAll('[data-line][lang="' + lang + '"]')) {
  const line = Number(part.dataset.line);
  const heading = line === 3 || line === 13;
  lines[line] = lang === 'ja' && heading ? '【' + part.textContent + '】' : part.textContent;
}
const question = lines.join('\n') + '\n';
const status = document.querySelector('[role=status]');
const manual = document.querySelector('dialog');
const message = lang === 'ja' ? 'コピーしました' : 'Copied';
const timers = new WeakMap();

for (const button of document.querySelectorAll('.copy')) {
  button.hidden = false;
  const icon = button.querySelector('use');
  const label = button.querySelector('[lang="' + lang + '"]');
  const original = label.textContent;
  button.addEventListener('click', async () => {
    clearTimeout(timers.get(button));
    label.textContent = original;
    icon.setAttribute('href', '#copy');
    status.textContent = '';
    try {
      await navigator.clipboard.writeText(question);
    } catch {
      const box = manual.querySelector('textarea');
      box.value = question;
      manual.showModal();
      box.focus();
      box.select();
      return;
    }
    label.textContent = status.textContent = message;
    icon.setAttribute('href', '#check');
    timers.set(button, setTimeout(() => {
      label.textContent = original;
      status.textContent = '';
      icon.setAttribute('href', '#copy');
    }, 2100));
  });
}
