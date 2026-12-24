// One entry per motion: the component, its defaults, timing meta, and the controls the playground shows.
import React from 'react';
import {Motion01, motion01Defaults, motion01Meta, motion01Looks} from '../components/Motion01';
import {Motion02, motion02Defaults, motion02Meta, motion02Looks} from '../components/Motion02';
import {Motion03, motion03Defaults, motion03Meta, motion03Looks} from '../components/Motion03';
import {Motion04, motion04Defaults, motion04Meta, motion04Looks} from '../components/Motion04';
import {Motion05, motion05Defaults, motion05Meta, motion05Looks} from '../components/Motion05';
import {Motion06, motion06Defaults, motion06Meta, motion06Looks} from '../components/Motion06';
import {Motion07, motion07Defaults, motion07Meta, motion07Looks} from '../components/Motion07';
import {Motion08, motion08Defaults, motion08Meta, motion08Looks} from '../components/Motion08';
import {Ramadan01, ramadan01Defaults, ramadan01Meta, ramadan01Looks} from '../components/Ramadan01';
import {ReelSkill, reelSkillDefaults, reelSkillMeta, reelSkillLooks} from '../components/ReelSkill';
import {Habit01, habit01Defaults, habit01Meta, habit01Looks} from '../components/Habit01';
import {Procrast01, procrast01Defaults, procrast01Meta, procrast01Looks} from '../components/Procrast01';
import {Finger01, finger01Defaults, finger01Meta, finger01Looks} from '../components/Finger01';
import {Sujood01, sujood01Defaults, sujood01Meta, sujood01Looks} from '../components/Sujood01';
import {Squat01, squat01Defaults, squat01Meta, squat01Looks} from '../components/Squat01';
import {Glut01, glut01Defaults, glut01Meta, glut01Looks} from '../components/Glut01';
import {Reserve01, reserve01Defaults, reserve01Meta, reserve01Looks} from '../components/Reserve01';
import {Moon01, moon01Defaults, moon01Meta, moon01Looks} from '../components/Moon01';
import {Moon02, moon02Defaults, moon02Meta, moon02Looks} from '../components/Moon02';
import {Sell01, sell01Defaults, sell01Meta, sell01Looks} from '../components/Sell01';
import {Sell02, sell02Defaults, sell02Meta, sell02Looks} from '../components/Sell02';
import {Bone01, bone01Defaults, bone01Meta, bone01Looks} from '../components/Bone01';
import {LookId, LOOKS} from '../components/shared/looks';

export const LOOK_IDS = Object.keys(LOOKS) as LookId[];
export {LOOKS};
export type {LookId};

export type Field = {key: string; label: string; kind: 'text' | 'textarea' | 'color' | 'number'; min?: number; max?: number; step?: number};

export type Entry = {
  meta: {id: string; title: string; durationInFrames: number; fps: number; width: number; height: number;
    /** the reel this recreates; absent for our own reels */
    reference?: {reel: string; file: string; start: number; end: number}; beats: Record<string, unknown>};
  component: React.FC<any>;
  defaults: Record<string, string | number>;
  looks: Partial<Record<LookId, Record<string, string | number>>>;
  fields: Field[];
  technique: string;
  /** looks this motion is built for (default: all). Reel D motions: reference + emerald night only. */
  onlyLooks?: LookId[];
};

export const MOTIONS: Entry[] = [
  {
    meta: motion01Meta, component: Motion01, defaults: motion01Defaults, looks: motion01Looks,
    technique: 'Eased count-up locked to a star ring that closes on the final number; horizon-line exit.',
    fields: [
      {key: 'headline', label: 'Headline (*accent*, / = new line)', kind: 'text'},
      {key: 'count', label: 'Count to', kind: 'number', min: 3, max: 60},
      {key: 'unit', label: 'Unit label', kind: 'text'},
      {key: 'text', label: 'Text', kind: 'color'},
      {key: 'accent', label: 'Accent', kind: 'color'},
      {key: 'star', label: 'Stars', kind: 'color'},
      {key: 'line', label: 'Ring line', kind: 'color'},
      {key: 'bg', label: 'Sky', kind: 'color'},
    ],
  },
  {
    meta: motion02Meta, component: Motion02, defaults: motion02Defaults, looks: motion02Looks,
    technique: 'Five layers build in a fixed order (headline, masked sunrise, card, rays, source), then a quick hand-off to the next tip.',
    fields: [
      {key: 'headline', label: 'Headline', kind: 'text'},
      {key: 'source', label: 'Source pill', kind: 'text'},
      {key: 'label', label: 'Section label', kind: 'text'},
      {key: 'nextHeadline', label: 'Next headline', kind: 'text'},
      {key: 'nextSource', label: 'Next source', kind: 'text'},
      {key: 'text', label: 'Text', kind: 'color'},
      {key: 'accent', label: 'Accent', kind: 'color'},
      {key: 'sun', label: 'Sun / moon', kind: 'color'},
      {key: 'card', label: 'Card', kind: 'color'},
      {key: 'line', label: 'Horizon', kind: 'color'},
    ],
  },
  {
    meta: motion03Meta, component: Motion03, defaults: motion03Defaults, looks: motion03Looks,
    technique: 'A single light point ignites, everything else clears, and the next scene is drawn out of the light.',
    fields: [
      {key: 'headline', label: 'Headline', kind: 'text'},
      {key: 'sub', label: 'Sub-line', kind: 'text'},
      {key: 'label', label: 'Section label', kind: 'text'},
      {key: 'nextHeadline', label: 'Next headline', kind: 'text'},
      {key: 'nextLabel', label: 'Next label', kind: 'text'},
      {key: 'rays', label: 'Ray count', kind: 'number', min: 6, max: 40},
      {key: 'text', label: 'Text', kind: 'color'},
      {key: 'accent', label: 'Highlight', kind: 'color'},
      {key: 'light', label: 'Light', kind: 'color'},
    ],
  },
  {
    meta: motion04Meta, component: Motion04, defaults: motion04Defaults, looks: motion04Looks,
    technique: 'Karaoke caption bar, a day counter that ticks on the beat, and label pills that confirm each instruction.',
    fields: [
      {key: 'phrases', label: 'Caption phrases (one per line, *key words*)', kind: 'textarea'},
      {key: 'labels', label: 'Label pills (one per line)', kind: 'textarea'},
      {key: 'week', label: 'Week pill', kind: 'text'},
      {key: 'calendarTitle', label: 'Calendar title', kind: 'text'},
      {key: 'bg', label: 'Background', kind: 'color'},
      {key: 'wall', label: 'Wall', kind: 'color'},
      {key: 'figure', label: 'Figure', kind: 'color'},
      {key: 'green', label: 'Pill 1', kind: 'color'},
      {key: 'blue', label: 'Pill 2', kind: 'color'},
      {key: 'red', label: 'Pill 3 / arrow', kind: 'color'},
      {key: 'orange', label: 'Week pill', kind: 'color'},
      {key: 'keyword', label: 'Key words', kind: 'color'},
      {key: 'calHeader', label: 'Calendar header', kind: 'color'},
    ],
  },
  {
    meta: motion05Meta, component: Motion05, defaults: motion05Defaults, looks: motion05Looks, onlyLooks: ['reference', 'athar-night'],
    technique: 'One path, walked again and again: each pass wears it deeper while a ×N counter makes the repetition visible; a tag under the counter names each stage.',
    fields: [
      {key: 'lines', label: 'Captions (one per line, *key word*, / = line break)', kind: 'textarea'},
      {key: 'tags', label: 'Tags (comma list: 5 stages)', kind: 'text'},
      {key: 'peak', label: 'Peak count', kind: 'number', min: 20, max: 999},
      {key: 'accent', label: 'Gold', kind: 'color'},
    ],
  },
  {
    meta: motion06Meta, component: Motion06, defaults: motion06Defaults, looks: motion06Looks, onlyLooks: ['reference', 'athar-night'],
    technique: 'No new scene: the camera pushes into the same picture (blur, land, settle) and the idea continues at a bigger scale; one walk leaves a trail that almost vanishes.',
    fields: [
      {key: 'lines', label: 'Captions (one per line)', kind: 'textarea'},
      {key: 'tag', label: 'Tag', kind: 'text'},
      {key: 'accent', label: 'Gold', kind: 'color'},
    ],
  },
  {
    meta: motion07Meta, component: Motion07, defaults: motion07Defaults, looks: motion07Looks, onlyLooks: ['reference', 'athar-night'],
    technique: 'Emphasis by correction: a tag is struck through and replaced, and a speech bubble squashes flat and reopens with one word changed.',
    fields: [
      {key: 'linesA', label: 'Shot A captions (one per line)', kind: 'textarea'},
      {key: 'tags', label: 'Tags (first, struck, correction)', kind: 'text'},
      {key: 'linesB', label: 'Shot B captions (one per line)', kind: 'textarea'},
      {key: 'bubbleFrom', label: 'Bubble before', kind: 'text'},
      {key: 'bubbleTo', label: 'Bubble after', kind: 'text'},
      {key: 'accent', label: 'Gold', kind: 'color'},
    ],
  },
  {
    meta: motion08Meta, component: Motion08, defaults: motion08Defaults, looks: motion08Looks, onlyLooks: ['reference', 'athar-night'],
    technique: 'The way out, drawn: the old path gets an ✗, a new branch is walked twice and wears in, and the old branch dims and narrows.',
    fields: [
      {key: 'lines', label: 'Captions (one per line)', kind: 'textarea'},
      {key: 'bubble', label: 'Bubble', kind: 'text'},
      {key: 'tagNew', label: 'New-path tag', kind: 'text'},
      {key: 'tagOld', label: 'Closing tag', kind: 'text'},
      {key: 'accent', label: 'Gold', kind: 'color'},
    ],
  },
  {
    meta: ramadan01Meta, component: Ramadan01, defaults: ramadan01Defaults, looks: ramadan01Looks, onlyLooks: ['athar-night'],
    technique: 'Our first Athar reel from the reel D techniques: past Ramadans that never reach the tree (05), goals that pile up and the iftar worry struck out (07), a dive into the light where the route is already planned (06), 30 nights of glowing footprints wearing in (08), the bubble flip "Maybe next year." → "This Ramadan." (07), then one CTA.',
    fields: [
      {key: 'lines', label: 'Captions (one per line)', kind: 'textarea'},
      {key: 'years', label: 'Past Ramadans (comma separated)', kind: 'text'},
      {key: 'thisYear', label: 'This Ramadan', kind: 'text'},
      {key: 'daysLeft', label: 'Days to Ramadan', kind: 'number', min: 0, max: 400},
      {key: 'goals', label: 'Goal pills (last is struck)', kind: 'text'},
      {key: 'stops', label: 'Route stops', kind: 'text'},
      {key: 'bubbleFrom', label: 'Bubble before', kind: 'text'},
      {key: 'bubbleTo', label: 'Bubble after', kind: 'text'},
      {key: 'keyword', label: 'Comment keyword', kind: 'text'},
      {key: 'brand', label: 'Brand line', kind: 'text'},
      {key: 'accent', label: 'Gold', kind: 'color'},
    ],
  },
  {
    meta: reelSkillMeta, component: ReelSkill, defaults: reelSkillDefaults, looks: reelSkillLooks, onlyLooks: ['athar-night'],
    technique: 'Reel skill: twelve finishing techniques and nine storytelling moves, 3 s each, all reusable from components/shared/reelSkill.tsx. Finishing: easing, motion blur, pullback, parallax, match cut, track matte, wipe, glitch (exercise demo reels only), mask reveal, split text, grain and glow (sound effects off until a reel asks). Storytelling: objection hook (a statement, never a spoken question), validate then reframe, word becomes object, morph instead of cut, logic chain, word-by-word Arabic gloss, series bar, cosmos → you → app push-in, and title last with a seamless loop.',
    fields: [
      {key: 'matteWord', label: '06 Track matte word', kind: 'text'},
      {key: 'exerciseA', label: '08 Glitch: exercise before', kind: 'text'},
      {key: 'exerciseB', label: '08 Glitch: exercise after', kind: 'text'},
      {key: 'revealA', label: '09 Mask reveal: first word', kind: 'text'},
      {key: 'revealB', label: '09 Mask reveal: gold word', kind: 'text'},
      {key: 'splitLine', label: '10 Split text line', kind: 'text'},
      {key: 'stops', label: '12 Glow: three pills', kind: 'text'},
      {key: 'grain', label: '11 Grain strength', kind: 'number', min: 0, max: 0.2, step: 0.01},
      {key: 'objectionLabel', label: '13 Objection: label', kind: 'text'},
      {key: 'objection', label: '13 Objection: what she was told (/ = new line)', kind: 'text'},
      {key: 'reframe', label: '14 Reframe line (gold)', kind: 'text'},
      {key: 'objectWord', label: '15 Word that becomes the circle', kind: 'text'},
      {key: 'chain', label: '17 Logic chain: four links (comma separated)', kind: 'text'},
      {key: 'series', label: '19 Series name', kind: 'text'},
      {key: 'title', label: '21 Title that arrives last', kind: 'text'},
      {key: 'accent', label: 'Gold', kind: 'color'},
    ],
  },
  {
    meta: habit01Meta, component: Habit01, defaults: habit01Defaults, looks: habit01Looks, onlyLooks: ['athar-night'],
    technique: 'Tracker-series reel (Formula D) with an open loop: ten habits vanish, a sealed "rule" card, one habit and three small doses, a 30-circle grid filling gold, a path worn through grass, the Lally 2010 study row with one missed day, the rule revealed, a half circle that still counts, a match cut from the half circle to the crescent with a pullback to the tree, then the comment-ONE CTA. Kokoro af_heart voice-over, one continuous take.',
    fields: [
      {key: 'lines', label: 'Captions, one per line (*gold*, / = new line)', kind: 'textarea'},
      {key: 'habits', label: 'Ten habits (comma separated)', kind: 'text'},
      {key: 'doses', label: 'Three small doses (comma separated)', kind: 'text'},
      {key: 'rule', label: 'The rule', kind: 'text'},
      {key: 'keyword', label: 'Comment keyword', kind: 'text'},
      {key: 'brand', label: 'Brand line', kind: 'text'},
      {key: 'source', label: 'Study source', kind: 'text'},
      {key: 'accent', label: 'Gold', kind: 'color'},
    ],
  },
  {
    meta: procrast01Meta, component: Procrast01, defaults: procrast01Defaults, looks: procrast01Looks, onlyLooks: ['athar-night'],
    technique: 'Psychology explainer for everyone (no host): the box that follows you. Hook → open loop → discovery → value → payoff timeline. The avoided task sits at the foot of the bed; not laziness, mood; the brain looks for an exit, the phone scroll with motion blur and a LATER stamp, a relief meter that drains, then the box scene (set it down, walk away, it hops after you). Sirois & Pychyl 2013 as a NOW/LATER split where the future self inherits the box; Garg, Shelat & Schooler 2025 as 1,035 dots and a modest dial toward "soon". Open loop: three sealed cards open (name it, shrink it, reward it). Ending: the box dissolves into light, 11:47 becomes 10:30. One CTA: send it to one person. Kokoro af_heart voice-over, one continuous take.',
    fields: [
      {key: 'lines', label: 'Captions, one per line (*gold*, / = new line)', kind: 'textarea'},
      {key: 'task', label: 'Label on the box', kind: 'text'},
      {key: 'feelings', label: 'Three feelings (comma separated)', kind: 'text'},
      {key: 'steps', label: 'Three step cards (comma separated)', kind: 'text'},
      {key: 'source1', label: 'Source 1', kind: 'text'},
      {key: 'source2', label: 'Source 2', kind: 'text'},
      {key: 'accent', label: 'Gold', kind: 'color'},
    ],
  },
  {
    meta: finger01Meta, component: Finger01, defaults: finger01Defaults, looks: finger01Looks, onlyLooks: ['athar-night'],
    technique: 'Formula A with a self-test, for Muslim women: one continuous glowing line-art hand, no cuts. Opens close on a thumb–index touch and pulls back; a scanner ring around the brain (Karni 1995); the demo the viewer does along (forward, back, eyes closed with the frame dimmed to the hand); the brain lights FEEL, MOVE, ORDER, then COUNT with a link from the finger area and numbers over the fingertips (Andres 2007). The turn: the hand counts istighfar across the finger joints with a counter and أستغفر الله in Aref Ruqaa; the hadith references; وَاعْقِدْنَ بِالْأَنَامِلِ word by word; the fingertips light one by one on "witnesses". One CTA, the title last, and the loop closes on the first frame\'s touch. Alma\'s ElevenLabs "Lauren" voice-over.',
    fields: [
      {key: 'lines', label: 'Captions, one per line (*gold*, / = new line)', kind: 'textarea'},
      {key: 'istighfar', label: 'Arabic title (Aref Ruqaa)', kind: 'text'},
      {key: 'title', label: 'Title that arrives last', kind: 'text'},
      {key: 'source1', label: 'Source 1', kind: 'text'},
      {key: 'source2', label: 'Source 2', kind: 'text'},
      {key: 'hadith1', label: 'Hadith reference 1', kind: 'text'},
      {key: 'hadith2', label: 'Hadith reference 2', kind: 'text'},
      {key: 'accent', label: 'Gold', kind: 'color'},
    ],
  },
  {
    meta: sujood01Meta, component: Sujood01, defaults: sujood01Defaults, looks: sujood01Looks, onlyLooks: ['athar-night'],
    technique: 'Formula A with a self-test, for Muslim women: one faceless line-art figure that morphs between poses (chair, sujood, a rounded-back self-test), with the spine drawn inside the back and a stiff spot that turns amber on "stiff" and gold again on "broken". The map: 17 rak\'ahs prayer by prayer, each dot splitting into two sujood, = 34. The camera dives into the stiff spot and opens on one disc between two vertebrae: vessels stop at the end plate (Urban & Roberts 2003), pressure pushes the fluid out, release draws it back in (Adams & Hutton 1983), then the disc turns into a sponge. Neck, back, hips, knees and ankles light in sujood; the viewer rounds her back with the figure; ثُمَّ اسْجُدْ حَتَّى تَطْمَئِنَّ سَاجِدًا word by word; one slow breath ring; seated prayer still counts; 34 dots ring the figure. One CTA, the title last, and the loop closes on the first frame\'s pose. Alma\'s ElevenLabs "Lauren" voice-over.',
    fields: [
      {key: 'lines', label: 'Captions, one per line (*gold*, / = new line)', kind: 'textarea'},
      {key: 'title', label: 'Title that arrives last', kind: 'text'},
      {key: 'source1', label: 'Source 1 (the disc)', kind: 'text'},
      {key: 'source2', label: 'Source 2 (pressure and release)', kind: 'text'},
      {key: 'hadith1', label: 'Hadith reference (sujood at rest)', kind: 'text'},
      {key: 'hadith2', label: 'Hadith reference (praying seated)', kind: 'text'},
      {key: 'accent', label: 'Gold', kind: 'color'},
    ],
  },
  {
    meta: squat01Meta, component: Squat01, defaults: squat01Defaults, looks: squat01Looks, onlyLooks: ['athar-night'],
    technique: 'Formula A with a self-test and an exercise demo, for everyone: the shared line-art figure. Hook: at AGE 70 she pushes on her knees and can\'t get up (a tremble, strain marks), then a glitch REWIND rolls the years back and she stands up easily, with a TODAY → 70 line. The chair squat; thighs and hips light; sugar flows from a meal into the legs and fills THE SUGAR SINK (DeFronzo 1981); sitting leaves it IDLE while a blood-sugar gauge rises. The study: an 8-hour day with a half-squat break every 30 minutes, then the after-meal curve coming down (Dempsey 2016). Exercise scenes bring in the host: five sit-to-stands with a counter, a START line, × 10 with a DOWN 1·2·3 UP beat, three still counts with a table. Payoff fills the age line; one CTA, the title last, and she sits as on the first frame. Alma\'s ElevenLabs "Lauren" voice-over, sped up 12%.',
    fields: [
      {key: 'lines', label: 'Captions, one per line (*gold*, / = new line)', kind: 'textarea'},
      {key: 'title', label: 'Title that arrives last', kind: 'text'},
      {key: 'source1', label: 'Source 1 (muscle takes in the sugar)', kind: 'text'},
      {key: 'source2', label: 'Source 2 (the squat-break study)', kind: 'text'},
      {key: 'accent', label: 'Gold', kind: 'color'},
    ],
  },
  {
    meta: glut01Meta, component: Glut01, defaults: glut01Defaults, looks: glut01Looks, onlyLooks: ['athar-night'],
    technique: 'Formula A with a self-test, made to be saved: one continuous zoom through four levels, each growing out of the last. Hook: a single door in the thigh of the line-art figure opens when she moves. Zoom 1: the thigh from the front, the four quadriceps numbered and named (vastus intermedius dashed, deep). Zoom 2: a bundle with its fibres drawn out, one fibre beside one hair. Zoom 3: one fibre with seven GLUT4 doors on its surface; glucose hexagons bump off the wall while the doors wait inside the cell, the fibre squeezes, the doors rise and open, the sugar flows in WITHOUT WAITING FOR INSULIN, FOR HOURS AFTER (Richter & Hargreaves 2013). Zoom out: doors light across the whole body, ⅓ OF YOUR BODY WEIGHT IS MUSCLE (Janssen 2000). The host in the exercise scenes: a 5-second squeeze with the doors opening and signal rings; a save card OPEN THE DOORS with three ticks (Buffey 2022 for the walk). Payoff, a Save CTA, the title last, and the loop closes on the first frame\'s single door. Alma\'s ElevenLabs "Lauren" voice-over, sped up 12%.',
    fields: [
      {key: 'lines', label: 'Captions, one per line (*gold*, / = new line)', kind: 'textarea'},
      {key: 'title', label: 'Title that arrives last', kind: 'text'},
      {key: 'moves', label: 'Save card: three moves (comma separated)', kind: 'text'},
      {key: 'source1', label: 'Source 1 (GLUT4)', kind: 'text'},
      {key: 'source2', label: 'Source 2 (muscle mass)', kind: 'text'},
      {key: 'source3', label: 'Source 3 (walking after meals)', kind: 'text'},
      {key: 'accent', label: 'Gold', kind: 'color'},
    ],
  },
  {
    meta: reserve01Meta, component: Reserve01, defaults: reserve01Defaults, looks: reserve01Looks, onlyLooks: ['athar-night'],
    technique: 'The first reel with Pearl, Athar\'s 3D character (three.js in Remotion): a faceless female mannequin posed joint by joint, her working muscles filling red. New caption style: big top words in short chunks, the spoken word boxed in gold. Hook: a gold vault door on her red thigh, EMERGENCY FUND. She ages 30 → 60 as her muscle thins (−3–8% / decade, menopause faster). Hard cut to a hospital bed, DAY 1; the camera dives into her thigh: a red cross-section, one fibre, gold amino acids breaking off and travelling through the blood to immune, healing and the liver. BANK → WITHDRAWAL. Two Pearls in beds with draining balance bars. NEVER TOO LATE. One study, its pages shown: a recreated JAMA 1990 title page with highlights sweeping across the real results (×2.7 strength, +9% thigh muscle, +48% walking speed). One move: the chair squat, side view, slow, rep counter, easier and harder versions. One CTA (send); it loops. Alma\'s ElevenLabs "Lauren" voice-over, sped up 12%.',
    fields: [
      {key: 'lines', label: 'Captions, one per line (*gold*)', kind: 'textarea'},
      {key: 'source1', label: 'Source 1 (muscle loss)', kind: 'text'},
      {key: 'source2', label: 'Source 2 (protein reserve)', kind: 'text'},
      {key: 'source3', label: 'Source 3 (the study)', kind: 'text'},
      {key: 'accent', label: 'Gold', kind: 'color'},
    ],
  },
  {
    meta: moon01Meta, component: Moon01, defaults: moon01Defaults, looks: moon01Looks, onlyLooks: ['athar-night'],
    technique: 'An app reel with no voice and no music: on-screen text carries the story, one card per beat, and every beat has a sound made in code (tools/sfx/moon01.py writes both the sounds and the timing the scenes animate on). Hook: a giant gold 11 and a crescent stepping back. Two February pages, the circle hopping back day by day. The sun\'s orbit counting 365, twelve moons lighting to 354, the 11-day gap glowing. A seasons wheel the crescent walks backwards through in 33 years. 2030: twelve month tiles, January and December light up, ×2. Then the turn for women: period days missed in Ramadan fly into a "to make up" tray while the next Ramadan slides 11 days closer. Athar\'s Ramadan mode (cycle ring, fasts to make up). Comment RAMADAN typed and sent; it loops.',
    fields: [
      {key: 'cards', label: 'Text cards, one per line (*gold*, / = new line)', kind: 'textarea'},
      {key: 'sourceDates', label: 'Source (dates)', kind: 'text'},
      {key: 'source2030', label: 'Source (2030)', kind: 'text'},
      {key: 'sourceQada', label: 'Source (making up fasts)', kind: 'text'},
      {key: 'accent', label: 'Gold', kind: 'color'},
    ],
  },
  {
    meta: moon02Meta, component: Moon02, defaults: moon02Defaults, looks: moon02Looks, onlyLooks: ['athar-night'],
    technique: 'v2 of Moon01, cut for retention: the personal hook is already on screen at frame 0 (your qada deadline gets 11 days shorter: six hollow make-up dots and the next Ramadan sliding 11 notches closer). An open loop ("in 2030, it gets strange") paid off mid-reel. Sun vs moon as one race: two bars count together, the moon stops at 354, the sun runs on to 365, the 11-day gap glows. Seasons wheel, faster. 2030 twice. New research beat: irregular cycles 11% before, 30% during, 16% after Ramadan (Yavangi 2013, small study). Period days fill the make-up tray, the deadline slides closer, Athar counts the days owed, Comment RAMADAN; it loops to frame 0. Text and synthesised sounds only.',
    fields: [
      {key: 'cards', label: 'Text cards, one per line (*gold*, / = new line)', kind: 'textarea'},
      {key: 'sourceDates', label: 'Source (dates)', kind: 'text'},
      {key: 'source2030', label: 'Source (2030)', kind: 'text'},
      {key: 'sourceShift', label: 'Source (period shift)', kind: 'text'},
      {key: 'sourceQada', label: 'Source (making up fasts)', kind: 'text'},
      {key: 'accent', label: 'Gold', kind: 'color'},
    ],
  },
  {
    meta: sell01Meta, component: Sell01, defaults: sell01Defaults, looks: sell01Looks, onlyLooks: ['athar-night'],
    technique: 'Sales reel built on Cashvertising lessons, text and synthesised sounds only. Biggest benefit as the headline, on screen at frame 0 (plan Ramadan around your cycle), over a cycle ring inside the 30 days of Ramadan. A mental movie: 3:40 am, suhoor done, a lock-screen notification says her period may start tomorrow. The product in use: Athar switches to period mode and three tiles slide in, each a benefit (meals for period days, workouts for this phase, every missed fast counted). Extreme specificity: 5 prayers · 30 days · 1 cycle · 0 guilt. The end result: Eid, the 30 days complete with period days marked and qada planned. One action: Comment RAMADAN; it loops.',
    fields: [
      {key: 'cards', label: 'Text cards, one per line (*gold*, / = new line)', kind: 'textarea'},
      {key: 'accent', label: 'Gold', kind: 'color'},
    ],
  },
  {
    meta: sell02Meta, component: Sell02, defaults: sell02Defaults, looks: sell02Looks, onlyLooks: ['athar-night'],
    technique: 'Open-loop sales reel, text and synthesised sounds only. Frame 0: a year ring of 12 months with the season arcs and the crescent on 8 Feb 2027, over "This Ramadan\'s date won\'t come back for 33 years." The reason lands next: the lunar year is 11 days shorter, and the crescent slips 11 days back (−11 DAYS). The crescent then walks the ring year by year (dates from the mean Hijri year, checked against Umm al-Qura) through autumn 2033, summer 2041 and spring 2050, and lands back in February 2060, which closes the loop. Short winter vs long summer fasts as two sun arcs; the real Athar home screen look with four rows ticking (workout, meal ideas, period-days corner, qada); every season checked; Comment RAMADAN; it loops.',
    fields: [
      {key: 'cards', label: 'Text cards, one per line (*gold*, / = new line)', kind: 'textarea'},
      {key: 'accent', label: 'Gold', kind: 'color'},
    ],
  },
  {
    meta: bone01Meta, component: Bone01, defaults: bone01Defaults, looks: bone01Looks, onlyLooks: ['athar-night'],
    technique: 'Part 2 of "Your body, zoomed in", built on Reserve01\'s insights (half the viewers left before its zoom): the photoreal zoom is on screen from frame 0 (spongy bone, AI image) with a pulsing marrow glow, a ~10-year rebuild ring, and an open loop (one thing decides how strong). Photoreal bone cells: BREAKERS (the big cell in its pit) and BUILDERS (the row laying new bone). Pearl drops onto her heels and gold impact rings spread: IMPACT → BUILD HERE. A balance tips toward LOSE after 30. The bone image greys out as −20% counts up (5–7 years after menopause). One study, its page recreated: LIFTMOR (JBMR 2018), highlights on 30-minute twice-weekly training and +2.9% spine density. One move: heel drops (rise, hold, drop, ring), 50 a day in five sets of 10; easier: march on the spot. A series label stays on screen; ends on + Follow for Part 3 and loops to the bone. Alma\'s ElevenLabs "Siren" voice-over, sped up 12%.',
    fields: [
      {key: 'lines', label: 'Captions, one per line (*gold*)', kind: 'textarea'},
      {key: 'series', label: 'Series label', kind: 'text'},
      {key: 'source1', label: 'Source 1 (bone turnover)', kind: 'text'},
      {key: 'source2', label: 'Source 2 (menopause loss)', kind: 'text'},
      {key: 'source3', label: 'Source 3 (the study)', kind: 'text'},
      {key: 'safety', label: 'Safety line', kind: 'text'},
      {key: 'accent', label: 'Gold', kind: 'color'},
    ],
  },
];

/** Looks a motion supports. */
export const looksOf = (m: Entry) => m.onlyLooks ?? LOOK_IDS;

/** Props for a motion in a given look: defaults → look preset (structure + colours). */
export const propsFor = (m: Entry, look: LookId) => ({...m.defaults, ...(m.looks[look] ?? {}), look});
