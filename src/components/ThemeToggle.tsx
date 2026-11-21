// Day / night switch. A drop of the new theme falls onto the switch, then the new theme grows as a circle from the switch over the whole page.
// Browsers without View Transitions, or visitors who prefer less motion, get an instant switch.

import { useRef, useState, type MouseEvent } from 'react';
import { Moon, Sun } from 'lucide-react';
import { useLang } from '../i18n';

type Theme = 'light' | 'dark';
const CIRCLE_MS = 600;

// The drop has the color of the theme it brings (= --color-bg in index.css).
const DROP_COLOR: Record<Theme, string> = { light: '#e7e3db', dark: '#131211' };
const DROP_PATH = 'M12 0.5C12 0.5 2 12.6 2 21a10 10 0 0 0 20 0C22 12.6 12 0.5 12 0.5Z';
const GRAVITY = 4000; // px/s², so a fall reads in about half a second
const ENTRY_SPEED = 250; // px/s, already falling as it enters the screen

// The ripples are a faint ring in the new theme's contrast color.
const RIPPLE_COLOR: Record<Theme, string> = { light: 'rgba(0, 0, 0, 0.10)', dark: 'rgba(255, 255, 255, 0.10)' };
const EASE_OUT = 'cubic-bezier(0.23, 1, 0.32, 1)';

// A drop falls from the top of the screen onto the point (x, y).
// Resolves the moment it lands; it then squashes and fades on its own.
function dropOnto(fx: HTMLElement, x: number, y: number, color: string): Promise<void> {
  const drop = document.createElement('div');
  drop.className = 'theme-drop';
  drop.style.left = `${x - 11}px`;
  drop.style.top = `${y - 30}px`; // its bottom tip lands on (x, y)
  drop.innerHTML =
    `<svg viewBox="0 0 24 32" aria-hidden="true"><path d="${DROP_PATH}" fill="${color}"/>` +
    '<ellipse cx="8.2" cy="20" rx="2" ry="3.6" transform="rotate(18 8.2 20)" fill="#fff" opacity="0.35"/></svg>';
  fx.appendChild(drop);

  // Real falling motion: distance = speed·t + ½·gravity·t². It stretches a little as it speeds up.
  const distance = y + 8;
  const duration = (-ENTRY_SPEED + Math.sqrt(ENTRY_SPEED ** 2 + 2 * GRAVITY * distance)) / GRAVITY;
  const frames: Keyframe[] = [];
  let stretch = 1;
  for (let i = 0; i <= 30; i++) {
    const t = (duration * i) / 30;
    const fallen = ENTRY_SPEED * t + 0.5 * GRAVITY * t * t;
    stretch = 1 + Math.min(0.2, (ENTRY_SPEED + GRAVITY * t) / 10000);
    frames.push({ offset: i / 30, transform: `translateY(${fallen - distance}px) scale(${1 / Math.sqrt(stretch)}, ${stretch})` });
  }
  const fall = drop.animate(frames, { duration: duration * 1000, easing: 'linear', fill: 'forwards' });

  return fall.finished.then(
    () => {
      // The squash: flattens and fades out
      drop.animate(
        [
          { transform: `scale(${1 / Math.sqrt(stretch)}, ${stretch})`, opacity: 1 },
          { transform: 'scale(1.55, 0.5)', opacity: 1, offset: 0.3 },
          { transform: 'scale(2.4, 0.12)', opacity: 0 },
        ],
        { duration: 220, easing: EASE_OUT, fill: 'forwards' },
      );
    },
    () => {}, // an interrupted animation must not break the switch
  );
}

// Two rings spread out from where the drop landed. Resolves when both are gone.
function ripples(fx: HTMLElement, x: number, y: number, color: string): Promise<void> {
  const rings = [0, 1].map((i) => {
    const ring = document.createElement('div');
    ring.className = 'theme-ripple';
    ring.style.left = `${x}px`;
    ring.style.top = `${y}px`;
    ring.style.color = color;
    fx.appendChild(ring);
    const grow = ring.animate(
      [
        { transform: 'scale(1.1)', opacity: 1 },
        { transform: `scale(${5 + i * 2.5})`, opacity: 0 },
      ],
      { duration: 900, delay: i * 120, easing: EASE_OUT, fill: 'both' },
    );
    return grow.finished.then(() => {}, () => {});
  });
  return Promise.all(rings).then(() => {});
}

function applyTheme(theme: Theme) {
  document.documentElement.dataset.theme = theme;
  try {
    localStorage.setItem('theme', theme);
  } catch {}
}

export function ThemeToggle() {
  const { t } = useLang();
  const [theme, setTheme] = useState<Theme>(() => (document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light'));
  const dark = theme === 'dark';

  const busy = useRef(false); // true while the drop and the circle run: extra clicks are ignored

  function toggle(e: MouseEvent) {
    if (busy.current) return;
    const next: Theme = dark ? 'light' : 'dark';
    const update = () => {
      applyTheme(next);
      setTheme(next);
    };
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!document.startViewTransition || reduceMotion) return update();

    // Circle from the center of the switch to the farthest corner of the screen.
    const box = e.currentTarget.getBoundingClientRect();
    const x = box.left + box.width / 2;
    const y = box.top + box.height / 2;
    const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));

    // A layer over the page for the drop and its ripples (see .theme-fx in index.css).
    busy.current = true;
    const fx = document.createElement('div');
    fx.className = 'theme-fx';
    document.body.appendChild(fx);

    // The drop falls; the moment it lands, the circle, the squash and the ripples all start together.
    dropOnto(fx, x, y, DROP_COLOR[next]).then(() => {
      const rippling = ripples(fx, x, y, RIPPLE_COLOR[next]);
      const html = document.documentElement;
      html.classList.add('theme-switch');
      const transition = document.startViewTransition(update);
      transition.ready.then(() =>
        html.animate(
          { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
          { duration: CIRCLE_MS, easing: 'ease-in-out', pseudoElement: '::view-transition-new(root)' },
        ),
      );
      // Clean up once both the circle and the ripples are done.
      Promise.allSettled([transition.finished, rippling]).then(() => {
        html.classList.remove('theme-switch');
        fx.remove();
        busy.current = false;
      });
    });
  }

  // One round button: a moon in light mode (press for dark), a sun in dark mode (press for light).
  // Which icon shows is decided in index.css (.theme-moon / .theme-sun).
  return (
    <button
      type="button"
      role="switch"
      aria-checked={dark}
      aria-label={t('switchTheme')}
      onClick={toggle}
      className="grid size-9 place-items-center rounded-full border border-current/20 text-muted transition-colors hover:text-ink"
    >
      <Moon className="theme-moon size-4" />
      <Sun className="theme-sun size-4" />
    </button>
  );
}
