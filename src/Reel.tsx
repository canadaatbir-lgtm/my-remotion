import React from 'react';
import {
  AbsoluteFill, Audio, Img, Sequence,
  interpolate, spring, staticFile, useCurrentFrame, useVideoConfig,
} from 'remotion';

const Flip: React.FC<{
  frames: string[];
  len: number;
  z0?: number;
  z1?: number;
  panX?: number;
  shake?: number;
  children?: React.ReactNode;
}> = ({frames, len, z0 = 1, z1 = 1.14, panX = 0, shake = 0, children}) => {
  const f = useCurrentFrame();
  const seg = len / frames.length;
  const i = Math.min(frames.length - 1, Math.floor(f / seg));
  const j = Math.min(frames.length - 1, i + 1);
  const local = f - i * seg;
  const fade = Math.min(18, seg * 0.18);
  const op = i < frames.length - 1 && local > seg - fade
    ? interpolate(local, [seg - fade, seg], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})
    : 0;
  const sc = interpolate(f, [0, len], [z0, z1], {extrapolateRight: 'clamp'});
  const tx = panX ? interpolate(f, [0, len], [0, panX], {extrapolateRight: 'clamp'}) : 0;
  const sx = shake > 0 ? Math.sin(f * 2.1) * shake : 0;
  const sy = shake > 0 ? Math.cos(f * 2.5) * shake : 0;

  return (
    <AbsoluteFill style={{backgroundColor: '#000', overflow: 'hidden'}}>
      <AbsoluteFill style={{transform: `translate(${tx + sx}px, ${sy}px) scale(${sc})`}}>
        <Img src={staticFile(frames[i])} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
        {op > 0 && (
          <Img
            src={staticFile(frames[j])}
            style={{position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', opacity: op}}
          />
        )}
      </AbsoluteFill>
      {children}
    </AbsoluteFill>
  );
};

const Caption: React.FC<{text: string; sub?: string; color?: string; y?: string}> = ({
  text, sub, color = '#fff', y = '78%',
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const s = spring({frame, fps, config: {damping: 14, stiffness: 130}});
  return (
    <AbsoluteFill style={{alignItems: 'center', top: y, pointerEvents: 'none'}}>
      <div style={{
        color, fontSize: 64, fontWeight: 900, textAlign: 'center', fontFamily: 'sans-serif',
        textTransform: 'uppercase', padding: '0 40px',
        textShadow: '0 6px 28px rgba(0,0,0,0.95)', transform: `scale(${interpolate(s, [0, 1], [0.85, 1])})`, opacity: s,
      }}>{text}</div>
      {sub && (
        <div style={{
          marginTop: 14, color: '#ff3b3b', fontSize: 40, fontWeight: 800,
          fontFamily: 'sans-serif', textShadow: '0 4px 20px rgba(0,0,0,0.95)', opacity: s,
        }}>{sub}</div>
      )}
    </AbsoluteFill>
  );
};

export const Reel: React.FC = () => {
  const f = useCurrentFrame();
  const flicker = 0.07 + (Math.sin(f * 0.45) > 0.87 ? 0.24 : 0);
  const redPulse = 0.09 + 0.09 * Math.abs(Math.sin(f * 0.1));
  const beat = 0.2 + 0.18 * Math.pow(Math.max(0, Math.sin(f * 0.15)), 6);
  const knockJolt = (f > 1122 && f < 1140) || (f > 1158 && f < 1176) ? 8 : 0;

  const musicVol = (fr: number) => {
    if (fr >= 1068 && fr < 1128) return 0.02;
    if (fr >= 2364 && fr < 2430) return 0.0;
    return 0.26;
  };

  return (
    <AbsoluteFill style={{backgroundColor: '#000'}}>
      <Audio src={staticFile('the_unwritten_horror_vo.wav')} volume={1} />
      <Audio src={staticFile('locked_within.mp3')} volume={musicVol} />

      <Sequence from={1122} durationInFrames={160}>
        <Audio src={staticFile('knock.wav')} volume={0.95} />
      </Sequence>
      <Sequence from={1260} durationInFrames={240}>
        <Audio src={staticFile('door.wav')} volume={0.55} />
      </Sequence>
      {[
        {from: 1320, rate: 0.82, vol: 0.08},
        {from: 1348, rate: 0.94, vol: 0.06},
        {from: 1375, rate: 1.0, vol: 0.08},
        {from: 1402, rate: 1.13, vol: 0.06},
        {from: 1430, rate: 1.28, vol: 0.05},
      ].map((p, k) => (
        <Sequence key={k} from={p.from} durationInFrames={540}>
          <Audio src={staticFile('phones.mp3')} playbackRate={p.rate} volume={p.vol} loop />
        </Sequence>
      ))}
      <Sequence from={1830} durationInFrames={510}>
        <Audio src={staticFile('static.mp3')} volume={0.14} loop />
      </Sequence>
      <Sequence from={2430} durationInFrames={240}>
        <Audio src={staticFile('boom.mp3')} volume={0.85} />
      </Sequence>
      <Sequence from={2790} durationInFrames={330}>
        <Audio src={staticFile('boom.mp3')} volume={0.9} />
      </Sequence>

      <Sequence from={0} durationInFrames={330}>
        <Flip frames={['1798442166765.jpg']} len={330} z0={1.0} z1={1.15} shake={0.8}>
          <Caption text="DON'T OPEN THE DOOR." y="79%" />
        </Flip>
      </Sequence>

      <Sequence from={330} durationInFrames={990}>
        <Flip frames={['1798442171225.jpg']} len={990} z0={1.0} z1={1.2} shake={knockJolt}>
          <AbsoluteFill style={{backgroundColor: `rgba(0,0,0,${flicker})`}} />
        </Flip>
      </Sequence>

      <Sequence from={1320} durationInFrames={510}>
        <Flip frames={['1798442178595.jpg', '1798442182294.jpg']} len={510} z0={1.02} z1={1.16} shake={1.2}>
          <AbsoluteFill style={{backgroundColor: `rgba(170,0,0,${redPulse})`}} />
        </Flip>
      </Sequence>

      <Sequence from={1830} durationInFrames={498}>
        <Flip frames={['1798422983754.jpg', '1798427527931.jpg', '1798427531109.jpg']} len={498} z0={1.0} z1={1.16} shake={1.6}>
          <AbsoluteFill style={{background: `radial-gradient(circle, transparent 42%, rgba(160,0,0,${beat}) 100%)`}} />
          <Sequence from={380} durationInFrames={118}>
            <Caption text="Don't turn around." y="78%" />
          </Sequence>
        </Flip>
      </Sequence>

      <Sequence from={2328} durationInFrames={78}>
        <Flip frames={['1798443491710.jpg']} len={78} z0={1.05} z1={1.2} panX={-24} shake={3.2} />
      </Sequence>

      <Sequence from={2406} durationInFrames={24}>
        <AbsoluteFill style={{backgroundColor: '#000'}} />
      </Sequence>

      <Sequence from={2430} durationInFrames={360}>
        <Flip frames={['1798422986639.jpg', '1798427533130.jpg', '1798427536375.jpg']} len={360} z0={1.03} z1={1.22} shake={2.6} />
      </Sequence>

      <Sequence from={2790} durationInFrames={330}>
        <AbsoluteFill style={{backgroundColor: '#000', justifyContent: 'center', alignItems: 'center'}}>
          <Caption text="RUN or FIGHT?" sub="Top comment wins." y="42%" />
        </AbsoluteFill>
      </Sequence>
    </AbsoluteFill>
  );
};
