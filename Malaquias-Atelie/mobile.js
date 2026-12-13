const menuToggle = document.querySelector('.menu-toggle');
const menuLoja = document.getElementById('menu-loja');

function exibirMenu(aberto) {
  menuToggle.setAttribute('aria-expanded', String(aberto));
  menuToggle.textContent = aberto ? '× Fechar' : '☰ Menu';
  menuLoja.classList.toggle('aberto', aberto);
}

menuToggle.addEventListener('click', () => {
  exibirMenu(menuToggle.getAttribute('aria-expanded') !== 'true');
});

document.addEventListener('keydown', evento => {
  if (evento.key === 'Escape' && menuLoja.classList.contains('aberto')) {
    exibirMenu(false);
    menuToggle.focus();
  }
});

window.matchMedia('(max-width: 680px)').addEventListener('change', () => exibirMenu(false));
document.documentElement.classList.add('menu-pronto');
