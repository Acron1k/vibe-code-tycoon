import { useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';

export function useSmoothCamera(
  targetX: number,
  targetZ: number,
  velocityX: number = 0,
  velocityZ: number = 0
) {
  const { camera } = useThree();
  const currentPos = useRef(new THREE.Vector3(10, 10, 10));
  const currentLookAt = useRef(new THREE.Vector3(0, 0, 0));
  
  const SMOOTHNESS = 0.08;
  const LOOK_AHEAD = 2;
  
  useFrame(() => {
    // Target position with look-ahead based on velocity
    const targetPosX = targetX + 10 + velocityX * LOOK_AHEAD;
    const targetPosZ = targetZ + 10 + velocityZ * LOOK_AHEAD;
    
    // Smooth camera position
    currentPos.current.x += (targetPosX - currentPos.current.x) * SMOOTHNESS;
    currentPos.current.z += (targetPosZ - currentPos.current.z) * SMOOTHNESS;
    
    camera.position.copy(currentPos.current);
    
    // Smooth look-at
    currentLookAt.current.x += (targetX - currentLookAt.current.x) * SMOOTHNESS;
    currentLookAt.current.z += (targetZ - currentLookAt.current.z) * SMOOTHNESS;
    
    camera.lookAt(currentLookAt.current);
  });
}
