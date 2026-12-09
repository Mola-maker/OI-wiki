import type {Role} from "../types";
import {displayColor, ROLE_COLOR, ROLE_LABEL, roleWeight, theme} from "../theme";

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
      height: 84,
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      padding: "0 32px",
      background: "linear-gradient(180deg, rgba(12,18,32,0.98) 0%, rgba(12,18,32,0.78) 70%, rgba(12,18,32,0) 100%)",
      fontFamily: theme.font,
      color: theme.ink,
    }}
  >
    <div>
      <div style={{fontSize: 13, letterSpacing: 0.8, color: theme.accent, fontWeight: 700}}>{kicker}</div>
      <div style={{fontSize: 28, fontWeight: 700, lineHeight: 1.2, marginTop: 2}}>{title}</div>
    </div>
    <div style={{textAlign: "right"}}>
      <div
        style={{
          display: "inline-flex",
          alignItems: "baseline",
          gap: 6,
          padding: "4px 12px",
          borderRadius: 999,
          background: "rgba(94, 234, 212, 0.12)",
          border: `1px solid ${theme.line}`,
          fontVariantNumeric: "tabular-nums",
        }}
      >
        <span style={{fontSize: 18, fontWeight: 700, color: theme.accent}}>{step}</span>
        <span style={{fontSize: 13, color: theme.muted}}>/ {total}</span>
      </div>
      <div style={{marginTop: 6, fontSize: 12, color: theme.muted, maxWidth: 440}}>{source}</div>
    </div>
  </div>
);

export const Footer: React.FC<{
  caption: string;
  note?: string;
  roles: Role[];
  progress: number;
  /** Roles that should use the current-step color in the legend. */
  vivid?: Role[];
}> = ({caption, note, roles, progress, vivid}) => {
  const used = Array.from(new Set(roles)).filter((role) => role !== "idle");
  return (
    <div
      style={{
        position: "absolute",
        left: 20,
        right: 20,
        bottom: 16,
        padding: "14px 18px 12px",
        background: theme.panel,
        fontFamily: theme.font,
        color: theme.ink,
        border: `1px solid ${theme.line}`,
        borderRadius: 16,
      }}
    >
      <div style={{fontSize: 20, lineHeight: 1.45, fontWeight: 650}}>{caption}</div>
      {note ? <div style={{marginTop: 4, fontSize: 14, lineHeight: 1.45, color: theme.muted}}>{note}</div> : null}
      <div style={{display: "flex", gap: 12, marginTop: 10, flexWrap: "wrap", minHeight: 18}}>
        {used.map((role) => (
          <span key={role} style={{display: "inline-flex", alignItems: "center", gap: 6, fontSize: 13, color: theme.muted}}>
            <i
              style={{
                width: 10,
                height: 10,
                borderRadius: 3,
                background: vivid?.includes(role) ? ROLE_COLOR.current : displayColor(role),
                display: "inline-block",
              }}
            />
            {ROLE_LABEL[role]}
          </span>
        ))}
      </div>
      <div style={{marginTop: 10, height: 3, background: "rgba(148, 163, 184, 0.18)", borderRadius: 99}}>
        <div style={{width: `${Math.min(100, progress * 100)}%`, height: "100%", background: theme.accent, borderRadius: 99}} />
      </div>
    </div>
  );
};

export const Chip: React.FC<{
  text: string;
  role: Role;
  sub?: string;
  kicker?: string;
}> = ({text, role, sub, kicker}) => {
  const weight = roleWeight(role);
  const color = displayColor(role);
  return (
    <div
      style={{
        minWidth: 58,
        padding: "5px 6px 6px",
        borderRadius: 10,
        background: weight >= 0.95 ? "rgba(255,255,255,0.06)" : theme.bgElevated,
        border: `1.5px solid ${color}`,
        textAlign: "center",
        color: theme.ink,
        opacity: weight < 0.4 ? 0.72 : 1,
        fontVariantNumeric: "tabular-nums",
      }}
    >
      {kicker ? <div style={{fontSize: 11, color: theme.muted, lineHeight: 1.2}}>{kicker}</div> : null}
      <div style={{fontSize: 20, fontWeight: 700, lineHeight: 1.25}}>{text}</div>
      {sub ? <div style={{fontSize: 11, color, minHeight: 14, lineHeight: 1.2}}>{sub}</div> : null}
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
      left: 28,
      right: 28,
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
      const sub = marks.map((mark) => mark.name).join(" ");
      return (
        <Chip
          key={index}
          text={String(value)}
          role={role}
          kicker={`[${index + indexBase}]`}
          sub={sub || (role === "idle" ? "" : ROLE_LABEL[role])}
        />
      );
    })}
  </div>
);

export const SideCard: React.FC<{children: React.ReactNode}> = ({children}) => (
  <div
    style={{
      position: "absolute",
      top: 100,
      right: 24,
      width: 300,
      bottom: 168,
      padding: "14px 16px",
      borderRadius: 16,
      background: theme.panel,
      border: `1px solid ${theme.line}`,
      fontFamily: theme.font,
      color: theme.ink,
      overflow: "hidden",
    }}
  >
    {children}
  </div>
);
