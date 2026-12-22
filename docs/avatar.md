# 3D Avatar Kinematics & Motion Blending

## Procedural Skeletal Rig
The avatar is rendered in WebGL using Three.js via `AvatarRig.ts` and `AvatarCanvas.tsx`.
It is decoupled from the AI model:
- The AI produces a temporal motion/pose sequence and facial morph targets.
- The 3D engine computes joint matrices and renders the mesh in real time.

## Skeletal Hierarchy
```
AvatarRig (Root Group)
  ├── Torso & Chest
  ├── Head Group (Pitch, Yaw, Roll)
  │     ├── Left / Right Eyebrows (Morph Targets)
  │     └── Mouth Mesh (Scale / Shape)
  ├── Left Shoulder ➔ Left Elbow ➔ Left Wrist ➔ 5 Fingers
  └── Right Shoulder ➔ Right Elbow ➔ Right Wrist ➔ 5 Fingers
```

## Hermite Motion Blending
Between consecutive signs, `MotionBlender` computes a smooth cubic transition:
$$S(t) = 3t^2 - 2t^3$$
This eliminates sudden snapping between disparate hand shapes and ensures natural physical continuity.

## External Unity Integration Bridge
For applications connecting to Unity or Unreal Engine, the backend exposes:
```
GET /api/inference
```
which emits standardized joint angles and rotations in JSON or WebSocket format.
