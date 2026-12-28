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
  shake?: number;
  children?: React.ReactNode;
}> = ({frames, len, z0 = 1, z1 = 1.14, shake = 0, children}) => {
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
  const sx = shake > 0 ? Math.sin(f * 2.1) * shake : 0;
  const sy = shake > 0 ? Math.cos(f * 2.5) * shake : 0;

  return (
    <AbsoluteFill style={{backgroundColor: '#000', overflow: 'hidden'}}>
      <AbsoluteFill style={{transform: `translate(${sx}px, ${sy}px) scale(${sc})`}}>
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
  const knockJolt = (f > 1125 && f < 1142) || (f > 1160 && f < 1178) ? 7 : 0;

  return (
    <AbsoluteFill style={{backgroundColor: '#000'}}>
      <Audio src={staticFile('the_unwritten_horror_vo.wav')} volume={1} />
      <Audio src={staticFile('locked_within.mp3')} volume={0.26} />

      <Sequence from={1260} durationInFrames={240}>
        <Audio src={staticFile('door.wav')} volume={0.55} />
      </Sequence>
      {[
        {from: 1320, rate: 0.82, vol: 0.11},
        {from: 1348, rate: 0.94, vol: 0.09},
        {from: 1375, rate: 1.0, vol: 0.11},
        {from: 1402, rate: 1.13, vol: 0.08},
        {from: 1430, rate: 1.28, vol: 0.07},
      ].map((p, k) => (
        <Sequence key={k} from={p.from} durationInFrames={540}>
          <Audio src={staticFile('phones.mp3')} playbackRate={p.rate} volume={p.vol} loop />
        </Sequence>
      ))}
      <Sequence from={1830} durationInFrames={600}>
        <Audio src={staticFile('static.mp3')} volume={0.14} loop />
      </Sequence>
      <Sequence from={2430} durationInFrames={240}>
        <Audio src={staticFile('boom.mp3')} volume={0.78} />
      </Sequence>
      <Sequence from={2790} durationInFrames={330}>
        <Audio src={staticFile('boom.mp3')} volume={0.85} />
      </Sequence>

      {/* 0–5.5s: Terrified opening */}
      <Sequence from={0} durationInFrames={330}>
        <Flip frames={['1798442166765.jpg']} len={330} z0={1.0} z1={1.15} shake={0.8}>
          <Caption text="DON'T OPEN THE DOOR." y="79%" />
        </Flip>
      </Sequence>

      {/* 5.5–22s: Real painted DON'T OPEN door + knock jolt */}
      <Sequence from={330} durationInFrames={990}>
        <Flip frames={['1798442171225.jpg']} len={990} z0={1.0} z1={1.2} shake={knockJolt}>
          <AbsoluteFill style={{backgroundColor: `rgba(0,0,0,${flicker})`}} />
        </Flip>
      </Sequence>

      {/* 22–30.5s: Scared pushing open door to ringing phones */}
      <Sequence from={1320} durationInFrames={510}>
        <Flip frames={['1798442178595.jpg', '1798442182294.jpg']} len={510} z0={1.02} z1={1.16} shake={1.2}>
          <AbsoluteFill style={{backgroundColor: `rgba(170,0,0,${redPulse})`}} />
        </Flip>
      </Sequence>

      {/* 30.5–40.5s: Phone close-up + static + dread */}
      <Sequence from={1830} durationInFrames={600}>
        <Flip frames={['1798422983754.jpg', '1798427527931.jpg', '1798427531109.jpg']} len={600} z0={1.0} z1={1.16} shake={1.6}>
          <AbsoluteFill style={{background: `radial-gradient(circle, transparent 42%, rgba(160,0,0,${beat}) 100%)`}} />
          <Sequence from={420} durationInFrames={180}>
            <Caption text="Don't turn around." y="78%" />
          </Sequence>
        </Flip>
      </Sequence>

      {/* 40.5–46.5s: Doppelganger reveal (ONLY he smiles!) */}
      <Sequence from={2430} durationInFrames={360}>
        <Flip frames={['1798422986639.jpg', '1798427533130.jpg', '1798427536375.jpg']} len={360} z0={1.03} z1={1.22} shake={2.6} />
      </Sequence>

      {/* 46.5–52s: Clean cliffhanger end card */}
      <Sequence from={2790} durationInFrames={330}>
        <AbsoluteFill style={{backgroundColor: '#000', justifyContent: 'center', alignItems: 'center'}}>
          <Caption text="RUN or FIGHT?" sub="Top comment wins." y="42%" />
        </AbsoluteFill>
      </Sequence>
    </AbsoluteFill>
  );
};
