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

const SCENES = [
  {start: 0, end: 5, img: '1798422976273.jpg', top: 'THE UNWRITTEN', text: 'YOU control this man.'},
  {start: 5, end: 20, img: '1798422977750.jpg', top: 'THE RED DOOR', text: "DON'T OPEN."},
  {start: 20, end: 35, img: '1798422981415.jpg', top: '', text: 'Hundreds of old phones are ringing.'},
  {start: 35, end: 50, img: '1798422983754.jpg', top: 'HIS OWN VOICE', text: "“Don't turn around.”"},
  {start: 50, end: 60, img: '1798422986639.jpg', top: '', text: 'Another him. Smiling even wider.'},
];

const PHONE_LAYERS = [
  {delay: 0.0, rate: 0.82, vol: 0.28},
  {delay: 0.4, rate: 0.94, vol: 0.24},
  {delay: 0.9, rate: 1.00, vol: 0.30},
  {delay: 1.3, rate: 1.13, vol: 0.22},
  {delay: 1.8, rate: 1.28, vol: 0.18},
];

export const Reel: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps, durationInFrames} = useVideoConfig();
  const t = frame / fps;

  const scene = SCENES.find((s) => t >= s.start && t < s.end) ?? SCENES[0];
  const localT = t - scene.start;
  const dur = scene.end - scene.start;
  const localFrame = Math.max(0, Math.round(localT * fps));
  const zoom = interpolate(localT, [0, dur], [1.02, 1.14], {extrapolateRight: 'clamp'});
  const sceneOpacity =
    scene.start === 0
      ? interpolate(localT, [0, 1.5], [0, 1], {extrapolateRight: 'clamp'})
      : interpolate(localT, [0, 0.25], [0.2, 1], {extrapolateRight: 'clamp'});
  const shakeAmt = scene.start === 20 ? 5 : scene.start === 50 ? 3 : 0;
  const shakeX = shakeAmt * Math.sin(frame * 1.9);
  const shakeY = shakeAmt * Math.cos(frame * 2.4);
  const flash = scene.start > 0 ? interpolate(localFrame, [0, 6], [0.55, 0], {extrapolateRight: 'clamp'}) : 0;
  const textPop = spring({frame: Math.max(0, localFrame - (scene.start === 0 ? 30 : 8)), fps, config: {damping: 14}});
  const progress = interpolate(frame, [0, durationInFrames], [0, 100], {extrapolateRight: 'clamp'});
  const isRed = scene.start === 5 || scene.start === 35;

  const endFrame = Math.max(0, frame - 60 * fps);
  const endPop = spring({frame: endFrame, fps, config: {damping: 12, stiffness: 110}});

  return (
    <AbsoluteFill style={{backgroundColor: '#000', fontFamily: 'sans-serif', overflow: 'hidden'}}>
      {/* VISUALS */}
      {t >= 60 ? (
        <AbsoluteFill style={{backgroundColor: '#000', justifyContent: 'center', alignItems: 'center', padding: '0 70px'}}>
          <div style={{color: '#ef4444', fontSize: 96, fontWeight: 900, letterSpacing: 3, textAlign: 'center', transform: `scale(${interpolate(endPop, [0, 1], [0.85, 1])})`, opacity: endPop, textShadow: '0 0 36px rgba(239,68,68,0.65)'}}>
            RUN or FIGHT?
          </div>
          <div style={{color: '#e5e7eb', fontSize: 48, fontWeight: 700, marginTop: 42, textAlign: 'center', opacity: interpolate(endFrame, [15, 35], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})}}>
            Top comment wins. Part 2.
          </div>
        </AbsoluteFill>
      ) : (
        <>
          <Img src={staticFile(scene.img)} style={{width: '100%', height: '100%', objectFit: 'cover', opacity: sceneOpacity, transform: `scale(${zoom}) translate(${shakeX}px, ${shakeY}px)`}} />
          <AbsoluteFill style={{background: 'radial-gradient(circle at center, transparent 35%, rgba(0,0,0,0.78) 100%), linear-gradient(180deg, rgba(0,0,0,0.55) 0%, transparent 28%, transparent 62%, rgba(0,0,0,0.88) 100%)'}} />
          {scene.top && (
            <div style={{position: 'absolute', top: 150, left: 60, right: 60, textAlign: 'center', color: '#f87171', fontSize: 34, fontWeight: 800, letterSpacing: 10, opacity: interpolate(localFrame, [0, 15], [0, 0.95], {extrapolateRight: 'clamp'})}}>
              {scene.top}
            </div>
          )}
          <div style={{position: 'absolute', bottom: 240, left: 64, right: 64, textAlign: 'center', color: isRed ? '#ef4444' : '#fff', fontSize: scene.start <= 5 ? 86 : 68, fontWeight: 900, lineHeight: 1.12, textTransform: scene.start <= 5 ? 'uppercase' : 'none', transform: `scale(${interpolate(textPop, [0, 1], [0.9, 1])})`, opacity: textPop, textShadow: isRed ? '0 0 32px rgba(239,68,68,0.8), 0 4px 20px rgba(0,0,0,0.95)' : '0 4px 24px rgba(0,0,0,0.95)'}}>
            {scene.text}
          </div>
          {flash > 0 && <AbsoluteFill style={{backgroundColor: '#fff', opacity: flash}} />}
          <div style={{position: 'absolute', bottom: 110, left: 70, right: 70, height: 8, backgroundColor: 'rgba(255,255,255,0.2)', borderRadius: 999, overflow: 'hidden'}}>
            <div style={{width: `${progress}%`, height: '100%', backgroundColor: '#ef4444'}} />
          </div>
        </>
      )}

      {/* BACKGROUND SCORE + VOICEOVER */}
      <Audio src={staticFile('locked_within.mp3')} volume={0.32} />
      <Sequence from={Math.round(0.5 * fps)}>
        <Audio src={staticFile('the_unwritten_voiceover.wav')} volume={1} />
      </Sequence>

      {/* SFX: Opening boom (0.2s) */}
      <Sequence from={Math.round(0.2 * fps)} durationInFrames={5 * fps}>
        <Audio src={staticFile('boom.mp3')} volume={0.65} />
      </Sequence>

      {/* SFX: Heavy creaking red door (18.5s–24s) */}
      <Sequence from={Math.round(18.5 * fps)} durationInFrames={Math.round(5.5 * fps)}>
        <Audio src={staticFile('door.wav')} volume={0.75} />
      </Sequence>

      {/* SFX: 5 overlapping chaotic vintage rotary phones (20s–35s) */}
      {PHONE_LAYERS.map((p, i) => (
        <Sequence key={i} from={Math.round((20 + p.delay) * fps)} durationInFrames={Math.round((15 - p.delay) * fps)}>
          <Audio src={staticFile('phones.mp3')} volume={p.vol} playbackRate={p.rate} loop />
        </Sequence>
      ))}

      {/* SFX: Radio/phone static (35s–50s) */}
      <Sequence from={35 * fps} durationInFrames={15 * fps}>
        <Audio src={staticFile('static.mp3')} volume={0.28} loop />
      </Sequence>

      {/* SFX: Doppelganger reveal boom (50s) & finale boom (60s) */}
      <Sequence from={50 * fps} durationInFrames={5 * fps}>
        <Audio src={staticFile('boom.mp3')} volume={0.85} />
      </Sequence>
      <Sequence from={60 * fps} durationInFrames={5 * fps}>
        <Audio src={staticFile('boom.mp3')} volume={0.9} />
      </Sequence>
    </AbsoluteFill>
  );
};
