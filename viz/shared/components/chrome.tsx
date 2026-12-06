import type {Role} from "../types";
import {ROLE_COLOR, ROLE_LABEL, theme} from "../theme";

export const Header: React.FC<{
  kicker: string;
  title: string;
  step: number;
  total: number;
  source: string;
}> = ({kicker, title, step, total, source}) => (
  <div
    style={{
      position: "absolute",
      top: 0,
      left: 0,
      right: 0,
      height: 78,
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      padding: "0 28px",
      background: "linear-gradient(180deg, rgba(11,18,32,0.96), rgba(11,18,32,0.55))",
      fontFamily: theme.font,
      color: theme.ink,
    }}
  >
    <div>
      <div style={{fontSize: 13, letterSpacing: 1.2, color: theme.accent, fontWeight: 700}}>{kicker}</div>
      <div style={{fontSize: 26, fontWeight: 750, lineHeight: 1.2}}>{title}</div>
    </div>
    <div style={{textAlign: "right"}}>
      <div style={{fontSize: 18, fontWeight: 700}}>
        {step} / {total}
      </div>
      <div style={{fontSize: 12, color: theme.muted, maxWidth: 420}}>{source}</div>
    </div>
  </div>
);

export const Footer: React.FC<{
  caption: string;
  note?: string;
  roles: Role[];
  progress: number;
}> = ({caption, note, roles, progress}) => {
  const used = Array.from(new Set(roles)).filter((role) => role !== "idle");
  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        bottom: 0,
        padding: "14px 28px 18px",
        background: theme.panel,
        fontFamily: theme.font,
        color: theme.ink,
        borderTop: `1px solid ${theme.line}`,
      }}
    >
      <div style={{fontSize: 20, lineHeight: 1.45}}>{caption}</div>
      {note ? <div style={{marginTop: 6, fontSize: 15, color: theme.muted}}>{note}</div> : null}
      <div style={{display: "flex", gap: 14, marginTop: 10, flexWrap: "wrap"}}>
        {used.map((role) => (
          <span key={role} style={{display: "inline-flex", alignItems: "center", gap: 6, fontSize: 13}}>
            <i
              style={{
                width: 12,
                height: 12,
                borderRadius: 3,
                background: ROLE_COLOR[role],
                display: "inline-block",
              }}
            />
            {ROLE_LABEL[role]}
          </span>
        ))}
      </div>
      <div style={{marginTop: 10, height: 4, background: "#1e293b", borderRadius: 99}}>
        <div style={{width: `${progress * 100}%`, height: "100%", background: theme.accent, borderRadius: 99}} />
      </div>
    </div>
  );
};

export const IndexStrip: React.FC<{
  values: number[];
  roles: Role[];
  indexBase: number;
  pointers?: {name: string; index: number}[];
}> = ({values, roles, indexBase, pointers}) => (
  <div
    style={{
      position: "absolute",
      left: 36,
      right: 36,
      bottom: 168,
      display: "flex",
      gap: 8,
      justifyContent: "center",
      fontFamily: theme.font,
    }}
  >
    {values.map((value, index) => {
      const marks = (pointers ?? []).filter((pointer) => pointer.index === index);
      const role = roles[index] ?? "idle";
      return (
        <div
          key={index}
          style={{
            minWidth: 64,
            padding: "6px 6px 8px",
            borderRadius: 10,
            background: "#111827",
            border: `2px solid ${ROLE_COLOR[role]}`,
            textAlign: "center",
            color: theme.ink,
          }}
        >
          <div style={{fontSize: 11, color: theme.muted}}>[{index + indexBase}]</div>
          <div style={{fontSize: 22, fontWeight: 750}}>{value}</div>
          <div style={{fontSize: 11, color: ROLE_COLOR[role], minHeight: 14}}>
            {marks.map((mark) => mark.name).join(" ") || ROLE_LABEL[role]}
          </div>
        </div>
      );
    })}
  </div>
);
