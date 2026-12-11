import React from 'react';

interface BusCutawayProps {
  visible: boolean;
  selectedHotspotId?: string | null;
  onSelectHotspot?: (id: string) => void;
}

export const BusCutaway: React.FC<BusCutawayProps> = ({
  visible,
  selectedHotspotId,
  onSelectHotspot,
}) => {
  if (!visible) return null;

  const highlight = (id: string, base: string) =>
    selectedHotspotId === id ? '#39C95A' : base;

  return (
    <group name="bus-cutaway-internals">
      {/* 1. Underfloor Traction Battery Enclosure (240 kWh LFP Modular Pack) */}
      <group
        position={[0, 0.52, 0.2]}
        onClick={(e) => {
          e.stopPropagation();
          onSelectHotspot?.('battery-enclosure');
        }}
      >
        <mesh>
          <boxGeometry args={[1.65, 0.22, 4.4]} />
          <meshStandardMaterial
            color="#202428"
            roughness={0.35}
            metalness={0.7}
            emissive={highlight('battery-enclosure', '#153b22')}
            emissiveIntensity={selectedHotspotId === 'battery-enclosure' ? 0.65 : 0.15}
          />
        </mesh>
        {/* Modular Battery Cell Blocks */}
        {[-1.5, -0.5, 0.5, 1.5].map((z, i) => (
          <mesh key={i} position={[0, 0.04, z]}>
            <boxGeometry args={[1.42, 0.18, 0.82]} />
            <meshStandardMaterial
              color="#2c8a47"
              emissive="#39C95A"
              emissiveIntensity={selectedHotspotId === 'battery-enclosure' ? 0.8 : 0.25}
              roughness={0.4}
              metalness={0.3}
            />
          </mesh>
        ))}
      </group>

      {/* 2. Under-Chassis Wireless Receiver Coil Assembly */}
      <group
        position={[0, 0.29, 0.25]}
        onClick={(e) => {
          e.stopPropagation();
          onSelectHotspot?.('wireless-receiver');
        }}
      >
        <mesh>
          <boxGeometry args={[1.25, 0.06, 1.55]} />
          <meshStandardMaterial color="#1f2326" roughness={0.5} metalness={0.6} />
        </mesh>
        {/* Copper Litz-Wire Receiving Winding */}
        <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, -0.025, 0]}>
          <torusGeometry args={[0.48, 0.035, 12, 32]} />
          <meshStandardMaterial
            color="#d98236"
            emissive="#39C95A"
            emissiveIntensity={selectedHotspotId === 'wireless-receiver' ? 1.1 : 0.45}
            roughness={0.25}
            metalness={0.85}
          />
        </mesh>
      </group>

      {/* 3. Roof-Integrated Supercapacitor Bank (4.5 kWh High-C Buffer) */}
      <group
        position={[0, 2.86, 1.3]}
        onClick={(e) => {
          e.stopPropagation();
          onSelectHotspot?.('supercapacitor');
        }}
      >
        <mesh>
          <boxGeometry args={[1.38, 0.22, 2.1]} />
          <meshStandardMaterial
            color="#1c2720"
            emissive="#39C95A"
            emissiveIntensity={selectedHotspotId === 'supercapacitor' ? 0.95 : 0.3}
            roughness={0.3}
            metalness={0.65}
          />
        </mesh>
        {[-0.45, 0, 0.45].map((x, idx) => (
          <mesh key={idx} position={[x, 0.05, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.11, 0.11, 1.8, 16]} />
            <meshStandardMaterial color="#39C95A" roughness={0.25} metalness={0.7} />
          </mesh>
        ))}
      </group>

      {/* 4. Power Electronics & Bidirectional DC-DC / Inverter Cabinet */}
      <group
        position={[0, 2.84, -1.6]}
        onClick={(e) => {
          e.stopPropagation();
          onSelectHotspot?.('power-electronics');
        }}
      >
        <mesh>
          <boxGeometry args={[1.35, 0.2, 1.9]} />
          <meshStandardMaterial
            color="#2b3036"
            emissive={selectedHotspotId === 'power-electronics' ? '#39C95A' : '#18241d'}
            emissiveIntensity={selectedHotspotId === 'power-electronics' ? 0.85 : 0.2}
            roughness={0.35}
            metalness={0.8}
          />
        </mesh>
      </group>

      {/* 5. Rear Traction Electric Motor & Differential */}
      <group
        position={[0, 0.56, -2.85]}
        onClick={(e) => {
          e.stopPropagation();
          onSelectHotspot?.('electric-motor');
        }}
      >
        <mesh rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.26, 0.26, 0.95, 24]} />
          <meshStandardMaterial
            color="#384048"
            emissive={selectedHotspotId === 'electric-motor' ? '#39C95A' : '#242c33'}
            emissiveIntensity={selectedHotspotId === 'electric-motor' ? 0.9 : 0.25}
            roughness={0.28}
            metalness={0.88}
          />
        </mesh>
      </group>

      {/* High-Voltage Orange/Green Busbars Connecting Subsystems */}
      {[-0.42, 0.42].map((x, idx) => (
        <mesh key={idx} position={[x, 0.54, -1.25]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.022, 0.022, 2.8, 8]} />
          <meshStandardMaterial color="#e07b24" roughness={0.4} metalness={0.5} />
        </mesh>
      ))}
    </group>
  );
};
