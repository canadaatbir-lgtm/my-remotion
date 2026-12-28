import React from 'react';
import {
  AbsoluteFill,
  Audio,
  Img,
  Sequence,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';

const FlipScene: React.FC<{
  frames: string[];
  durationInFrames: number;
  zoomFrom?: number;
  zoomTo?: number;
  panX?: number;
  shake?: number;
  children?: React.ReactNode;
}> = ({frames, durationInFrames, zoomFrom = 1.0, zoomTo = 1.12, panX = 0, shake = 0, children}) => {
  const f = useCurrentFrame();
  const seg = durationInFrames / frames.length;
  const idx = Math.min(frames.length - 1, Math.floor(f / seg));
  const nextIdx = Math.min(frames.length - 1, idx + 1);
  const local = f - idx * seg;
  const fadeLen = Math.min(18, seg * 0.15);
  const nextOpacity =
    idx < frames.length - 1 && local > seg - fadeLen
      ? interpolate(local, [seg - fadeLen, seg], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})
      : 0;

  const scale = interpolate(f, [0, durationInFrames], [zoomFrom, zoomTo], {extrapolateRight: 'clamp'});
  const tx = interpolate(f, [0, durationInFrames], [-panX, panX], {extrapolateRight: 'clamp'});
  const sx = shake > 0 ? Math.sin(f * 1.9) * shake : 0;
  const sy = shake > 0 ? Math.cos(f * 2.3) * shake : 0;

  return (
    <AbsoluteFill style={{backgroundColor: '#000', overflow: 'hidden'}}>
      <AbsoluteFill style={{transform: `translate(${tx + sx}px, ${sy}px) scale(${scale})`}}>
        <Img
          src={staticFile(frames[idx])}
          style={{width: '100%', height: '100%', objectFit: 'cover'}}
        />
        {nextOpacity > 0 && (
          <Img
            src={staticFile(frames[nextIdx])}
            style={{
              position: 'absolute',
              inset: 0,
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              opacity: nextOpacity,
            }}
          />
        )}
      </AbsoluteFill>
      {children}
    </AbsoluteFill>
  );
};

const BigText: React.FC<{text: string; sub?: string; color?: string; y?: string}> = ({
  text,
  sub,
  color = '#fff',
  y = '76%',
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const s = spring({frame, fps, config: {damping: 14, stiffness: 120}});
  return (
    <AbsoluteFill style={{justifyContent: 'flex-start', alignItems: 'center', top: y, pointerEvents: 'none'}}>
      <div
        style={{
          color,
          fontSize: 66,
          fontWeight: 900,
          textAlign: 'center',
          fontFamily: 'sans-serif',
          letterSpacing: 1,
          textTransform: 'uppercase',
          padding: '0 40px',
          textShadow: '0 6px 28px rgba(0,0,0,0.95)',
          transform: `scale(${interpolate(s, [0, 1], [0.85, 1])})`,
          opacity: s,
        }}
      >
        {text}
      </div>
      {sub && (
        <div
          style={{
            marginTop: 14,
            color: '#ff3b3b',
            fontSize: 40,
            fontWeight: 800,
            fontFamily: 'sans-serif',
            textShadow: '0 4px 20px rgba(0,0,0,0.95)',
            opacity: s,
          }}
        >
          {sub}
        </div>
      )}
    </AbsoluteFill>
  );
};

export const Reel: React.FC = () => {
  const frame = useCurrentFrame();
  const bulbFlicker = 0.08 + (Math.sin(frame * 0.43) > 0.86 ? 0.22 : 0);
  const crimsonPulse = 0.1 + 0.1 * Math.abs(Math.sin(frame * 0.09));
  const heartbeat = 0.22 + 0.16 * Math.pow(Math.max(0, Math.sin(frame * 0.14)), 6);

  return (
    <AbsoluteFill style={{backgroundColor: '#000'}}>
      {/* Voiceover & Background Music */}
      <Audio src={staticFile('the_unwritten_voiceover.wav')} volume={1} />
      <Audio src={staticFile('locked_within.mp3')} volume={0.28} />

      {/* SFX */}
      <Sequence from={1110} durationInFrames={300}>
        <Audio src={staticFile('door.wav')} volume={0.55} />
      </Sequence>
      {[
        {from: 1200, rate: 0.82, vol: 0.11},
        {from: 1228, rate: 0.94, vol: 0.09},
        {from: 1255, rate: 1.0, vol: 0.12},
        {from: 1280, rate: 1.13, vol: 0.08},
        {from: 1310, rate: 1.28, vol: 0.07},
      ].map((p, i) => (
        <Sequence key={i} from={p.from} durationInFrames={900}>
          <Audio src={staticFile('phones.mp3')} playbackRate={p.rate} volume={p.vol} loop />
        </Sequence>
      ))}
      <Sequence from={2100} durationInFrames={900}>
        <Audio src={staticFile('static.mp3')} volume={0.14} loop />
      </Sequence>
      <Sequence from={3000} durationInFrames={300}>
        <Audio src={staticFile('boom.mp3')} volume={0.75} />
      </Sequence>
      <Sequence from={3600} durationInFrames={300}>
        <Audio src={staticFile('boom.mp3')} volume={0.85} />
      </Sequence>

      {/* Scene 1: 0–5s (3 frames) */}
      <Sequence from={0} durationInFrames={300}>
        <FlipScene
          frames={['1798422976273.jpg', '1798427511519.jpg', '1798427514129.jpg']}
          durationInFrames={300}
          zoomFrom={1.0}
          zoomTo={1.15}
        >
          <BigText text="YOU control this man." />
        </FlipScene>
      </Sequence>

      {/* Scene 2: 5–20s (3 frames + bulb flicker) */}
      <Sequence from={300} durationInFrames={900}>
        <FlipScene
          frames={['1798422977750.jpg', '1798427516942.jpg', '1798427519692.jpg']}
          durationInFrames={900}
          zoomFrom={1.0}
          zoomTo={1.14}
          panX={18}
        >
          <AbsoluteFill style={{backgroundColor: `rgba(0,0,0,${bulbFlicker})`}} />
          <Sequence from={420} durationInFrames={480}>
            <BigText text="DON'T OPEN." color="#ff2a2a" y="18%" />
          </Sequence>
        </FlipScene>
      </Sequence>

      {/* Scene 3: 20–35s (3 frames + crimson strobe) */}
      <Sequence from={1200} durationInFrames={900}>
        <FlipScene
          frames={['1798422981415.jpg', '1798427522514.jpg', '1798427524896.jpg']}
          durationInFrames={900}
          zoomFrom={1.04}
          zoomTo={1.18}
          panX={-20}
        >
          <AbsoluteFill style={{backgroundColor: `rgba(180,0,0,${crimsonPulse})`}} />
        </FlipScene>
      </Sequence>

      {/* Scene 4: 35–50s (3 frames + heartbeat vignette) */}
      <Sequence from={2100} durationInFrames={900}>
        <FlipScene
          frames={['1798422983754.jpg', '1798427527931.jpg', '1798427531109.jpg']}
          durationInFrames={900}
          zoomFrom={1.0}
          zoomTo={1.16}
          shake={1.5}
        >
          <AbsoluteFill
            style={{
              background: `radial-gradient(circle, transparent 45%, rgba(160,0,0,${heartbeat}) 100%)`,
            }}
          />
          <Sequence from={480} durationInFrames={420}>
            <BigText text="Don't turn around." y="78%" />
          </Sequence>
        </FlipScene>
      </Sequence>

      {/* Scene 5: 50–60s (3 frames + tension shake) */}
      <Sequence from={3000} durationInFrames={600}>
        <FlipScene
          frames={['1798422986639.jpg', '1798427533130.jpg', '1798427536375.jpg']}
          durationInFrames={600}
          zoomFrom={1.02}
          zoomTo={1.2}
          shake={2.4}
        />
      </Sequence>

      {/* Finale: 60–65s */}
      <Sequence from={3600} durationInFrames={300}>
        <AbsoluteFill style={{backgroundColor: '#000', justifyContent: 'center', alignItems: 'center'}}>
          <BigText text="RUN or FIGHT?" sub="Top comment wins. Part 2." y="42%" />
        </AbsoluteFill>
      </Sequence>
    </AbsoluteFill>
  );
};
