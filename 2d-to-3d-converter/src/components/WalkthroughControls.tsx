import React, { useEffect, useRef, useState } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';

export interface WallSubSegment {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  hMin: number;
  hMax: number;
}

interface WalkthroughControlsProps {
  walls: WallSubSegment[];
  active: boolean;
  speed?: number;
}

export const WalkthroughControls: React.FC<WalkthroughControlsProps> = ({
  walls,
  active,
  speed = 4.0
}) => {
  const { camera, gl } = useThree();
  const [isLocked, setIsLocked] = useState(false);
  
  // Movement keys state
  const keysPressed = useRef({
    KeyW: false,
    KeyA: false,
    KeyS: false,
    KeyD: false,
    ArrowUp: false,
    ArrowDown: false,
    ArrowLeft: false,
    ArrowRight: false
  });

  // Mouse rotation angles
  const rotation = useRef({ yaw: 0, pitch: 0 });
  const mouseSensitivity = 0.0025;

  // Collision radius for camera
  const collisionRadius = 0.35;
  // Camera height
  const eyeHeight = 1.6;

  // Pointer lock change handler
  useEffect(() => {
    if (!active) {
      if (document.pointerLockElement === gl.domElement) {
        document.exitPointerLock();
      }
      setIsLocked(false);
      return;
    }

    const handleLockChange = () => {
      setIsLocked(document.pointerLockElement === gl.domElement);
    };

    const handleCanvasClick = () => {
      if (document.pointerLockElement !== gl.domElement) {
        gl.domElement.requestPointerLock();
      }
    };

    document.addEventListener('pointerlockchange', handleLockChange);
    gl.domElement.addEventListener('click', handleCanvasClick);

    // Teleport camera to the center of the apartment interior (inside the walls)
    if (walls.length > 0) {
      let sumX = 0;
      let sumZ = 0;
      let count = 0;
      walls.forEach(w => {
        sumX += w.x1 + w.x2;
        sumZ += w.y1 + w.y2;
        count += 2;
      });
      camera.position.x = sumX / count;
      camera.position.z = sumZ / count;
    } else {
      camera.position.x = 4;
      camera.position.z = 3;
    }
    camera.position.y = eyeHeight;

    // Reset look orientation (facing straight ahead along negative Z axis)
    const euler = new THREE.Euler(0, 0, 0, 'YXZ');
    camera.quaternion.setFromEuler(euler);
    rotation.current.yaw = 0;
    rotation.current.pitch = 0;

    return () => {
      document.removeEventListener('pointerlockchange', handleLockChange);
      gl.domElement.removeEventListener('click', handleCanvasClick);
    };
  }, [active, gl.domElement, camera]);

  // Keyboard and mouse listener setup
  useEffect(() => {
    if (!active) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code in keysPressed.current) {
        keysPressed.current[e.code as keyof typeof keysPressed.current] = true;
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      if (e.code in keysPressed.current) {
        keysPressed.current[e.code as keyof typeof keysPressed.current] = false;
      }
    };

    const handleMouseMove = (e: MouseEvent) => {
      if (document.pointerLockElement !== gl.domElement) return;

      rotation.current.yaw -= e.movementX * mouseSensitivity;
      rotation.current.pitch -= e.movementY * mouseSensitivity;

      // Limit pitch (looking straight up / down)
      rotation.current.pitch = Math.max(-Math.PI / 2.2, Math.min(Math.PI / 2.2, rotation.current.pitch));

      // Apply rotation to camera
      const euler = new THREE.Euler(0, 0, 0, 'YXZ');
      euler.x = rotation.current.pitch;
      euler.y = rotation.current.yaw;
      camera.quaternion.setFromEuler(euler);
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    window.addEventListener('mousemove', handleMouseMove);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      window.removeEventListener('mousemove', handleMouseMove);
    };
  }, [active, gl.domElement, camera]);

  // Helper: check collision of a point with all walls
  const checkCollisions = (posX: number, posZ: number): { collision: boolean; normalX?: number; normalZ?: number } => {
    const playerCollisionHeight = 1.8; // Camera is at 1.6m, total body height is 1.8m
    for (const wall of walls) {
      // If the wall sub-segment is located above the player's collision height (e.g. door headers at >= 2.0m),
      // we can walk under it, so skip collision check!
      if (wall.hMin >= playerCollisionHeight) continue;

      // Find distance from (posX, posZ) to segment (wall.x1, wall.y1) -> (wall.x2, wall.y2)
      const dx = wall.x2 - wall.x1;
      const dz = wall.y2 - wall.y1;
      const lenSq = dx * dx + dz * dz;

      if (lenSq === 0) continue;

      // Projection parameter t
      let t = ((posX - wall.x1) * dx + (posZ - wall.y1) * dz) / lenSq;
      t = Math.max(0, Math.min(1, t));

      // Nearest point on segment
      const nearestX = wall.x1 + t * dx;
      const nearestZ = wall.y1 + t * dz;

      // Vector from nearest point to camera position
      const vx = posX - nearestX;
      const vz = posZ - nearestZ;
      const distance = Math.sqrt(vx * vx + vz * vz);

      if (distance < collisionRadius) {
        // We hit a wall! Calculate the normal of the wall
        // Perpendicular vector
        const normalX = distance > 0 ? vx / distance : -dz / Math.sqrt(lenSq);
        const normalZ = distance > 0 ? vz / distance : dx / Math.sqrt(lenSq);
        return { collision: true, normalX, normalZ };
      }
    }
    return { collision: false };
  };

  // Move frame-by-frame
  useFrame((_, delta) => {
    if (!active || !isLocked) return;

    // Movement directions
    const moveForward = keysPressed.current.KeyW || keysPressed.current.ArrowUp;
    const moveBackward = keysPressed.current.KeyS || keysPressed.current.ArrowDown;
    const moveLeft = keysPressed.current.KeyA || keysPressed.current.ArrowLeft;
    const moveRight = keysPressed.current.KeyD || keysPressed.current.ArrowRight;

    if (!moveForward && !moveBackward && !moveLeft && !moveRight) return;

    // Camera vectors
    const forward = new THREE.Vector3(0, 0, -1).applyQuaternion(camera.quaternion);
    const right = new THREE.Vector3(1, 0, 0).applyQuaternion(camera.quaternion);

    // Keep movement in the X-Z horizontal plane
    forward.y = 0;
    right.y = 0;
    forward.normalize();
    right.normalize();

    // Direction vector
    const direction = new THREE.Vector3();
    if (moveForward) direction.add(forward);
    if (moveBackward) direction.sub(forward);
    if (moveLeft) direction.sub(right);
    if (moveRight) direction.add(right);

    direction.normalize();
    const moveStep = direction.multiplyScalar(speed * delta);

    // Proposed position
    let targetX = camera.position.x + moveStep.x;
    let targetZ = camera.position.z + moveStep.z;

    // Apply collision response
    const collisionCheck = checkCollisions(targetX, targetZ);
    if (collisionCheck.collision && collisionCheck.normalX !== undefined && collisionCheck.normalZ !== undefined) {
      // Wall normal
      const nx = collisionCheck.normalX;
      const nz = collisionCheck.normalZ;

      // Project the movement step onto the wall's tangent (to slide along the wall)
      // Tangent vector is (-nz, nx) or (nz, -nx)
      const tx = -nz;
      const tz = nx;

      // Dot product of movement with tangent
      const dot = moveStep.x * tx + moveStep.z * tz;

      // Slide step
      const slideX = tx * dot;
      const slideZ = tz * dot;

      // Try moving with slide
      const slideTargetX = camera.position.x + slideX;
      const slideTargetZ = camera.position.z + slideZ;

      const slideCollisionCheck = checkCollisions(slideTargetX, slideTargetZ);
      if (!slideCollisionCheck.collision) {
        camera.position.x = slideTargetX;
        camera.position.z = slideTargetZ;
      }
    } else {
      // No collision, proceed normally
      camera.position.x = targetX;
      camera.position.z = targetZ;
    }

    // Force eye level height
    camera.position.y = eyeHeight;
  });

  return null;
};
