# 共享可视化栈

给 `viz/basic`、`viz/search` 以及以后的章节用。播放器不在这里启动，入口是 [`../README.md`](../README.md)。

## 约定

- 算法轨迹是纯函数，返回一步一帧的数据，不要在轨迹里调用 Remotion。
- 下标与对应词条的伪代码或参考实现一致。页面写从 1 开始，`indexBase` 就设为 1。
- 一个合成只演示该页写明的过程。优化变体另开合成，并在标题里写出来。
- 三维网格从 `public/assets` 的 glTF 读取。Blender 脚本见 `blender/`。

## 组件

| 组件 | 用途 |
| --- | --- |
| `components/films.tsx` 的 `ArrayFilm` | 一排数值柱 |
| `RowsFilm` | 多行表格，可选柱 |
| `GridFilm` | 迷宫、棋盘 |
| `TreeFilm` | 递归树、对弈树 |

`frames.ts` 里的 `HOLD` 是每步停留的帧数。步数很多时，章节里的 `pace()` 会把停留缩短，时长和 `stepIndex` 必须用同一个 `hold`。

## Blender

说明和命令在 `blender/export.sh`。没有 Blender 时运行 `node blender/write-gltf.mjs`，Three.js 仍能加载 `public/assets`。
