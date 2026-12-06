// 播放器在 viz/dp 与 viz/string 各有一份，避免依赖 viz/shared。
export type Tone =
  | "idle"
  | "base"
  | "active"
  | "source"
  | "written"
  | "best"
  | "bad"
  | "match"
  | "fail";

export type RibbonItem = {
  text: string;
  tone?: Tone;
  sub?: string;
};

export type Ribbon = {
  label: string;
  items: RibbonItem[];
};

export type TableCell = {
  text: string;
  tone: Tone;
};

export type TableView = {
  rowLabels: string[];
  colLabels: string[];
  cells: TableCell[][];
};

export type GraphNode = {
  id: string;
  label: string;
  sub?: string;
  x: number;
  y: number;
  z?: number;
  tone?: Tone;
};

export type GraphEdge = {
  from: string;
  to: string;
  label?: string;
  tone?: Tone;
  kind?: "tree" | "fail" | "trans";
};

export type GraphView = {
  nodes: GraphNode[];
  edges: GraphEdge[];
  mode: "2d" | "3d";
};

export type Step = {
  title: string;
  formula?: string;
  caption: string;
  ribbons?: Ribbon[];
  table?: TableView;
  graph?: GraphView;
};

export type Walkthrough = {
  id: string;
  title: string;
  doc: string;
  steps: Step[];
};
