import { step, type VizEdge, type VizNode, type VizSpec, type VizStep } from '../types';

/**
 * docs/ds/linked-list.md
 * Singly linked insert after p:
 *   node->next = p->next; then p->next = node.
 * The page's delete overwrites p with p->next, then unlinks that successor:
 *   p->value = p->next->value; t = p->next; p->next = p->next->next; delete t.
 */

type LNode = { id: string; value: string; next: string | null };

function place(list: LNode[], extra: LNode | null, yExtra: number): Map<string, { x: number; y: number }> {
  const pos = new Map<string, { x: number; y: number }>();
  const gap = 2.1;
  const origin = -((list.length - 1) * gap) / 2;
  list.forEach((node, index) => pos.set(node.id, { x: origin + index * gap, y: 0 }));
  if (extra) {
    const host = list.find((node) => node.id === extra.id);
    if (!host) pos.set(extra.id, { x: 0.9, y: yExtra });
  }
  return pos;
}

function draw(
  list: LNode[],
  edges: { from: string; to: string }[],
  hot: string | null,
  extra: LNode | null = null,
  yExtra = 1.7,
): { nodes: VizNode[]; edges: VizEdge[] } {
  const pos = place(list, extra, yExtra);
  const all = extra && !list.some((node) => node.id === extra.id) ? [...list, extra] : list;
  return {
    nodes: all.map((node) => {
      const p = pos.get(node.id)!;
      return {
        id: node.id,
        x: p.x,
        y: p.y,
        label: node.value,
        sub: node.id,
        role: node.id === hot ? 'focus' : node.id === extra?.id ? 'new' : 'normal',
        shape: 'node' as const,
      };
    }),
    edges: edges.map((edge) => ({ ...edge, role: 'normal' as const })),
  };
}

function chain(values: { id: string; value: string }[]): { list: LNode[]; edges: { from: string; to: string }[] } {
  const list = values.map((item, index) => ({
    id: item.id,
    value: item.value,
    next: index + 1 < values.length ? values[index + 1].id : null,
  }));
  const edges = list.filter((node) => node.next).map((node) => ({ from: node.id, to: node.next as string }));
  return { list, edges };
}

function build() {
  const steps: VizStep[] = [];
  const a = { id: 'a', value: '10' };
  const b = { id: 'b', value: '20' };
  const c = { id: 'c', value: '30' };
  const d = { id: 'd', value: '40' };
  let picture = chain([a, b, d]);
  const snap = (
    title: string,
    body: string,
    code: string,
    hot: string | null,
    edges = picture.edges,
    list = picture.list,
    extra: LNode | null = null,
    frames = 92,
  ) => {
    const drawn = draw(list, edges, hot, extra);
    steps.push(step({ title, body, code, frames, nodes: drawn.nodes, edges: drawn.edges }));
  };

  snap('单向链表', '结点 a、b、d 串成 10 → 20 → 40．p 指向 b，准备在它后面插入 30．', 'Node *p = b;', 'b');
  const fresh = { id: 'c', value: '30', next: null };
  snap(
    '新建 node',
    '先分配结点，值是 30，next 还是空．此时如果先改 p->next，原来的 40 会丢．',
    'node->value = 30;',
    'c',
    picture.edges,
    picture.list,
    fresh,
  );
  snap(
    'node->next = p->next',
    '先让新结点指向 p 原来的后继 d．旧链 b → d 还在，所以 40 不会丢．',
    'node->next = p->next;',
    'c',
    [...picture.edges, { from: 'c', to: 'd' }],
    picture.list,
    fresh,
    110,
  );
  picture = chain([a, b, c, d]);
  snap('p->next = node', '再把 b 的 next 改到 30．顺序和正文一致：先接后继，再改前驱．', 'p->next = node;', 'b', picture.edges, picture.list);

  const del = chain([
    { id: 'a', value: '10' },
    { id: 'b', value: '20' },
    { id: 'c', value: '30' },
    { id: 'd', value: '40' },
  ]);
  snap(
    '删除结点 p',
    '换一条 10 → 20 → 30 → 40．正文的删除不是直接摘掉 p，而是用后继覆盖 p．p 现在是值为 20 的结点．',
    'void deleteNode(Node *p)',
    'b',
    del.edges,
    del.list,
    null,
    100,
  );
  const covered = chain([
    { id: 'a', value: '10' },
    { id: 'b', value: '30' },
    { id: 'c', value: '30' },
    { id: 'd', value: '40' },
  ]);
  snap(
    'p->value = p->next->value',
    'b 的地址还在，值被写成后继的 30．现在看起来有两个 30．',
    'p->value = p->next->value;',
    'b',
    covered.edges,
    covered.list,
  );
  snap(
    '摘掉原来的后继',
    't 记下原来的 p->next，然后 p->next 改到下下个结点 d．t 指向那个即将删除的结点．',
    't = p->next; p->next = p->next->next;',
    'c',
    [
      { from: 'a', to: 'b' },
      { from: 'b', to: 'd' },
    ],
    covered.list,
    null,
    110,
  );
  const done = chain([
    { id: 'a', value: '10' },
    { id: 'b', value: '30' },
    { id: 'd', value: '40' },
  ]);
  snap('delete t', '删掉的是原来的后继地址．b 名存实亡：地址还是 p，数据已经是 30．', 'delete t;', 'b', done.edges, done.list, null, 100);
  return steps;
}

export const linkedListSpec: VizSpec = {
  id: 'DsLinkedList',
  title: '链表插入与删除',
  doc: 'docs/ds/linked-list.md',
  section: '单向链表的插入和删除',
  posterStep: 2,
  steps: build(),
};
