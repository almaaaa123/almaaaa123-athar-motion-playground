// One entry per motion: the component, its defaults, timing meta, and the controls the playground shows.
import React from 'react';
import {Motion01, motion01Defaults, motion01Meta, motion01Looks} from '../components/Motion01';
import {Motion02, motion02Defaults, motion02Meta, motion02Looks} from '../components/Motion02';
import {Motion03, motion03Defaults, motion03Meta, motion03Looks} from '../components/Motion03';
import {Motion04, motion04Defaults, motion04Meta, motion04Looks} from '../components/Motion04';
import {LookId, LOOKS} from '../components/shared/looks';

export const LOOK_IDS = Object.keys(LOOKS) as LookId[];
export {LOOKS};
export type {LookId};

export type Field = {key: string; label: string; kind: 'text' | 'textarea' | 'color' | 'number'; min?: number; max?: number};

export type Entry = {
  meta: {id: string; title: string; durationInFrames: number; fps: number; width: number; height: number;
    reference: {reel: string; file: string; start: number; end: number}; beats: Record<string, unknown>};
  component: React.FC<any>;
  defaults: Record<string, string | number>;
  looks: Partial<Record<LookId, Record<string, string | number>>>;
  fields: Field[];
  technique: string;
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
];

/** Props for a motion in a given look: defaults → look preset (structure + colours). */
export const propsFor = (m: Entry, look: LookId) => ({...m.defaults, ...(m.looks[look] ?? {}), look});
