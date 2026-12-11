import React, { useMemo } from 'react';
import * as THREE from 'three';
import { BusOccupants } from './BusOccupants';

interface BusInteriorProps {
  steerAngleRef?: React.MutableRefObject<number>;
}

function createErgonomicSeatGeometry(): THREE.ExtrudeGeometry {
  // Side profile in (Z, Y) facing +Z
  const s = new THREE.Shape();
  s.moveTo(0.0, 0.28);
  s.lineTo(0.4, 0.28);
  s.quadraticCurveTo(0.45, 0.29, 0.44, 0.34);
  s.quadraticCurveTo(0.42, 0.37, 0.36, 0.37);
  s.lineTo(0.11, 0.37);
  s.quadraticCurveTo(0.06, 0.38, 0.05, 0.45);
  s.quadraticCurveTo(0.04, 0.72, 0.01, 0.94);
  s.quadraticCurveTo(-0.01, 0.99, -0.05, 0.98);
  s.quadraticCurveTo(-0.07, 0.94, -0.04, 0.65);
  s.lineTo(-0.02, 0.32);
  s.quadraticCurveTo(-0.02, 0.28, 0.0, 0.28);

  const geo = new THREE.ExtrudeGeometry(s, {
    depth: 0.33,
    bevelEnabled: true,
    bevelThickness: 0.016,
    bevelSize: 0.014,
    bevelSegments: 3,
    curveSegments: 12,
  });
  geo.rotateY(-Math.PI / 2);
  geo.translate(0.165, 0, -0.18);
  geo.computeVertexNormals();
  return geo;
}

const ContouredDoubleSeat: React.FC<{
  xCenter: number;
  seatGeo: THREE.BufferGeometry;
  blueSeatMat: THREE.Material;
  frameMat: THREE.Material;
}> = ({ xCenter, seatGeo, blueSeatMat, frameMat }) => (
  <group position={[xCenter, 0, 0]}>
    {/* Individual Contoured Left & Right Ergonomic Shells */}
    <mesh position={[-0.19, 0, 0]} geometry={seatGeo} material={blueSeatMat} />
    <mesh position={[0.19, 0, 0]} geometry={seatGeo} material={blueSeatMat} />
    {/* Dark Top Grab-Handle Trim Rim */}
    <mesh position={[-0.19, 0.98, -0.2]} material={frameMat}>
      <boxGeometry args={[0.3, 0.04, 0.055]} />
    </mesh>
    <mesh position={[0.19, 0.98, -0.2]} material={frameMat}>
      <boxGeometry args={[0.3, 0.04, 0.055]} />
    </mesh>
    {/* Dark Steel Cantilever Pedestal Support */}
    <mesh position={[0, 0.14, -0.02]} material={frameMat}>
      <boxGeometry args={[0.06, 0.28, 0.12]} />
    </mesh>
  </group>
);

export const BusInterior: React.FC<BusInteriorProps> = ({ steerAngleRef }) => {
  const floorMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#23262a',
        roughness: 0.88,
        metalness: 0.04,
      }),
    []
  );

  const blueSeatMat = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: '#1b57c4',
        roughness: 0.56,
        metalness: 0.06,
        clearcoat: 0.22,
      }),
    []
  );

  const seatFrameMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#1b1e22',
        roughness: 0.62,
        metalness: 0.3,
      }),
    []
  );

  const poleMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#dde2e7',
        roughness: 0.2,
        metalness: 0.9,
      }),
    []
  );

  const ceilingDeckMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#d4d8dc',
        roughness: 0.72,
        metalness: 0.06,
      }),
    []
  );

  const seatGeo = useMemo(() => createErgonomicSeatGeometry(), []);
  const seatRowsZ = useMemo(() => [2.25, 1.3, -1.05, -2.0, -3.95, -4.85], []);
  const strapZs = useMemo(() => [2.6, 1.8, 0.9, -0.6, -1.5, -2.5, -3.2], []);

  return (
    <group name="bus-interior">
      {/* Low-Floor Anti-Slip Transit Deck */}
      <mesh position={[0, 0.39, 0]} material={floorMat} receiveShadow>
        <boxGeometry args={[2.32, 0.06, 10.9]} />
      </mesh>

      {/* Interior Light-Grey Roof Lining & Overhead Ducting */}
      <mesh position={[0, 2.63, -0.25]} material={ceilingDeckMat}>
        <boxGeometry args={[2.24, 0.04, 10.4]} />
      </mesh>

      {/* Illuminated Yellow/Green Step Edge Strips at 3 Door Bays */}
      {[4.7, 0.3, -4.7].map((dz, idx) => (
        <mesh key={idx} position={[-1.16, 0.43, dz]}>
          <boxGeometry args={[0.08, 0.02, 1.2]} />
          <meshStandardMaterial
            color="#e5b822"
            emissive="#e5b822"
            emissiveIntensity={0.45}
          />
        </mesh>
      ))}

      {/* Twin Linear Cabin LED Light Strips */}
      {[-0.62, 0.62].map((x, idx) => (
        <mesh key={idx} position={[x, 2.59, -0.15]}>
          <boxGeometry args={[0.08, 0.028, 9.6]} />
          <meshStandardMaterial
            color="#ffffff"
            emissive="#f4f8ff"
            emissiveIntensity={1.25}
          />
        </mesh>
      ))}

      {/* Driver Cockpit (+X Left Side) */}
      <group position={[0.66, 0.42, 4.75]}>
        <mesh position={[0, 0, -0.1]} geometry={seatGeo} material={blueSeatMat} />
        <mesh position={[0, 0.75, -0.58]}>
          <boxGeometry args={[0.82, 0.95, 0.06]} />
          <meshStandardMaterial color="#a83526" roughness={0.48} />
        </mesh>
        <mesh position={[0, 0.62, 0.42]} rotation={[0.55, 0, 0]} material={poleMat}>
          <cylinderGeometry args={[0.03, 0.03, 0.55, 12]} />
        </mesh>
        <mesh position={[0, 0.86, 0.28]} rotation={[0.95, 0, 0]} material={seatFrameMat}>
          <torusGeometry args={[0.21, 0.024, 10, 24]} />
        </mesh>
        <mesh position={[0, 0.72, 0.62]} rotation={[-0.4, 0, 0]}>
          <boxGeometry args={[0.78, 0.24, 0.28]} />
          <meshStandardMaterial color="#171717" roughness={0.55} />
        </mesh>
        <mesh position={[0, 0.77, 0.5]} rotation={[-0.4, 0, 0]}>
          <boxGeometry args={[0.32, 0.12, 0.02]} />
          <meshStandardMaterial color="#10291b" emissive="#39C95A" emissiveIntensity={0.95} />
        </mesh>
      </group>

      {/* Sculpted Contoured Passenger Seating Rows */}
      {seatRowsZ.map((z, idx) => (
        <group key={idx} position={[0, 0.42, z]}>
          <ContouredDoubleSeat
            xCenter={0.78}
            seatGeo={seatGeo}
            blueSeatMat={blueSeatMat}
            frameMat={seatFrameMat}
          />
          {(z > 1.0 || (z < -0.5 && z > -3.5)) && (
            <ContouredDoubleSeat
              xCenter={-0.78}
              seatGeo={seatGeo}
              blueSeatMat={blueSeatMat}
              frameMat={seatFrameMat}
            />
          )}
        </group>
      ))}

      {/* Stainless Grab Stanchions, Overhead Rails, & Hanging Hand Straps */}
      {[-0.36, 0.36].map((x, sIdx) => (
        <group key={sIdx}>
          <mesh position={[x, 2.25, -0.4]} rotation={[Math.PI / 2, 0, 0]} material={poleMat}>
            <cylinderGeometry args={[0.018, 0.018, 8.2, 10]} />
          </mesh>
          {[-3.4, -1.2, 1.4, 3.4].map((z, pIdx) => (
            <mesh key={pIdx} position={[x, 1.35, z]} material={poleMat}>
              <cylinderGeometry args={[0.016, 0.016, 1.85, 10]} />
            </mesh>
          ))}
          {strapZs.map((sz, stIdx) => (
            <group key={stIdx} position={[x, 2.1, sz]}>
              <mesh position={[0, 0.06, 0]} material={seatFrameMat}>
                <boxGeometry args={[0.016, 0.12, 0.016]} />
              </mesh>
              <mesh position={[0, -0.04, 0]} material={seatFrameMat}>
                <torusGeometry args={[0.048, 0.011, 8, 16]} />
              </mesh>
            </group>
          ))}
        </group>
      ))}

      {/* Driver, Conductor, and Seated/Standing Commuters */}
      <BusOccupants steerAngleRef={steerAngleRef} />
    </group>
  );
};
