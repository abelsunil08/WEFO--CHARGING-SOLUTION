import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { CodeGavaBus, CodeGavaBusProps } from './bus/CodeGavaBus';

export interface ElectricBusProps {
  position?: [number, number, number];
  rotation?: [number, number, number];
  /** Cumulative wheel rotation in radians. */
  wheelAngleRad?: number;
  /** High-frequency ref for cumulative wheel rotation. */
  wheelAngleRef?: React.MutableRefObject<number>;
  /** WEFO-main direct wheel rotation ref alias. */
  wheelRotationRef?: React.MutableRefObject<number>;
  /** Front wheel steering angle in radians. */
  steerAngleRad?: number;
  /** High-frequency ref for front steering angle. */
  steerAngleRef?: React.MutableRefObject<number>;
  /** Chassis pitch in radians. */
  pitchRad?: number;
  /** Chassis roll in radians. */
  rollRad?: number;
  /** Vertical suspension heave in meters. */
  heaveM?: number;
  /** Door animation progress [0..1]. */
  doorsOpenRatio?: number;
  doorOpenAmount?: number;
  isMoving?: boolean;
  wheelSpeed?: number;
  isCharging?: boolean;
  isRegenerating?: boolean;
  isBraking?: boolean;
  indicatorSide?: 'left' | 'right' | null;
  indicatorState?: CodeGavaBusProps['indicatorState'];
  showCutawayInterior?: boolean;
  cutawayMode?: boolean;
  wipersActive?: boolean;
  headlightsOn?: boolean;
  destinationText?: string;
  selectedHotspotId?: string | null;
  onSelectHotspot?: (id: string) => void;
}

/**
 * Unified electric city bus adapter wrapping the WEFO-main CodeGavaBus model
 * across Hero, Live Journey, and the Driving Game while translating legacy transform
 * and wheel/door props cleanly onto the WEFO-main bus rig.
 */
export const ElectricBus: React.FC<ElectricBusProps> = ({
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  wheelAngleRad,
  wheelAngleRef,
  wheelRotationRef,
  steerAngleRad = 0,
  steerAngleRef,
  pitchRad = 0,
  rollRad = 0,
  heaveM = 0,
  doorsOpenRatio = 0,
  doorOpenAmount,
  isMoving = false,
  wheelSpeed = 5.5,
  isCharging = false,
  isBraking = false,
  indicatorSide = null,
  indicatorState,
  showCutawayInterior = false,
  cutawayMode,
  wipersActive = false,
  headlightsOn = true,
  destinationText = 'CODE GAVA  ·  KERALA EV',
  selectedHotspotId = null,
  onSelectHotspot,
}) => {
  const internalWheelRef = useRef(0);
  const internalSteerRef = useRef(steerAngleRad);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    if (wheelRotationRef) {
      internalWheelRef.current = wheelRotationRef.current;
    } else if (wheelAngleRef) {
      internalWheelRef.current = wheelAngleRef.current;
    } else if (typeof wheelAngleRad === 'number') {
      internalWheelRef.current = wheelAngleRad;
    } else if (isMoving) {
      internalWheelRef.current += dt * wheelSpeed;
    }

    if (steerAngleRef) {
      internalSteerRef.current = steerAngleRef.current;
    } else {
      internalSteerRef.current = steerAngleRad;
    }
  });

  const resolvedIndicator: CodeGavaBusProps['indicatorState'] =
    indicatorState ?? (indicatorSide ? 'curb' : 'none');

  return (
    <group position={position} rotation={rotation}>
      <group position={[0, heaveM, 0]} rotation={[pitchRad, 0, rollRad]}>
        <CodeGavaBus
          wheelRotationRef={wheelRotationRef ?? internalWheelRef}
          steerAngleRef={steerAngleRef ?? internalSteerRef}
          doorOpenAmount={doorOpenAmount ?? doorsOpenRatio}
          cutawayMode={cutawayMode ?? showCutawayInterior}
          wipersActive={wipersActive}
          headlightsOn={headlightsOn}
          isBraking={isBraking}
          indicatorState={resolvedIndicator}
          isCharging={isCharging}
          destinationText={destinationText}
          selectedHotspotId={selectedHotspotId}
          onSelectHotspot={onSelectHotspot}
        />
      </group>
    </group>
  );
};
