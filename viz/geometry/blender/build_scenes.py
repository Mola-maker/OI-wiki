"""Build Blender sources for the geometry constructions.

Run from anywhere:

    blender --background --python viz/geometry/blender/build_scenes.py

Writes convex-hull.blend, rotating-calipers.blend, sweep-rectangles.blend
and plane-normal.blend next to this script, plus a .glb export of each.
The Remotion player does not read these files. Three.js draws the same
constructions at runtime.
"""

import os

import bpy
from mathutils import Vector

OUT = os.path.dirname(os.path.abspath(__file__))

HULL_POINTS = [
    ("A", 0.0, 0.0),
    ("B", 1.0, 2.4),
    ("C", 2.0, 1.0),
    ("D", 3.3, 3.2),
    ("E", 4.2, 1.3),
    ("F", 5.4, 2.5),
    ("G", 6.6, 0.2),
    ("H", 3.0, 0.7),
    ("I", 2.4, 2.2),
]

RECTS = [
    ("A", 0.0, 0.0, 4.0, 3.0, (0.49, 0.71, 1.0, 0.45)),
    ("B", 2.0, 1.0, 6.0, 4.0, (0.94, 0.76, 0.42, 0.45)),
    ("C", 3.0, 2.0, 5.0, 5.0, (0.24, 0.81, 0.56, 0.45)),
]


def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene
    scene.render.engine = "BLENDER_EEVEE"
    world = bpy.data.worlds.new("World")
    scene.world = world
    world.use_nodes = True
    bg = world.node_tree.nodes["Background"]
    bg.inputs[0].default_value = (0.07, 0.08, 0.11, 1)
    bg.inputs[1].default_value = 0.4


def material(name, rgba):
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    bsdf = mat.node_tree.nodes.get("Principled BSDF")
    color = rgba if len(rgba) == 4 else (*rgba, 1)
    bsdf.inputs["Base Color"].default_value = color
    bsdf.inputs["Alpha"].default_value = color[3]
    if color[3] < 1:
        mat.blend_method = "BLEND"
    return mat


def assign(obj, mat):
    obj.data.materials.append(mat)


def sphere(loc, radius, name, color):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=radius, location=loc, segments=24, ring_count=12)
    obj = bpy.context.active_object
    obj.name = name
    assign(obj, material(name + "_mat", color))
    return obj


def rod(p1, p2, radius, name, color):
    a = Vector(p1)
    b = Vector(p2)
    diff = b - a
    if diff.length < 1e-8:
        return None
    bpy.ops.mesh.primitive_cylinder_add(radius=radius, depth=diff.length, location=(a + b) / 2)
    obj = bpy.context.active_object
    obj.name = name
    obj.rotation_mode = "QUATERNION"
    obj.rotation_quaternion = diff.to_track_quat("Z", "Y")
    assign(obj, material(name + "_mat", color))
    return obj


def look_at(obj, target):
    direction = Vector(target) - obj.location
    obj.rotation_euler = direction.to_track_quat("-Z", "Y").to_euler()


def stage(target, distance=12):
    bpy.ops.object.light_add(type="SUN", location=(6, -8, 10))
    bpy.context.active_object.data.energy = 4
    bpy.ops.object.camera_add(location=(target[0] + distance * 0.55, target[1] - distance * 0.75, distance * 0.5))
    cam = bpy.context.active_object
    look_at(cam, target)
    bpy.context.scene.camera = cam


def save(name):
    blend = os.path.join(OUT, name + ".blend")
    bpy.ops.wm.save_as_mainfile(filepath=blend)
    try:
        bpy.ops.export_scene.gltf(filepath=os.path.join(OUT, name + ".glb"), export_format="GLB")
    except Exception as exc:  # pragma: no cover - export is optional next to the .blend
        print("glb export skipped:", exc)
    print("wrote", blend)


def andrew(points):
    ordered = sorted(points, key=lambda p: (p[1], p[2]))

    def cross(o, a, b):
        return (a[1] - o[1]) * (b[2] - o[2]) - (a[2] - o[2]) * (b[1] - o[1])

    def chain(seq):
        stack = []
        for point in seq:
            while len(stack) >= 2 and cross(stack[-2], stack[-1], point) <= 0:
                stack.pop()
            stack.append(point)
        return stack

    lower = chain(ordered)
    upper = chain(list(reversed(ordered)))
    return lower[:-1] + upper[:-1]


def area2(a, b, c):
    return abs((b[0] - a[0]) * (c[1] - b[1]) - (b[1] - a[1]) * (c[0] - b[0]))


def build_hull():
    reset()
    hull = andrew(HULL_POINTS)
    for name, x, y in HULL_POINTS:
        sphere((x, y, 0.12), 0.12, name, (0.94, 0.76, 0.42))
    for i, point in enumerate(hull):
        nxt = hull[(i + 1) % len(hull)]
        rod((point[1], point[2], 0.05), (nxt[1], nxt[2], 0.05), 0.035, f"hull_{i}", (0.24, 0.81, 0.56))
    stage((3.2, 1.5, 0))
    save("convex-hull")
    return hull


def build_calipers(hull):
    reset()
    xy = [(p[1], p[2]) for p in hull]
    n = len(xy)
    j = 1
    best = (0, 1)
    best_d = -1
    best_edge = 0
    for i in range(n):
        i2 = (i + 1) % n
        guard = 0
        while area2(xy[i], xy[i2], xy[j]) <= area2(xy[i], xy[i2], xy[(j + 1) % n]) and guard < n:
            j = (j + 1) % n
            guard += 1
        for u in (i, i2):
            d = (xy[u][0] - xy[j][0]) ** 2 + (xy[u][1] - xy[j][1]) ** 2
            if d > best_d:
                best_d = d
                best = (u, j)
                best_edge = i
    for name, x, y in hull:
        sphere((x, y, 0.12), 0.11, f"v_{name}", (0.91, 0.93, 0.95))
    for i, point in enumerate(hull):
        nxt = hull[(i + 1) % len(hull)]
        color = (0.94, 0.76, 0.42) if i == best_edge else (0.61, 0.66, 0.73)
        rod((point[1], point[2], 0.05), (nxt[1], nxt[2], 0.05), 0.03, f"edge_{i}", color)
    a = xy[best_edge]
    b = xy[(best_edge + 1) % n]
    antipode = xy[best[1]]
    dx, dy = b[0] - a[0], b[1] - a[1]
    length = (dx * dx + dy * dy) ** 0.5 or 1
    ux, uy = dx / length * 1.5, dy / length * 1.5
    rod((a[0], a[1], 0.2), (b[0], b[1], 0.2), 0.05, "jaw_a", (0.94, 0.76, 0.42))
    rod((antipode[0] - ux, antipode[1] - uy, 0.2), (antipode[0] + ux, antipode[1] + uy, 0.2), 0.05, "jaw_b", (0.49, 0.71, 1.0))
    rod((xy[best[0]][0], xy[best[0]][1], 0.25), (xy[best[1]][0], xy[best[1]][1], 0.25), 0.025, "diameter", (0.24, 0.81, 0.56))
    stage((3.2, 1.5, 0.2))
    save("rotating-calipers")


def build_sweep():
    reset()
    for name, x0, y0, x1, y1, color in RECTS:
        bpy.ops.mesh.primitive_cube_add(location=((x0 + x1) / 2, (y0 + y1) / 2, 0.08))
        obj = bpy.context.active_object
        obj.name = f"rect_{name}"
        obj.scale = ((x1 - x0) / 2, (y1 - y0) / 2, 0.08)
        assign(obj, material(name + "_mat", color))
    bpy.ops.mesh.primitive_cube_add(location=(3, 2.5, 0.35))
    plane = bpy.context.active_object
    plane.name = "scanline"
    plane.scale = (3.6, 0.03, 0.02)
    assign(plane, material("scan_mat", (1, 1, 1, 1)))
    stage((3, 2.5, 0))
    save("sweep-rectangles")


def build_plane():
    reset()
    bpy.ops.mesh.primitive_plane_add(size=3.2, location=(0, 0, 0))
    plane = bpy.context.active_object
    plane.name = "plane"
    up = Vector((0, 0, 1))
    normal = Vector((1, 1, 1)).normalized()
    plane.rotation_mode = "QUATERNION"
    plane.rotation_quaternion = up.rotation_difference(normal)
    assign(plane, material("plane_mat", (0.49, 0.71, 1.0, 0.45)))
    rod((0, 0, 0), normal * 1.7, 0.04, "normal", (0.94, 0.76, 0.42))
    sphere((0, 0, 0), 0.08, "P0", (1, 1, 1))
    sphere((1, -1, 0), 0.09, "R", (0.24, 0.81, 0.56))
    sphere((1, 0, 0), 0.09, "Q", (0.94, 0.42, 0.35))
    stage((0.4, 0.2, 0.2), distance=7)
    save("plane-normal")


if __name__ == "__main__":
    hull = build_hull()
    build_calipers(hull)
    build_sweep()
    build_plane()
