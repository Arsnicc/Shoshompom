(() => {
  const C = window.CONTENIDO, $ = (s) => document.querySelector(s), app = $('#app');
  const audio = $('#musica'), boton = $('#sonido'), controles = $('#controles'), volumen = $('#volumen');
  const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const svg = (d, c = 'size-5') => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" class="${c} shrink-0">${d}</svg>`;
  const I = {
    casa: '<path d="m3 11 9-8 9 8v10h-6v-6H9v6H3z"/>',
    amor: '<path d="M12 21S3 15 3 8.500a4.5 4.5 0 0 1 9-1 4.5 4.5 0 0 1 9 1C21 15 12 21 12 21z"/>',
    foto: '<rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="9" cy="9" r="2"/><path d="m21 15-5-5L5 21"/>',
    carta: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
    regalo: '<path d="M4 11h16v10H4zM2 7h20v4H2zM12 7v14M12 7S9 2 7 4s5 3 5 3 7-1 5-3-5 3-5 3"/>',
    luna: '<path d="M20 15A9 9 0 0 1 9 4a9 9 0 1 0 11 11z"/>'
  };
  $('nav').innerHTML = [['', 'Inicio', I.casa], ['razones', 'Razones', I.amor], ['recuerdos', 'Recuerdos', I.foto], ['carta', 'Tu carta', I.carta]]
    .map(([r, t, i]) => `<a href="#/${r}" class="flex items-center gap-1.5 rounded-full px-3 py-2 transition hover:bg-lago aria-[current]:bg-lago">${svg(i, 'size-4')}${t}</a>`).join('');

  // Cielo: estrellas y corazones que suben
  const azar = (n) => Math.random() * n;
  $('#cielo').innerHTML =
    Array.from({ length: 80 }, () => `<i class="absolute size-1 animate-titilar rounded-full bg-luna" style="left:${azar(100)}%;top:${azar(100)}%;animation-delay:${azar(3)}s"></i>`).join('') +
    Array.from({ length: 14 }, () => `<img src="img/corazon.webp" alt="" class="absolute top-full w-5 animate-subir opacity-60" style="left:${azar(100)}%;animation-delay:-${azar(14)}s">`).join('');

  const marcaSonido = () => { boton.textContent = audio.paused ? '♪ Poner música' : '❚❚ Pausar música'; };
  const sonar = () => { controles.hidden = false; audio.play().catch(() => {}).finally(marcaSonido); };
  boton.onclick = () => { if (audio.paused) sonar(); else { audio.pause(); marcaSonido(); } };

  volumen.oninput = () => { audio.volume = volumen.value / 100; };
  volumen.oninput();
  const callar = () => { audio.pause(); audio.currentTime = 0; controles.hidden = true; };

  // Fuegos artificiales. El lienzo mide lo mismo que la pintura (1344x756) y se recorta igual,
  // así las coordenadas son las del paisaje: estallan en el cielo y se reflejan en el lago.
  const CIELO = [[250,110],[420,30],[600,0],[800,0],[960,50],[1095,150],[1100,240],[960,260],[880,335],[790,375],[720,390],[640,390],[560,355],[470,295],[360,255],[250,230]];
  const LAGO = [[390,415],[950,415],[1000,450],[860,540],[805,540],[780,455],[700,435],[570,425],[545,535],[450,530],[370,460]];
  const fuegos = (lienzo) => {
    const g = lienzo.getContext('2d');
    let cohetes = [], chispas = [], id, t = 0, auto = false;
    const zona = (puntos) => { g.beginPath(); puntos.forEach(([x, y]) => g.lineTo(x, y)); g.closePath(); g.clip(); };
    // Franja horizontal de la pintura que se ve en esta pantalla (en celular se recorta)
    const lanzar = (x, y) => {
      const ancho = Math.min(560, 756 * lienzo.clientWidth / lienzo.clientHeight * .85);
      x ??= 672 + (Math.random() - .5) * ancho;
      y ??= 70 + azar(200);
      cohetes.push({ x, y: 385, meta: Math.min(Math.max(y, 40), 340), tono: azar(360) });
    };
    const punto = (x, y, r, color) => { g.fillStyle = color; g.beginPath(); g.arc(x, y, r, 0, 6.283); g.fill(); };
    const paso = () => {
      if (auto && t++ % 36 === 0) lanzar();
      g.globalCompositeOperation = 'destination-out';
      g.fillStyle = 'rgba(0,0,0,.22)';
      g.fillRect(0, 0, 1344, 756);
      g.globalCompositeOperation = 'lighter';
      cohetes = cohetes.filter((c) => {
        c.y -= 6;
        if (c.y > c.meta) return true;
        for (let i = 0; i < 90; i++) {
          const a = azar(6.283), v = .5 + azar(3.2);
          chispas.push({ x: c.x, y: c.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, vida: 1, tono: c.tono });
        }
        return false;
      });
      chispas = chispas.filter((c) => (c.vida -= .013) > 0);
      for (const c of chispas) { c.x += c.vx; c.y += c.vy; c.vx *= .985; c.vy = c.vy * .985 + .035; }
      g.save(); zona(CIELO);
      for (const c of cohetes) punto(c.x, c.y, 3, '#ffe9b0');
      for (const c of chispas) punto(c.x, c.y, 2.4, `hsl(${c.tono} 100% 70% / ${c.vida})`);
      g.restore();
      g.save(); zona(LAGO);
      for (const c of chispas) { g.fillStyle = `hsl(${c.tono} 100% 70% / ${c.vida * .3})`; g.fillRect(c.x - 5, 800 - c.y, 10, 2); }
      g.restore();
      id = requestAnimationFrame(paso);
    };
    paso();
    return {
      lanzar,
      alternar: () => { auto = !auto; t = 0; return auto; },
      parar: () => cancelAnimationFrame(id)
    };
  };

  let cerrar = () => {};
  const abrirRegalo = (origen) => {
    sonar();
    const capa = document.createElement('div');
    capa.className = 'fixed inset-0 z-30 overflow-hidden bg-black/90 text-center';
    capa.setAttribute('role', 'dialog');
    capa.setAttribute('aria-modal', 'true');
    capa.setAttribute('aria-label', 'Tu regalo');
    capa.innerHTML = `<div class="escena absolute inset-0 overflow-hidden bg-noche">
        <img src="img/conejitos.webp" alt="Dos conejitos mirando la luna sobre un lago en el bosque" class="size-full object-cover">
        <canvas width="1344" height="756" class="absolute inset-0 size-full cursor-crosshair touch-manipulation object-cover mix-blend-screen"></canvas>
      </div>
      <div class="msg invisible pointer-events-none absolute inset-x-3 bottom-20 flex justify-center lg:bottom-3">
        <div class="flex items-center gap-3 rounded-full bg-noche/75 px-5 py-2">
          <img src="img/corazon.webp" alt="" class="w-8 animate-latir">
          <h2 class="text-xl sm:text-3xl">¡Feliz cumpleaños, mi Geli!</h2>
        </div>
      </div>
      <div class="menu invisible absolute top-3 left-3 flex flex-col items-start gap-2 sm:flex-row">
        <button class="auto btn text-sm" aria-pressed="false">🎆 Fuegos automáticos</button>
        <button class="manual btn text-sm">🚀 Lanzar uno</button>
      </div>
      <button class="x btn absolute top-3 right-3 text-sm">Cerrar</button>`;
    document.body.append(capa);
    document.body.style.overflow = 'hidden';
    app.inert = $('nav').inert = true;
    const $c = (s) => capa.querySelector(s);
    let show, abierto = true;
    cerrar = () => {
      abierto = false; show?.parar(); callar(); capa.remove();
      document.body.style.overflow = '';
      app.inert = $('nav').inert = false;
      cerrar = () => {};
    };
    $c('.x').onclick = () => cerrar();
    $c('.x').focus();
    const activar = () => {
      if (!abierto) return;
      const lienzo = $c('canvas'), auto = $c('.auto');
      show = fuegos(lienzo);
      for (const s of ['.msg', '.menu']) { $c(s).classList.remove('invisible'); $c(s).classList.add('animate-entrar'); }
      auto.onclick = () => {
        const on = show.alternar();
        auto.setAttribute('aria-pressed', on);
        auto.textContent = on ? '⏹ Detener fuegos' : '🎆 Fuegos automáticos';
      };
      $c('.manual').onclick = () => show.lanzar();
      // Tocar el cielo lanza un cohete hacia ese punto
      lienzo.onpointerdown = (e) => {
        const k = Math.max(lienzo.clientWidth / 1344, lienzo.clientHeight / 756);
        show.lanzar((e.clientX - (lienzo.clientWidth - 1344 * k) / 2) / k, (e.clientY - (lienzo.clientHeight - 756 * k) / 2) / k);
      };
    };
    // La escena crece desde el centro hasta llenar la pantalla
    const escena = $c('.escena'), ms = quieto ? 0 : 2200;
    escena.style.opacity = 0;
    $c('img').decode().catch(() => {}).then(() => {
      if (!abierto) return;
      escena.style.opacity = '';
      escena.animate(
        [{ transform: 'scale(.15)', borderRadius: '200px', opacity: 0 }, { opacity: 1, offset: .2 }, { transform: 'scale(1)', borderRadius: '0px', opacity: 1 }],
        { duration: ms, easing: 'cubic-bezier(.65,0,.25,1)' }).finished.then(activar);
    });
  };
  addEventListener('keydown', (e) => e.key === 'Escape' && cerrar());

  const titulo = (icono, t, sub) => `<header class="mb-6 text-center">${svg(icono, 'mx-auto size-10 animate-flotar text-conejo')}<h1 class="mt-2 text-4xl sm:text-5xl">${t}</h1><p class="mt-2">${sub}</p></header>`;
  // Gatitos kawaii originales en SVG: [pelaje, accesorio]
  const gatos = [['#fff4e6', '🎀'], ['#f6b26b', '💖'], ['#b8c4d0', '🌸'], ['#e7b98a', '🎂'], ['#ffd6e0', '👑'], ['#d9c7f2', '🎁'], ['#c9ead8', '🎈']];
  const gato = ([color, extra], i) => `<svg viewBox="0 0 100 104" class="w-20 animate-flotar transition-[scale] hover:scale-125 sm:w-28" style="animation-delay:-${i * .7}s">
    <path d="M14 52 18 12 42 30Q50 28 58 30L82 12 86 52Q96 96 50 96T14 52Z" fill="${color}" stroke="#4a2e35" stroke-width="3" stroke-linejoin="round"/>
    <path d="M22 23 23 37 33 30ZM78 23 77 37 67 30Z" fill="#ff9eb0"/>
    <g fill="#4a2e35"><ellipse cx="34" cy="61" rx="5" ry="7"/><ellipse cx="66" cy="61" rx="5" ry="7"/></g>
    <g fill="#fff"><circle cx="36" cy="58" r="2"/><circle cx="68" cy="58" r="2"/></g>
    <g fill="#ff9eb0" opacity=".8"><ellipse cx="25" cy="73" rx="7" ry="4"/><ellipse cx="75" cy="73" rx="7" ry="4"/></g>
    <path d="M41 72q4.500 7 9 0 4.500 7 9 0M6 62l15 4M6 76l15-3M94 62l-15 4M94 76l-15-3" fill="none" stroke="#4a2e35" stroke-width="2.500" stroke-linecap="round"/>
    <text x="50" y="30" font-size="24" text-anchor="middle">${extra}</text>
  </svg>`;

  const vistas = {
    '': () => {
      app.innerHTML = `<section class="grid items-center gap-8 md:grid-cols-2">
          <div class="text-center md:text-left">
            ${svg(I.luna, 'mx-auto size-12 animate-flotar text-conejo md:mx-0')}
            <h1 class="mt-3 text-5xl sm:text-7xl">Para ti, mi Geli</h1>
            <p class="mt-4 text-xl">Hay un regalo esperándote bajo la luna. Sube el volumen y ábrelo.</p>
            <button id="abrir" class="btn mt-6 inline-flex items-center gap-2 text-xl">${svg(I.regalo, 'size-6')}Abrir regalo</button>
          </div>
          <img id="conejos" src="img/luna.webp" alt="Dos conejitos mirando la luna" class="mx-auto max-h-[68dvh] animate-flotar rounded-t-full rounded-b-3xl shadow-[0_0_60px] shadow-luna/30">
        </section>
        <div class="mt-8 flex flex-wrap items-end justify-center gap-3 sm:justify-between" aria-hidden="true">${gatos.map(gato).join('')}</div>`;
      $('#abrir').onclick = () => abrirRegalo($('#conejos'));
    },
    razones: () => {
      app.innerHTML = titulo(I.amor, 'Razones por las que te quiero', 'Toca cada tarjeta para darle la vuelta.') +
        `<ul class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">${C.razones.map((r, i) => `
          <li class="h-60 animate-entrar" style="animation-delay:${i * 100}ms"><button aria-pressed="false" class="size-full cursor-pointer [perspective:900px]">
            <span class="gira">
              <span class="cara bg-lago">${svg(I.amor, 'size-14 animate-latir text-corazon')}Descúbrelo</span>
              <span class="cara bg-luna text-noche [transform:rotateY(180deg)]">${esc(r)}</span>
            </span></button></li>`).join('')}</ul>`;
      app.querySelectorAll('li button').forEach((b) => b.onclick = () => b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') !== 'true'));
    },
    recuerdos: () => {
      app.innerHTML = titulo(I.foto, 'Nuestros recuerdos', 'Cada uno guarda un pedacito de nosotros.') +
        `<div class="columns-2 gap-3 md:columns-3 lg:columns-4">${C.recuerdos.map(([f, t], i) => `
          <figure class="group mb-3 break-inside-avoid animate-entrar overflow-hidden rounded-2xl bg-luna text-noche transition hover:-translate-y-1 hover:rotate-1" style="animation-delay:${i * 70}ms">
            <img src="img/${f}.webp" alt="${esc(t)}" class="w-full transition duration-500 group-hover:scale-105">
            <figcaption class="relative flex items-center justify-center gap-2 bg-luna p-2 font-display">${svg(I.amor, 'size-4 text-corazon')}${esc(t)}</figcaption>
          </figure>`).join('')}</div>`;
    },
    carta: () => {
      app.innerHTML = titulo(I.carta, `Tus ${C.edad}, ${esc(C.nombre)}`, 'Mi amocito, debes apaga las velas y se abrirá tu cartita :3') + `
        <div class="grid items-center gap-8 md:grid-cols-2">
          <div class="mx-auto w-full max-w-sm">
            <div class="flex justify-center gap-6">${[...String(C.edad)].map((n) => `<button aria-label="Apagar vela ${n}" class="flex cursor-pointer flex-col items-center"><span class="h-9 w-6 animate-pulse rounded-full bg-amber-300 shadow-[0_0_24px] shadow-amber-300"></span><span class="font-display text-8xl leading-none text-luna">${n}</span></button>`).join('')}</div>
            <div class="h-16 rounded-t-3xl bg-corazon"></div><div class="h-28 rounded-b-2xl bg-conejo"></div>
          </div>
          <article class="min-h-80 space-y-4 rounded-3xl bg-luna p-7 text-lg text-noche">
            <div class="cerrada grid min-h-64 place-items-center content-center gap-3">${svg(I.carta, 'size-24 animate-flotar text-lago')}<p>Eta e tu cartita</p></div>
            <div class="texto animate-entrar space-y-4" hidden>${C.carta.map((t) => `<p>${esc(t)}</p>`).join('')}<p class="text-right font-display">${esc(C.firma)}</p></div>
          </article>
        </div>`;
      let quedan = String(C.edad).length;
      app.querySelectorAll('button').forEach((v) => v.onclick = () => {
        v.firstElementChild.classList.add('invisible');
        v.disabled = true;
        if (--quedan === 0) { app.querySelector('.cerrada').remove(); app.querySelector('.texto').hidden = false; }
      });
    }
  };

  const router = () => {
    cerrar();
    const ruta = location.hash.replace(/^#\/?/, ''), actual = Object.hasOwn(vistas, ruta) ? ruta : '';
    const pintar = () => { vistas[actual](); scrollTo(0, 0); };
    if (document.startViewTransition && !quieto) document.startViewTransition(pintar);
    else pintar();
    document.querySelectorAll('nav a').forEach((a) =>
      a.getAttribute('href') === '#/' + actual ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
  };
  addEventListener('hashchange', router);
  router();
})();
