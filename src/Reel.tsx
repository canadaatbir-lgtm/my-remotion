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
  {start: 0, end: 3.5, img: '1798422976273.jpg', top: 'THE UNWRITTEN', text: 'YOU control this man.', z0: 1.0, z1: 1.14, x0: 0, x1: 0, y0: 10, y1: -10},
  {start: 3.5, end: 19.0, img: '1798422977750.jpg', top: 'THE RED DOOR', text: "DON'T OPEN.", z0: 1.04, z1: 1.22, x0: -18, x1: 24, y0: 0, y1: -16},
  {start: 19.0, end: 24.5, img: '1798422981415.jpg', top: '', text: 'Hundreds of old phones are ringing.', z0: 1.06, z1: 1.2, x0: 14, x1: -14, y0: 8, y1: -8},
  {start: 24.5, end: 34.0, img: '1798422983754.jpg', top: 'HIS OWN VOICE', text: "“Don't turn around.”", z0: 1.03, z1: 1.18, x0: 0, x1: 0, y0: 12, y1: -12},
  {start: 34.0, end: 41.0, img: '1798422986639.jpg', top: '', text: 'Another him. Smiling even wider.', z0: 1.18, z1: 1.04, x0: 0, x1: 10, y0: -12, y1: 6},
];

const PHONE_LAYERS = [
  {delay: 0.0, rate: 0.82, vol: 0.11},
  {delay: 0.35, rate: 0.94, vol: 0.09},
  {delay: 0.75, rate: 1.00, vol: 0.12},
  {delay: 1.15, rate: 1.13, vol: 0.08},
  {delay: 1.55, rate: 1.28, vol: 0.07},
];

export const Reel: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps, durationInFrames} = useVideoConfig();
  const t = frame / fps;

  const scene = SCENES.find((s) => t >= s.start && t < s.end) ?? SCENES[0];
  const localT = t - scene.start;
  const dur = scene.end - scene.start;
  const localFrame = Math.max(0, Math.round(localT * fps));

  // Smooth directional push/pan per scene (60 fps buttery motion)
  const zoom = interpolate(localT, [0, dur], [scene.z0, scene.z1], {extrapolateRight: 'clamp'});
  const panX = interpolate(localT, [0, dur], [scene.x0, scene.x1], {extrapolateRight: 'clamp'});
  const panY = interpolate(localT, [0, dur], [scene.y0, scene.y1], {extrapolateRight: 'clamp'});

  // Organic camera breathing + shake on chaotic scenes
  const breatheX = 3 * Math.sin(t * 1.4);
  const breatheY = 4 * Math.cos(t * 1.1);
  const shakeAmt = scene.start === 19.0 ? 8 : scene.start === 34.0 ? 5 * Math.max(0, 1 - localT / 1.4) : 0;
  const shakeX = shakeAmt * Math.sin(t * 48);
  const shakeY = shakeAmt * Math.cos(t * 54);

  // Scene fade & overhead bulb flicker (Scene 2) + crimson phone pulse (Scene 3)
  const baseOpacity =
    scene.start === 0
      ? interpolate(localT, [0, 0.75], [0, 1], {extrapolateRight: 'clamp'})
      : interpolate(localT, [0, 0.18], [0.3, 1], {extrapolateRight: 'clamp'});
  const bulbFlicker =
    scene.start === 3.5 ? 0.92 + 0.08 * Math.sin(t * 19) * Math.sin(t * 7.3) : 1;
  const phonePulse =
    scene.start === 19.0 ? 0.18 + 0.16 * Math.abs(Math.sin(t * 9.5)) : 0;
  const heartbeat =
    scene.start === 24.5 ? 0.1 + 0.12 * Math.pow(Math.max(0, Math.sin(t * 5.2)), 4) : 0;

  const flash = scene.start > 0 ? interpolate(localFrame, [0, 10], [0.65, 0], {extrapolateRight: 'clamp'}) : 0;
  const textPop = spring({frame: Math.max(0, localFrame - (scene.start === 0 ? 18 : 8)), fps, config: {damping: 13, stiffness: 130}});
  const progress = interpolate(frame, [0, durationInFrames], [0, 100], {extrapolateRight: 'clamp'});
  const isRed = scene.start === 3.5 || scene.start === 24.5;

  const endFrame = Math.max(0, frame - 41 * fps);
  const endPop = spring({frame: endFrame, fps, config: {damping: 11, stiffness: 120}});
  const endGlow = 0.55 + 0.35 * Math.abs(Math.sin(t * 4));

  return (
    <AbsoluteFill style={{backgroundColor: '#000', fontFamily: 'sans-serif', overflow: 'hidden'}}>
      {/* VISUALS */}
      {t >= 41.0 ? (
        <AbsoluteFill style={{backgroundColor: '#000', justifyContent: 'center', alignItems: 'center', padding: '0 70px'}}>
          <div style={{color: '#ef4444', fontSize: 96, fontWeight: 900, letterSpacing: 3, textAlign: 'center', transform: `scale(${interpolate(endPop, [0, 1], [0.82, 1])})`, opacity: endPop, textShadow: `0 0 42px rgba(239,68,68,${endGlow})`}}>
            RUN or FIGHT?
          </div>
          <div style={{color: '#e5e7eb', fontSize: 48, fontWeight: 700, marginTop: 42, textAlign: 'center', opacity: interpolate(endFrame, [28, 65], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})}}>
            Top comment wins. Part 2.
          </div>
        </AbsoluteFill>
      ) : (
        <>
          <Img
            src={staticFile(scene.img)}
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              opacity: baseOpacity * bulbFlicker,
              filter: scene.start === 34.0 ? 'contrast(1.12) saturate(1.08)' : 'contrast(1.05)',
              transform: `scale(${zoom}) translate(${panX + breatheX + shakeX}px, ${panY + breatheY + shakeY}px)`,
            }}
          />
          {(phonePulse > 0 || heartbeat > 0) && (
            <AbsoluteFill style={{backgroundColor: '#dc2626', opacity: phonePulse + heartbeat, mixBlendMode: 'screen'}} />
          )}
          <AbsoluteFill style={{background: 'radial-gradient(circle at center, transparent 32%, rgba(0,0,0,0.82) 100%), linear-gradient(180deg, rgba(0,0,0,0.58) 0%, transparent 28%, transparent 60%, rgba(0,0,0,0.9) 100%)'}} />
          {scene.top && (
            <div style={{position: 'absolute', top: 150, left: 60, right: 60, textAlign: 'center', color: '#f87171', fontSize: 34, fontWeight: 800, letterSpacing: 10, opacity: interpolate(localFrame, [0, 22], [0, 0.95], {extrapolateRight: 'clamp'})}}>
              {scene.top}
            </div>
          )}
          <div style={{position: 'absolute', bottom: 240, left: 64, right: 64, textAlign: 'center', color: isRed ? '#ef4444' : '#fff', fontSize: scene.start <= 3.5 ? 86 : 68, fontWeight: 900, lineHeight: 1.12, textTransform: scene.start <= 3.5 ? 'uppercase' : 'none', transform: `scale(${interpolate(textPop, [0, 1], [0.88, 1])})`, opacity: textPop, textShadow: isRed ? '0 0 32px rgba(239,68,68,0.85), 0 4px 20px rgba(0,0,0,0.95)' : '0 4px 24px rgba(0,0,0,0.95)'}}>
            {scene.text}
          </div>
          {flash > 0 && <AbsoluteFill style={{backgroundColor: '#fff', opacity: flash}} />}
          <div style={{position: 'absolute', bottom: 110, left: 70, right: 70, height: 8, backgroundColor: 'rgba(255,255,255,0.2)', borderRadius: 999, overflow: 'hidden'}}>
            <div style={{width: `${progress}%`, height: '100%', backgroundColor: '#ef4444'}} />
          </div>
        </>
      )}

      {/* BACKGROUND SCORE + VOICEOVER */}
      <Audio src={staticFile('locked_within.mp3')} volume={0.26} />
      <Audio src={staticFile('the_unwritten_voiceover.wav')} volume={1} />

      {/* SFX: Opening boom (0.0s) */}
      <Sequence from={0} durationInFrames={4 * fps}>
        <Audio src={staticFile('boom.mp3')} volume={0.55} />
      </Sequence>

      {/* SFX: Heavy creaking red door (16.0s–20.5s) */}
      <Sequence from={16 * fps} durationInFrames={Math.round(4.5 * fps)}>
        <Audio src={staticFile('door.wav')} volume={0.6} />
      </Sequence>

      {/* SFX: 5 quieter overlapping vintage rotary phones (19.0s–24.5s) */}
      {PHONE_LAYERS.map((p, i) => (
        <Sequence key={i} from={Math.round((19 + p.delay) * fps)} durationInFrames={Math.round((5.5 - p.delay) * fps)}>
          <Audio src={staticFile('phones.mp3')} volume={p.vol} playbackRate={p.rate} loop />
        </Sequence>
      ))}

      {/* SFX: Radio/phone static (25.0s–34.0s) */}
      <Sequence from={25 * fps} durationInFrames={9 * fps}>
        <Audio src={staticFile('static.mp3')} volume={0.14} loop />
      </Sequence>

      {/* SFX: Doppelganger reveal boom (34.0s) & finale boom (41.0s) */}
      <Sequence from={34 * fps} durationInFrames={4 * fps}>
        <Audio src={staticFile('boom.mp3')} volume={0.8} />
      </Sequence>
      <Sequence from={41 * fps} durationInFrames={6 * fps}>
        <Audio src={staticFile('boom.mp3')} volume={0.85} />
      </Sequence>
    </AbsoluteFill>
  );
};
