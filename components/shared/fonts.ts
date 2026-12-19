// Fonts identified from the reference frames (closest Google Fonts matches).
// Loaded through @remotion/google-fonts so they work in the Player AND in `remotion render`.
import {loadFont as poppins} from '@remotion/google-fonts/Poppins';
import {loadFont as playfair} from '@remotion/google-fonts/PlayfairDisplay';
import {loadFont as mono} from '@remotion/google-fonts/JetBrainsMono';
import {loadFont as inter} from '@remotion/google-fonts/Inter';
import {loadFont as montserrat} from '@remotion/google-fonts/Montserrat';

const latin = {subsets: ['latin', 'latin-ext'] as ('latin' | 'latin-ext')[]};

export const FONT = {
  // Reel A headlines: geometric bold sans
  sans: poppins('normal', {weights: ['500', '600', '700'], ...latin}).fontFamily,
  // Reel A accent words: high-contrast italic serif
  serif: playfair('italic', {weights: ['400', '500'], ...latin}).fontFamily,
  // Small spaced labels, citation pills, counters
  mono: mono('normal', {weights: ['400', '500', '700'], ...latin}).fontFamily,
  // Reel B headlines: neutral grotesk
  grotesk: inter('normal', {weights: ['400', '600', '700'], ...latin}).fontFamily,
  // Reel C captions and pills: heavy rounded-geometric sans
  heavy: montserrat('normal', {weights: ['700', '800', '900'], ...latin}).fontFamily,
};

// ---- Phase 2: Athar looks ----
import {loadFont as outfit} from '@remotion/google-fonts/Outfit';
import {loadFont as cormorant} from '@remotion/google-fonts/CormorantGaramond';
import {loadFont as manrope} from '@remotion/google-fonts/Manrope';
import {loadFont as fraunces} from '@remotion/google-fonts/Fraunces';
import {loadFont as dmMono} from '@remotion/google-fonts/DMMono';
import {loadFont as caveat} from '@remotion/google-fonts/Caveat';

export const FONT2 = {
  outfit: outfit('normal', {weights: ['500', '600', '700'], subsets: ['latin', 'latin-ext']}).fontFamily,
  cormorant: cormorant('italic', {weights: ['500', '600'], subsets: ['latin', 'latin-ext']}).fontFamily,
  manrope: manrope('normal', {weights: ['600', '700', '800'], subsets: ['latin', 'latin-ext']}).fontFamily,
  fraunces: fraunces('normal', {weights: ['600'], subsets: ['latin', 'latin-ext']}).fontFamily,
  frauncesItalic: fraunces('italic', {weights: ['500'], subsets: ['latin', 'latin-ext']}).fontFamily,
  dmMono: dmMono('normal', {weights: ['400', '500'], subsets: ['latin', 'latin-ext']}).fontFamily,
  caveat: caveat('normal', {weights: ['600', '700'], subsets: ['latin', 'latin-ext']}).fontFamily,
};

// ---- Reel D (path / repetition reel) ----
import {loadFont as ebGaramond} from '@remotion/google-fonts/EBGaramond';

export const FONT3 = {
  // Reel D captions: old-style serif, semibold roman + italic for the gold key word
  garamond: ebGaramond('normal', {weights: ['500', '600'], subsets: ['latin', 'latin-ext']}).fontFamily,
  garamondItalic: ebGaramond('italic', {weights: ['500', '600'], subsets: ['latin', 'latin-ext']}).fontFamily,
};

// ---- Reel skill 18: Arabic (āyah / duʿāʾ word-by-word gloss) ----
// The render machine has no Arabic system font, so Amiri (a Quranic naskh) is always loaded through Google Fonts.
import {loadFont as amiri} from '@remotion/google-fonts/Amiri';
import {loadFont as arefRuqaa} from '@remotion/google-fonts/ArefRuqaa';

export const FONT_AR = {
  // Quran and duʿāʾ with full harakāt (naskh)
  amiri: amiri('normal', {weights: ['400', '700'], subsets: ['arabic']}).fontFamily,
  // Arabic titles and single accent words, e.g. أثر (ruqʿa, chosen by Alma 2026-12-19)
  title: arefRuqaa('normal', {weights: ['400', '700'], subsets: ['arabic']}).fontFamily,
};

import {continueRender, delayRender} from 'remotion';
/**
 * Gives a Latin caption font the Arabic glyphs it lacks (e.g. ﷺ inside an English caption): adds Amiri Bold's Arabic
 * file to `family` for the Arabic code points only, so the rest of the caption keeps its own font. The render waits for it.
 */
export const addArabicGlyphs = (family: string) => {
  if (typeof document === 'undefined' || typeof FontFace === 'undefined') return;
  const h = delayRender(`Arabic glyphs for ${family}`);
  const face = new FontFace(family, 'url(https://fonts.gstatic.com/s/amiri/v30/J7acnpd8CGxBHp2VkaY6zp5yGw.woff2) format("woff2")',
    {unicodeRange: 'U+0600-06FF, U+0750-077F, U+FB50-FDFF, U+FE70-FEFC', weight: '100 900'});
  face.load().then((f) => { document.fonts.add(f); continueRender(h); }).catch(() => continueRender(h));
};
