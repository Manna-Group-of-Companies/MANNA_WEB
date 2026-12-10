/**
 * Site copy. Facts (contact details, product names, export markets) come from
 * ../legacy-site-content.md, the content pulled from mannarubber.com.
 */

export const COMPANY = {
  name: "Manna Rubber Products Pvt. Ltd.",
  short: "Manna Group",
  phone: "+91 90370 25722",
  phoneHref: "tel:+919037025722",
  email: "mail@hi-techtreads.com",
  gst: "32AAMCM6265E1ZG",
  addressLines: [
    "Plot No. 67, 68, Site A, Rubber Park",
    "Valayanchirangara, Perumbavoor",
    "Ernakulam, Kerala 683556, India",
  ],
  mapsHref:
    "https://www.google.com/maps/search/?api=1&query=Manna+Rubber+Products+Rubber+Park+Valayanchirangara+Perumbavoor+Kerala",
  responseTime: "We reply within 24–48 hours.",
};

export const PROCESS_STEPS = [
  {
    n: "01",
    title: "Inspection",
    tag: "Worn tread",
    body: "Every casing is checked inside and out for cuts, separations and bead damage before we commit to it. Only sound casings move on to be rebuilt.",
  },
  {
    n: "02",
    title: "Buffing",
    tag: "Old tread removed",
    body: "The worn tread is buffed away on a rasp to an exact profile and texture, leaving a clean, even crown that the new rubber can bond to.",
  },
  {
    n: "03",
    title: "New rubber",
    tag: "Fresh tread applied",
    body: "New tread rubber, mixed in our own compounding unit, is built onto the crown in the pattern your routes need, from highway rib to mine lug.",
  },
  {
    n: "04",
    title: "Curing",
    tag: "Bonded under heat & pressure",
    body: "Heat and pressure vulcanise tread and casing into a single piece. We run both hot (mould) cure and precured (PCTR) retreading.",
  },
  {
    n: "05",
    title: "Finished",
    tag: "Ready for a second life",
    body: "Final inspection, trim and finish. A retreaded tyre that runs like new for a fraction of the cost, and a fraction of the oil a new tyre takes.",
  },
] as const;

export const PRODUCTS = [
  {
    title: "Tyre Retreading",
    image: "/images/retreading-600.jpg",
    body: "Hot-cure and precured retreading for truck, bus and off-road tyres. PCTR in radial, nylon and off-road builds.",
    tags: ["Hot cure", "PCTR Radial", "PCTR Nylon", "Off-road"],
  },
  {
    title: "Tread Rubber",
    image: "/images/tread-rubber-600.jpg",
    body: "47 tread patterns for highway, transport, mining and agricultural work, including Viking, Lug Master and Mine Special.",
    tags: ["47 patterns", "Highway", "Mining", "Tractor"],
  },
  {
    title: "Rubber Compounds & Mixing",
    image: "/images/compounds-600.jpg",
    body: "Custom NR, SBR and EPDM compounds mixed to your hardness and application, from soft 40 Shore to hard 85.",
    tags: ["NR", "SBR", "EPDM", "ISNR"],
  },
  {
    title: "Reclaimed Rubber",
    image: "/images/reclaimed-600.jpg",
    body: "Reclaim Special, Superfine and Matt Superfine grades plus devulcanised rubber crumb, giving end-of-life rubber a new job.",
    tags: ["Superfine", "Matt Superfine", "DRC"],
  },
  {
    title: "Moulded Rubber Goods",
    image: "/images/moulded-600.jpg",
    body: "Made-to-drawing O-rings, buffers, grommets, diaphragms, oil seals, pulley lagging and building protection systems.",
    tags: ["Custom moulds", "Seals", "Lagging"],
  },
] as const;

export const STATS = [
  { value: "3", unit: "decades", label: "in the rubber industry" },
  { value: "47", unit: "patterns", label: "of tread rubber" },
  { value: "4", unit: "countries", label: "UAE, Saudi Arabia, Ireland, Mozambique" },
  { value: "24–48", unit: "hours", label: "average reply to enquiries" },
] as const;

export const REASONS = [
  {
    title: "From compound to cure, in-house",
    body: "We mix our own compounds and make our own tread rubber, so the rubber on your retread is controlled from the first batch to the final cure.",
  },
  {
    title: "A fraction of the oil",
    body: "Retreading reuses the casing, the most resource-heavy part of the tyre. It takes far less oil than a new tyre and keeps casings out of landfill.",
  },
  {
    title: "Checked at every stage",
    body: "Stringent quality control runs through every stage of manufacturing, and our retreads are built to meet industry safety standards.",
  },
  {
    title: "Priced for fleets",
    body: "Large-scale production and efficient sourcing keep costs down, and we pass the savings on, whether you run five trucks or five hundred.",
  },
] as const;

export const INQUIRY_REASONS = [
  "General Inquiry",
  "Product Inquiry",
  "Bulk Order",
  "Partnership",
  "Support",
] as const;
