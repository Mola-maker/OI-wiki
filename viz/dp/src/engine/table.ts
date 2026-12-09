import type { TableView, Tone } from "./types";

export function makeTable(
  rowLabels: string[],
  colLabels: string[],
  fill = "",
): TableView {
  return {
    rowLabels,
    colLabels,
    cells: rowLabels.map(() =>
      colLabels.map(() => ({ text: fill, tone: "idle" as Tone })),
    ),
  };
}

export function cloneTable(table: TableView): TableView {
  return {
    rowLabels: table.rowLabels,
    colLabels: table.colLabels,
    cells: table.cells.map((row) => row.map((cell) => ({ ...cell }))),
  };
}

export function paint(
  table: TableView,
  row: number,
  col: number,
  text: string | null,
  tone: Tone,
): void {
  const cell = table.cells[row][col];
  if (text !== null) {
    cell.text = text;
  }
  cell.tone = tone;
}

export function settle(table: TableView): void {
  for (const row of table.cells) {
    for (const cell of row) {
      if (
        cell.tone === "written" ||
        cell.tone === "active" ||
        cell.tone === "source" ||
        cell.tone === "best" ||
        cell.tone === "match" ||
        cell.tone === "fail"
      ) {
        cell.tone = cell.text === "" ? "idle" : "base";
      }
    }
  }
}
