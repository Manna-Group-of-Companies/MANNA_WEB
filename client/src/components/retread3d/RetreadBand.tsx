import {
  Component,
  Suspense,
  lazy,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type CSSProperties,
  type ReactNode,
} from 'react';
import Lenis from 'lenis';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Container } from '@/components/ui/Container/Container';
import { detectTier, useStaticMode, type Tier } from './device';
import { loadStore, renderControl, scroll } from './store';
import { PROCESS_STEPS } from './content';
import { SCROLL, STEP_COLORS } from './config';
import styles from './RetreadBand.module.css';

gsap.registerPlugin(ScrollTrigger);

// three.js, rapier and the scene load in their own chunk, after the page has painted.
const Scene = lazy(() => import('./scene/Scene'));

/**
 * The homepage's 3D band, just under the hero: a pile of tyres drops in with real physics, one lifts
 * out as you scroll, and the pinned process section rebuilds it in five steps.
 * Falls back to still images under prefers-reduced-motion or without WebGL.
 */
export function RetreadBand() {
  const [isStatic, goStatic] = useStaticMode();
  return (
    isStatic ? <StaticBand /> : <AnimatedBand onFail={goStatic} />
  );
}

// ---------------------------------------------------------------------------

class WebGLBoundary extends Component<{ onFail: () => void; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch(err: unknown) {
    console.warn('[retread3d] falling back to still images:', err);
    this.props.onFail();
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

function HeroCopy({ animated }: { animated: boolean }) {
  const a = animated ? { 'data-hero': '' } : {};
  return (
    <Container className={styles.heroCopy}>
      <p {...a} className={styles.eyebrow}>
        Inside the plant · Rubber Park, Kerala
      </p>
      <h2 {...a} className={styles.title}>
        From the pile to a <span className={styles.titleGlow}>second life.</span>
      </h2>
      <p {...a} className={styles.lede}>
        Scroll to watch one casing lifted out of the pile and rebuilt, step by step, the way we do it
        on our floor.
      </p>
    </Container>
  );
}

function AnimatedBand({ onFail }: { onFail: () => void }) {
  const band = useRef<HTMLDivElement>(null);
  const hero = useRef<HTMLElement>(null);
  const spotlight = useRef<HTMLElement>(null);
  const process = useRef<HTMLElement>(null);
  const bar = useRef<HTMLDivElement>(null);
  const [tier, setTier] = useState<Tier | null>(null);
  const [active, setActive] = useState(0);
  const ready = useSyncExternalStore(loadStore.subscribe, () => loadStore.get().phase === 'ready');

  useEffect(() => setTier(detectTier()), []);

  // Lenis smooth scroll, only while the homepage band is mounted.
  useEffect(() => {
    const lenis = new Lenis({ lerp: SCROLL.lenisLerp, smoothWheel: true, anchors: { offset: -80 } });
    lenis.on('scroll', ScrollTrigger.update);
    const raf = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(raf);
    gsap.ticker.lagSmoothing(0);

    // The site locks scrolling for menus and overlays with body[data-scroll-locked].
    const lockWatch = new MutationObserver(() => {
      if (document.body.dataset.scrollLocked === 'true') lenis.stop();
      else lenis.start();
    });
    lockWatch.observe(document.body, { attributes: true, attributeFilter: ['data-scroll-locked'] });

    return () => {
      lockWatch.disconnect();
      gsap.ticker.remove(raf);
      lenis.destroy();
    };
  }, []);

  // ScrollTriggers. Layout effect: the pin must be reverted before React removes the node.
  useLayoutEffect(() => {
    if (!band.current) return;
    const ctx = gsap.context(() => {
      // Headline slides in.
      gsap.fromTo(
        '[data-hero]',
        { opacity: 0, y: 40 },
        { opacity: 1, y: 0, duration: 1.1, ease: 'power3.out', stagger: 0.1, delay: 0.1 },
      );
      // …and fades out as the tyre lifts.
      gsap.to(`.${styles.heroCopy}`, {
        opacity: 0,
        y: -80,
        ease: 'none',
        scrollTrigger: { trigger: hero.current, start: 'top top', end: 'bottom 35%', scrub: true },
      });

      // Section 2: one tyre lifts out of the pile.
      ScrollTrigger.create({
        trigger: hero.current,
        start: 'top top',
        endTrigger: spotlight.current,
        end: 'bottom bottom',
        scrub: true,
        onUpdate: (self) => (scroll.hero = self.progress),
      });
      gsap
        .timeline({ scrollTrigger: { trigger: spotlight.current, start: 'top 30%', end: 'bottom bottom', scrub: true } })
        .fromTo('[data-spot]', { opacity: 0, y: 60 }, { opacity: 1, y: 0, stagger: 0.1, ease: 'power2.out' })
        .to('[data-spot]', { opacity: 0, y: -40, stagger: 0.05, ease: 'power2.in' }, '+=0.6');

      // Section 3: pinned, scrubbed retreading process.
      ScrollTrigger.create({
        trigger: process.current,
        start: 'top top',
        end: `+=${SCROLL.processPinPercent}%`,
        pin: true,
        scrub: true,
        anticipatePin: 1,
        onUpdate: (self) => {
          scroll.process = self.progress;
          if (bar.current) bar.current.style.transform = `scaleY(${self.progress})`;
          const step = Math.min(PROCESS_STEPS.length - 1, Math.floor(self.progress * PROCESS_STEPS.length));
          setActive((prev) => (prev === step ? prev : step));
        },
        onLeaveBack: () => (scroll.process = 0),
      });
    }, band);

    // Images further down change the page height; re-measure once everything has loaded.
    const refresh = () => ScrollTrigger.refresh();
    window.addEventListener('load', refresh);
    return () => {
      window.removeEventListener('load', refresh);
      ctx.revert();
      scroll.hero = 0;
      scroll.process = 0;
    };
  }, []);

  // Stop rendering WebGL whenever the band is off screen.
  useEffect(() => {
    if (!band.current) return;
    const io = new IntersectionObserver(([e]) => renderControl.setActive(!!e?.isIntersecting), {
      rootMargin: '100px',
    });
    io.observe(band.current);
    return () => io.disconnect();
  }, []);

  const stepColor = STEP_COLORS[active] ?? STEP_COLORS[0];

  return (
    <div ref={band} className={styles.band} style={{ '--step': stepColor } as CSSProperties}>
      {/* Canvas sticks to the viewport for the whole band, behind the copy. */}
      <div className={styles.stage} aria-hidden="true">
        <div className={styles.stageSticky}>
          <div className={styles.glow} />
          <div className={styles.canvas} style={{ opacity: ready ? 1 : 0 }}>
            {tier && (
              <WebGLBoundary onFail={onFail}>
                <Suspense fallback={null}>
                  <Scene tier={tier} />
                </Suspense>
              </WebGLBoundary>
            )}
          </div>
        </div>
      </div>

      <section ref={hero} className={styles.hero} id="pile">
        <HeroCopy animated />
        <div className={styles.scrollHint} aria-hidden="true">
          <span>Scroll</span>
          <i />
        </div>
      </section>

      <section ref={spotlight} className={styles.spotlight} style={{ height: `${SCROLL.spotlightVh}vh` }}>
        <div className={styles.spotSticky}>
          <Container>
            <div className={styles.spotCopy}>
              <p data-spot className={styles.eyebrow}>
                One casing
              </p>
              <h2 data-spot className={styles.spotTitle}>
                Built to outlast its first tread.
              </h2>
              <p data-spot className={styles.spotBody}>
                A good truck casing is engineered for more than one life. We pull it from the pile and rebuild it
                to run again.
              </p>
            </div>
          </Container>
        </div>
      </section>

      <section ref={process} className={styles.process} id="process" aria-label="The retreading process">
        <Container className={styles.processInner}>
          <div className={styles.processCol}>
            <p className={styles.eyebrow}>The retreading process</p>
            <div className={styles.processRow}>
              <div className={styles.rail} aria-hidden="true">
                <div ref={bar} className={styles.railFill} />
              </div>
              <ol className={styles.steps}>
                {PROCESS_STEPS.map((s, i) => (
                  <li
                    key={s.n}
                    aria-current={i === active ? 'step' : undefined}
                    className={styles.step}
                    data-state={i === active ? 'active' : i < active ? 'past' : 'next'}
                    style={{ '--c': STEP_COLORS[i] } as CSSProperties}
                  >
                    <p className={styles.stepNum}>
                      {s.n} <span>/ 05</span>
                    </p>
                    <h3 className={styles.stepTitle}>{s.title}</h3>
                    <p className={styles.stepTag}>{s.tag}</p>
                    <p className={styles.stepBody}>{s.body}</p>
                  </li>
                ))}
              </ol>
            </div>
            <div className={styles.dots} aria-hidden="true">
              {PROCESS_STEPS.map((s, i) => (
                <span
                  key={s.n}
                  data-state={i === active ? 'active' : i < active ? 'past' : 'next'}
                  style={{ '--c': STEP_COLORS[i] } as CSSProperties}
                />
              ))}
            </div>
          </div>
        </Container>
      </section>
    </div>
  );
}

/** prefers-reduced-motion or no WebGL: the same story as still images and a plain list. */
function StaticBand() {
  return (
    <div className={styles.band} style={{ '--step': STEP_COLORS[2] } as CSSProperties}>
      <section className={`${styles.hero} ${styles.heroStatic}`} id="pile">
        <img className={styles.heroImg} src="/retread/hero.jpg" alt="A pile of truck tyres under studio light" />
        <HeroCopy animated={false} />
      </section>
      <section className={styles.processStatic} id="process" aria-label="The retreading process">
        <Container className={styles.processStaticGrid}>
          <img className={styles.tyreImg} src="/retread/tyre.jpg" alt="A finished retreaded truck tyre" />
          <div>
            <p className={styles.eyebrow}>The retreading process</p>
            <ol className={styles.staticList}>
              {PROCESS_STEPS.map((s, i) => (
                <li key={s.n} style={{ '--c': STEP_COLORS[i] } as CSSProperties}>
                  <p className={styles.stepNum}>{s.n}</p>
                  <h3 className={styles.staticTitle}>
                    {s.title} <span>· {s.tag}</span>
                  </h3>
                  <p className={styles.stepBody}>{s.body}</p>
                </li>
              ))}
            </ol>
          </div>
        </Container>
      </section>
    </div>
  );
}
