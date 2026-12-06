import { AbsoluteFill, useCurrentFrame, useVideoConfig } from 'remotion';
import { catalog } from '../sim/catalog';
import { BG, FONT, INK, MONO, MUTED } from '../theme';
import { mixEdges, mixNodes, settle } from './mix';
import { Stage } from './Scene';

function locate(frame: number, specId: string) {
  const spec = catalog.find((item) => item.id === specId);
  if (!spec) return null;
  let acc = 0;
  for (let index = 0; index < spec.steps.length; index++) {
    const next = acc + spec.steps[index].frames;
    if (frame < next || index === spec.steps.length - 1) {
      return { spec, index, local: Math.max(0, frame - acc) };
    }
    acc = next;
  }
  return null;
}

export const Walkthrough: React.FC<{ specId: string }> = ({ specId }) => {
  const frame = useCurrentFrame();
  const { width, height, durationInFrames } = useVideoConfig();
  const located = locate(frame, specId);
  if (!located) {
    return <AbsoluteFill style={{ backgroundColor: BG }} />;
  }
  const { spec, index, local } = located;
  const current = spec.steps[index];
  const previous = index > 0 ? spec.steps[index - 1] : undefined;
  const t = settle(current, local);
  const nodes = mixNodes(previous?.nodes, current.nodes, t);
  const edges = mixEdges(previous?.edges, current.edges, t);
  const progress = durationInFrames <= 1 ? 1 : frame / (durationInFrames - 1);

  return (
    <AbsoluteFill style={{ backgroundColor: BG, fontFamily: FONT, color: INK }}>
      <Stage width={width} height={height} nodes={nodes} edges={edges} />
      <AbsoluteFill style={{ pointerEvents: 'none' }}>
        <div
          style={{
            position: 'absolute',
            left: 36,
            right: 36,
            top: 22,
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-end',
            gap: 24,
          }}
        >
          <div>
            <div style={{ fontSize: 15, letterSpacing: 1.4, color: '#93c5fd', fontWeight: 700 }}>
              {spec.doc} · {spec.id}
            </div>
            <div style={{ fontSize: 34, fontWeight: 760, lineHeight: 1.2, marginTop: 4 }}>{current.title}</div>
          </div>
          <div style={{ fontSize: 18, color: MUTED, fontFamily: MONO }}>
            {index + 1} / {spec.steps.length}
          </div>
        </div>
        <div
          style={{
            position: 'absolute',
            left: 28,
            right: 28,
            bottom: 22,
            background: 'rgba(8, 13, 22, 0.82)',
            border: '1px solid rgba(148, 163, 184, 0.25)',
            borderRadius: 16,
            padding: '16px 20px 14px',
          }}
        >
          <div style={{ fontSize: 22, lineHeight: 1.45 }}>{current.body}</div>
          {current.code ? (
            <div
              style={{
                marginTop: 8,
                fontFamily: MONO,
                fontSize: 18,
                color: '#fde68a',
                lineHeight: 1.4,
              }}
            >
              {current.code}
            </div>
          ) : null}
          <div
            style={{
              marginTop: 12,
              height: 4,
              borderRadius: 99,
              background: 'rgba(148,163,184,0.25)',
              overflow: 'hidden',
            }}
          >
            <div style={{ width: `${progress * 100}%`, height: '100%', background: '#60a5fa' }} />
          </div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
