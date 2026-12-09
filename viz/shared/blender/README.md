# Blender CLI

这些脚本在无界面环境下生成网格，再交给 Three.js。

| 文件 | 作用 |
| --- | --- |
| `create_primitives.py` | 立方体 Bar、扁平 Cell、半径 0.5 的八面体 Token，写入 `primitives.blend` 并导出 glTF |
| `export_gltf.py` | 把已经打开的 `.blend` 里的网格导出成 glTF |
| `../basic/blender/array_stage.py` | 八根排序柱的舞台，`array-stage.blend` |
| `../search/blender/grid_stage.py` | 4×4 格子舞台，`grid-stage.blend` |
| `write-gltf.mjs` | 不启动 Blender，写出同样尺寸的 glTF |
| `inline-gltf.mjs` | Blender 4.2 没有 `GLTF_EMBEDDED`，把 `.bin` 折进 data URI |
| `export.sh` | 上面几步串起来。找不到 `blender` 时直接退出并打印命令 |

Bar 在 Blender 里是边长 1 的立方体。Cell 在导出成 Y 轴向上之前，高度是 0.22。Token 是六个顶点的八面体。Remotion 按这个比例缩放，不在运行时调用 Blender。
