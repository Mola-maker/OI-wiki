# 数学 / 几何 / 杂项 / 专题可视化清单

这一轮只给有明确逐步过程的页面加了 Remotion 动画。原文没有删。每条动画都在对应目录的 `src/algo.ts` 里按该页的循环或公式跑一遍，`npm run check` 用来对已知结果。

播放：进入 `viz/math`、`viz/geometry`、`viz/misc` 或 `viz/topic`，执行 `npm install` 后 `npm run preview` 或 `npm run studio`。几何运行时只使用 Three.js。Blender 场景在 `viz/geometry/blender/`，命令见该目录的 `build_scenes.py`。

## 已完成

| 页面 | 合成 | 演的是什么 |
| --- | --- | --- |
| `docs/math/number-theory/sieve.md` | `Eratosthenes`、`LinearSieve` | 埃氏筛筛到平方根；线性筛每个合数只标记一次 |
| `docs/math/number-theory/gcd.md` | `Euclid` | `gcd(48,18)` 的带余除法 |
| `docs/math/binary-exponentiation.md` | `FastPow` | 迭代版 `FastPow(3,13)` |
| `docs/math/number-theory/crt.md` | `CRT` | 物不知数，解 `23` |
| `docs/math/number-theory/euler-totient.md` | `EulerPhi` | 试除求 `φ(12)` |
| `docs/math/number-theory/pollard-rho.md` | `PollardRho` | 页面上的 ρ 序列，以及 Floyd 的第一步 |
| `docs/math/number-theory/stern-brocot.md` | `SternBrocot` | 前三阶中位分数 |
| `docs/math/combinatorics/catalan.md` | `Catalan` | 不越过 `y=x` 的一条路径 |
| `docs/math/combinatorics/combination.md` | `Pascal` | 杨辉三角递推到 `C(5,2)` |
| `docs/math/combinatorics/inclusion-exclusion-principle.md` | `InclusionExclusion` | 三集合容斥 |
| `docs/math/numeral-sys/gray-code.md` | `GrayCode` | 镜像构造到 3 位 |
| `docs/math/poly/fft.md` | `FFT` | 8 点奇偶拆分和蝶形运算 |
| `docs/math/numerical/gauss.md` | `Gauss` | 页面上的二元一次方程组 |
| `docs/math/game-theory/impartial-game.md` | `Nim` | 石堆 `2,5,4` 的 Nim 和与一步必胜着法 |
| `docs/geometry/convex-hull.md` | `Andrew`、`Graham` | 单调链；极角扫描 |
| `docs/geometry/rotating-calipers.md` | `RotatingCalipers` | 凸包直径，不含最小矩形覆盖 |
| `docs/geometry/scanning.md` | `SweepLine` | 矩形面积并 |
| `docs/geometry/nearest-points.md` | `ClosestPair` | 按页面下标切开，再扫窄带 |
| `docs/geometry/half-plane.md` | `HalfPlane` | S&I 单调队列 |
| `docs/geometry/smallest-enclosing-circle.md` | `MinimumCircle` | 页面示例四点的 Welzl 循环 |
| `docs/geometry/triangulation.md` | `Delaunay` | 左右各三点的一次合并 |
| `docs/geometry/pick.md` | `Pick` | 一个整点梯形的 `i`、`b`、面积 |
| `docs/geometry/3d.md` | `Plane` | 点法式与一般式 |
| `docs/misc/josephus.md` | `Josephus` | `n=8,k=3` 的环形删除 |
| `docs/misc/two-pointer.md` | `TwoPointers` | 例题 1 的乘积窗口 |
| `docs/misc/mo-algo.md` | `MoAlgorithm` | 分块排序后移动区间和 |
| `docs/misc/cdq-divide.md` | `CDQ` | 四个点的一层三维偏序 |
| `docs/misc/main-element.md` | `Majority` | Boyer–Moore |
| `docs/misc/hill-climbing.md` | `HillClimbing` | 只接受更优邻居，停在局部最低 |
| `docs/misc/simulated-annealing.md` | `SimulatedAnnealing` | 按 `e^{-ΔE/T}` 接受更差跳动 |
| `docs/topic/rmq.md` | `FourRussian` | 分块 RMQ 的一次询问 |
| `docs/topic/bracket.md` | `BracketMatch` | 合法串与一个失配串 |
| `docs/topic/segment-tree-offline.md` | `SegmentTreeDivide` | 四个时刻上的合并与撤销 |
| `docs/topic/dsu-app.md` | `DsuConnectivity` | 小节 A 的连通贡献 |

## 还没做，适合沿用同一步进模式

这些页面写了可以逐步演示的过程，这一轮没有画：

- 数论：`bezouts`（扩展欧几里得）、`inverse`、`congruence-equation`、`continued-fraction`、`discrete-logarithm`、`lucas`、`min-25`、`mobius`（含筛法页里求欧拉函数、莫比乌斯、约数个数与约数和的后半）、`pell-equation`、`prime` 的素性测试、`primitive-root`、`sqrt-decomposition`、`powerful-number`、`prime-counting`、`dirichlet` 卷积的具体计算、`euclidean`（类欧几里得，不是 gcd 那一页）
- 组合：`fibonacci`、`stirling`、`bell`、`derangement`、`partition`、`polya`、`eulerian`
- 多项式：`ntt`、`fwt`、`newton`、`multipoint-eval-interpolation`、`shift`、`czt`
- 数值：`interp`、`newton`、`integral`
- 线性代数与优化：`determinant`、`matrix` 的消元、`simplex`、`linear-programming`、`berlekamp-massey`
- 其他数学：`young-tableau`、`permutation` 的生成、`gray` 以外的 `balanced-ternary`、`schreier-sims`
- 几何：`rotating-calipers` 的最小矩形覆盖、`scanning` 的二维数点、`nearest-points` 的非分治与期望线性做法、`random-incremental`、`inverse`（反演）、`2d` 里的线段相交与点定位、`triangulation` 的更一般点集、`distance`
- 杂项：`mo-algo` 的奇偶优化与树上、带修改、回滚莫队，`cdq` 的另外两类，`two-pointer` 的子序列匹配与有序两数之和，`josephus` 的对数算法，`odt`、`parallel-binsearch`、`frac-programming`、`garsia-wachs`、`expression`、`fsm`、`15-puzzle`、`kahan-summation`、`discrete`
- 专题：`rmq` 的加减 1RMQ 与笛卡尔树，`dsu-app` 的 B 到 G，`bracket` 的字典序后继，`segment-tree-offline` 的二分图例题

## 这次跳过

目录页、定义和综述，没有单独的逐步过程，所以没有加动画：

- `docs/math/index.md`，`docs/geometry/index.md`，`docs/misc/index.md`
- 代数与概率的概念页：`algebra/*`，`probability/*`，`boolean-algebra`，`order-theory`，`matroid`，`complex`，`coordinate`，`bit`，`binary-set`，`bignum`
- 博弈论里除 Nim 和以外的 `intro`、`partizan-game`、`zero-sum-game`，以及公平游戏页后半的具体游戏
- 多项式的生成函数综述：`poly/intro`、`ogf`、`egf`、`fundamental`、`symbolic-method`、`elementary-func`、`comp-rev`、`lagrange-inversion`、`linear-recurrence`
- 数论概念页：`basic`、`prime` 的定义部分、`mod-arithmetic`、`fermat`、`factorial`、`quadratic`、`residue`、`quad-residue`、`lift-the-exponent`、`hyperbola`、`linear-equation`、`zhou`
- 线性代数概念页：`linear-algebra` 下除了可以单独做消元演示的页面
- 进制介绍：`numeral-sys/intro`、`base`
- 组合里偏叙述的 `drawer-principle`、`bernoulli`、`entringer`、`vandermonde-convolution`、`graph-enumeration`
- 杂项里的 `index`、`endianness`、`space-optimization`、`random`、`rand-technique`、`offline`、`cc-basic`、`hoverline`、`job-order`、`mo-algo-intro`
- 几何 `3d.md` 里除平面一般式以外的夹角与体积，还没有单独的合成

下一批只要照 README 里的四步加：写步骤、画当前步、注册合成、在页面上加注记。
