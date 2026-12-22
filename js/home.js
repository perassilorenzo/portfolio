/* Home: lamina argentata, caduta della copertina, foto trascinabili, atterraggio nel footer */
(() => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const canHover = matchMedia('(hover: hover)').matches;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const $$ = (q, el = document) => [...el.querySelectorAll(q)];

  /* ---------- Lamina: rilievo procedurale illuminato dal puntatore ---------- */
  const VERT = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
  const FRAG = `precision highp float;
uniform vec2 res;uniform vec2 light;uniform float px;
float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
float relief(vec2 p){p+=2.2*vec2(noise(p*.045),noise(p*.045+31.));return noise(p*.17)*.62+noise(p*.36+9.)*.3;}
void main(){
vec2 p=gl_FragCoord.xy/px;
float h=relief(p);
vec3 n=normalize(vec3(h-relief(p+vec2(1.3,0.)),h-relief(p+vec2(0.,1.3)),.34));
vec2 d=light/px-p;
vec3 l=normalize(vec3(d,330.));
float near=exp(-dot(d,d)/210000.);
float cloud=noise(p*.0032+4.)*.65+noise(p*.0075)*.35;
float diff=max(dot(n,l),0.);
float spec=pow(max(dot(n,normalize(l+vec3(0.,0.,1.))),0.),26.);
float c=.47+.2*cloud+.2*diff+spec*(.12+.26*near)+.1*near;
gl_FragColor=vec4(vec3(c)*vec3(1.,.998,.985),1.);}`;

  class Foil {
    constructor(host) {
      this.host = host;
      this.canvas = host.querySelector('.foil-canvas');
      const gl = this.gl = this.canvas.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'low-power' });
      if (!gl) return; // resta lo sfondo in gradiente
      const program = gl.createProgram();
      for (const [type, src] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]]) {
        const shader = gl.createShader(type);
        gl.shaderSource(shader, src);
        gl.compileShader(shader);
        gl.attachShader(program, shader);
      }
      gl.linkProgram(program);
      if (!gl.getProgramParameter(program, gl.LINK_STATUS)) { this.gl = null; return; }
      gl.useProgram(program);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      gl.enableVertexAttribArray(0);
      gl.bindAttribLocation(program, 0, 'p');
      gl.vertexAttribPointer(gl.getAttribLocation(program, 'p'), 2, gl.FLOAT, false, 0, 0);
      this.u = (name) => gl.getUniformLocation(program, name);
      this.uRes = this.u('res'); this.uLight = this.u('light'); this.uPx = this.u('px');
      this.x = this.tx = 0.42; this.y = this.ty = 0.3;
      this.resize();
      new ResizeObserver(() => this.resize()).observe(host);
      if (canHover && !reduced) {
        host.addEventListener('pointermove', (e) => {
          const r = this.canvas.getBoundingClientRect();
          this.aim((e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height);
        }, { passive: true });
      }
      this.canvas.classList.add('is-ready');
    }
    resize() {
      const { clientWidth: w, clientHeight: h } = this.canvas;
      if (!w || !h) return;
      this.px = Math.min(devicePixelRatio || 1, 1.5);
      this.canvas.width = w * this.px;
      this.canvas.height = h * this.px;
      this.draw();
    }
    aim(x, y) {
      if (!this.gl) return;
      this.tx = x; this.ty = y;
      if (!this.raf) this.raf = requestAnimationFrame(() => this.step());
    }
    step() {
      this.raf = 0;
      this.x += (this.tx - this.x) * 0.12;
      this.y += (this.ty - this.y) * 0.12;
      this.draw();
      if (Math.abs(this.tx - this.x) + Math.abs(this.ty - this.y) > 0.002) this.raf = requestAnimationFrame(() => this.step());
    }
    draw() {
      const { gl, canvas } = this;
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(this.uRes, canvas.width, canvas.height);
      gl.uniform2f(this.uLight, this.x * canvas.width, (1 - this.y) * canvas.height);
      gl.uniform1f(this.uPx, this.px);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }
  }

  /* ---------- Navigazione: compare finita l'intro ---------- */
  const intro = document.getElementById('heroBand');
  if (intro) {
    const nav = () => document.body.classList.toggle('nav-on', intro.getBoundingClientRect().top < 110);
    addEventListener('scroll', nav, { passive: true });
    addEventListener('resize', nav, { passive: true });
    nav();
  }

  /* ---------- Copertina ---------- */
  const cover = document.getElementById('cover');
  if (cover) {
    const foil = new Foil(cover.querySelector('.foil'));
    const pin = cover.querySelector('.cover-pin');
    const dark = cover.querySelector('.cover-dark');
    const figure = document.getElementById('coverFigure');
    // Le lettere più vicine all'uomo cadono per prime
    const letters = $$('.ltr', cover).map((el, i) => ({ el, i, x: 0, y: 0, vx: 0, vy: 0, cx: 0, cy: 0, start: 0.1 + Math.abs(i - 3.6) * 0.055, spin: (i % 2 ? 1 : -1) * (28 + i * 7) }));
    const body = { x: 0, y: 0, vx: 0, vy: 0, held: null, r: 0 };
    let mouse = null, progress = 0, raf = 0, visible = true, t0 = performance.now();

    // Centro di ogni lettera a riposo, senza le trasformazioni in corso
    const measure = () => {
      const word = letters[0].el.parentElement.getBoundingClientRect();
      letters.forEach((l) => {
        const prev = l.el.style.transform;
        l.el.style.transform = 'none';
        const r = l.el.getBoundingClientRect();
        l.el.style.transform = prev;
        l.cx = r.left - word.left + r.width / 2;
        l.cy = r.top - word.top + r.height / 2;
      });
    };

    const render = (now) => {
      const vh = pin.offsetHeight;
      const time = (now - t0) / 1000;
      letters.forEach((l) => {
        let fx = -l.x * 0.09, fy = -l.y * 0.09;
        if (mouse && progress < 0.1) {
          const dx = l.cx - mouse.x, dy = l.cy - mouse.y, d = Math.hypot(dx, dy) || 1;
          const reach = Math.max(170, pin.offsetWidth * 0.15);
          if (d < reach) { const f = (1 - d / reach) * 5.5; fx += (dx / d) * f; fy += (dy / d) * f; }
        }
        l.vx = (l.vx + fx) * 0.82; l.vy = (l.vy + fy) * 0.82;
        l.x += l.vx; l.y += l.vy;
        const t = clamp((progress - l.start) / 0.55, 0, 1);
        const fall = t * t;
        l.el.style.transform = `translate(${l.x.toFixed(1)}px, ${(l.y + fall * vh * 1.25).toFixed(1)}px) rotate(${(l.x * 0.12 + fall * l.spin).toFixed(2)}deg)`;
      });
      if (!body.held) {
        body.vx = (body.vx - body.x * 0.035) * 0.9;
        body.vy = (body.vy - body.y * 0.035) * 0.9;
        body.x += body.vx; body.y += body.vy;
      }
      const drift = 1 - clamp(progress * 6, 0, 1);
      const px = mouse && !body.held ? (mouse.x / pin.offsetWidth - 0.5) * -26 * drift : 0;
      const bob = Math.sin(time * 0.9) * 9 * drift;
      const fall = Math.pow(progress, 1.7) * vh * 1.5;
      const angle = Math.sin(time * 0.6) * 1.6 * drift + body.x * 0.05 + progress * 58;
      figure.style.transform = `translate(${(body.x + px).toFixed(1)}px, ${(body.y + bob + fall).toFixed(1)}px) rotate(${angle.toFixed(2)}deg)`;
      dark.style.opacity = clamp((progress - 0.42) / 0.45, 0, 1).toFixed(3);
      raf = visible && !reduced ? requestAnimationFrame(render) : 0;
    };
    const wake = () => { if (!raf && !reduced) raf = requestAnimationFrame(render); };

    const onScroll = () => {
      const travel = cover.offsetHeight - pin.offsetHeight;
      progress = travel > 0 ? clamp(scrollY / travel, 0, 1) : 0;
      if (!canHover) foil.aim(0.35 + progress * 0.5, 0.25 + progress * 0.6);
    };
    if (!reduced) {
      measure();
      addEventListener('resize', measure, { passive: true });
      addEventListener('load', measure);
      addEventListener('scroll', onScroll, { passive: true });
      onScroll();
      if (canHover) {
        pin.addEventListener('pointermove', (e) => {
          const w = pin.querySelector('.word').getBoundingClientRect();
          mouse = { x: e.clientX - w.left, y: e.clientY - w.top };
        }, { passive: true });
        pin.addEventListener('pointerleave', () => { mouse = null; });
      }
      // L'uomo si può afferrare e lanciare
      figure.addEventListener('pointerdown', (e) => {
        if (e.button) return;
        body.held = { x: e.clientX - body.x, y: e.clientY - body.y };
        figure.setPointerCapture(e.pointerId);
        figure.classList.add('is-held');
      });
      figure.addEventListener('pointermove', (e) => {
        if (!body.held) return;
        const nx = e.clientX - body.held.x, ny = e.clientY - body.held.y;
        body.vx = clamp(nx - body.x, -45, 45); body.vy = clamp(ny - body.y, -45, 45);
        body.x = nx; body.y = ny;
      });
      const drop = () => { body.held = null; figure.classList.remove('is-held'); };
      figure.addEventListener('pointerup', drop);
      figure.addEventListener('pointercancel', drop);
      new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) wake(); }).observe(cover);
      wake();
    }
  }

  /* ---------- Footer: l'uomo atterra sulle lettere ---------- */
  const landing = document.getElementById('landing');
  if (landing && 'IntersectionObserver' in window) {
    const footer = landing.closest('.foil');
    new IntersectionObserver((entries, o) => {
      if (!entries.some((e) => e.isIntersecting)) return;
      o.disconnect();
      new Foil(footer);
    }, { rootMargin: '600px' }).observe(footer);
    if (!reduced) {
      landing.classList.add('is-waiting');
      const fall = new IntersectionObserver(([e]) => {
        if (!e.isIntersecting) return;
        fall.disconnect();
        landing.classList.replace('is-waiting', 'is-landed');
      }, { threshold: 0.45 });
      fall.observe(landing);
    }
  }

  if (reduced) return;

  /* ---------- Elementi legati allo scroll ---------- */
  const band = document.querySelector('.hero2-track');
  const pile = document.querySelector('.pile');
  const photos = pile ? [...pile.children] : [];
  const story = document.querySelector('.tale-text');
  const chapters = story ? [...story.children] : [];
  if (pile && story) { pile.classList.add('is-live'); story.classList.add('is-live'); }
  const steps = $$('.lp-timeline-item, .lp-story-point');
  const lid = document.querySelector('.laptop-lid');
  let queued = false, lastY = scrollY, shift = 0, speed = 0, bandRaf = 0;
  const onPage = () => {
    queued = false;
    const vh = innerHeight;
    // ogni paragrafo letto aggiunge la sua foto alla pila
    let now = 0;
    chapters.forEach((p, n) => { if (p.getBoundingClientRect().top < vh * 0.64) now = n; });
    chapters.forEach((p, n) => p.classList.toggle('is-now', n === now));
    photos.forEach((f, n) => f.classList.toggle('is-on', n <= now));
    if (lid) {
      // si misura il contenitore: il coperchio ruota e falserebbe la posizione
      const top = lid.parentElement.getBoundingClientRect().top;
      const open = clamp((vh * 0.92 - top) / (vh * 0.55), 0, 1);
      lid.style.setProperty('--open', open.toFixed(3));
    }
    steps.forEach((el) => el.classList.toggle('is-on', el.getBoundingClientRect().top < vh * 0.62));
  };
  addEventListener('scroll', () => { if (!queued) { queued = true; requestAnimationFrame(onPage); } }, { passive: true });
  onPage();

  // Nastro delle parole: accelera e cambia verso con lo scroll
  if (band) {
    const loop = () => {
      const dy = scrollY - lastY;
      lastY = scrollY;
      speed += (clamp(dy * 0.55, -26, 26) - speed) * 0.12;
      const width = band.scrollWidth / 4;
      shift = (shift + 1.1 + speed + width) % width;
      band.style.transform = `translate3d(${-shift.toFixed(1)}px,0,0) skewX(${(-speed * 0.5).toFixed(2)}deg)`;
      bandRaf = requestAnimationFrame(loop);
    };
    new IntersectionObserver(([e]) => {
      cancelAnimationFrame(bandRaf);
      if (e.isIntersecting) { lastY = scrollY; bandRaf = requestAnimationFrame(loop); }
    }).observe(band.parentElement);
  }

  /* ---------- Il documento si inclina col puntatore ---------- */
  const stage = document.getElementById('idStage');
  if (stage && canHover) {
    const card = stage.firstElementChild;
    stage.addEventListener('pointermove', (e) => {
      const r = stage.getBoundingClientRect();
      const x = clamp((e.clientX - r.left) / r.width, 0, 1), y = clamp((e.clientY - r.top) / r.height, 0, 1);
      card.style.setProperty('--ry', `${((x - 0.5) * 26).toFixed(1)}deg`);
      card.style.setProperty('--rx', `${((0.5 - y) * 20).toFixed(1)}deg`);
      card.style.setProperty('--mx', `${(x * 100).toFixed(0)}%`);
      card.style.setProperty('--my', `${(y * 100).toFixed(0)}%`);
    }, { passive: true });
    stage.addEventListener('pointerleave', () => ['--rx', '--ry', '--mx', '--my'].forEach((v) => card.style.removeProperty(v)));
  }

  /* ---------- Le foto della pila si possono spostare ---------- */
  let top = 5;
  photos.forEach((fig) => {
    let start = null, x = 0, y = 0;
    fig.addEventListener('dragstart', (e) => e.preventDefault());
    fig.addEventListener('pointerdown', (e) => {
      if (e.button) return;
      start = { x: e.clientX - x, y: e.clientY - y };
      fig.style.zIndex = ++top;
      fig.classList.add('is-held');
      fig.setPointerCapture(e.pointerId);
    });
    fig.addEventListener('pointermove', (e) => {
      if (!start) return;
      x = e.clientX - start.x; y = e.clientY - start.y;
      fig.style.setProperty('--dx', `${x}px`);
      fig.style.setProperty('--dy', `${y}px`);
    });
    const end = () => { start = null; fig.classList.remove('is-held'); };
    fig.addEventListener('pointerup', end);
    fig.addEventListener('pointercancel', end);
  });
})();
