import type {Cell, GridStep, Role, RowsStep, TreeNode, TreeStep} from "../../shared/types";
import {pushTree} from "../../shared/trace";

const DIRS: Array<[number, number, string]> = [
  [0, 1, "右"],
  [0, -1, "左"],
  [1, 0, "下"],
  [-1, 0, "上"],
];

function cloneGrid(grid: Role[][], texts: string[][]): GridStep["grid"] {
  return grid.map((row, r) => row.map((role, c) => ({role, text: texts[r][c]})));
}

/** DFS partition from dfs.md: n into at most m positive parts, non-decreasing. */
export function dfsPartitionTrace(n: number, m: number): {steps: RowsStep[]; schemes: number[][]} {
  const arr = Array.from({length: m + 1}, () => 0);
  const steps: RowsStep[] = [];
  const schemes: number[][] = [];
  const stack: string[] = [];
  const show = (title: string, caption: string) => {
    const cells: Cell[] = [];
    for (let i = 1; i <= m; i++) cells.push({text: arr[i] ? String(arr[i]) : "·", role: arr[i] ? "active" : "dead"});
    steps.push({
      title,
      caption,
      rows: [{label: "arr", cells}],
      bars: cells.map((item) => ({value: Number(item.text) || 0, role: item.role})),
      note: `调用栈：${stack.join(" → ") || "dfs"}`,
    });
  };
  const dfs = (remain: number, i: number, lower: number) => {
    stack.push(`dfs(${remain}, ${i}, ${lower})`);
    show("进入 dfs", `剩余 ${remain}，正在决定第 ${i} 个数，且不能小于 ${lower}。`);
    if (remain === 0) {
      const scheme = arr.slice(1, i);
      schemes.push(scheme);
      show("输出方案", `剩余为 0，输出 ${scheme.join(" + ")}。`);
    }
    if (i <= m) {
      for (let j = lower; j <= remain; j++) {
        arr[i] = j;
        show("选择", `令 arr[${i}] = ${j}，继续搜索剩余 ${remain - j}。`);
        dfs(remain - j, i + 1, j);
        arr[i] = 0;
        show("回溯", `撤销 arr[${i}]，尝试下一个不小于 ${lower} 的数。`);
      }
    }
    stack.pop();
  };
  dfs(n, 1, 1);
  return {steps, schemes};
}

export function bfsMazeTrace(maze: string[]): {steps: GridStep[]; reached: boolean; distance: number} {
  const n = maze.length;
  const m = maze[0].length;
  const wall = maze.map((row) => row.split(""));
  const vis = Array.from({length: n}, () => Array.from({length: m}, () => false));
  const dist = Array.from({length: n}, () => Array.from({length: m}, () => -1));
  const parent: Array<Array<[number, number] | null>> = Array.from({length: n}, () => Array.from({length: m}, () => null));
  const steps: GridStep[] = [];
  const queue: Array<[number, number]> = [];
  const paint = (cx: number, cy: number, phase: string) => {
    const roles: Role[][] = wall.map((row, r) =>
      row.map((ch, c) => {
        if (ch === "#") return "wall";
        if (r === cx && c === cy) return "current";
        if (r === 0 && c === 0) return "start";
        if (r === n - 1 && c === m - 1 && vis[r][c]) return "goal";
        if (queue.some(([x, y]) => x === r && y === c)) return "queue";
        if (vis[r][c]) return "visited";
        return "idle";
      }),
    );
    const texts = roles.map((row, r) => row.map((_, c) => (wall[r][c] === "#" ? "#" : dist[r][c] >= 0 ? String(dist[r][c]) : "")));
    texts[0][0] = "S";
    texts[n - 1][m - 1] = dist[n - 1][m - 1] >= 0 ? String(dist[n - 1][m - 1]) : "T";
    steps.push({
      title: phase,
      caption: `队列保存待扩展坐标。方向顺序与参考代码一致：右、左、下、上。新格子入队时就标记访问。`,
      grid: cloneGrid(roles, texts),
      side: [{label: "队列", items: queue.map(([x, y]) => `(${x + 1},${y + 1})`)}],
      note: "坐标按页面例题从 1 开始显示。首次出队到终点时，步数就是最短路。",
    });
  };
  queue.push([0, 0]);
  vis[0][0] = true;
  dist[0][0] = 0;
  paint(0, 0, "起点入队");
  let reached = false;
  while (queue.length) {
    const [x, y] = queue.shift()!;
    paint(x, y, "取出队首");
    if (x === n - 1 && y === m - 1) {
      reached = true;
      paint(x, y, "到达终点");
      break;
    }
    for (const [dx, dy, name] of DIRS) {
      const nx = x + dx;
      const ny = y + dy;
      if (nx < 0 || ny < 0 || nx >= n || ny >= m || vis[nx][ny] || wall[nx][ny] === "#") continue;
      vis[nx][ny] = true;
      dist[nx][ny] = dist[x][y] + 1;
      parent[nx][ny] = [x, y];
      queue.push([nx, ny]);
      paint(nx, ny, `向${name}扩展`);
    }
  }
  return {steps, reached, distance: dist[n - 1][m - 1]};
}

/** N-queens backtracking, the checker placement rules in backtracking_1.cpp. n=4 keeps the film short; the tests are the same. */
export function nQueensTrace(n: number): {steps: GridStep[]; solutions: number[][]; total: number} {
  const ans = Array.from({length: n + 1}, () => 0);
  const check = [Array.from({length: n + 1}, () => 0), Array.from({length: n * 2 + 1}, () => 0), Array.from({length: n * 2 + 1}, () => 0)];
  const steps: GridStep[] = [];
  const solutions: number[][] = [];
  let total = 0;
  const paint = (title: string, caption: string, row: number, col: number, role: Role) => {
    const grid: GridStep["grid"] = [];
    for (let r = 1; r <= n; r++) {
      const line = [];
      for (let c = 1; c <= n; c++) {
        let cellRole: Role = "idle";
        if (ans[r] === c) cellRole = "take";
        if (r === row && c === col) cellRole = role;
        line.push({role: cellRole, text: ans[r] === c ? "Q" : ""});
      }
      grid.push(line);
    }
    steps.push({
      title,
      caption,
      grid,
      side: [
        {label: "方案", items: ans.slice(1).map((value) => (value ? String(value) : "·"))},
        {label: "已找到", items: [String(total)]},
      ],
      note: "列用 check[0][列]，主对角用 check[1][行+列]，另一条对角用 check[2][行-列+n]。",
    });
  };
  const eq = (line: number) => {
    if (line > n) {
      total += 1;
      solutions.push(ans.slice(1));
      paint("记录方案", `放满 ${n} 行。这是第 ${total} 个解：${ans.slice(1).join(" ")}。`, 0, 0, "found");
      return;
    }
    for (let i = 1; i <= n; i++) {
      const legal = !check[0][i] && !check[1][line + i] && !check[2][line - i + n];
      if (!legal) {
        paint("冲突", `第 ${line} 行第 ${i} 列与已有棋子同列或同对角线，跳过。`, line, i, "prune");
        continue;
      }
      ans[line] = i;
      check[0][i] = 1;
      check[1][line + i] = 1;
      check[2][line - i + n] = 1;
      paint("放置", `在第 ${line} 行第 ${i} 列放子，然后搜索下一行。`, line, i, "take");
      eq(line + 1);
      check[0][i] = 0;
      check[1][line + i] = 0;
      check[2][line - i + n] = 0;
      ans[line] = 0;
      paint("回溯", `撤掉第 ${line} 行的棋子，尝试这一行的下一列。`, line, i, "skip");
    }
  };
  paint("空棋盘", `按行放置，保证每列、每条对角线至多一个棋子。这里演示 n = ${n}。`, 0, 0, "idle");
  eq(1);
  return {steps, solutions, total};
}

export function bidirectionalTrace(rows: number, cols: number, walls: Array<[number, number]>): {steps: GridStep[]; met: boolean} {
  const wallSet = new Set(walls.map(([r, c]) => `${r},${c}`));
  const mark = Array.from({length: rows}, () => Array.from({length: cols}, () => 0));
  const queue: Array<[number, number, number]> = [];
  const steps: GridStep[] = [];
  const start: [number, number] = [0, 0];
  const goal: [number, number] = [rows - 1, cols - 1];
  mark[start[0]][start[1]] = 1;
  mark[goal[0]][goal[1]] = 2;
  queue.push([start[0], start[1], 1], [goal[0], goal[1], 2]);
  const paint = (title: string, caption: string, focus?: [number, number]) => {
    const grid = mark.map((row, r) =>
      row.map((value, c) => {
        if (wallSet.has(`${r},${c}`)) return {role: "wall" as Role, text: "#"};
        if (focus && focus[0] === r && focus[1] === c) return {role: "current" as Role, text: value ? String(value) : ""};
        if (value === 1) return {role: "start" as Role, text: "1"};
        if (value === 2) return {role: "goal" as Role, text: "2"};
        return {role: "idle" as Role, text: ""};
      }),
    );
    steps.push({
      title,
      caption,
      grid,
      side: [{label: "队列", items: queue.map(([r, c, side]) => `(${r + 1},${c + 1})#${side}`)}],
      note: "起点标 1，终点标 2，放进同一个队列。扩展到另一侧的标记就算相遇。",
    });
  };
  paint("两端入队", "按过程伪代码，先放入开始结点，再放入目标结点。");
  let met = false;
  while (queue.length && !met) {
    const [x, y, side] = queue.shift()!;
    paint("扩展队首", `从标记 ${side} 的 (${x + 1},${y + 1}) 向外扩展。`, [x, y]);
    for (const [dx, dy] of DIRS) {
      const nx = x + dx;
      const ny = y + dy;
      if (nx < 0 || ny < 0 || nx >= rows || ny >= cols || wallSet.has(`${nx},${ny}`)) continue;
      if (mark[nx][ny] !== 0 && mark[nx][ny] !== side) {
        met = true;
        mark[nx][ny] = 3;
        paint("相遇", `(${nx + 1},${ny + 1}) 已经被另一侧标记，两端接上了。`, [nx, ny]);
        break;
      }
      if (mark[nx][ny] !== 0) continue;
      mark[nx][ny] = side;
      queue.push([nx, ny, side]);
      paint(side === 1 ? "起点侧入队" : "终点侧入队", `新格子标成 ${side} 并入队。`, [nx, ny]);
    }
  }
  return {steps, met};
}

export function aStarTrace(maze: string[]): {steps: GridStep[]; cost: number} {
  const grid = maze.map((row) => row.split(""));
  const n = grid.length;
  const m = grid[0].length;
  const h = (r: number, c: number) => Math.abs(n - 1 - r) + Math.abs(m - 1 - c);
  const g = Array.from({length: n}, () => Array.from({length: m}, () => Infinity));
  const parent: Array<Array<[number, number] | null>> = Array.from({length: n}, () => Array.from({length: m}, () => null));
  const open: Array<{r: number; c: number; f: number; hv: number; tick: number}> = [];
  const closed = Array.from({length: n}, () => Array.from({length: m}, () => false));
  const steps: GridStep[] = [];
  let tick = 0;
  const paint = (title: string, caption: string, focus?: [number, number]) => {
    const cells = grid.map((row, r) =>
      row.map((ch, c) => {
        let role: Role = "idle";
        if (ch === "#") role = "wall";
        else if (focus && focus[0] === r && focus[1] === c) role = "current";
        else if (closed[r][c]) role = "closed";
        else if (open.some((item) => item.r === r && item.c === c)) role = "open";
        if (r === 0 && c === 0 && role === "idle") role = "start";
        if (r === n - 1 && c === m - 1 && role === "idle") role = "goal";
        const text = ch === "#" ? "#" : g[r][c] < Infinity ? `${g[r][c]}+${h(r, c)}` : "";
        return {role, text};
      }),
    );
    const ordered = open.slice().sort((a, b) => a.f - b.f || a.hv - b.hv || a.tick - b.tick);
    steps.push({
      title,
      caption,
      grid: cells,
      side: [{label: "按 f 排序", items: ordered.map((item) => `(${item.r + 1},${item.c + 1}) f=${item.f}`)}],
      note: "h 是到终点的曼哈顿距离，可采纳且一致。f 相同则比 h，再比入队次序。",
    });
  };
  g[0][0] = 0;
  open.push({r: 0, c: 0, f: h(0, 0), hv: h(0, 0), tick: tick++});
  paint("起点", `g = 0，h = ${h(0, 0)}，f = g + h。`);
  let cost = -1;
  while (open.length) {
    open.sort((a, b) => a.f - b.f || a.hv - b.hv || a.tick - b.tick);
    const cur = open.shift()!;
    if (closed[cur.r][cur.c]) continue;
    closed[cur.r][cur.c] = true;
    paint("取出 f 最小", `弹出 (${cur.r + 1},${cur.c + 1})，f = ${cur.f}。`, [cur.r, cur.c]);
    if (cur.r === n - 1 && cur.c === m - 1) {
      cost = g[cur.r][cur.c];
      paint("到达终点", `首次弹出终点时 g = ${cost}，这就是最短路长度。`, [cur.r, cur.c]);
      break;
    }
    for (const [dx, dy, name] of DIRS) {
      const nr = cur.r + dx;
      const nc = cur.c + dy;
      if (nr < 0 || nc < 0 || nr >= n || nc >= m || grid[nr][nc] === "#" || closed[nr][nc]) continue;
      const ng = g[cur.r][cur.c] + 1;
      if (ng < g[nr][nc]) {
        g[nr][nc] = ng;
        parent[nr][nc] = [cur.r, cur.c];
        const hv = h(nr, nc);
        open.push({r: nr, c: nc, f: ng + hv, hv, tick: tick++});
        paint(`向${name}`, `后继 g = ${ng}，h = ${hv}，f = ${ng + hv}，推入优先队列。`, [nr, nc]);
      }
    }
  }
  void parent;
  return {steps, cost};
}

interface GameNode {
  id: string;
  label: string;
  children: string[];
  value?: number;
  isMax: boolean;
}

function gameNodes(): GameNode[] {
  return [
    {id: "root", label: "MAX", children: ["L", "M", "R"], isMax: true},
    {id: "L", label: "MIN", children: ["L1"], isMax: false},
    {id: "L1", label: "3", children: [], value: 3, isMax: false},
    {id: "M", label: "MIN", children: ["M1"], isMax: false},
    {id: "M1", label: "15", children: [], value: 15, isMax: false},
    {id: "R", label: "MIN", children: ["R1", "R2", "R3", "R4"], isMax: false},
    {id: "R1", label: "1", children: [], value: 1, isMax: false},
    {id: "R2", label: "12", children: [], value: 12, isMax: false},
    {id: "R3", label: "20", children: [], value: 20, isMax: false},
    {id: "R4", label: "22", children: [], value: 22, isMax: false},
  ];
}

function toTree(nodes: GameNode[], roles: Map<string, Role>, labels: Map<string, string>): TreeNode[] {
  return nodes.map((node) => ({
    id: node.id,
    label: labels.get(node.id) ?? node.label,
    role: roles.get(node.id) ?? "idle",
    children: node.children.slice(),
  }));
}

export function minimaxTrace(): {steps: TreeStep[]; value: number} {
  const nodes = gameNodes();
  const byId = new Map(nodes.map((node) => [node.id, node]));
  const roles = new Map<string, Role>();
  const labels = new Map<string, string>();
  const steps: TreeStep[] = [];
  const emit = (title: string, caption: string) => {
    pushTree(steps, toTree(nodes, roles, labels), "root", title, caption, "左边路线最差 3，中间 15，右边若看完则是 1。双方都最优时根取 15。");
  };
  const evalNode = (id: string): number => {
    const node = byId.get(id)!;
    roles.set(id, "current");
    if (node.value !== undefined) {
      labels.set(id, String(node.value));
      roles.set(id, "found");
      emit("叶子", `估值 ${node.value}。`);
      return node.value;
    }
    emit(node.isMax ? "MAX 结点" : "MIN 结点", node.isMax ? "我方选择赢面最大的子结点。" : "对方选择使我方赢面最小的子结点。");
    let best = node.isMax ? -Infinity : Infinity;
    for (const child of node.children) {
      const value = evalNode(child);
      best = node.isMax ? Math.max(best, value) : Math.min(best, value);
      labels.set(id, `${node.label}\n${best}`);
      roles.set(id, "active");
      emit("回溯", `${node.label} 目前的值是 ${best}。`);
    }
    roles.set(id, "sorted");
    return best;
  };
  emit("开局", "从左往右遍历。奇数层是我方 MAX，偶数层是对方 MIN。");
  const value = evalNode("root");
  roles.set("root", "found");
  labels.set("root", `MAX\n${value}`);
  emit("结果", `根的值是 ${value}。中间路线的最差赢面 15，好于左边的 3 和右边的 1。`);
  return {steps, value};
}

export function alphaBetaTrace(): {steps: TreeStep[]; value: number; pruned: string[]} {
  const nodes = gameNodes();
  const byId = new Map(nodes.map((node) => [node.id, node]));
  const roles = new Map<string, Role>();
  const labels = new Map<string, string>();
  const steps: TreeStep[] = [];
  const pruned: string[] = [];
  const emit = (title: string, caption: string, note: string) => {
    pushTree(steps, toTree(nodes, roles, labels), "root", title, caption, note);
  };
  const search = (id: string, alpha: number, beta: number): number => {
    const node = byId.get(id)!;
    roles.set(id, "current");
    if (node.value !== undefined) {
      labels.set(id, String(node.value));
      roles.set(id, "found");
      emit("叶子", `读到估值 ${node.value}。`, `α = ${fmt(alpha)}，β = ${fmt(beta)}`);
      return node.value;
    }
    labels.set(id, `${node.label}\nα ${fmt(alpha)}\nβ ${fmt(beta)}`);
    emit(node.isMax ? "MAX" : "MIN", "把当前 α、β 下传。α ≥ β 时剩下的分支不必再搜。", `α = ${fmt(alpha)}，β = ${fmt(beta)}`);
    if (node.isMax) {
      let alph = alpha;
      for (let i = 0; i < node.children.length; i++) {
        const child = node.children[i];
        alph = Math.max(alph, search(child, alph, beta));
        labels.set(id, `${node.label}\nα ${fmt(alph)}\nβ ${fmt(beta)}`);
        roles.set(id, "active");
        if (alph >= beta) {
          for (const rest of node.children.slice(i + 1)) {
            roles.set(rest, "prune");
            pruned.push(rest);
            markPruned(rest);
          }
          emit("剪枝", `α = ${fmt(alph)} ≥ β = ${fmt(beta)}，MAX 的其余孩子不再搜索。`, "页面示例里，看到右边赢面可能为 1 后就不用再看 12、20、22。");
          break;
        }
      }
      roles.set(id, "sorted");
      return alph;
    }
    let bet = beta;
    for (let i = 0; i < node.children.length; i++) {
      const child = node.children[i];
      bet = Math.min(bet, search(child, alpha, bet));
      labels.set(id, `${node.label}\nα ${fmt(alpha)}\nβ ${fmt(bet)}`);
      roles.set(id, "active");
      if (alpha >= bet) {
        for (const rest of node.children.slice(i + 1)) {
          roles.set(rest, "prune");
          pruned.push(rest);
          markPruned(rest);
        }
        emit("剪枝", `α = ${fmt(alpha)} ≥ β = ${fmt(bet)}，MIN 的其余孩子不再搜索。`, "对方已经能把赢面压到不高于 β，我方不会走进这条路线。");
        break;
      }
    }
    roles.set(id, "sorted");
    return bet;
  };
  const markPruned = (id: string) => {
    const node = byId.get(id);
    if (!node) return;
    for (const child of node.children) {
      if (!roles.has(child)) roles.set(child, "prune");
      pruned.push(child);
      markPruned(child);
    }
  };
  emit("初始化", "α = -∞，β = +∞。仍从左往右搜索页面里的三路局面。", "α = -∞，β = +∞");
  const value = search("root", -Infinity, Infinity);
  labels.set("root", `MAX\n${value}`);
  roles.set("root", "found");
  emit("结果", `根返回 ${value}，选择中间路线。被剪掉的分支不影响这个值。`, `剪掉 ${pruned.filter((id) => id.startsWith("R") && id !== "R").join("、")}`);
  return {steps, value, pruned};
}

function fmt(value: number): string {
  if (value === Infinity) return "+∞";
  if (value === -Infinity) return "-∞";
  return String(value);
}

export function iddfsTrace(): {steps: TreeStep[]; depth: number} {
  const children: Record<string, string[]> = {1: ["2", "3"], 2: ["4", "5"], 3: ["6", "7"], 4: [], 5: [], 6: [], 7: []};
  const target = "7";
  const steps: TreeStep[] = [];
  let foundDepth = -1;
  const base = (): TreeNode[] =>
    Object.keys(children).map((id) => ({id, label: id === target ? "7 目标" : id, role: "idle" as Role, children: children[id]}));
  for (let limit = 0; limit <= 3 && foundDepth < 0; limit++) {
    const roles = new Map<string, Role>();
    const path: string[] = [];
    const emit = (title: string, caption: string) => {
      const nodes = base().map((node) => ({...node, role: roles.get(node.id) ?? "idle"}));
      pushTree(steps, nodes, "1", title, caption, `limit = ${limit}，路径 ${path.join(" → ") || "（空）"}`);
    };
    const dfs = (u: string, d: number): boolean => {
      path.push(u);
      if (d > limit) {
        roles.set(u, "prune");
        emit("超过深度", `d = ${d} > limit = ${limit}，返回。`);
        path.pop();
        return false;
      }
      roles.set(u, u === target ? "found" : "current");
      emit("访问", u === target ? `在深度 ${d} 找到目标 7。` : `访问结点 ${u}，深度 ${d}。`);
      if (u === target) {
        foundDepth = d;
        path.pop();
        return true;
      }
      for (const v of children[u]) {
        if (dfs(v, d + 1)) {
          path.pop();
          return true;
        }
      }
      roles.set(u, "visited");
      path.pop();
      return false;
    };
    emit("新的深度上限", `没有在更小的深度找到答案，把 limit 设为 ${limit}，从根重新搜索。`);
    dfs("1", 0);
  }
  return {steps, depth: foundDepth};
}

interface IdaNode {
  id: string;
  h: number;
  children: {id: string; cost: number}[];
}

/** Positive-cost tree so IDA* needs no visited set, matching the idastar.md process. */
export function idaStarTrace(): {steps: TreeStep[]; cost: number; thresholds: number[]} {
  const nodes: Record<string, IdaNode> = {
    S: {id: "S", h: 2, children: [{id: "A", cost: 1}, {id: "C", cost: 3}]},
    A: {id: "A", h: 2, children: [{id: "B", cost: 1}]},
    B: {id: "B", h: 1, children: [{id: "G", cost: 1}]},
    C: {id: "C", h: 1, children: [{id: "G", cost: 1}]},
    G: {id: "G", h: 0, children: []},
  };
  const steps: TreeStep[] = [];
  const thresholds: number[] = [];
  let C = nodes.S.h;
  let answer = -1;
  const skeleton = (): TreeNode[] =>
    Object.values(nodes).map((node) => ({
      id: node.id,
      label: `${node.id}\nh=${node.h}`,
      role: "idle" as Role,
      children: node.children.map((child) => child.id),
    }));
  while (answer < 0 && thresholds.length < 6) {
    thresholds.push(C);
    let next = Infinity;
    const roles = new Map<string, Role>();
    const emit = (title: string, caption: string, note: string) => {
      const tree = skeleton().map((node) => ({...node, role: roles.get(node.id) ?? node.role}));
      pushTree(steps, tree, "S", title, caption, note);
    };
    const dfs = (id: string, g: number): boolean => {
      const node = nodes[id];
      const f = g + node.h;
      roles.set(id, "current");
      if (f > C) {
        next = Math.min(next, f);
        roles.set(id, "prune");
        emit("超过阈值", `${id} 的 f = g + h = ${g} + ${node.h} = ${f} > ${C}，停止这一支。`, `下一阈值候选 ${next === Infinity ? "无" : next}`);
        return false;
      }
      emit("扩展", `${id}：g = ${g}，h = ${node.h}，f = ${f}，没有超过阈值 ${C}。`, id === "G" ? "到达终点" : `阈值 C = ${C}`);
      if (id === "G") {
        answer = g;
        roles.set(id, "found");
        emit("找到", `到达终点，路径成本 ${g}。`, `阈值序列 ${thresholds.join(" → ")}`);
        return true;
      }
      for (const child of node.children) {
        if (dfs(child.id, g + child.cost)) return true;
      }
      roles.set(id, "visited");
      return false;
    };
    emit("迭代", `阈值 C = ${C}。初始阈值是 h(S)。`, "f(x) = g(x) + h(x) 超过 C 就剪枝");
    const found = dfs("S", 0);
    if (found) break;
    C = next;
  }
  return {steps, cost: answer, thresholds};
}

interface Item {
  a: number;
  b: number;
  f: number;
}

/** Heuristic knapsack, matching heuristic_1.cpp including the density sort and bound f. */
export function heuristicKnapsackTrace(capacity: number, raw: Array<[number, number]>): {steps: RowsStep[]; answer: number} {
  const items: Item[] = raw
    .map(([a, b]) => ({a, b, f: b / a}))
    .sort((p, q) => q.f - p.f);
  const node = [null as Item | null, ...items];
  const n = items.length;
  const steps: RowsStep[] = [];
  let ans = 0;
  const chosen: boolean[] = Array.from({length: n + 1}, () => false);
  const bound = (t: number, v: number) => {
    let tot = 0;
    let left = v;
    for (let i = 1; t + i <= n; i++) {
      const it = node[t + i]!;
      if (left >= it.a) {
        left -= it.a;
        tot += it.b;
      } else {
        return Math.trunc(tot + left * it.f);
      }
    }
    return tot;
  };
  const show = (title: string, caption: string) => {
    steps.push({
      title,
      caption,
      rows: [
        {label: "重量", cells: node.slice(1).map((item) => ({text: String(item!.a), role: "idle" as const}))},
        {label: "价值", cells: node.slice(1).map((item) => ({text: String(item!.b), role: "idle" as const}))},
        {
          label: "决策",
          cells: node.slice(1).map((_, index) => ({
            text: chosen[index + 1] ? "取" : "·",
            role: chosen[index + 1] ? ("take" as const) : ("idle" as const),
          })),
        },
      ],
      bars: node.slice(1).map((item, index) => ({value: item!.b, role: chosen[index + 1] ? "take" : "idle"})),
      note: `当前最优 ans = ${ans}。物品已按性价比从高到低排序。f 是按这个顺序能装下的剩余价值上界，最后一件可以按比例估算。`,
    });
  };
  const work = (t: number, p: number, v: number) => {
    ans = Math.max(ans, v);
    show("更新答案", `走到第 ${t} 件物品前，已用价值 ${v}，剩余容量 ${p}。`);
    if (t > n) return;
    const estimate = bound(t, p);
    if (estimate + v > ans) {
      show("尝试不选", `不选第 ${t} 件时，上界 ${estimate} + 已有 ${v} > ans，这条分支还可能更好。`);
      work(t + 1, p, v);
    } else {
      show("最优性剪枝", `不选第 ${t} 件的上界 ${estimate + v} 不超过 ans = ${ans}，跳过不选分支。`);
    }
    if (node[t]!.a <= p) {
      chosen[t] = true;
      show("选取", `第 ${t} 件重量 ${node[t]!.a} 不超过剩余容量 ${p}，选它。`);
      work(t + 1, p - node[t]!.a, v + node[t]!.b);
      chosen[t] = false;
      show("回溯", `撤销第 ${t} 件。`);
    } else {
      show("可行性剪枝", `第 ${t} 件重量 ${node[t]!.a} 超过剩余容量 ${p}，不能选。`);
    }
  };
  show("排序", "按价值/重量从高到低排序，然后从第一件开始搜索。");
  work(1, capacity, 0);
  show("结束", `搜索结束，最大价值 ${ans}。`);
  return {steps, answer: ans};
}

export const MAZE = ["..#.", "#...", ".#.#", "...."];
export const ASTAR_MAZE = ["..#", "...", "#.."];
export const HEURISTIC_ITEMS: Array<[number, number]> = [
  [2, 6],
  [3, 6],
  [2, 2],
  [5, 5],
];
export const HEURISTIC_CAPACITY = 5;
