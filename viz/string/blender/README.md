# Blender 源

`build_structures.py` 按与 TypeScript 相同的坐标生成三份模型：

- `trie-caa.blend`：插入 caa、cat、car、do、dog 之后的字典树
- `ac-automaton.blend`：模式串 i、he、his、she、hers 的 Trie 和 fail 边
- `sam-abcbc.blend`：字符串 abcbc 的后缀自动机，蓝边是转移，橙边是后缀链接

在仓库根目录执行：

```bash
blender --background --python viz/string/blender/build_structures.py -- \
  --blend-dir viz/string/blender
```

脚本会在该目录写出同名 `.blend` 和 `.glb`。

Remotion 播放不读取这些文件。`src/engine/Scene3D.tsx` 用 Three.js 画同一批结点和边，没有安装 Blender 时工作室预览仍然完整。
