import React, { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { BusWheels } from './BusWheels';
import { BusBranding } from './BusBranding';
import { BusLighting } from './BusLighting';
import { BusInterior } from './BusInterior';
import { BusCutaway } from './BusCutaway';
import {
  createContactShadowTexture,
  createGlassFritAlphaTexture,
  createRearGrilleTexture,
} from './busTextures';

export interface CodeGavaBusProps {
  wheelRotationRef: React.MutableRefObject<number>;
  steerAngleRef: React.MutableRefObject<number>;
  doorOpenAmount?: number;
  cutawayMode?: boolean;
  wipersActive?: boolean;
  headlightsOn?: boolean;
  isBraking?: boolean;
  indicatorState?: 'none' | 'curb' | 'hazard';
  isCharging?: boolean;
  destinationText?: string;
  selectedHotspotId?: string | null;
  onSelectHotspot?: (id: string) => void;
}

// Helper to build cleanly separated lower white skirt shapes (non-self-intersecting!)
// Strictly constrained to y = 0.33 .. 0.79; if a wheel is present, splits cleanly left & right of the arch.
function createSkirtSegment(
  zStart: number,
  zEnd: number,
  wheelZ: number | null,
  roundStart = false,
  roundEnd = false
): THREE.ExtrudeGeometry {
  const yBot = 0.33;
  const yTop = 0.79;
  const archCy = 0.51;
  const archR = 0.585;
  const shapes: THREE.Shape[] = [];

  if (wheelZ === null) {
    const s = new THREE.Shape();
    s.moveTo(zStart + (roundStart ? 0.14 : 0), yBot);
    s.lineTo(zEnd - (roundEnd ? 0.14 : 0), yBot);
    if (roundEnd) {
      s.quadraticCurveTo(zEnd, yBot + 0.04, zEnd, yBot + 0.2);
    }
    s.lineTo(zEnd, yTop);
    s.lineTo(zStart, yTop);
    if (roundStart) {
      s.lineTo(zStart, yBot + 0.2);
      s.quadraticCurveTo(zStart, yBot + 0.04, zStart + 0.14, yBot);
    } else {
      s.lineTo(zStart, yBot);
    }
    shapes.push(s);
  } else {
    const dzBot = Math.sqrt(archR * archR - (archCy - yBot) * (archCy - yBot));
    const dzTop = Math.sqrt(archR * archR - (yTop - archCy) * (yTop - archCy));

    const leftShape = new THREE.Shape();
    leftShape.moveTo(zStart + (roundStart ? 0.14 : 0), yBot);
    leftShape.lineTo(wheelZ - dzBot, yBot);
    const aBotL = Math.PI + Math.asin((archCy - yBot) / archR);
    const aTopL = Math.PI - Math.asin((yTop - archCy) / archR);
    leftShape.absarc(wheelZ, archCy, archR, aBotL, aTopL, true);
    leftShape.lineTo(zStart, yTop);
    if (roundStart) {
      leftShape.lineTo(zStart, yBot + 0.2);
      leftShape.quadraticCurveTo(zStart, yBot + 0.04, zStart + 0.14, yBot);
    } else {
      leftShape.lineTo(zStart, yBot);
    }
    shapes.push(leftShape);

    const rightShape = new THREE.Shape();
    rightShape.moveTo(wheelZ + dzBot, yBot);
    rightShape.lineTo(zEnd - (roundEnd ? 0.14 : 0), yBot);
    if (roundEnd) {
      rightShape.quadraticCurveTo(zEnd, yBot + 0.04, zEnd, yBot + 0.2);
    }
    rightShape.lineTo(zEnd, yTop);
    rightShape.lineTo(wheelZ + dzTop, yTop);
    const aTopR = Math.asin((yTop - archCy) / archR);
    const aBotR = -Math.asin((archCy - yBot) / archR);
    rightShape.absarc(wheelZ, archCy, archR, aTopR, aBotR, true);
    shapes.push(rightShape);
  }

  const geo = new THREE.ExtrudeGeometry(shapes, {
    depth: 0.055,
    bevelEnabled: false,
    curveSegments: 24,
  });
  geo.rotateY(-Math.PI / 2);
  geo.computeVertexNormals();
  return geo;
}

// Helper to build glossy black mid-body beltline (y = 0.805 .. 1.23) with circular upper wheel arch cutout
function createBeltlineSegment(
  zStart: number,
  zEnd: number,
  wheelZ: number | null
): THREE.ExtrudeGeometry {
  const yBot = 0.805;
  const yTop = 1.23;
  const archCy = 0.51;
  const archR = 0.585;

  const s = new THREE.Shape();
  s.moveTo(zStart, yBot);
  if (wheelZ !== null) {
    const dz = Math.sqrt(archR * archR - (yBot - archCy) * (yBot - archCy));
    s.lineTo(wheelZ - dz, yBot);
    const aL = Math.PI - Math.asin((yBot - archCy) / archR);
    const aR = Math.asin((yBot - archCy) / archR);
    s.absarc(wheelZ, archCy, archR, aL, aR, true);
  }
  s.lineTo(zEnd, yBot);
  s.lineTo(zEnd, yTop);
  s.lineTo(zStart, yTop);
  s.lineTo(zStart, yBot);

  const geo = new THREE.ExtrudeGeometry(s, {
    depth: 0.045,
    bevelEnabled: false,
    curveSegments: 24,
  });
  geo.rotateY(-Math.PI / 2);
  geo.computeVertexNormals();
  return geo;
}

// Sculpted automotive wheel-arch fender flare trim ring
function createFenderFlareGeometry(): THREE.ExtrudeGeometry {
  const innerR = 0.578;
  const outerR = 0.618;
  const aEnd = -0.28;
  const aStart = Math.PI + 0.28;

  const s = new THREE.Shape();
  s.absarc(0, 0, outerR, aStart, aEnd, true);
  s.absarc(0, 0, innerR, aEnd, aStart, false);

  const geo = new THREE.ExtrudeGeometry(s, {
    depth: 0.024,
    bevelEnabled: true,
    bevelThickness: 0.007,
    bevelSize: 0.007,
    bevelSegments: 3,
    curveSegments: 32,
  });
  geo.rotateY(-Math.PI / 2);
  geo.computeVertexNormals();
  return geo;
}

// Bowed, rounded automotive front bumper / fascia shell (in X-Z plan, extruded up along +Y)
function createBowedFrontShell(
  widthX: number,
  heightY: number,
  depthZ: number,
  bowZ: number,
  cornerR = 0.16
): THREE.ExtrudeGeometry {
  const hw = widthX / 2;
  const s = new THREE.Shape();
  s.moveTo(-hw, depthZ);
  s.lineTo(-hw, 0.14);
  s.quadraticCurveTo(-hw, 0, -hw + cornerR, -bowZ * 0.38);
  s.quadraticCurveTo(0, -bowZ, hw - cornerR, -bowZ * 0.38);
  s.quadraticCurveTo(hw, 0, hw, 0.14);
  s.lineTo(hw, depthZ);
  s.lineTo(-hw, depthZ);

  const geo = new THREE.ExtrudeGeometry(s, {
    depth: heightY,
    bevelEnabled: true,
    bevelThickness: 0.015,
    bevelSize: 0.015,
    bevelSegments: 3,
    curveSegments: 18,
  });
  geo.rotateX(-Math.PI / 2);
  geo.computeVertexNormals();
  return geo;
}

// Gently curved panoramic front windshield glass pane
function createCurvedWindshieldGeo(
  widthX: number,
  heightY: number,
  bowZ: number
): THREE.ExtrudeGeometry {
  const hw = widthX / 2;
  const t = 0.032;
  const s = new THREE.Shape();
  s.moveTo(-hw, 0);
  s.quadraticCurveTo(0, -bowZ, hw, 0);
  s.lineTo(hw, t);
  s.quadraticCurveTo(0, -bowZ + t, -hw, t);
  s.lineTo(-hw, 0);

  const geo = new THREE.ExtrudeGeometry(s, {
    depth: heightY,
    bevelEnabled: false,
    curveSegments: 20,
  });
  geo.rotateX(-Math.PI / 2);
  geo.computeVertexNormals();
  return geo;
}

// Builds a smooth swept roof cantrail profile matching Reference Video 1's curved roofline
function createRoofRailProfileGeometry(widthX: number): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  shape.moveTo(-5.88, 2.58);
  shape.lineTo(5.15, 2.58);
  shape.quadraticCurveTo(5.56, 2.58, 5.64, 2.74);
  shape.quadraticCurveTo(5.48, 3.06, 4.92, 3.12);
  shape.lineTo(-5.55, 3.12);
  shape.quadraticCurveTo(-5.86, 3.1, -5.88, 2.86);
  shape.lineTo(-5.88, 2.58);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: widthX,
    bevelEnabled: true,
    bevelThickness: 0.032,
    bevelSize: 0.028,
    bevelSegments: 5,
    curveSegments: 24,
  });
  geo.rotateY(-Math.PI / 2);
  geo.computeVertexNormals();
  return geo;
}

// Tapered aerodynamic roof pod (chamfered HVAC / Supercapacitor shroud)
function createRoofPodGeometry(
  lengthZ: number,
  widthX: number,
  heightY: number
): THREE.ExtrudeGeometry {
  const hl = lengthZ / 2;
  const s = new THREE.Shape();
  s.moveTo(-hl, 0);
  s.lineTo(hl, 0);
  s.lineTo(hl - 0.24, heightY);
  s.lineTo(-hl + 0.24, heightY);
  s.lineTo(-hl, 0);

  const geo = new THREE.ExtrudeGeometry(s, {
    depth: widthX,
    bevelEnabled: true,
    bevelThickness: 0.025,
    bevelSize: 0.02,
    bevelSegments: 2,
    curveSegments: 8,
  });
  geo.rotateY(-Math.PI / 2);
  geo.translate(widthX / 2, 0, 0);
  geo.computeVertexNormals();
  return geo;
}

// Builds a hollow glazed double-leaf plug door leaf with stainless interior grab handle
const GlazedDoorLeaf: React.FC<{
  leafRef: React.RefObject<THREE.Group>;
  baseX: number;
  baseZ: number;
  isFrontLeaf: boolean;
  frameMat: THREE.Material;
  sealMat: THREE.Material;
  glassMat: THREE.Material;
  chromeMat: THREE.Material;
}> = ({ leafRef, baseX, baseZ, isFrontLeaf, frameMat, sealMat, glassMat, chromeMat }) => {
  const leafW = 0.61;
  const leafH = 2.16;
  const frameT = 0.055;
  const meetingDir = isFrontLeaf ? -1 : 1;

  return (
    <group ref={leafRef} position={[baseX, 1.43, baseZ]}>
      {/* Top & Bottom Rails */}
      <mesh position={[0, leafH / 2 - frameT / 2, 0]} material={frameMat} castShadow>
        <boxGeometry args={[0.045, frameT, leafW]} />
      </mesh>
      <mesh position={[0, -leafH / 2 + 0.09, 0]} material={frameMat} castShadow>
        <boxGeometry args={[0.045, 0.18, leafW]} />
      </mesh>
      {/* Left & Right Vertical Stiles */}
      <mesh position={[0, 0, leafW / 2 - frameT / 2]} material={frameMat} castShadow>
        <boxGeometry args={[0.045, leafH, frameT]} />
      </mesh>
      <mesh position={[0, 0, -leafW / 2 + frameT / 2]} material={frameMat} castShadow>
        <boxGeometry args={[0.045, leafH, frameT]} />
      </mesh>
      {/* Center Rubber Gasket Seal */}
      <mesh position={[0, 0, meetingDir * (leafW / 2 + 0.004)]} material={sealMat}>
        <boxGeometry args={[0.036, leafH - 0.04, 0.012]} />
      </mesh>
      {/* Horizontal Center Mullion Bar */}
      <mesh position={[0, -0.22, 0]} material={frameMat}>
        <boxGeometry args={[0.042, 0.042, leafW - frameT * 2]} />
      </mesh>
      {/* Interior Brushed Stainless Grab Rail */}
      <mesh position={[0.038, -0.05, 0]} rotation={[Math.PI / 2, 0, 0]} material={chromeMat}>
        <cylinderGeometry args={[0.011, 0.011, leafW - 0.18, 8]} />
      </mesh>
      {/* Clear Tinted Door Glass Pane */}
      <mesh position={[0, 0.04, 0]} material={glassMat}>
        <boxGeometry args={[0.02, leafH - 0.25, leafW - frameT * 2]} />
      </mesh>
    </group>
  );
};

export const CodeGavaBus: React.FC<CodeGavaBusProps> = ({
  wheelRotationRef,
  steerAngleRef,
  doorOpenAmount = 0,
  cutawayMode = false,
  wipersActive = false,
  headlightsOn = true,
  isBraking = false,
  indicatorState = 'none',
  isCharging = false,
  destinationText,
  selectedHotspotId,
  onSelectHotspot,
}) => {
  const frontDoorLRef = useRef<THREE.Group>(null);
  const frontDoorRRef = useRef<THREE.Group>(null);
  const midDoorLRef = useRef<THREE.Group>(null);
  const midDoorRRef = useRef<THREE.Group>(null);
  const rearDoorLRef = useRef<THREE.Group>(null);
  const rearDoorRRef = useRef<THREE.Group>(null);
  const wiperLeftRef = useRef<THREE.Group>(null);
  const wiperRightRef = useRef<THREE.Group>(null);
  const currentDoorRef = useRef(0);

  const contactShadowTex = useMemo(() => createContactShadowTexture(), []);
  const rearGrilleTex = useMemo(() => createRearGrilleTexture(), []);
  const glassFritTex = useMemo(() => createGlassFritAlphaTexture(), []);

  // Driver side (+X) white lower skirt with both wheel arches
  const driverSkirtRearGeo = useMemo(
    () => createSkirtSegment(-5.86, 0.0, -2.85, true, false),
    []
  );
  const driverSkirtFrontGeo = useMemo(
    () => createSkirtSegment(0.0, 5.86, 3.1, false, true),
    []
  );

  // Door side (-X) strictly segmented between the 3 doors
  const doorSkirtFrontCornerGeo = useMemo(
    () => createSkirtSegment(5.38, 5.86, null, false, true),
    []
  );
  const doorSkirtMidFrontGeo = useMemo(
    () => createSkirtSegment(0.94, 4.06, 3.1, false, false),
    []
  );
  const doorSkirtMidRearGeo = useMemo(
    () => createSkirtSegment(-4.02, -0.38, -2.85, false, false),
    []
  );
  const doorSkirtRearCornerGeo = useMemo(
    () => createSkirtSegment(-5.86, -5.34, null, true, false),
    []
  );

  // Glossy Black Mid-Body Beltlines with matching circular upper wheel arch cutouts
  const driverBeltRearGeo = useMemo(() => createBeltlineSegment(-5.85, 0.0, -2.85), []);
  const driverBeltFrontGeo = useMemo(() => createBeltlineSegment(0.0, 5.85, 3.1), []);
  const doorBeltFrontCornerGeo = useMemo(() => createBeltlineSegment(5.38, 5.85, null), []);
  const doorBeltMidFrontGeo = useMemo(() => createBeltlineSegment(0.94, 4.06, 3.1), []);
  const doorBeltMidRearGeo = useMemo(() => createBeltlineSegment(-4.02, -0.38, -2.85), []);
  const doorBeltRearCornerGeo = useMemo(() => createBeltlineSegment(-5.85, -5.34, null), []);

  // Sculpted fender flare rings & bowed front fascia shells
  const fenderFlareGeo = useMemo(() => createFenderFlareGeometry(), []);
  const frontBumperGeo = useMemo(() => createBowedFrontShell(2.48, 0.44, 0.24, 0.075, 0.18), []);
  const frontMaskGeo = useMemo(() => createBowedFrontShell(2.46, 0.4, 0.24, 0.075, 0.18), []);
  const frontVisorGeo = useMemo(() => createBowedFrontShell(2.42, 0.36, 0.36, 0.075, 0.18), []);
  const frontWindshieldGeo = useMemo(() => createCurvedWindshieldGeo(2.38, 1.46, 0.075), []);

  // Smooth aerodynamic roof profiles & tapered roof equipment pods
  const roofSideRailGeo = useMemo(() => createRoofRailProfileGeometry(0.36), []);
  const roofCenterCrownGeo = useMemo(() => createRoofRailProfileGeometry(1.74), []);
  const roofPodFrontGeo = useMemo(() => createRoofPodGeometry(2.95, 1.46, 0.14), []);
  const roofPodRearGeo = useMemo(() => createRoofPodGeometry(2.45, 1.42, 0.13), []);

  // Curved gooseneck curb mirror arm & driver mirror arm
  const curbMirrorArmGeo = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-1.24, 2.68, 5.56),
      new THREE.Vector3(-1.42, 2.75, 5.76),
      new THREE.Vector3(-1.53, 2.66, 5.91),
      new THREE.Vector3(-1.53, 2.48, 5.91),
    ]);
    return new THREE.TubeGeometry(curve, 18, 0.022, 10, false);
  }, []);

  const driverMirrorArmGeo = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(1.24, 2.16, 5.65),
      new THREE.Vector3(1.38, 2.18, 5.75),
      new THREE.Vector3(1.42, 2.12, 5.8),
    ]);
    return new THREE.TubeGeometry(curve, 12, 0.018, 8, false);
  }, []);

  // Calibrated Photoreal Automotive Materials
  const whitePaintMat = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: '#e9edf0',
        roughness: 0.22,
        metalness: 0.06,
        clearcoat: 0.92,
        clearcoatRoughness: 0.08,
        envMapIntensity: 1.35,
        transparent: cutawayMode,
        opacity: cutawayMode ? 0.2 : 1,
        depthWrite: !cutawayMode,
      }),
    [cutawayMode]
  );

  const blackBodyMat = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: '#111316',
        roughness: 0.16,
        metalness: 0.2,
        clearcoat: 0.88,
        clearcoatRoughness: 0.08,
        envMapIntensity: 1.5,
        transparent: cutawayMode,
        opacity: cutawayMode ? 0.22 : 1,
        depthWrite: !cutawayMode,
      }),
    [cutawayMode]
  );

  const blackTrimMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#16181a',
        roughness: 0.72,
        metalness: 0.12,
      }),
    []
  );

  const archLinerMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#111214',
        roughness: 0.92,
        metalness: 0.04,
        side: THREE.DoubleSide,
      }),
    []
  );

  const chromeMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#d4dae0',
        roughness: 0.16,
        metalness: 0.94,
        envMapIntensity: 1.55,
      }),
    []
  );

  const mirrorGlassMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#dce5ee',
        roughness: 0.03,
        metalness: 0.98,
        envMapIntensity: 1.75,
      }),
    []
  );

  const tintedGlassMat = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: '#0e161d',
        roughness: 0.03,
        metalness: 0.16,
        clearcoat: 1.0,
        clearcoatRoughness: 0.03,
        reflectivity: 0.96,
        envMapIntensity: 1.85,
        transparent: true,
        opacity: cutawayMode ? 0.18 : 0.56,
        depthWrite: false,
      }),
    [cutawayMode]
  );

  const fritGlassMat = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: '#0c1319',
        roughness: 0.03,
        metalness: 0.16,
        clearcoat: 1.0,
        clearcoatRoughness: 0.03,
        reflectivity: 0.96,
        envMapIntensity: 1.85,
        alphaMap: glassFritTex,
        transparent: true,
        opacity: cutawayMode ? 0.2 : 0.96,
        depthWrite: false,
      }),
    [cutawayMode, glassFritTex]
  );

  const frontWindshieldMat = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: '#131f28',
        roughness: 0.03,
        metalness: 0.14,
        clearcoat: 1.0,
        clearcoatRoughness: 0.02,
        reflectivity: 0.96,
        envMapIntensity: 1.85,
        transparent: true,
        opacity: cutawayMode ? 0.18 : 0.44,
        depthWrite: false,
      }),
    [cutawayMode]
  );

  useFrame(({ clock }, delta) => {
    currentDoorRef.current = THREE.MathUtils.damp(
      currentDoorRef.current,
      doorOpenAmount,
      6.5,
      delta
    );
    const d = currentDoorRef.current;

    const applyDoubleDoor = (
      frontLeaf: THREE.Group | null,
      rearLeaf: THREE.Group | null,
      baseZ: number
    ) => {
      if (frontLeaf) {
        frontLeaf.position.x = -1.245 - d * 0.15;
        frontLeaf.position.z = baseZ + 0.315 + d * 0.52;
      }
      if (rearLeaf) {
        rearLeaf.position.x = -1.245 - d * 0.15;
        rearLeaf.position.z = baseZ - 0.315 - d * 0.52;
      }
    };

    applyDoubleDoor(frontDoorLRef.current, frontDoorRRef.current, 4.72);
    applyDoubleDoor(midDoorLRef.current, midDoorRRef.current, 0.28);
    applyDoubleDoor(rearDoorLRef.current, rearDoorRRef.current, -4.68);

    const t = clock.getElapsedTime();
    const sweep = wipersActive ? Math.sin(t * 4.8) * 0.38 : 0;
    if (wiperLeftRef.current) wiperLeftRef.current.rotation.z = -0.25 + sweep;
    if (wiperRightRef.current) wiperRightRef.current.rotation.z = -0.25 + sweep;
  });

  const driverSidePillarsZ = useMemo(() => [4.1, 2.25, 0.4, -1.45, -3.3, -4.85], []);
  const doorSidePillarsZ = useMemo(() => [4.06, 2.5, 0.94, -0.38, -2.15, -4.02], []);

  return (
    <group name="code-gava-bus">
      {/* Feathered Soft Ground Contact Shadow */}
      <mesh position={[0, 0.015, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[3.5, 13.0]} />
        <meshBasicMaterial
          map={contactShadowTex}
          transparent
          opacity={0.9}
          depthWrite={false}
        />
      </mesh>

      {/* Chassis Underbody Frame */}
      <mesh position={[0, 0.31, 0]} material={blackTrimMat} castShadow>
        <boxGeometry args={[2.14, 0.12, 11.4]} />
      </mesh>

      {/* Underbody Wireless Receiver Coil Assembly */}
      <group position={[0, 0.24, 0.25]}>
        <mesh material={blackTrimMat}>
          <boxGeometry args={[1.3, 0.04, 1.6]} />
        </mesh>
        <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, -0.015, 0]}>
          <torusGeometry args={[0.45, 0.03, 10, 28]} />
          <meshStandardMaterial
            color="#c87b33"
            emissive="#39C95A"
            emissiveIntensity={isCharging ? 1.25 : 0.12}
            roughness={0.3}
            metalness={0.8}
          />
        </mesh>
      </group>

      {/* === LOWER WHITE SKIRTS === */}
      {/* Driver Side (+X): Outer surface at x = +1.27 */}
      <mesh
        geometry={driverSkirtRearGeo}
        material={whitePaintMat}
        position={[1.27, 0, 0]}
        castShadow
        receiveShadow
      />
      <mesh
        geometry={driverSkirtFrontGeo}
        material={whitePaintMat}
        position={[1.27, 0, 0]}
        castShadow
        receiveShadow
      />

      {/* Door Side (-X): Outer surface at x = -1.27 */}
      <mesh
        geometry={doorSkirtFrontCornerGeo}
        material={whitePaintMat}
        position={[-1.215, 0, 0]}
        castShadow
        receiveShadow
      />
      <mesh
        geometry={doorSkirtMidFrontGeo}
        material={whitePaintMat}
        position={[-1.215, 0, 0]}
        castShadow
        receiveShadow
      />
      <mesh
        geometry={doorSkirtMidRearGeo}
        material={whitePaintMat}
        position={[-1.215, 0, 0]}
        castShadow
        receiveShadow
      />
      <mesh
        geometry={doorSkirtRearCornerGeo}
        material={whitePaintMat}
        position={[-1.215, 0, 0]}
        castShadow
        receiveShadow
      />

      {/* === GLOSSY BLACK MID-BODY BELTLINE CLADDING === */}
      <mesh geometry={driverBeltRearGeo} material={blackBodyMat} position={[1.258, 0, 0]} castShadow />
      <mesh geometry={driverBeltFrontGeo} material={blackBodyMat} position={[1.258, 0, 0]} castShadow />

      <mesh geometry={doorBeltFrontCornerGeo} material={blackBodyMat} position={[-1.213, 0, 0]} castShadow />
      <mesh geometry={doorBeltMidFrontGeo} material={blackBodyMat} position={[-1.213, 0, 0]} castShadow />
      <mesh geometry={doorBeltMidRearGeo} material={blackBodyMat} position={[-1.213, 0, 0]} castShadow />
      <mesh geometry={doorBeltRearCornerGeo} material={blackBodyMat} position={[-1.213, 0, 0]} castShadow />

      {/* === LOWER ROCKER SILL VALENCE & PANEL SHUTLINES === */}
      {/* Driver Side (+X) Rocker Sill */}
      <mesh position={[1.242, 0.312, 0.12]} material={blackTrimMat}>
        <boxGeometry args={[0.042, 0.035, 4.72]} />
      </mesh>
      {/* Door Side (-X) Rocker Sills between wheels & doors */}
      <mesh position={[-1.242, 0.312, 1.72]} material={blackTrimMat}>
        <boxGeometry args={[0.042, 0.035, 1.52]} />
      </mesh>
      <mesh position={[-1.242, 0.312, -1.32]} material={blackTrimMat}>
        <boxGeometry args={[0.042, 0.035, 1.82]} />
      </mesh>
      {/* Subtle Body Panel Shutlines along Lower Skirt */}
      {[-4.45, -1.7, -0.15, 1.05, 2.38, 4.1].map((sz, idx) => (
        <mesh key={idx} position={[1.272, 0.56, sz]} material={blackTrimMat}>
          <boxGeometry args={[0.005, 0.44, 0.008]} />
        </mesh>
      ))}
      {[-3.72, -1.6, 1.06, 2.42].map((sz, idx) => (
        <mesh key={idx} position={[-1.272, 0.56, sz]} material={blackTrimMat}>
          <boxGeometry args={[0.005, 0.44, 0.008]} />
        </mesh>
      ))}
      {/* Exterior Green Door-Request Buttons next to Doors */}
      {[4.04, 0.96, -4.0].map((bz, idx) => (
        <mesh key={idx} position={[-1.262, 1.06, bz]}>
          <boxGeometry args={[0.012, 0.05, 0.035]} />
          <meshStandardMaterial color="#39C95A" emissive="#39C95A" emissiveIntensity={0.45} />
        </mesh>
      ))}

      {/* Molded Wheel Well Arch Liners + Sculpted Fender Flare Lips */}
      {[3.1, -2.85].map((wz, idx) => (
        <group key={idx} position={[0, 0.51, wz]}>
          <mesh position={[1.05, 0, 0]} rotation={[0, 0, Math.PI / 2]} material={archLinerMat}>
            <cylinderGeometry args={[0.578, 0.578, 0.36, 24, 1, true, 0, Math.PI]} />
          </mesh>
          <mesh position={[-1.05, 0, 0]} rotation={[0, 0, Math.PI / 2]} material={archLinerMat}>
            <cylinderGeometry args={[0.578, 0.578, 0.36, 24, 1, true, 0, Math.PI]} />
          </mesh>
          {/* Outer Sculpted Rubber Fender Flare Trim Rings */}
          <mesh geometry={fenderFlareGeo} position={[1.28, 0, 0]} material={blackTrimMat} castShadow />
          <mesh geometry={fenderFlareGeo} position={[-1.256, 0, 0]} material={blackTrimMat} castShadow />
        </group>
      ))}

      {/* === SCULPTED BOWED FRONT FASCIA (+Z) === */}
      <group name="front-fascia">
        {/* Bowed White Lower Front Bumper Apron */}
        <mesh geometry={frontBumperGeo} position={[0, 0.345, 5.82]} material={whitePaintMat} castShadow />

        {/* Recessed Dark Lower Air Intake Grille */}
        <mesh position={[0, 0.365, 5.835]} material={blackTrimMat}>
          <boxGeometry args={[1.56, 0.075, 0.16]} />
        </mesh>

        {/* Bowed Glossy Black Upper Front Mask below Windshield */}
        <mesh geometry={frontMaskGeo} position={[0, 0.815, 5.82]} material={blackBodyMat} castShadow />

        {/* Brushed Aluminum Front Emblem Accent Bar */}
        <mesh position={[0, 1.02, 5.915]} material={chromeMat}>
          <boxGeometry args={[0.85, 0.022, 0.015]} />
        </mesh>

        {/* Gently Curved Slanted Panoramic Front Windshield */}
        <mesh
          geometry={frontWindshieldGeo}
          position={[0, 1.24, 5.79]}
          rotation={[-0.14, 0, 0]}
          material={frontWindshieldMat}
        />

        {/* Rounded Black A-Pillar Borders */}
        {[-1.22, 1.22].map((x, idx) => (
          <mesh key={idx} position={[x, 1.94, 5.66]} rotation={[-0.14, 0, 0]} material={blackBodyMat}>
            <cylinderGeometry args={[0.055, 0.055, 1.5, 12]} />
          </mesh>
        ))}

        {/* Bowed Glossy Black Front Roof Visor */}
        <mesh
          geometry={frontVisorGeo}
          position={[0, 2.6, 5.56]}
          rotation={[-0.2, 0, 0]}
          material={blackBodyMat}
          castShadow
        />

        {/* Horizontal Twin Articulated Wipers */}
        <group ref={wiperLeftRef} position={[0.45, 1.24, 5.86]}>
          <mesh position={[-0.36, 0.08, 0]} rotation={[0, 0, 1.38]} material={blackTrimMat}>
            <boxGeometry args={[0.024, 0.84, 0.02]} />
          </mesh>
        </group>
        <group ref={wiperRightRef} position={[-0.45, 1.24, 5.86]}>
          <mesh position={[-0.36, 0.08, 0]} rotation={[0, 0, 1.38]} material={blackTrimMat}>
            <boxGeometry args={[0.024, 0.84, 0.02]} />
          </mesh>
        </group>
      </group>

      {/* === SCULPTED REAR FASCIA (-Z) === */}
      <group name="rear-fascia">
        {/* White Lower Rear Bumper */}
        <mesh position={[0, 0.56, -5.81]} material={whitePaintMat} castShadow>
          <boxGeometry args={[2.52, 0.47, 0.18]} />
        </mesh>
        {/* Glossy Black Central Rear Panel */}
        <mesh position={[0, 1.24, -5.81]} material={blackBodyMat} castShadow>
          <boxGeometry args={[2.12, 0.88, 0.14]} />
        </mesh>
        {/* Subtle Louvered Rear Vent Grille */}
        <mesh position={[0, 1.15, -5.882]} rotation={[0, Math.PI, 0]}>
          <planeGeometry args={[1.64, 0.42]} />
          <meshStandardMaterial map={rearGrilleTex} roughness={0.65} metalness={0.2} />
        </mesh>
        {/* Brushed Trim Accent Divider below Transom Glass */}
        <mesh position={[0, 1.68, -5.875]} material={chromeMat}>
          <boxGeometry args={[2.06, 0.024, 0.02]} />
        </mesh>
        {/* Rear Tinted Transom Glass with Ceramic Frit Perimeter */}
        <mesh position={[0, 2.06, -5.84]} material={fritGlassMat}>
          <boxGeometry args={[2.12, 0.74, 0.025]} />
        </mesh>
        {/* Rear Upper Black Header */}
        <mesh position={[0, 2.75, -5.8]} material={blackBodyMat} castShadow>
          <boxGeometry args={[2.12, 0.64, 0.16]} />
        </mesh>
        {/* Left & Right Rounded White Rear Corner Pillars */}
        {[-1.16, 1.16].map((x, idx) => (
          <group key={idx} position={[x, 1.84, -5.79]}>
            <mesh material={whitePaintMat} castShadow>
              <boxGeometry args={[0.2, 2.1, 0.22]} />
            </mesh>
            <mesh position={[x > 0 ? 0.04 : -0.04, 0, -0.04]} material={whitePaintMat}>
              <cylinderGeometry args={[0.075, 0.075, 2.1, 20]} />
            </mesh>
          </group>
        ))}
      </group>

      {/* === CONTINUOUS FLUSH SIDE WINDOW BAND + TRANSOM BARS === */}
      <group name="side-window-band">
        {/* Driver Side (+X) */}
        <mesh position={[1.235, 1.9, 0]} material={tintedGlassMat}>
          <boxGeometry args={[0.03, 1.34, 11.45]} />
        </mesh>
        <mesh position={[1.246, 2.24, 0]} material={blackTrimMat}>
          <boxGeometry args={[0.022, 0.034, 11.4]} />
        </mesh>
        {driverSidePillarsZ.map((z, idx) => (
          <mesh key={idx} position={[1.245, 1.9, z]} material={blackTrimMat}>
            <boxGeometry args={[0.045, 1.35, 0.085]} />
          </mesh>
        ))}

        {/* Door Side (-X) */}
        <mesh position={[-1.235, 1.9, 2.5]} material={tintedGlassMat}>
          <boxGeometry args={[0.03, 1.34, 3.12]} />
        </mesh>
        <mesh position={[-1.246, 2.24, 2.5]} material={blackTrimMat}>
          <boxGeometry args={[0.022, 0.034, 3.1]} />
        </mesh>
        <mesh position={[-1.235, 1.9, -2.2]} material={tintedGlassMat}>
          <boxGeometry args={[0.03, 1.34, 3.64]} />
        </mesh>
        <mesh position={[-1.246, 2.24, -2.2]} material={blackTrimMat}>
          <boxGeometry args={[0.022, 0.034, 3.62]} />
        </mesh>
        <mesh position={[-1.235, 1.9, 5.56]} material={tintedGlassMat}>
          <boxGeometry args={[0.03, 1.34, 0.36]} />
        </mesh>
        <mesh position={[-1.235, 1.9, -5.56]} material={tintedGlassMat}>
          <boxGeometry args={[0.03, 1.34, 0.42]} />
        </mesh>
        {doorSidePillarsZ.map((z, idx) => (
          <mesh key={idx} position={[-1.245, 1.9, z]} material={blackTrimMat}>
            <boxGeometry args={[0.045, 1.35, 0.085]} />
          </mesh>
        ))}
      </group>

      {/* === 3 HOLLOW GLAZED DOUBLE-LEAF PASSENGER DOORS (-X) === */}
      <group name="passenger-doors">
        {[
          { lRef: frontDoorLRef, rRef: frontDoorRRef, baseZ: 4.72 },
          { lRef: midDoorLRef, rRef: midDoorRRef, baseZ: 0.28 },
          { lRef: rearDoorLRef, rRef: rearDoorRRef, baseZ: -4.68 },
        ].map((door, idx) => (
          <React.Fragment key={idx}>
            <GlazedDoorLeaf
              leafRef={door.lRef}
              baseX={-1.245}
              baseZ={door.baseZ + 0.315}
              isFrontLeaf
              frameMat={blackBodyMat}
              sealMat={blackTrimMat}
              glassMat={fritGlassMat}
              chromeMat={chromeMat}
            />
            <GlazedDoorLeaf
              leafRef={door.rRef}
              baseX={-1.245}
              baseZ={door.baseZ - 0.315}
              isFrontLeaf={false}
              frameMat={blackBodyMat}
              sealMat={blackTrimMat}
              glassMat={fritGlassMat}
              chromeMat={chromeMat}
            />
          </React.Fragment>
        ))}
      </group>

      {/* === SMOOTH SWEPT ROOF + AERODYNAMIC TAPERED PODS === */}
      <group name="roof-structure">
        <mesh
          geometry={roofSideRailGeo}
          material={whitePaintMat}
          position={[1.255, 0, 0]}
          castShadow
          receiveShadow
        />
        <mesh
          geometry={roofSideRailGeo}
          material={whitePaintMat}
          position={[-0.895, 0, 0]}
          castShadow
          receiveShadow
        />
        <mesh
          geometry={roofCenterCrownGeo}
          material={blackBodyMat}
          position={[0.87, 0.015, 0]}
          castShadow
          receiveShadow
        />
        {/* Sleek Tapered Roof Pods with Side Vent Accents */}
        <group position={[0, 3.13, 1.05]} visible={!cutawayMode}>
          <mesh geometry={roofPodFrontGeo} material={blackBodyMat} castShadow />
          <mesh position={[-0.75, 0.075, 0]} material={chromeMat}>
            <boxGeometry args={[0.015, 0.038, 1.9]} />
          </mesh>
          <mesh position={[0.75, 0.075, 0]} material={chromeMat}>
            <boxGeometry args={[0.015, 0.038, 1.9]} />
          </mesh>
        </group>
        <group position={[0, 3.13, -2.35]} visible={!cutawayMode}>
          <mesh geometry={roofPodRearGeo} material={blackBodyMat} castShadow />
          <mesh position={[-0.73, 0.07, 0]} material={chromeMat}>
            <boxGeometry args={[0.015, 0.035, 1.5]} />
          </mesh>
          <mesh position={[0.73, 0.07, 0]} material={chromeMat}>
            <boxGeometry args={[0.015, 0.035, 1.5]} />
          </mesh>
        </group>
      </group>

      {/* === SCULPTED GOOSENECK CURB MIRROR & DRIVER MIRROR === */}
      <group name="side-mirrors">
        {/* Curb Side Gooseneck Arm + Dual-Glass Aerodynamic Head */}
        <mesh geometry={curbMirrorArmGeo} material={blackBodyMat} castShadow />
        <group position={[-1.53, 2.26, 5.91]}>
          <mesh material={blackBodyMat} castShadow>
            <boxGeometry args={[0.11, 0.46, 0.17]} />
          </mesh>
          <mesh position={[0, 0.23, 0]} rotation={[Math.PI / 2, 0, 0]} material={blackBodyMat}>
            <cylinderGeometry args={[0.055, 0.055, 0.17, 12]} />
          </mesh>
          <mesh position={[0, -0.23, 0]} rotation={[Math.PI / 2, 0, 0]} material={blackBodyMat}>
            <cylinderGeometry args={[0.055, 0.055, 0.17, 12]} />
          </mesh>
          <mesh position={[0.01, 0, -0.088]} rotation={[0, Math.PI, 0]} material={mirrorGlassMat}>
            <planeGeometry args={[0.085, 0.4]} />
          </mesh>
        </group>

        {/* Driver Side Curved Arm + Reflective Head */}
        <mesh geometry={driverMirrorArmGeo} material={blackBodyMat} castShadow />
        <group position={[1.42, 1.99, 5.8]}>
          <mesh material={blackBodyMat} castShadow>
            <boxGeometry args={[0.1, 0.36, 0.15]} />
          </mesh>
          <mesh position={[0, 0.18, 0]} rotation={[Math.PI / 2, 0, 0]} material={blackBodyMat}>
            <cylinderGeometry args={[0.05, 0.05, 0.15, 12]} />
          </mesh>
          <mesh position={[0, 0, -0.078]} rotation={[0, Math.PI, 0]} material={mirrorGlassMat}>
            <planeGeometry args={[0.08, 0.31]} />
          </mesh>
        </group>
      </group>

      {/* Side Charging Port Flap */}
      <mesh position={[1.275, 0.58, -1.85]} material={blackTrimMat}>
        <boxGeometry args={[0.018, 0.24, 0.34]} />
      </mesh>
      <mesh position={[1.285, 0.58, -1.85]}>
        <boxGeometry args={[0.01, 0.035, 0.14]} />
        <meshStandardMaterial color="#39C95A" emissive="#39C95A" emissiveIntensity={0.55} />
      </mesh>

      <BusInterior steerAngleRef={steerAngleRef} />
      <BusBranding destinationText={destinationText} />
      <BusLighting
        headlightsOn={headlightsOn}
        isBraking={isBraking}
        indicatorState={indicatorState}
        isCharging={isCharging}
      />
      <BusWheels wheelRotationRef={wheelRotationRef} steerAngleRef={steerAngleRef} />
      <BusCutaway
        visible={cutawayMode}
        selectedHotspotId={selectedHotspotId}
        onSelectHotspot={onSelectHotspot}
      />
    </group>
  );
};
