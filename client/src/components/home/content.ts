/**
 * Copy for the Manna 2.0 homepage. Facts come from the legacy site
 * (legacy-site-content.md) and the catalogue; nothing here is invented.
 */

export const heroCopy = {
  eyebrow: 'Rubber Park · Kerala · Three decades',
  lede:
    'Retreading, tread rubber, compounds and moulded goods from one plant in Perumbavoor, built for fleets across India, the Middle East and Africa.',
} as const;

export const industries = ['Highway', 'Transport', 'Mining', 'Agriculture', 'Off-road'] as const;

export const stats = [
  { value: '30', suffix: '+', label: 'years in rubber' },
  { value: '5', suffix: '', label: 'product lines under one roof' },
  { value: '51–100', suffix: '', label: 'people on the floor' },
  { value: '24–48', suffix: ' h', label: 'average reply to enquiries' },
] as const;

export interface ProductLine {
  n: string;
  title: string;
  body: string;
  href: string;
  tone: 'orange' | 'cobalt' | 'white' | 'sand' | 'ink';
  image?: string;
}

export const productLines: ProductLine[] = [
  {
    n: '01 · Flagship',
    title: 'Tyre retreading',
    body:
      'Hot-cure and precured (PCTR) retreading in radial, nylon and off-road builds. Sizes from 1000×20 and 1100×20 to 295R22.5 and 17.5×25.',
    href: '/products?category=retreading',
    tone: 'orange',
    /** Base path; the bento adds `-800.webp` / `-1200.webp`. */
    image: '/home/retread-tread-closeup',
  },
  {
    n: '02',
    title: 'Tread rubber',
    body: '47 patterns for highway, mining and farm work: Viking, Lug Master, Mine Special and more.',
    href: '/products?category=tread-rubber',
    tone: 'cobalt',
  },
  {
    n: '03',
    title: 'Compounds & mixing',
    body: 'NR, SBR and EPDM compounds mixed to your hardness, from H 40 to H 85.',
    href: '/products?category=compounds',
    tone: 'white',
  },
  {
    n: '04',
    title: 'Reclaimed rubber',
    body: 'Reclaim Special, Superfine, Matt Superfine and devulcanised crumb.',
    href: '/products?category=reclaimed',
    tone: 'sand',
  },
  {
    n: '05',
    title: 'Moulded goods',
    body: 'O-rings, buffers, grommets, diaphragms, oil seals, pulley lagging, made to drawing.',
    href: '/products?category=moulded',
    tone: 'ink',
  },
];

export const treadPatterns = [
  { name: 'Roadstar', slug: 'roadstar', duty: 'Tread pattern' },
  { name: 'Viking', slug: 'viking', duty: 'Short, long, hill' },
  { name: 'Lug Master', slug: 'lug-master', duty: 'Tread pattern' },
  { name: 'Mine Special ML', slug: 'mine-special-ml', duty: 'Off-road and quarry' },
  { name: 'Tractor Front', slug: 'tractor-front', duty: 'Agricultural' },
  { name: 'Transport', slug: 'transport', duty: 'Tread pattern' },
] as const;

export const reasons = [
  {
    icon: 'target',
    tone: 'orange',
    title: 'In-house tread rubber',
    body: 'We mix the compound and make the tread, so every layer is controlled.',
  },
  {
    icon: 'drop',
    tone: 'cobalt',
    title: 'A fraction of the oil',
    body: 'Retreading reuses the casing and keeps it out of landfill.',
  },
  {
    icon: 'check',
    tone: 'cobalt',
    title: 'Checked at every stage',
    body: 'Stringent quality control from raw material to finished tyre.',
  },
  {
    icon: 'trend',
    tone: 'orange',
    title: 'Priced for fleets',
    body: 'Scale and efficient sourcing keep costs down for 5 trucks or 500.',
  },
] as const;

export const exportMarkets = {
  today: ['United Arab Emirates', 'Saudi Arabia', 'Ireland', 'Mozambique'],
  next: ['Kenya', 'Qatar', 'South Africa', 'Tanzania', 'United Kingdom', 'United States'],
} as const;

export const contactReasons = ['Bulk order', 'Product inquiry', 'Partnership', 'General inquiry'] as const;
