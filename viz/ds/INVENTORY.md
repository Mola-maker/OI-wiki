# docs/ds 过程动画清单

合成都在 `viz/ds`，只读 `docs/ds` 里已经写明的过程．海报在 `docs/ds/images/viz/<合成 id>.png`．

## 本 PR 已做

| 页面 | 合成 | 对照的过程 |
| --- | --- | --- |
| `stack.md` | `DsStack` | `st[++*st] = x` 与 `--*st`；正文那组 push/pop 为什么不是 FIFO；栈里同时有多个元素时后进先出 |
| `queue.md` | `DsQueue` | `q[++qr] = x`、`ql++`，出队后旧值还在数组里 |
| `queue.md` | `DsQueueTwoStack` | F 为队尾栈，S 为空时把 F 倒进 S 再弹出 |
| `queue.md` | `DsCircularQueue` | 后继下标 `(x + 1) % SIZE`，从末尾绕回 0 |
| `queue.md` | `DsDeque` | 同一对 `ql`、`qr`：队尾 `++qr`，队首 `--ql`，两端删除 |
| `linked-list.md` | `DsLinkedList` | 先 `node->next = p->next` 再 `p->next = node`；删除时用后继覆盖 `p` 再 `delete t` |
| `binary-heap.md` | `DsBinaryHeap` | 大根堆 `up` / `down`，插入 3、7、1、8、5 后删除堆顶 |
| `binary-heap.md` | `DsBinaryHeapBuild` | `for (i = n/2; i >= 1; i--) down(i)`，序列 1 3 2 8 5 4 7 |
| `heap.md` | （链到二叉堆） | 这一页是分类表，过程在 `binary-heap.md` |
| `dsu.md` | `DsDsu` | 朴素 `pa[find(x)] = find(y)` 拉成链，再路径压缩；按 `size` 合并，`find` 带压缩 |
| `fenwick.md` | `DsFenwick` | `lowbit`，示例 `a=(5,1,4)` 建树；`n=8` 时 `getsum(7)`、`getsum(7)-getsum(3)`、`add(3,2)` |
| `seg.md` | `DsSegmentTree` | 数组 `[4,1,3,2,5]`，查询 `[2,4]`，区间 `[2,5]` 加 2，再查询 `[4,4]` 时下传懒标记 |
| `sparse-table.md` | `DsSparseTable` | `f(i,j)=max(f(i,j-1),f(i+2^{j-1},j-1))`，询问 `[2,7]` 用两段重叠覆盖 |
| `bst.md` | `DsBst` | 插入 5 3 8 1 4 7、搜索 4、左链最小值、重复键 `count++`、中序 |
| `monotonic-stack.md` | `DsMonotonicStack` | 自顶向下 `{0,11,45,81}` 插入 14，弹出 `top < x` 的元素 |
| `monotonic-queue.md` | `DsMonotonicQueue` | `1 3 -1 -3 5 3 6 7`，`k=3`，与参考代码 `getmin` 同一比较和出窗顺序 |
| `treap.md` | `DsTreap` | 页内左旋图（A/B/C/D/E）；插入时子结点 `rank` 更小则旋转 |
| `splay.md` | `DsSplay` | `splay-1.cpp` 的 `rotate` / `splay`：插入 2、1、3，以及一次 zig-zag |

## 还没做

这些页仍然只有原文．下一条沿 `README.md` 的步骤加即可．

- 并查集复杂度证明 `dsu-complexity.md`（势能，不是操作过程）
- 堆：`pairing-heap.md`、`leftist-tree.md`
- 分块：`decompose.md`、`block-array.md`、`block-list.md`、`tree-decompose.md`、`sqrt-tree.md`
- 线段树扩展：`seg-merge-split.md`、`li-chao-tree.md`、`cat-tree.md`、`seg-beats.md`、`kinetic-tournament-tree.md`、`dividing.md`
- 平衡树其余：`wblt.md`、`sgt.md`、`cartesian-tree.md`、`sbt.md`、`avl.md`、`rbtree.md`、`llrbt.md`、`aa-tree.md`
- Treap 的无旋分裂 / 合并、Splay 的按排名访问、合并、删除
- BST 的删除、排名
- `hash.md`、`skiplist.md`
- 可持久化：`persistent.md`、`persistent-seg.md`、`persistent-block-array.md`、`persistent-balanced.md`、`persistent-trie.md`、`persistent-heap.md`
- 嵌套：`seg-in-seg.md`、`seg-in-balanced.md`、`balanced-in-seg.md`、`seg-in-bit.md`、`bit-in-block-array.md`
- 树结构：`kdt.md`、`lct.md`、`global-bst.md`、`ett.md`、`top-tree.md`
- `divide-combine.md`、`pq-tree.md`、`finger-tree.md`、`huffman-tree.md`
- 树状数组后半：区间加、二维、权值、`Θ(n)` 建树
- 链表的双向与循环、异或链表
