import React from 'react';
import {Composition} from 'remotion';
import {MOTIONS, looksOf, propsFor} from '../previews/registry';
import {CharLab} from '../components/CharLab/CharLab';

// `npm run studio` opens every motion in every look.
// Render: `npm run render -- Motion01 out/m01.mp4` (reference) or `npm run render -- Motion01-athar-night out/x.mp4`.
// Instagram 1080×1920: add `--scale=1.5`.
export const RemotionRoot: React.FC = () => (
  <>
    {MOTIONS.map((m) => looksOf(m).map((look) => (
      <Composition key={m.meta.id + look} id={look === 'reference' ? m.meta.id : `${m.meta.id}-${look}`} component={m.component}
        defaultProps={propsFor(m, look)} durationInFrames={m.meta.durationInFrames} fps={m.meta.fps} width={m.meta.width} height={m.meta.height} />
    )))}
    <Composition id="CharLab" component={CharLab} durationInFrames={144} fps={30} width={1080} height={1280} />
  </>
);
