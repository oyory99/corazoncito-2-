const text = "Belen hermosa ";
const heart = document.getElementById('heart');

// ---------- Crear el corazón ----------
function punto(t) {
    const x = 16 * Math.sin(t) ** 3;
    const y = 13 * Math.cos(t) - 5 * Math.cos(2 * t)
            - 2 * Math.cos(3 * t) - Math.cos(4 * t);
    return { x: x * 13, y: -(y + 2.5) * 13 };
}

for (let capa = -4; capa <= 4; capa++) {
    const angulo = (capa / 4) * (Math.PI * 0.42);
    const escala = Math.cos(angulo);
    const z = 90 * Math.sin(angulo);
    const letras = Math.round(110 * escala);

    for (let i = 0; i < letras; i++) {
        const t = (i / letras) * Math.PI * 2;
        const p = punto(t);
        const q = punto(t + 0.01);
        const giro = Math.atan2(q.y - p.y, q.x - p.x);

        const span = document.createElement('span');
        span.textContent = text[i % text.length];
        span.style.transform =
            `translate3d(${p.x * escala}px, ${p.y * escala}px, ${z}px) ` +
            `translate(-50%, -50%) rotate(${giro}rad)`;
        heart.appendChild(span);
    }
}

// ---------- Controles ----------
let rotX = 0, rotY = 0, zoom = 1;
let automatico = true;
const dedos = new Map(); // puntos que están tocando la pantalla

const limitar = (v, min, max) => Math.min(max, Math.max(min, v));

function distancia() {
    const [a, b] = [...dedos.values()];
    return Math.hypot(a.x - b.x, a.y - b.y);
}

window.addEventListener('pointerdown', e => {
    dedos.set(e.pointerId, { x: e.clientX, y: e.clientY });
});

window.addEventListener('pointermove', e => {
    const anterior = dedos.get(e.pointerId);
    if (!anterior) return;

    const distanciaAntes = dedos.size === 2 ? distancia() : 0;
    dedos.set(e.pointerId, { x: e.clientX, y: e.clientY });

    if (dedos.size === 1) {          // girar
        rotY += (e.clientX - anterior.x) * 0.5;
        rotX = limitar(rotX - (e.clientY - anterior.y) * 0.5, -80, 80);
    } else if (distanciaAntes > 0) { // pellizcar
        zoom = limitar(zoom * distancia() / distanciaAntes, 0.4, 2);
    }
});

const soltar = e => dedos.delete(e.pointerId);
window.addEventListener('pointerup', soltar);
window.addEventListener('pointercancel', soltar);

window.addEventListener('wheel', e => {
    zoom = limitar(zoom - e.deltaY * 0.001, 0.4, 2);
});

window.addEventListener('keydown', e => {
    if (e.code === 'Space') automatico = !automatico;
});

window.addEventListener('dblclick', () => {
    rotX = 0;
    rotY = 0;
    zoom = 1;
    automatico = true;
});

// ---------- Animación ----------
function animar() {
    if (automatico && dedos.size === 0) rotY += 0.6;

    heart.style.transform =
        `scale3d(${zoom}, ${zoom}, ${zoom}) rotateX(${rotX}deg) rotateY(${rotY}deg)`;

    requestAnimationFrame(animar);
}

animar();