import { AbsoluteFill, useCurrentFrame, useVideoConfig } from 'remotion';
import { catalog } from '../sim/catalog';
import { ACCENT, BG, FONT, INK, MONO, MUTED } from '../theme';
import { clocks, mixEdges, mixNodes } from './mix';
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
  const { width, height } = useVideoConfig();
  const located = locate(frame, specId);
  if (!located) {
    return <AbsoluteFill style={{ backgroundColor: BG }} />;
  }
  const { spec, index, local } = located;
  const current = spec.steps[index];
  const previous = index > 0 ? spec.steps[index - 1] : undefined;
  const { move, tone } = clocks(current, local);
  const nodes = mixNodes(previous?.nodes, current.nodes, move, tone);
  const edges = mixEdges(previous?.edges, current.edges, move);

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
            <div style={{ fontSize: 13, letterSpacing: 0.8, color: ACCENT, fontWeight: 650 }}>
              {spec.section}
            </div>
            <div style={{ fontSize: 32, fontWeight: 700, lineHeight: 1.25, marginTop: 6 }}>{current.title}</div>
          </div>
          <div
            style={{
              fontSize: 15,
              color: MUTED,
              fontFamily: MONO,
              border: '1px solid rgba(177, 196, 220, 0.28)',
              borderRadius: 999,
              padding: '6px 12px',
              background: 'rgba(12, 18, 28, 0.55)',
            }}
          >
            {index + 1} / {spec.steps.length}
          </div>
        </div>
        <div
          style={{
            position: 'absolute',
            left: 32,
            right: 32,
            bottom: 20,
            background: 'rgba(10, 16, 26, 0.9)',
            border: '1px solid rgba(255, 255, 255, 0.08)',
            borderRadius: 14,
            padding: '14px 18px 12px',
          }}
        >
          <div style={{ fontSize: 20, lineHeight: 1.5, color: INK }}>{current.body}</div>
          {current.code ? (
            <div
              style={{
                marginTop: 8,
                fontFamily: MONO,
                fontSize: 16,
                color: '#e4c98a',
                lineHeight: 1.45,
              }}
            >
              {current.code}
            </div>
          ) : null}
          <div style={{ marginTop: 12, display: 'flex', gap: 3 }}>
            {spec.steps.map((item, stepIndex) => (
              <div
                key={`${item.title}-${stepIndex}`}
                style={{
                  flex: 1,
                  height: stepIndex === index ? 5 : 3,
                  borderRadius: 99,
                  background: stepIndex === index ? ACCENT : 'rgba(177, 196, 220, 0.28)',
                  opacity: stepIndex < index ? 0.7 : 1,
                }}
              />
            ))}
          </div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
