import * as THREE from 'three';

export interface ArmKeyframeData {
  shoulder?: number[];
  elbow?: number[];
  wrist?: number[];
}

export interface HandKeyframeData {
  flexion?: number[];
  rotation?: number[];
}

export interface FacialExpressionData {
  eyebrow?: number;
  mouth_open?: number;
  smile?: number;
  head_rotation?: number[];
}

export interface SignKeyframeData {
  time: number;
  left_arm?: ArmKeyframeData;
  right_arm?: ArmKeyframeData;
  left_hand?: HandKeyframeData;
  right_hand?: HandKeyframeData;
  face?: FacialExpressionData;
}

export class AvatarRig {
  public root: THREE.Group;
  public headGroup: THREE.Group;
  public leftEyebrow: THREE.Mesh;
  public rightEyebrow: THREE.Mesh;
  public mouthMesh: THREE.Mesh;

  // Arm joints
  public leftShoulder: THREE.Group;
  public leftElbow: THREE.Group;
  public leftWrist: THREE.Group;
  public rightShoulder: THREE.Group;
  public rightElbow: THREE.Group;
  public rightWrist: THREE.Group;

  // Hand fingers (5 fingers each hand, 2 phalanges per finger)
  public leftFingers: THREE.Mesh[][] = [];
  public rightFingers: THREE.Mesh[][] = [];

  constructor() {
    this.root = new THREE.Group();

    // Premium realistic humanoid styling materials
    const skinMaterial = new THREE.MeshStandardMaterial({
      color: 0xe0a887,
      roughness: 0.6,
      metalness: 0.1,
    });
    const clothingMaterial = new THREE.MeshStandardMaterial({
      color: 0x1e293b, // Slate navy modern polo
      roughness: 0.8,
      metalness: 0.05,
    });
    const hairMaterial = new THREE.MeshStandardMaterial({
      color: 0x1f2421,
      roughness: 0.9,
    });
    const featureMaterial = new THREE.MeshBasicMaterial({ color: 0x222222 });

    // --- Torso & Chest ---
    const torsoGeo = new THREE.CylinderGeometry(0.32, 0.28, 0.85, 16);
    const torsoMesh = new THREE.Mesh(torsoGeo, clothingMaterial);
    torsoMesh.position.y = 0.85;
    this.root.add(torsoMesh);

    // Collar / Neck Base
    const neckGeo = new THREE.CylinderGeometry(0.1, 0.12, 0.22, 16);
    const neckMesh = new THREE.Mesh(neckGeo, skinMaterial);
    neckMesh.position.y = 1.35;
    this.root.add(neckMesh);

    // --- Head Group ---
    this.headGroup = new THREE.Group();
    this.headGroup.position.set(0, 1.55, 0);

    const headGeo = new THREE.SphereGeometry(0.2, 32, 32);
    headGeo.scale(1.0, 1.25, 1.05);
    const headMesh = new THREE.Mesh(headGeo, skinMaterial);
    this.headGroup.add(headMesh);

    // Hair
    const hairGeo = new THREE.SphereGeometry(0.21, 24, 24);
    hairGeo.scale(1.02, 1.1, 1.05);
    const hairMesh = new THREE.Mesh(hairGeo, hairMaterial);
    hairMesh.position.set(0, 0.06, -0.02);
    this.headGroup.add(hairMesh);

    // Eyes
    const eyeGeo = new THREE.SphereGeometry(0.028, 16, 16);
    const eyeMat = new THREE.MeshBasicMaterial({ color: 0x111827 });
    const leftEye = new THREE.Mesh(eyeGeo, eyeMat);
    leftEye.position.set(-0.065, 0.04, 0.18);
    const rightEye = new THREE.Mesh(eyeGeo, eyeMat);
    rightEye.position.set(0.065, 0.04, 0.18);
    this.headGroup.add(leftEye);
    this.headGroup.add(rightEye);

    // Eyebrows (for ISL Non-Manual Features: furrowed for WH-questions, raised for Yes/No)
    const browGeo = new THREE.BoxGeometry(0.065, 0.012, 0.015);
    this.leftEyebrow = new THREE.Mesh(browGeo, featureMaterial);
    this.leftEyebrow.position.set(-0.065, 0.09, 0.19);
    this.rightEyebrow = new THREE.Mesh(browGeo, featureMaterial);
    this.rightEyebrow.position.set(0.065, 0.09, 0.19);
    this.headGroup.add(this.leftEyebrow);
    this.headGroup.add(this.rightEyebrow);

    // Mouth / Lips (morphable via scale / position)
    const mouthGeo = new THREE.CylinderGeometry(0.045, 0.045, 0.015, 16);
    mouthGeo.rotateX(Math.PI / 2);
    this.mouthMesh = new THREE.Mesh(mouthGeo, new THREE.MeshBasicMaterial({ color: 0x9f1239 }));
    this.mouthMesh.position.set(0, -0.1, 0.18);
    this.headGroup.add(this.mouthMesh);

    this.root.add(this.headGroup);

    // --- Left Arm Chain ---
    this.leftShoulder = new THREE.Group();
    this.leftShoulder.position.set(-0.35, 1.2, 0);
    this.root.add(this.leftShoulder);

    const upperArmGeo = new THREE.CylinderGeometry(0.065, 0.055, 0.35, 16);
    upperArmGeo.translate(0, -0.175, 0);
    const leftUpperArmMesh = new THREE.Mesh(upperArmGeo, clothingMaterial);
    this.leftShoulder.add(leftUpperArmMesh);

    this.leftElbow = new THREE.Group();
    this.leftElbow.position.set(0, -0.35, 0);
    this.leftShoulder.add(this.leftElbow);

    const forearmGeo = new THREE.CylinderGeometry(0.055, 0.045, 0.32, 16);
    forearmGeo.translate(0, -0.16, 0);
    const leftForearmMesh = new THREE.Mesh(forearmGeo, skinMaterial);
    this.leftElbow.add(leftForearmMesh);

    this.leftWrist = new THREE.Group();
    this.leftWrist.position.set(0, -0.32, 0);
    this.leftElbow.add(this.leftWrist);

    const palmGeo = new THREE.BoxGeometry(0.08, 0.1, 0.03);
    palmGeo.translate(0, -0.05, 0);
    const leftPalm = new THREE.Mesh(palmGeo, skinMaterial);
    this.leftWrist.add(leftPalm);
    this.leftFingers = this.createFingers(this.leftWrist, skinMaterial, true);

    // --- Right Arm Chain ---
    this.rightShoulder = new THREE.Group();
    this.rightShoulder.position.set(0.35, 1.2, 0);
    this.root.add(this.rightShoulder);

    const rightUpperArmMesh = new THREE.Mesh(upperArmGeo, clothingMaterial);
    this.rightShoulder.add(rightUpperArmMesh);

    this.rightElbow = new THREE.Group();
    this.rightElbow.position.set(0, -0.35, 0);
    this.rightShoulder.add(this.rightElbow);

    const rightForearmMesh = new THREE.Mesh(forearmGeo, skinMaterial);
    this.rightElbow.add(rightForearmMesh);

    this.rightWrist = new THREE.Group();
    this.rightWrist.position.set(0, -0.32, 0);
    this.rightElbow.add(this.rightWrist);

    const rightPalm = new THREE.Mesh(palmGeo, skinMaterial);
    this.rightWrist.add(rightPalm);
    this.rightFingers = this.createFingers(this.rightWrist, skinMaterial, false);

    // Initial neutral resting pose
    this.setRestPose();
  }

  private createFingers(wrist: THREE.Group, mat: THREE.Material, isLeft: boolean): THREE.Mesh[][] {
    const fingerMeshes: THREE.Mesh[][] = [];
    const offsets = [-0.03, -0.015, 0.0, 0.015, 0.03]; // thumb to pinky
    const lengths = [0.035, 0.048, 0.052, 0.046, 0.038];

    for (let i = 0; i < 5; i++) {
      const phalanx1Geo = new THREE.CylinderGeometry(0.009, 0.008, lengths[i], 8);
      phalanx1Geo.translate(0, -lengths[i] / 2, 0);
      const phalanxMesh = new THREE.Mesh(phalanx1Geo, mat);
      phalanxMesh.position.set(offsets[i] * (isLeft ? 1 : -1), -0.1, 0);
      wrist.add(phalanxMesh);
      fingerMeshes.push([phalanxMesh]);
    }
    return fingerMeshes;
  }

  public setRestPose() {
    // Natural anatomical resting arms by the side
    this.leftShoulder.rotation.set(0.15, 0, 0.15);
    this.leftElbow.rotation.set(0.2, 0, 0);
    this.leftWrist.rotation.set(0, 0, 0);

    this.rightShoulder.rotation.set(0.15, 0, -0.15);
    this.rightElbow.rotation.set(0.2, 0, 0);
    this.rightWrist.rotation.set(0, 0, 0);

    this.headGroup.rotation.set(0, 0, 0);
    this.setFacialExpression(0, 0, 0.2);
  }

  public setFacialExpression(eyebrow: number, mouthOpen: number, smile: number) {
    // Eyebrow furrow / raise
    const browY = 0.09 + eyebrow * 0.025;
    this.leftEyebrow.position.y = browY;
    this.rightEyebrow.position.y = browY;
    this.leftEyebrow.rotation.z = -eyebrow * 0.2;
    this.rightEyebrow.rotation.z = eyebrow * 0.2;

    // Mouth scale
    this.mouthMesh.scale.set(1.0 + smile * 0.3, 1.0 + mouthOpen * 1.5, 1.0);
  }

  public applyKeyframe(kf: SignKeyframeData) {
    if (kf.face) {
      this.setFacialExpression(
        kf.face.eyebrow ?? 0,
        kf.face.mouth_open ?? 0,
        kf.face.smile ?? 0
      );
      if (kf.face.head_rotation && kf.face.head_rotation.length === 3) {
        this.headGroup.rotation.set(
          kf.face.head_rotation[0],
          kf.face.head_rotation[1],
          kf.face.head_rotation[2]
        );
      }
    }

    if (kf.left_arm) {
      if (kf.left_arm.shoulder) {
        this.leftShoulder.rotation.set(
          kf.left_arm.shoulder[0],
          kf.left_arm.shoulder[1],
          kf.left_arm.shoulder[2]
        );
      }
      if (kf.left_arm.elbow) {
        this.leftElbow.rotation.set(
          kf.left_arm.elbow[0],
          kf.left_arm.elbow[1],
          kf.left_arm.elbow[2]
        );
      }
      if (kf.left_arm.wrist) {
        this.leftWrist.rotation.set(
          kf.left_arm.wrist[0],
          kf.left_arm.wrist[1],
          kf.left_arm.wrist[2]
        );
      }
    }

    if (kf.right_arm) {
      if (kf.right_arm.shoulder) {
        this.rightShoulder.rotation.set(
          kf.right_arm.shoulder[0],
          kf.right_arm.shoulder[1],
          kf.right_arm.shoulder[2]
        );
      }
      if (kf.right_arm.elbow) {
        this.rightElbow.rotation.set(
          kf.right_arm.elbow[0],
          kf.right_arm.elbow[1],
          kf.right_arm.elbow[2]
        );
      }
      if (kf.right_arm.wrist) {
        this.rightWrist.rotation.set(
          kf.right_arm.wrist[0],
          kf.right_arm.wrist[1],
          kf.right_arm.wrist[2]
        );
      }
    }

    // Hand finger flexion
    if (kf.right_hand && kf.right_hand.flexion) {
      for (let i = 0; i < Math.min(5, kf.right_hand.flexion.length); i++) {
        const curl = kf.right_hand.flexion[i] * 1.4; // Max curl ~ 80 deg
        if (this.rightFingers[i] && this.rightFingers[i][0]) {
          this.rightFingers[i][0].rotation.x = curl;
        }
      }
    }

    if (kf.left_hand && kf.left_hand.flexion) {
      for (let i = 0; i < Math.min(5, kf.left_hand.flexion.length); i++) {
        const curl = kf.left_hand.flexion[i] * 1.4;
        if (this.leftFingers[i] && this.leftFingers[i][0]) {
          this.leftFingers[i][0].rotation.x = curl;
        }
      }
    }
  }
}
