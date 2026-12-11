import { useState, type FormEvent, type MouseEvent } from 'react';
import { Container } from '@/components/ui/Container/Container';
import { Reveal } from '@/components/ui/Reveal/Reveal';
import { testimonial } from '@/data/sections';
import { site, addressLine } from '@/data/site';
import { submitLead } from '@/lib/api';
import { isValidEmail } from '@/lib/validation';
import { navigate } from '@/lib/router';
import type { SubmitStatus } from '@/types/lead';
import {
  contactReasons,
  exportMarkets,
  heroCopy,
  industries,
  productLines,
  reasons,
  stats,
  treadPatterns,
} from './content';
import styles from './Home.module.css';

/** Client-side navigation for in-app links, so the page doesn't reload. */
function go(href: string) {
  return (e: MouseEvent<HTMLAnchorElement>) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
    e.preventDefault();
    navigate(href);
  };
}

function Arrow() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M5 12h14M13 6l6 6-6 6" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

// ── Hero ────────────────────────────────────────────────────────────────────

export function HomeHero() {
  return (
    <section className={styles.hero} id="top">
      <Container className={styles.heroGrid}>
        <div className={styles.heroCopy}>
          <div className={styles.heroText}>
            <span className={styles.pill}>
              <i aria-hidden="true" />
              {heroCopy.eyebrow}
            </span>
            <h1 className={styles.heroTitle}>
              Give every tyre a <span className={styles.orange}>second</span>{' '}
              <span className={styles.cobalt}>life.</span>
            </h1>
            <p className={styles.heroLede}>{heroCopy.lede}</p>
          </div>
          <div className={styles.ctaRow}>
            <a className={styles.btnOrange} href="#contact">
              Get a retreading quote <Arrow />
            </a>
            <a className={styles.btnOutline} href="#capabilities">
              Explore products
            </a>
          </div>
        </div>

        <div className={styles.heroCards}>
          <div className={styles.heroFeature}>
            <img
              className={styles.heroPhoto}
              src="/home/hero-wet-road-1200.webp"
              srcSet="/home/hero-wet-road-800.webp 800w, /home/hero-wet-road-1200.webp 1200w"
              sizes="(max-width: 900px) 100vw, 45vw"
              alt="Tyre with its tread grooves highlighted in orange, rolling through water"
              width={1200}
              height={923}
              {...{ fetchpriority: "high" }}
            />
            <div className={styles.heroFeatureText}>
              <span className={styles.lbl}>Hot cure · PCTR</span>
              <p className={styles.h3}>Truck, bus and off-road retreads</p>
            </div>
          </div>
          <a className={styles.heroStat} href="/products?category=tread-rubber" onClick={go('/products?category=tread-rubber')}>
            <span className={styles.lblMuted}>Tread patterns</span>
            <span className={styles.bigNum}>47</span>
          </a>
          <a className={styles.heroExport} href="#export">
            <span className={styles.lbl}>Exporting to</span>
            <span className={styles.exportList}>UAE · Saudi Arabia · Ireland · Mozambique</span>
          </a>
        </div>
      </Container>
    </section>
  );
}

// ── Industry strip ──────────────────────────────────────────────────────────

export function IndustryStrip() {
  return (
    <section className={styles.strip} id="industries" aria-label="Treads built for">
      <Container className={styles.stripInner}>
        <span className={styles.lblMuted}>Treads built for</span>
        {industries.map((name, i) => (
          <span key={name} className={styles.stripItem}>
            {i > 0 && (
              <span aria-hidden="true" className={i % 2 ? styles.orange : styles.cobalt}>
                ✦
              </span>
            )}
            {name}
          </span>
        ))}
      </Container>
    </section>
  );
}

// ── Stats ───────────────────────────────────────────────────────────────────

export function StatsRow() {
  return (
    <section className={styles.stats} aria-label="Manna in numbers">
      <Container className={styles.statsGrid}>
        {stats.map((s, i) => (
          <Reveal key={s.label} delay={i} className={styles.statCard}>
            <span className={styles.statNum}>
              {s.value}
              {s.suffix && <span className={i === 3 ? styles.statUnit : styles.orange}>{s.suffix}</span>}
            </span>
            <span className={styles.muted}>{s.label}</span>
          </Reveal>
        ))}
      </Container>
    </section>
  );
}

// ── Products bento ──────────────────────────────────────────────────────────

export function ProductBento() {
  const [first, ...rest] = productLines;
  if (!first) return null;
  return (
    <section className={styles.section} id="capabilities">
      <Container>
        <div className={styles.head}>
          <div className={styles.headText}>
            <span className={styles.lblCobalt}>What we make</span>
            <h2 className={styles.h2}>Everything a tyre needs to run again.</h2>
          </div>
          <p className={styles.headSide}>
            Five lines, one plant. Every item is priced on request, from a single piece to full containers.
          </p>
        </div>
        <div className={styles.bento}>
          <Reveal as="article" className={`${styles.card} ${styles.cardFlag}`} data-tone={first.tone}>
            <span className={styles.lbl}>{first.n}</span>
            {first.image && (
              <img
                className={styles.flagImg}
                src={`${first.image}-1200.webp`}
                srcSet={`${first.image}-800.webp 800w, ${first.image}-1200.webp 1200w`}
                sizes="(max-width: 560px) 100vw, (max-width: 900px) 66vw, 34vw"
                alt="Close-up of tread blocks, outlined in orange"
                width={1200}
                height={923}
                loading="lazy"
              />
            )}
            <div className={styles.cardBody}>
              <h3 className={styles.flagTitle}>{first.title}</h3>
              <p>{first.body}</p>
              <a className={styles.btnInk} href={first.href} onClick={go(first.href)}>
                See retreading <Arrow />
              </a>
            </div>
          </Reveal>
          {rest.map((p, i) => (
            <Reveal key={p.title} as="article" delay={i + 1} className={styles.card} data-tone={p.tone}>
              <span className={styles.lbl}>{p.n}</span>
              <div className={styles.cardBody}>
                <h3 className={styles.h3}>
                  <a className={styles.cardLink} href={p.href} onClick={go(p.href)}>
                    {p.title}
                  </a>
                </h3>
                <p>{p.body}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </Container>
    </section>
  );
}

// ── Tread patterns ──────────────────────────────────────────────────────────

export function TreadPatterns() {
  return (
    <section className={styles.section} id="treads">
      <Container>
        <div className={styles.head}>
          <div className={styles.headText}>
            <span className={styles.lblCobalt}>Tread rubber</span>
            <h2 className={styles.h2}>47 patterns, made in our own plant.</h2>
          </div>
          <a className={styles.btnOutline} href="/products?category=tread-rubber" onClick={go('/products?category=tread-rubber')}>
            See all 47 patterns
          </a>
        </div>
        <ul className={styles.treadGrid}>
          {treadPatterns.map((t, i) => {
            const href = `/products/tread-${t.slug}`;
            return (
              <Reveal as="li" key={t.slug} delay={i % 3} className={styles.treadCard}>
                <div className={styles.treadImgWrap}>
                  <img src={`/home/tyre-${t.slug}.webp`} alt={`${t.name} tread pattern`} loading="lazy" />
                </div>
                <div className={styles.treadMeta}>
                  <h3 className={styles.h3}>
                    <a className={styles.cardLink} href={href} onClick={go(href)}>
                      {t.name}
                    </a>
                  </h3>
                  <span className={styles.lblMuted}>{t.duty}</span>
                </div>
              </Reveal>
            );
          })}
        </ul>
      </Container>
    </section>
  );
}

// ── Why Manna ───────────────────────────────────────────────────────────────

const ICONS: Record<string, JSX.Element> = {
  target: (
    <>
      <circle cx="12" cy="12" r="9" />
      <circle cx="12" cy="12" r="3" />
    </>
  ),
  drop: <path d="M12 3c4 4 6 7 6 10a6 6 0 0 1-12 0c0-3 2-6 6-10z" />,
  check: <path d="M5 12l4 4 10-10" />,
  trend: <path d="M4 17l6-6 4 4 6-8" />,
};

export function WhyManna() {
  return (
    <section className={styles.section} id="about">
      <Container className={styles.why}>
        <img
          className={styles.whyImg}
          src="/home/closeup-tread.jpg"
          alt="Close-up of a Manna tread pattern"
          width={600}
          height={1066}
          loading="lazy"
        />
        <div className={styles.whyBody}>
          <div className={styles.headText}>
            <span className={styles.lblCobalt}>Why Manna</span>
            <h2 className={styles.h2}>One plant. Compound to cure.</h2>
          </div>
          <div className={styles.reasons}>
            {reasons.map((r, i) => (
              <Reveal key={r.title} delay={i} className={styles.reason}>
                <span className={styles.reasonIcon} data-tone={r.tone}>
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    {ICONS[r.icon]}
                  </svg>
                </span>
                <h3 className={styles.h3Small}>{r.title}</h3>
                <p className={styles.mutedSm}>{r.body}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </Container>
    </section>
  );
}

// ── Sustainability band ─────────────────────────────────────────────────────

export function SustainBand() {
  return (
    <section className={styles.sectionTight}>
      <Container>
        <Reveal className={styles.sustain}>
          <svg className={styles.sustainRings} viewBox="0 0 200 200" aria-hidden="true">
            <circle cx="100" cy="100" r="92" fill="none" stroke="#3D4EFF" strokeWidth="16" strokeDasharray="8 6" />
            <circle cx="100" cy="100" r="52" fill="none" stroke="#FF5A1F" strokeWidth="10" />
          </svg>
          <p className={styles.sustainText}>
            A retreaded tyre uses <span className={styles.orange}>a fraction of the oil</span> it takes to make a new one.
          </p>
          <a className={styles.btnWhite} href="#process">
            How retreading works
          </a>
        </Reveal>
      </Container>
    </section>
  );
}

// ── Quote ───────────────────────────────────────────────────────────────────

export function LeaderQuote() {
  const initials = testimonial.name
    .split(' ')
    .map((w) => w[0])
    .join('')
    .slice(0, 2);
  return (
    <section className={`${styles.sectionTight} ${styles.quoteSection}`}>
      <Container>
        <figure className={styles.quote}>
          <div className={styles.quoteMark} aria-hidden="true">
            &ldquo;
          </div>
          <div className={styles.quoteBody}>
            <blockquote className={styles.quoteText}>{testimonial.quote}</blockquote>
            <figcaption className={styles.quoteBy}>
              <span className={styles.avatar} aria-hidden="true">
                {initials}
              </span>
              <span>
                <strong>{testimonial.name}</strong>
                <span className={styles.muted}>{testimonial.org}</span>
              </span>
            </figcaption>
          </div>
        </figure>
      </Container>
    </section>
  );
}

// ── Export ──────────────────────────────────────────────────────────────────

export function ExportBand() {
  return (
    <section className={styles.exportBand} id="export">
      <Container className={styles.exportGrid}>
        <div className={styles.headText}>
          <span className={styles.lblCobalt}>Export</span>
          <h2 className={styles.h2}>From Kerala to four countries&rsquo; roads.</h2>
          <p className={styles.headSide}>We welcome agency, distributorship and contract manufacturing enquiries.</p>
        </div>
        <div className={styles.exportLists}>
          <div>
            <span className={styles.lblMuted}>Shipping today</span>
            <ul className={styles.chips}>
              {exportMarkets.today.map((c) => (
                <li key={c} className={styles.chipOrange}>
                  {c}
                </li>
              ))}
            </ul>
          </div>
          <div>
            <span className={styles.lblMuted}>Growing into</span>
            <ul className={styles.chips}>
              {exportMarkets.next.map((c) => (
                <li key={c} className={styles.chipCobalt}>
                  {c}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </Container>
    </section>
  );
}

// ── Contact ─────────────────────────────────────────────────────────────────

export function ContactBlock() {
  const [status, setStatus] = useState<SubmitStatus>('idle');
  const [message, setMessage] = useState('');

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    const val = (k: string) => String(data.get(k) ?? '').trim();
    const email = val('email');
    if (!isValidEmail(email)) {
      setStatus('error');
      setMessage('Please enter a valid email address.');
      return;
    }
    setStatus('submitting');
    setMessage('');
    try {
      const res = await submitLead({
        email,
        source: 'home-contact',
        details: {
          name: val('name'),
          company: val('company'),
          phone: val('phone'),
          reason: val('reason'),
          message: val('message'),
        },
      });
      setStatus('success');
      setMessage(res.message || 'Thanks, we will reply within 24–48 hours.');
      form.reset();
    } catch (err) {
      setStatus('error');
      setMessage(err instanceof Error ? err.message : 'Something went wrong. Please try again.');
    }
  }

  return (
    <section className={styles.section} id="contact">
      <Container>
        <div className={styles.contact}>
          <div className={styles.contactInfo}>
            <div className={styles.headText}>
              <span className={styles.lblOrange}>Contact</span>
              <h2 className={styles.h2}>Let&rsquo;s get your fleet rolling again.</h2>
              <p className={styles.onInkMuted}>Tell us sizes, quantities and routes. Average reply in 24–48 hours.</p>
            </div>
            <dl className={styles.contactList}>
              <div>
                <dt className={styles.lblMuted}>Plant</dt>
                <dd>{addressLine}</dd>
              </div>
              <div className={styles.contactRow}>
                <div>
                  <dt className={styles.lblMuted}>Phone</dt>
                  <dd>
                    <a href={`tel:${site.phoneHref}`}>{site.phone}</a>
                  </dd>
                </div>
                <div>
                  <dt className={styles.lblMuted}>Email</dt>
                  <dd>
                    <a href={`mailto:${site.email}`}>{site.email}</a>
                  </dd>
                </div>
              </div>
            </dl>
          </div>

          <form className={styles.form} onSubmit={onSubmit} noValidate>
            <label>
              Name
              <input name="name" autoComplete="name" maxLength={120} />
            </label>
            <label>
              Company
              <input name="company" autoComplete="organization" maxLength={160} />
            </label>
            <label>
              <span>
                Email <span aria-hidden="true">*</span>
              </span>
              <input
                name="email"
                type="email"
                autoComplete="email"
                required
                aria-invalid={status === 'error'}
                aria-describedby="contact-status"
              />
            </label>
            <label>
              Phone
              <input name="phone" type="tel" autoComplete="tel" maxLength={40} />
            </label>
            <label className={styles.full}>
              Reason
              <select name="reason" defaultValue={contactReasons[0]}>
                {contactReasons.map((r) => (
                  <option key={r}>{r}</option>
                ))}
              </select>
            </label>
            <label className={styles.full}>
              Requirement details
              <textarea
                name="message"
                rows={4}
                maxLength={4000}
                placeholder="Tyre sizes, quantities, tread pattern, delivery location…"
              />
            </label>
            <button className={`${styles.btnOrange} ${styles.full}`} type="submit" disabled={status === 'submitting'}>
              {status === 'submitting' ? 'Sending…' : 'Send inquiry'} <Arrow />
            </button>
            <p id="contact-status" className={styles.full} role="status" data-status={status}>
              {message}
            </p>
          </form>
        </div>
      </Container>
    </section>
  );
}
