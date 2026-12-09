"""Trie / AC 自动机 / 后缀自动机的 Blender 源。

布局与 TypeScript 一致：

- 字典树、AC 自动机使用 src/algorithms/layout.ts 的 layoutTrie
- 后缀自动机使用 src/algorithms/sam.ts 的 samPosition

Remotion 不读取导出的 glTF。Three.js 在播放时自己画这些结点。

blender --background --python viz/string/blender/build_structures.py -- \
  --blend-dir viz/string/blender
"""

import sys
from collections import deque

import bpy
from mathutils import Vector


def argument(name: str, default: str) -> str:
    if "--" not in sys.argv or name not in sys.argv:
        return default
    return sys.argv[sys.argv.index(name) + 1]


def layout_trie(nodes: list[tuple[str, str | None]]) -> dict[str, tuple[float, float, float]]:
    children: dict[str, list[str]] = {}
    ids = {node_id for node_id, _parent in nodes}
    root = nodes[0][0] if nodes else "0"
    for node_id, parent in nodes:
        if parent is None or parent not in ids:
            root = node_id
            continue
        children.setdefault(parent, []).append(node_id)
    depth: dict[str, int] = {}
    x_of: dict[str, float] = {}
    gap = 2.25
    cursor = 0

    def walk(node_id: str, level: int) -> None:
        nonlocal cursor
        depth[node_id] = level
        kids = children.get(node_id, [])
        if not kids:
            x_of[node_id] = cursor * gap
            cursor += 1
            return
        for kid in kids:
            walk(kid, level + 1)
        x_of[node_id] = (x_of[kids[0]] + x_of[kids[-1]]) / 2

    if nodes:
        walk(root, 0)
    placed = list(x_of.values())
    mid = 0.0 if not placed else (min(placed) + max(placed)) / 2
    return {
        node_id: ((x_of.get(node_id, 0.0) - mid), 2.2 - depth.get(node_id, 0) * 1.62, 0.0)
        for node_id, _parent in nodes
    }


def sam_position(node_id: int, length: int) -> tuple[float, float, float]:
    return ((node_id - 3.5) * 2.15, length * 1.5, 0.0)


def material(name: str, color: tuple[float, float, float, float]) -> bpy.types.Material:
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    node = mat.node_tree.nodes.get("Principled BSDF")
    if node is not None:
        node.inputs["Base Color"].default_value = color
    return mat


def sphere(name: str, location: tuple[float, float, float], color: tuple[float, float, float, float]) -> None:
    bpy.ops.mesh.primitive_uv_sphere_add(radius=0.18, location=location, segments=24, ring_count=12)
    obj = bpy.context.active_object
    obj.name = name
    obj.data.materials.append(material(name + "_mat", color))


def cylinder(name: str, start: tuple[float, float, float], end: tuple[float, float, float], color: tuple[float, float, float, float], radius: float) -> None:
    a = Vector(start)
    b = Vector(end)
    diff = b - a
    if diff.length < 1e-6:
        return
    bpy.ops.mesh.primitive_cylinder_add(radius=radius, depth=diff.length, location=(a + b) / 2)
    obj = bpy.context.active_object
    obj.name = name
    obj.rotation_mode = "QUATERNION"
    obj.rotation_quaternion = diff.normalized().to_track_quat("Z", "Y")
    obj.data.materials.append(material(name + "_mat", color))


def reset() -> None:
    bpy.ops.wm.read_factory_settings(use_empty=True)


def save(blend: str, gltf: str) -> None:
    bpy.ops.wm.save_as_mainfile(filepath=blend)
    bpy.ops.export_scene.gltf(filepath=gltf, export_format="GLB")


def build_trie(words: list[str]) -> tuple[list[dict], list[dict[str, int]]]:
    nodes = [{"id": 0, "parent": -1, "ch": "", "depth": 0, "text": ""}]
    trie: list[dict[str, int]] = [{}]
    for word in words:
        cursor = 0
        built = ""
        for ch in word:
            built += ch
            if ch not in trie[cursor]:
                node_id = len(nodes)
                nodes.append(
                    {
                        "id": node_id,
                        "parent": cursor,
                        "ch": ch,
                        "depth": nodes[cursor]["depth"] + 1,
                        "text": built,
                    }
                )
                trie[cursor][ch] = node_id
                trie.append({})
                cursor = node_id
            else:
                cursor = trie[cursor][ch]
    return nodes, trie


def export_trie(directory: str) -> None:
    words = ["caa", "cat", "car", "do", "dog"]
    nodes, _trie = build_trie(words)
    pos = layout_trie([(str(node["id"]), None if node["parent"] < 0 else str(node["parent"])) for node in nodes])
    reset()
    for node in nodes:
        sphere(f"trie_{node['id']}_{node['text'] or 'root'}", pos[str(node["id"])], (0.15, 0.39, 0.92, 1.0))
    for node in nodes:
        if node["parent"] >= 0:
            cylinder(
                f"trie_edge_{node['id']}",
                pos[str(node["parent"])],
                pos[str(node["id"])],
                (0.58, 0.64, 0.72, 1.0),
                0.045,
            )
    save(f"{directory}/trie-caa.blend", f"{directory}/trie-caa.glb")


def export_ac(directory: str) -> None:
    words = ["i", "he", "his", "she", "hers"]
    nodes, trie = build_trie(words)
    alphabet = sorted(set("".join(words)))
    fail = [0] * len(nodes)
    trans = [dict(row) for row in trie]
    queue: deque[int] = deque()
    for ch in alphabet:
        if ch in trans[0]:
            queue.append(trans[0][ch])
    while queue:
        node = queue.popleft()
        for ch in alphabet:
            if ch in trie[node]:
                son = trie[node][ch]
                fail[son] = trans[fail[node]].get(ch, 0)
                queue.append(son)
            else:
                trans[node][ch] = trans[fail[node]].get(ch, 0)
    pos = layout_trie([(str(node["id"]), None if node["parent"] < 0 else str(node["parent"])) for node in nodes])
    reset()
    for node in nodes:
        sphere(f"ac_{node['id']}_{node['text'] or 'root'}", pos[str(node["id"])], (0.15, 0.39, 0.92, 1.0))
    for node in nodes:
        if node["parent"] < 0:
            continue
        cylinder(
            f"ac_trie_{node['id']}",
            pos[str(node["parent"])],
            pos[str(node["id"])],
            (0.58, 0.64, 0.72, 1.0),
            0.045,
        )
        if fail[node["id"]] != 0:
            cylinder(
                f"ac_fail_{node['id']}",
                pos[str(node["id"])],
                pos[str(fail[node["id"]])],
                (0.98, 0.57, 0.24, 1.0),
                0.03,
            )
    save(f"{directory}/ac-automaton.blend", f"{directory}/ac-automaton.glb")


def export_sam(directory: str) -> None:
    class State:
        def __init__(self) -> None:
            self.length = 0
            self.link = -1
            self.nxt: dict[str, int] = {}

    states = [State()]
    last = 0
    for ch in "abcbc":
        cur = len(states)
        states.append(State())
        states[cur].length = states[last].length + 1
        parent = last
        while parent != -1 and ch not in states[parent].nxt:
            states[parent].nxt[ch] = cur
            parent = states[parent].link
        if parent == -1:
            states[cur].link = 0
        else:
            q = states[parent].nxt[ch]
            if states[parent].length + 1 == states[q].length:
                states[cur].link = q
            else:
                clone = len(states)
                states.append(State())
                states[clone].length = states[parent].length + 1
                states[clone].nxt = dict(states[q].nxt)
                states[clone].link = states[q].link
                while parent != -1 and states[parent].nxt.get(ch) == q:
                    states[parent].nxt[ch] = clone
                    parent = states[parent].link
                states[q].link = states[cur].link = clone
        last = cur
    reset()
    for index, state in enumerate(states):
        sphere(f"sam_{index}_len{state.length}", sam_position(index, state.length), (0.49, 0.23, 0.93, 1.0))
    for index, state in enumerate(states):
        for ch, target in state.nxt.items():
            cylinder(
                f"sam_trans_{index}_{ch}_{target}",
                sam_position(index, state.length),
                sam_position(target, states[target].length),
                (0.22, 0.74, 0.97, 1.0),
                0.04,
            )
        if state.link >= 0:
            cylinder(
                f"sam_link_{index}",
                sam_position(index, state.length),
                sam_position(state.link, states[state.link].length),
                (0.98, 0.57, 0.24, 1.0),
                0.03,
            )
    save(f"{directory}/sam-abcbc.blend", f"{directory}/sam-abcbc.glb")


def main() -> None:
    directory = argument("--blend-dir", "viz/string/blender")
    export_trie(directory)
    export_ac(directory)
    export_sam(directory)


if __name__ == "__main__":
    main()
