import React from 'react';
import {AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';

const CAPTIONS = [
  {start: 0, end: 5, text: 'Stop scrolling. Watch this.'},
  {start: 5, end: 15, text: 'This entire video was coded and rendered in the cloud.'},
  {start: 15, end: 30, text: 'Edit the CAPTIONS list in src/Reel.tsx to write your own script.'},
  {start: 30, end: 48, text: 'Add voiceover audio, images, or video clips whenever you are ready.'},
  {start: 48, end: 65, text: 'Follow for more. Next video drops tomorrow.'},
];

export const Reel: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps, durationInFrames} = useVideoConfig();
  const time = frame / fps;
  const active = CAPTIONS.find((c) => time >= c.start && time < c.end) ?? CAPTIONS[CAPTIONS.length - 1];
  const localFrame = Math.max(0, Math.round((time - active.start) * fps));
  const pop = spring({frame: localFrame, fps, config: {damping: 14, stiffness: 120}});
  const progress = interpolate(frame, [0, durationInFrames], [0, 100], {extrapolateRight: 'clamp'});

  return (
    <AbsoluteFill style={{background: 'linear-gradient(160deg, #09090b 0%, #18181b 55%, #1e1b4b 100%)', justifyContent: 'center', alignItems: 'center', padding: '0 80px', fontFamily: 'sans-serif'}}>
      <div style={{color: '#a5b4fc', fontSize: 38, fontWeight: 700, letterSpacing: 4, textTransform: 'uppercase', marginBottom: 48}}>@YOURHANDLE</div>
      <div style={{color: '#fff', fontSize: 78, fontWeight: 800, lineHeight: 1.2, textAlign: 'center', transform: `scale(${interpolate(pop, [0, 1], [0.88, 1])})`, opacity: pop}}>{active.text}</div>
      <div style={{position: 'absolute', bottom: 120, left: 80, right: 80, height: 12, backgroundColor: 'rgba(255,255,255,0.18)', borderRadius: 999, overflow: 'hidden'}}>
        <div style={{width: `${progress}%`, height: '100%', backgroundColor: '#818cf8'}} />
      </div>
    </AbsoluteFill>
  );
};
