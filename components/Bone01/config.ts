// Bone 01: "This is your bone. It's alive." Part 2 of the series "Your body, zoomed in" (Formula A, "Her Body, Explained").
// Built on what Reserve01's Instagram insights showed (2026-12-24): half the viewers left in the first 5 s and the zoom
// came at 14 s, so here the photoreal zoom is on screen from frame 0, the statistic comes later, it runs ~42 s, and it
// ends on a follow CTA for Part 3 (Reserve01 got 0 follows). A series label stays on screen.
// Structure: spongy bone, alive · rebuilt every ~10 years · one thing decides how strong (open loop) · breakers and
// builders (photoreal cells) · impact tells the builders where to work (Pearl, impact rings) · after thirty you lose more
// than you build · up to 20% in 5–7 years after menopause · ONE study, its page: LIFTMOR (Watson et al., 2018, JBMR):
// 30 min twice a week, lumbar spine BMD +2.9% vs −1.2% · ONE move: heel drops · the dose · easier: march · follow.
// Voice-over: Alma's ElevenLabs "Siren" recording, sped up 12% (tools/tts/vo_bone01.py, time_bone01.py).
import type {LookId} from '../shared/looks';
import {VO_DURATION, VO_LINES, VO_SENT} from './vo';

export type Bone01Props = {
  look: LookId;
  lines: string; // 18 captions, one per spoken sentence (*accent*)
  series: string;
  source1: string;
  source2: string;
  source3: string;
  safety: string;
  accent: string;
};

export const bone01Defaults: Bone01Props = {
  look: 'athar-night',
  lines: [
    'This is your *bone.*',
    "It's *alive.*",
    'Every ten years, it *rebuilds itself.*',
    'And one thing decides *how strong.*',
    'Tiny cells *dissolve* old bone.',
    'Others *build new.*',
    '*Impact* tells the builders where to work.',
    'After thirty, you build *less than you lose.*',
    'After menopause, up to *twenty percent* can go in five to seven years.',
    'In 2018, women with low bone mass did *impact and strength training.*',
    '*Thirty minutes,* twice a week.',
    'Their spine got *denser.*',
    'Start with *heel drops.*',
    'Rise onto your toes. *Drop* your heels.',
    '*Fifty* a day, in sets of ten.',
    'Too much?',
    '*March* on the spot.',
    'Follow for Part 3: your *pelvic floor.*',
  ].join('\n'),
  series: 'YOUR BODY, ZOOMED IN · PART 2',
  source1: 'NIH Osteoporosis and Related Bone Diseases National Resource Center',
  source2: 'Bone Health & Osteoporosis Foundation',
  source3: 'Watson et al., 2018 · J Bone Miner Res 33(2):211–20 (LIFTMOR)',
  safety: 'Have osteoporosis? Check with your doctor first.',
  accent: '#e8bf68',
};

export const bone01Meta = {
  id: 'Bone01',
  title: 'Your body, zoomed in · Part 2: your bones are alive',
  durationInFrames: VO_DURATION,
  fps: 30,
  width: 720,
  height: 1280,
  beats: {lines: VO_LINES, sentences: VO_SENT.map((x) => x.s)},
};

export const bone01Looks = {'athar-night': {}};
