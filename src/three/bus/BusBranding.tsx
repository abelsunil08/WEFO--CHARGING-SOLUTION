import React, { useMemo } from 'react';
import {
  createAccessibilityBadgeTexture,
  createDestinationDisplayTexture,
  createFrontBrandingTexture,
  createLicensePlateTexture,
  createSideBrandingTexture,
} from './busTextures';

interface BusBrandingProps {
  destinationText?: string;
}

export const BusBranding: React.FC<BusBrandingProps> = ({
  destinationText = 'BOARDCHARGE  ·  CODE GAVA',
}) => {
  const sideTex = useMemo(() => createSideBrandingTexture(), []);
  const frontTex = useMemo(() => createFrontBrandingTexture(), []);
  const plateTex = useMemo(() => createLicensePlateTexture(), []);
  const ledTex = useMemo(() => createDestinationDisplayTexture(destinationText), [destinationText]);
  const accessTex = useMemo(() => createAccessibilityBadgeTexture(), []);

  return (
    <group name="bus-branding">
      {/* Front White Lower Bumper Panel CODE GAVA Decal (proud of bowed bumper z=5.91) */}
      <mesh position={[0, 0.67, 5.915]}>
        <planeGeometry args={[1.04, 0.22]} />
        <meshStandardMaterial
          map={frontTex}
          transparent
          roughness={0.32}
          metalness={0.05}
          polygonOffset
          polygonOffsetFactor={-2}
          polygonOffsetUnits={-2}
        />
      </mesh>

      {/* Blue Accessibility Badge on Front Door-Side Corner */}
      <mesh position={[-1.06, 0.68, 5.878]} rotation={[0, -0.07, 0]}>
        <planeGeometry args={[0.15, 0.15]} />
        <meshStandardMaterial map={accessTex} roughness={0.4} />
      </mesh>

      {/* Right Door-Side (-X) Lower White Body Panel CODE GAVA Decal (centered cleanly between front arch & mid door!) */}
      <mesh position={[-1.276, 0.56, 1.73]} rotation={[0, -Math.PI / 2, 0]}>
        <planeGeometry args={[1.32, 0.32]} />
        <meshStandardMaterial
          map={sideTex}
          transparent
          roughness={0.32}
          metalness={0.05}
          polygonOffset
          polygonOffsetFactor={-2}
          polygonOffsetUnits={-2}
        />
      </mesh>

      {/* Left Driver-Side (+X) Lower White Body Panel CODE GAVA Decal (between axles) */}
      <mesh position={[1.278, 0.56, 0.15]} rotation={[0, Math.PI / 2, 0]}>
        <planeGeometry args={[2.1, 0.44]} />
        <meshStandardMaterial
          map={sideTex}
          transparent
          roughness={0.32}
          metalness={0.05}
          polygonOffset
          polygonOffsetFactor={-2}
          polygonOffsetUnits={-2}
        />
      </mesh>

      {/* Rear White Lower Bumper CODE GAVA Badge (proud of z=-5.90 at z=-5.908) */}
      <mesh position={[0, 0.68, -5.908]} rotation={[0, Math.PI, 0]}>
        <planeGeometry args={[0.92, 0.2]} />
        <meshStandardMaterial
          map={frontTex}
          transparent
          roughness={0.32}
          metalness={0.05}
          polygonOffset
          polygonOffsetFactor={-2}
          polygonOffsetUnits={-2}
        />
      </mesh>

      {/* Front LED Destination Matrix Board behind upper windshield */}
      <mesh position={[0, 2.52, 5.62]} rotation={[-0.14, 0, 0]}>
        <planeGeometry args={[1.64, 0.23]} />
        <meshStandardMaterial
          map={ledTex}
          emissiveMap={ledTex}
          emissive="#39C95A"
          emissiveIntensity={1.05}
          roughness={0.2}
        />
      </mesh>

      {/* Front EV Green Registration Plate */}
      <mesh position={[0, 0.46, 5.918]}>
        <planeGeometry args={[0.5, 0.12]} />
        <meshStandardMaterial map={plateTex} roughness={0.35} metalness={0.1} />
      </mesh>

      {/* Rear EV Green Registration Plate */}
      <mesh position={[0, 0.47, -5.912]} rotation={[0, Math.PI, 0]}>
        <planeGeometry args={[0.5, 0.12]} />
        <meshStandardMaterial map={plateTex} roughness={0.35} metalness={0.1} />
      </mesh>
    </group>
  );
};
