import { layoutBinary, type Bin } from '../layout';
import { step, type VizSpec } from '../types';

/**
 * docs/ds/splay.md and docs/ds/code/splay/splay-1.cpp
 * rotate(x): y = fa[x], z = fa[y], r = dir(x)
 *   ch[y][r] = ch[x][!r]; ch[x][!r] = y; if (z) ch[z][dir(y)] = x;
 *   fix the three parent pointers; push_up(y); push_up(x);
 * splay(z, x):
 *   for (; fa[x] != fa[z]; rotate(x))
 *     if (fa[y] != w) rotate(dir(x) == dir(y) ? y : x);
 * zig: parent is the root, only rotate(x).
 * zig-zig: same side, rotate parent first, then rotate x.
 * zig-zag: opposite sides, rotate x twice.
 * insert walks like a BST, then splays the node to the root.
 */

type Sp = {
  fa: number[];
  ch: number[][];
  sz: number[];
  val: number[];
};

const N = 16;

function blank(): Sp {
  return {
    fa: Array(N).fill(0),
    ch: Array.from({ length: N }, () => [0, 0]),
    sz: Array(N).fill(0),
    val: Array(N).fill(0),
  };
}

function dir(sp: Sp, x: number): number {
  return x === sp.ch[sp.fa[x]][1] ? 1 : 0;
}

function pushUp(sp: Sp, x: number) {
  if (!x) return;
  sp.sz[x] = 1 + sp.sz[sp.ch[x][0]] + sp.sz[sp.ch[x][1]];
}

export function splayRotate(sp: Sp, x: number) {
  const y = sp.fa[x];
  const z = sp.fa[y];
  const r = dir(sp, x);
  const other = r ^ 1;
  sp.ch[y][r] = sp.ch[x][other];
  sp.ch[x][other] = y;
  if (z) sp.ch[z][dir(sp, y)] = x;
  if (sp.ch[y][r]) sp.fa[sp.ch[y][r]] = y;
  sp.fa[y] = x;
  sp.fa[x] = z;
  pushUp(sp, y);
  pushUp(sp, x);
}

function link(sp: Sp, parent: number, child: number, side: 0 | 1) {
  sp.ch[parent][side] = child;
  sp.fa[child] = parent;
}

function recompute(sp: Sp, x: number): number {
  if (!x) return 0;
  sp.sz[x] = 1 + recompute(sp, sp.ch[x][0]) + recompute(sp, sp.ch[x][1]);
  return sp.sz[x];
}

export function splayInorder(sp: Sp, x: number, out: number[] = []): number[] {
  if (!x) return out;
  splayInorder(sp, sp.ch[x][0], out);
  out.push(sp.val[x]);
  splayInorder(sp, sp.ch[x][1], out);
  return out;
}

function toBin(sp: Sp, x: number, hot: number): Bin | null {
  if (!x) return null;
  return {
    id: `s${x}`,
    label: String(sp.val[x]),
    sub: `sz=${sp.sz[x]}`,
    role: x === hot ? 'focus' : 'normal',
    left: toBin(sp, sp.ch[x][0], hot),
    right: toBin(sp, sp.ch[x][1], hot),
  };
}

type Root = { rt: number };

function snapshot(sp: Sp, root: number, hot: number, title: string, body: string, code: string, frames = 90) {
  const picture = layoutBinary(toBin(sp, root, hot));
  return step({ title, body, code, frames, nodes: picture.nodes, edges: picture.edges });
}

function splay(sp: Sp, box: Root, x: number, steps: ReturnType<typeof step>[], label: string) {
  const w = sp.fa[box.rt];
  let y = sp.fa[x];
  while (y !== w) {
    if (sp.fa[y] !== w) {
      const same = dir(sp, x) === dir(sp, y);
      const target = same ? y : x;
      splayRotate(sp, target);
      steps.push(
        snapshot(
          sp,
          findShownRoot(sp, x),
          target,
          same ? `${label}：zig-zig 先转父亲` : `${label}：zig-zag 先转 x`,
          same
            ? `dir(x) 和 dir(y) 相同，循环体里先 rotate(y=${y})．`
            : `dir(x) 和 dir(y) 相反，循环体里先 rotate(x=${x})．`,
          'rotate(dir(x) == dir(y) ? y : x);',
        ),
      );
    }
    const zig = sp.fa[sp.fa[x]] === w || sp.fa[x] === w;
    splayRotate(sp, x);
    box.rt = sp.fa[x] === w ? x : box.rt;
    steps.push(
      snapshot(
        sp,
        xIsRoot(sp, x) ? x : box.rt,
        x,
        zig && sp.fa[x] === w && steps.length > 0 ? `${label}：rotate(x)` : `${label}：再 rotate(x)`,
        sp.fa[x] === w
          ? `x = ${sp.val[x]} 已经接到根上．splay 结束时 rt 改成 x．`
          : '循环步进固定再 rotate(x) 一次，zig-zag 就是连转两次 x．',
        'rotate(x);',
      ),
    );
    if (sp.fa[x] === w) box.rt = x;
    y = sp.fa[x];
  }
  box.rt = x;
}

function xIsRoot(sp: Sp, x: number): boolean {
  return sp.fa[x] === 0;
}

function findShownRoot(sp: Sp, x: number): number {
  let cursor = x;
  while (sp.fa[cursor]) cursor = sp.fa[cursor];
  return cursor;
}

function spawn(sp: Sp, value: number) {
  sp.val[value] = value;
  sp.sz[value] = 1;
  sp.ch[value][0] = 0;
  sp.ch[value][1] = 0;
  sp.fa[value] = 0;
}

export function splayInsert(sp: Sp, box: Root, value: number, steps?: ReturnType<typeof step>[]) {
  let x = box.rt;
  let y = 0;
  while (x && sp.val[x] !== value) {
    y = x;
    x = sp.ch[x][value > sp.val[x] ? 1 : 0];
  }
  if (!x) {
    spawn(sp, value);
    x = value;
    sp.fa[x] = y;
    if (y) sp.ch[y][value > sp.val[y] ? 1 : 0] = x;
  }
  if (steps) {
    steps.push(
      snapshot(
        sp,
        findShownRoot(sp, x),
        x,
        `插入 ${value}`,
        y ? `${value} 按二叉搜索树挂到 ${sp.val[y]} 下面，然后 splay 到根．` : `${value} 是第一棵树的根．`,
        'splay(rt, x);',
      ),
    );
  }
  if (steps) splay(sp, box, x, steps, `splay ${value}`);
  else {
    const w = sp.fa[box.rt];
    let parent = sp.fa[x];
    while (parent !== w) {
      if (sp.fa[parent] !== w) splayRotate(sp, dir(sp, x) === dir(sp, parent) ? parent : x);
      splayRotate(sp, x);
      parent = sp.fa[x];
    }
    box.rt = x;
  }
}

function handmadeZag(): { sp: Sp; root: number } {
  const sp = blank();
  for (const value of [2, 3, 4]) spawn(sp, value);
  link(sp, 4, 2, 0);
  link(sp, 2, 3, 1);
  recompute(sp, 4);
  return { sp, root: 4 };
}

function build() {
  const sp = blank();
  const box: Root = { rt: 0 };
  const steps: ReturnType<typeof step>[] = [];
  splayInsert(sp, box, 2, steps);
  splayInsert(sp, box, 1, steps);
  splayInsert(sp, box, 3, steps);
  const afterInsert = { root: box.rt, inorder: splayInorder(sp, box.rt) };

  const zag = handmadeZag();
  const zagBox: Root = { rt: zag.root };
  steps.push(
    snapshot(
      zag.sp,
      zag.root,
      3,
      'zig-zag 的起点',
      '3 在 2 的右侧，2 在 4 的左侧，两边方向相反．把 3 伸展到根．',
      'dir(x) != dir(y)',
      100,
    ),
  );
  splay(zag.sp, zagBox, 3, steps, '伸展 3');
  return {
    steps,
    afterInsert,
    zagRoot: zagBox.rt,
    zagInorder: splayInorder(zag.sp, zagBox.rt),
  };
}

const demo = build();

export const splaySpec: VizSpec = {
  id: 'DsSplay',
  title: 'Splay',
  doc: 'docs/ds/splay.md',
  section: '旋转与伸展',
  posterStep: 4,
  steps: demo.steps,
};

export const splayTrace = {
  insertRoot: demo.afterInsert.root,
  insertInorder: demo.afterInsert.inorder,
  zagRoot: demo.zagRoot,
  zagInorder: demo.zagInorder,
};
