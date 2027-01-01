import { useCallback, useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { FILTERS, PROJECTS, projectUrl, type Category, type Project } from './projects';

/* ─── hooks ─────────────────────────────────────────── */
function useMedia(query: string) {
  const [match, setMatch] = useState(() => window.matchMedia(query).matches);
  useEffect(() => {
    const mq = window.matchMedia(query);
    const h = () => setMatch(mq.matches);
    h();
    mq.addEventListener('change', h);
    return () => mq.removeEventListener('change', h);
  }, [query]);
  return match;
}

/** Adds `is-in` to an element the first time it scrolls into view. One shared observer. */
let revealObserver: IntersectionObserver | null = null;
function useReveal<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (!('IntersectionObserver' in window)) { el.classList.add('is-in'); return; }
    revealObserver ??= new IntersectionObserver(entries => {
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        e.target.classList.add('is-in');
        revealObserver?.unobserve(e.target);
      }
    }, { rootMargin: '0px 0px -12% 0px', threshold: 0.15 });
    revealObserver.observe(el);
    return () => revealObserver?.unobserve(el);
  }, []);
  return ref;
}

const accentStyle = (p: Project) => ({ '--accent': p.accent }) as CSSProperties;

/* ─── Preview media ─────────────────────────────────── */
function Preview({ p, eager, sizes }: { p: Project; eager?: boolean; sizes: string }) {
  const reduceMotion = useMedia('(prefers-reduced-motion: reduce)');
  const videoRef = useRef<HTMLVideoElement>(null);
  const style = {
    objectPosition: p.previewObjectPosition,
    ...(p.previewZoom && { scale: String(p.previewZoom), transformOrigin: p.previewObjectPosition }),
  } as CSSProperties;

  if (!p.preview || !p.previewSize) {
    return (
      <div className="media placeholder" role="img" aria-label={p.title}>
        <span>{p.title}</span>
      </div>
    );
  }
  const [w, h] = p.previewSize;

  if (p.previewVideo && !reduceMotion) {
    return (
      <video
        ref={videoRef}
        className="media"
        src={p.previewVideo}
        poster={p.previewPoster}
        width={1280}
        height={720}
        autoPlay
        muted
        loop
        playsInline
        preload="metadata"
        aria-label={`${p.title} in action`}
        style={style}
        onLoadedMetadata={() => { if (videoRef.current) videoRef.current.playbackRate = 0.6; }}
        onTimeUpdate={() => {
          const v = videoRef.current;
          if (v?.duration && v.currentTime >= v.duration - 3) v.currentTime = 0;
        }}
      />
    );
  }
  return (
    <img
      className="media"
      src={`${p.preview}-800.webp`}
      srcSet={`${p.preview}-800.webp 800w, ${p.preview}-lg.webp ${w}w`}
      sizes={sizes}
      width={w}
      height={h}
      alt={`Screenshot of ${p.title}`}
      loading={eager ? 'eager' : 'lazy'}
      decoding="async"
      style={style}
    />
  );
}

/* ─── Slideshow (projects with previewSlides) ───────── */
const SLIDE_MS = 4500;

/** Moves on by itself while on screen. Stops for reduced motion, while hovered, and for good once a slide is picked. */
function useSlides(count: number) {
  const box = useRef<HTMLDivElement>(null);
  const reduceMotion = useMedia('(prefers-reduced-motion: reduce)');
  const [index, setIndex] = useState(0);
  const [seen, setSeen] = useState(0);
  const [picked, setPicked] = useState(false);
  const [held, setHeld] = useState(false);
  const [onScreen, setOnScreen] = useState(false);

  useEffect(() => {
    const el = box.current;
    if (!el || count < 2) return;
    if (!('IntersectionObserver' in window)) { setOnScreen(true); return; }
    const io = new IntersectionObserver(([e]) => setOnScreen(e.isIntersecting), { threshold: 0.4 });
    io.observe(el);
    return () => io.disconnect();
  }, [count]);

  const show = useCallback((i: number) => { setIndex(i); setSeen(s => Math.max(s, i)); }, []);

  const playing = count > 1 && onScreen && !picked && !held && !reduceMotion;
  useEffect(() => {
    if (!playing) return;
    const t = setInterval(() => {
      const next = (index + 1) % count;
      // Wait for a slow picture rather than fading to an empty frame.
      const img = box.current?.querySelector<HTMLImageElement>(`[data-slide="${next}"]`);
      if (img?.complete) show(next);
    }, SLIDE_MS);
    return () => clearInterval(t);
  }, [playing, index, count, show]);

  const pick = (i: number) => { setPicked(true); show(i); };
  return { box, index, seen, pick, setHeld };
}

function Slides({ p, index, seen, eager, sizes }: { p: Project; index: number; seen: number; eager?: boolean; sizes: string }) {
  const [w, h] = p.previewSize ?? [1600, 900];
  return (
    <div className="media slides">
      {/* Only the pictures seen so far and the next one are loaded. */}
      {p.previewSlides?.map((s, i) => i <= seen + 1 && (
        <img
          key={s.src}
          className="slide"
          data-slide={i}
          data-on={i === index || undefined}
          src={`${s.src}-800.webp`}
          srcSet={`${s.src}-800.webp 800w, ${s.src}-lg.webp ${w}w`}
          sizes={sizes}
          width={w}
          height={h}
          alt={s.alt}
          aria-hidden={i !== index || undefined}
          loading={eager ? 'eager' : 'lazy'}
          decoding="async"
          style={{ objectPosition: p.previewObjectPosition }}
        />
      ))}
    </div>
  );
}

/** The framed preview, linked to the project. The slide buttons sit beside the link, not inside it. */
function Frame({ p, eager, sizes, hidden, children }: {
  p: Project; eager?: boolean; sizes: string; hidden?: boolean; children?: ReactNode;
}) {
  const count = p.previewSlides?.length ?? 0;
  const { box, index, seen, pick, setHeld } = useSlides(count);
  return (
    <div className="frame-box" ref={box} onMouseEnter={() => setHeld(true)} onMouseLeave={() => setHeld(false)}>
      <a className="frame" href={projectUrl(p) ?? undefined} target="_blank" rel="noopener noreferrer" tabIndex={-1} aria-hidden={hidden}>
        {count > 1
          ? <Slides p={p} index={index} seen={seen} eager={eager} sizes={sizes} />
          : <Preview p={p} eager={eager} sizes={sizes} />}
        <span className="wipe" aria-hidden />
        {children}
      </a>
      {count > 1 && (
        <div className="slide-nav" role="group" aria-label={`${p.title} pictures`}>
          {p.previewSlides?.map((s, i) => (
            <button key={s.src} type="button" aria-label={`Picture ${i + 1} of ${count}`} aria-pressed={i === index} onClick={() => pick(i)} />
          ))}
        </div>
      )}
    </div>
  );
}

/* ─── Small pieces ──────────────────────────────────── */
function Tags({ p }: { p: Project }) {
  return (
    <ul className="tags" aria-label="Tags">
      {p.tags.map(t => <li key={t}>{t}</li>)}
    </ul>
  );
}

function Tech({ p }: { p: Project }) {
  return (
    <ul className="tech" aria-label="Tech stack">
      {p.tech.map(t => <li key={t}>{t}</li>)}
    </ul>
  );
}

function Actions({ p }: { p: Project }) {
  return (
    <div className="actions">
      {p.demo && <a className="btn btn-primary" href={p.demo} target="_blank" rel="noopener noreferrer">Visit site <span aria-hidden>↗</span></a>}
      {p.github && <a className={p.demo ? 'btn' : 'btn btn-primary'} href={p.github} target="_blank" rel="noopener noreferrer">GitHub <span aria-hidden>↗</span></a>}
    </div>
  );
}

function DiscordCopy() {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText('vokerr');
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch { /* clipboard blocked; the handle is still visible */ }
  };
  return (
    <button type="button" className="discord" onClick={copy} aria-label="Copy Discord username vokerr">
      <span className="discord-label">Discord</span>
      <code>vokerr</code>
      <span className="discord-hint" aria-live="polite">{copied ? 'copied' : 'copy'}</span>
    </button>
  );
}

/* ─── Hero ──────────────────────────────────────────── */
function Hero() {
  return (
    <header className="hero">
      <div className="topbar">
        <span className="role">Developer &amp; Creator</span>
        <nav className="topnav" aria-label="Elsewhere">
          <a className="navlink" href="https://github.com/MrVokerr" target="_blank" rel="noopener noreferrer">GitHub <span aria-hidden>↗</span></a>
          <DiscordCopy />
        </nav>
      </div>
      <h1 className="wordmark">
        <span className="wm wm-top">Vokerr</span>
        <span className="wm wm-bottom" aria-hidden>Vokerr</span>
        <svg className="wm-cut" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden>
          <line x1="-2" y1="63" x2="102" y2="41" vectorEffect="non-scaling-stroke" />
        </svg>
      </h1>
      <p className="lede">Hyperfixation at its finest.</p>
    </header>
  );
}

/* ─── Filters ───────────────────────────────────────── */
function Filters({ value, onChange }: { value: 'all' | Category; onChange: (v: 'all' | Category) => void }) {
  return (
    <div className="filters" role="group" aria-label="Filter projects">
      {FILTERS.map(f => {
        const count = f.id === 'all' ? PROJECTS.length : PROJECTS.filter(p => p.categories.includes(f.id as Category)).length;
        return (
          <button key={f.id} type="button" className="chip" aria-pressed={value === f.id} onClick={() => onChange(f.id)}>
            <span>{f.label}</span><sup>{count}</sup>
          </button>
        );
      })}
    </div>
  );
}

/* ─── Desktop: index + stage ────────────────────────── */
function IndexList({ visible, active, setActive }: {
  visible: Project[]; active: Project; setActive: (id: string) => void;
}) {
  const listRef = useRef<HTMLOListElement>(null);

  // ↑/↓ (and ←/→) walk the list. Focus follows when it is already inside the list.
  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      const fwd = e.key === 'ArrowDown' || e.key === 'ArrowRight';
      const back = e.key === 'ArrowUp' || e.key === 'ArrowLeft';
      if (!fwd && !back) return;
      if (e.target instanceof HTMLElement && e.target.closest('input, textarea, select')) return;
      e.preventDefault();
      const n = visible.length;
      const idx = visible.findIndex(p => p.id === active.id);
      const next = visible[(idx + (fwd ? 1 : -1) + n) % n];
      setActive(next.id);
      if (listRef.current?.contains(document.activeElement)) {
        listRef.current.querySelector<HTMLElement>(`[data-id="${next.id}"]`)?.focus();
      }
    };
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  }, [visible, active, setActive]);

  return (
    <ol className="index" ref={listRef} key={visible.map(p => p.id).join()}>
      {visible.map((p, i) => {
        const isActive = p.id === active.id;
        return (
          <li key={p.id} style={{ ...accentStyle(p), '--i': i } as CSSProperties}>
            <button
              type="button"
              className="row"
              data-id={p.id}
              data-active={isActive || undefined}
              aria-pressed={isActive}
              onClick={() => setActive(p.id)}
              onMouseEnter={() => setActive(p.id)}
              onFocus={() => setActive(p.id)}
            >
              <span className="row-badge">{p.badge}</span>
              <span className="row-title">{p.title}</span>
              <span className="row-arrow" aria-hidden>↗</span>
            </button>
          </li>
        );
      })}
    </ol>
  );
}

function Stage({ p }: { p: Project }) {
  return (
    <aside className="stage" style={accentStyle(p)} aria-live="polite" aria-label={`${p.title} details`}>
      <Frame key={p.id} p={p} eager sizes="(min-width: 1400px) min(800px, 58svh), min(58vw, 58svh)" />
      {/* Every project's text is laid out in the same grid cell (only the active one visible),
          so the panel is always as tall as the longest entry and never resizes on hover. */}
      <div className="stage-bodies">
        {PROJECTS.map(q => (q.id === p.id
          ? <StageBody key={`${q.id}-active`} p={q} />
          : <StageBody key={q.id} p={q} ghost />))}
      </div>
    </aside>
  );
}

function StageBody({ p, ghost }: { p: Project; ghost?: boolean }) {
  return (
    <div className={ghost ? 'stage-body ghost' : 'stage-body'} aria-hidden={ghost || undefined}>
      <div className="stage-meta rise" style={{ '--d': 0 } as CSSProperties}>
        <span className="badge">{p.badge}</span>
        <Tags p={p} />
      </div>
      <p className="stage-desc rise" style={{ '--d': 1 } as CSSProperties}>{p.desc}</p>
      <p className="stage-long rise" style={{ '--d': 2 } as CSSProperties}>{p.longDesc}</p>
      <div className="stage-foot rise" style={{ '--d': 3 } as CSSProperties}>
        <Tech p={p} />
        <Actions p={p} />
      </div>
    </div>
  );
}

/* ─── Mobile / narrow: stacked cards ────────────────── */
function Card({ p, i }: { p: Project; i: number }) {
  const ref = useReveal<HTMLLIElement>();
  return (
    <li className="card" ref={ref} data-card={p.id} style={{ ...accentStyle(p), '--i': i } as CSSProperties}>
      <Frame p={p} eager={i === 0} sizes="(min-width: 640px) 600px, 100vw" hidden>
        <span className="badge card-badge">{p.badge}</span>
      </Frame>
      <div className="card-body">
        <h3 className="card-title">{p.title}</h3>
        <p className="card-desc">{p.desc}</p>
        <Tags p={p} />
        <details className="more">
          <summary>More about it</summary>
          <p>{p.longDesc}</p>
          <Tech p={p} />
        </details>
        <Actions p={p} />
      </div>
    </li>
  );
}

/* ─── App ───────────────────────────────────────────── */
export default function App() {
  const wide = useMedia('(min-width: 960px)');
  const [filter, setFilter] = useState<'all' | Category>('all');
  const [activeId, setActiveId] = useState(PROJECTS[0].id);

  const visible = filter === 'all' ? PROJECTS : PROJECTS.filter(p => p.categories.includes(filter));
  const active = visible.find(p => p.id === activeId) ?? visible[0];

  // On phones there is no hover, so the card crossing the middle of the screen
  // becomes the active one and tints the page (wordmark cut, filters) to match.
  useEffect(() => {
    if (wide || !('IntersectionObserver' in window)) return;
    const io = new IntersectionObserver(entries => {
      for (const e of entries) {
        const id = (e.target as HTMLElement).dataset.card;
        if (e.isIntersecting && id) setActiveId(id);
      }
    }, { rootMargin: '-45% 0px -45% 0px' });
    document.querySelectorAll('[data-card]').forEach(el => io.observe(el));
    return () => io.disconnect();
  }, [wide, filter]);

  const changeFilter = useCallback((f: 'all' | Category) => {
    setFilter(f);
    const vis = f === 'all' ? PROJECTS : PROJECTS.filter(p => p.categories.includes(f));
    setActiveId(id => (vis.some(p => p.id === id) ? id : vis[0].id));
  }, []);

  return (
    <div className="page" style={accentStyle(active)}>
      <a className="skip" href="#work">Skip to projects</a>
      <Hero />

      <main id="work" className="work">
        <div className="work-head">
          <h2 className="work-title">Projects</h2>
          <Filters value={filter} onChange={changeFilter} />
          {wide && <span className="hint" aria-hidden>↑ ↓ to browse</span>}
        </div>

        {wide ? (
          <div className="split">
            <IndexList visible={visible} active={active} setActive={setActiveId} />
            <Stage p={active} />
          </div>
        ) : (
          <ul className="cards" key={filter}>
            {visible.map((p, i) => <Card key={p.id} p={p} i={i} />)}
          </ul>
        )}
      </main>

      <footer className="foot">
        <span className="foot-mark">Vokerr</span>
        <DiscordCopy />
        <a className="navlink" href="https://github.com/MrVokerr" target="_blank" rel="noopener noreferrer">GitHub <span aria-hidden>↗</span></a>
      </footer>
    </div>
  );
}
