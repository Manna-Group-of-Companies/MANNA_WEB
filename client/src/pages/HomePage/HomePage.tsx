import { RetreadBand } from '@/components/retread3d/RetreadBand';
import {
  ContactBlock,
  ExportBand,
  HomeHero,
  IndustryStrip,
  LeaderQuote,
  ProductBento,
  StatsRow,
  SustainBand,
  TreadPatterns,
  WhyManna,
} from '@/components/home/HomeSections';

/**
 * Manna 2.0 homepage.
 *
 * The order also fixes the nav's anchor targets: `#capabilities`, `#industries`,
 * `#about`, `#process`, `#export` and `#contact` all resolve to a section here.
 */
export function HomePage() {
  return (
    <>
      <HomeHero />
      <IndustryStrip />
      {/* 3D band: the pile, one casing lifted out, and the pinned five-step process. */}
      <RetreadBand />
      <StatsRow />
      <ProductBento />
      <TreadPatterns />
      <WhyManna />
      <SustainBand />
      <LeaderQuote />
      <ExportBand />
      <ContactBlock />
    </>
  );
}
