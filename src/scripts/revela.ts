// Revela os blocos .pg-revela quando chegam perto da tela. Sem IntersectionObserver (ou com
// movimento reduzido) nada é escondido: a classe pg-js só entra quando dá para mostrar.
export function revela() {
  const blocos = [...document.querySelectorAll<HTMLElement>('.pg-revela')];
  if (!blocos.length || !('IntersectionObserver' in window)) return;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  document.documentElement.classList.add('pg-js');
  const io = new IntersectionObserver(
    (es) => {
      for (const e of es)
        if (e.isIntersecting) {
          e.target.classList.add('pg-visto');
          io.unobserve(e.target);
        }
    },
    { rootMargin: '0px 0px -12% 0px' }
  );
  blocos.forEach((b) => io.observe(b));
}
