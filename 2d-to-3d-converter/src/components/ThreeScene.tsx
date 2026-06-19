import React, { useMemo } from 'react';
import * as THREE from 'three';
import type { Floorplan, SceneConfig, Wall, Door, Window, Furniture, FloorType, WallStyle } from '../types';
import {
  BedModel,
  SofaModel,
  TableModel,
  ChairModel,
  PlantModel,
  TVModel,
  KitchenModel,
  ToiletModel,
  BathModel,
  DeskModel,
  FloorLampModel,
  DeskLampModel,
  CoffeeTableModel,
  LargeTableModel,
  SinkModel,
  CurtainModel
} from './FurnitureModels';
import { WalkthroughControls } from './WalkthroughControls';

interface ThreeSceneProps {
  floorplan: Floorplan;
  onChange?: (newFloorplan: Floorplan) => void;
  sceneConfig: SceneConfig;
  firstPersonMode: boolean;
}

// ----------------------------------------------------
// PROCEDURAL CANVAS TEXTURE GENERATOR
// ----------------------------------------------------
const generateFloorTexture = (type: FloorType, color: string): THREE.Texture => {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  if (!ctx) return new THREE.Texture();

  if (type === 'wood') {
    // Warm floor color
    ctx.fillStyle = color || '#a16207';
    ctx.fillRect(0, 0, 512, 512);

    // Plank lines
    ctx.strokeStyle = 'rgba(67, 20, 7, 0.4)';
    ctx.lineWidth = 3;
    const plankWidth = 64;
    for (let x = 0; x < 512; x += plankWidth) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, 512);
      ctx.stroke();

      // Horizontal stagger seams
      ctx.beginPath();
      const offset = (x / plankWidth) % 2 === 0 ? 128 : 256;
      for (let y = offset; y < 512 + offset; y += 256) {
        const drawY = y % 512;
        ctx.moveTo(x, drawY);
        ctx.lineTo(x + plankWidth, drawY);
      }
      ctx.stroke();
    }

    // Wood Grain lines
    ctx.strokeStyle = 'rgba(67, 20, 7, 0.08)';
    ctx.lineWidth = 1;
    for (let i = 0; i < 60; i++) {
      const gx = Math.random() * 512;
      ctx.beginPath();
      ctx.moveTo(gx, 0);
      ctx.bezierCurveTo(
        gx + (Math.random() - 0.5) * 30, 170,
        gx + (Math.random() - 0.5) * 30, 340,
        gx + (Math.random() - 0.5) * 10, 512
      );
      ctx.stroke();
    }

  } else if (type === 'tile') {
    // Tile color
    ctx.fillStyle = color || '#f1f5f9';
    ctx.fillRect(0, 0, 512, 512);

    // Grout lines
    ctx.strokeStyle = '#cbd5e1';
    ctx.lineWidth = 4;
    const tileSize = 128;
    for (let x = 0; x <= 512; x += tileSize) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, 512);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(0, x);
      ctx.lineTo(512, x);
      ctx.stroke();
    }

    // Grout highlights
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.6)';
    ctx.lineWidth = 1.5;
    for (let x = 0; x <= 512; x += tileSize) {
      ctx.beginPath();
      ctx.moveTo(x + 2, 0);
      ctx.lineTo(x + 2, 512);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, x + 2);
      ctx.lineTo(512, x + 2);
      ctx.stroke();
    }

  } else if (type === 'carpet') {
    ctx.fillStyle = color || '#e2e8f0';
    ctx.fillRect(0, 0, 512, 512);

    // Soft noise pattern for carpet pile
    for (let i = 0; i < 40000; i++) {
      const x = Math.random() * 512;
      const y = Math.random() * 512;
      const size = Math.random() * 1.5 + 0.5;
      const opacity = Math.random() * 0.15;
      ctx.fillStyle = Math.random() > 0.5 ? `rgba(255,255,255,${opacity})` : `rgba(0,0,0,${opacity * 0.8})`;
      ctx.fillRect(x, y, size, size);
    }

  } else if (type === 'parquet') {
    ctx.fillStyle = color || '#854d0e';
    ctx.fillRect(0, 0, 512, 512);

    ctx.strokeStyle = 'rgba(0, 0, 0, 0.25)';
    ctx.lineWidth = 1.5;

    const size = 64;
    for (let x = -50; x < 512 + 50; x += size) {
      for (let y = -50; y < 512 + 50; y += size) {
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x + size / 2, y + size / 2);
        ctx.lineTo(x, y + size);
        ctx.stroke();
      }
    }

  } else if (type === 'marble') {
    ctx.fillStyle = color || '#f1f5f9';
    ctx.fillRect(0, 0, 512, 512);

    ctx.strokeStyle = 'rgba(100, 116, 139, 0.15)';
    ctx.lineWidth = 1.8;
    for (let i = 0; i < 10; i++) {
      ctx.beginPath();
      let cx = Math.random() * 512;
      ctx.moveTo(cx, 0);
      ctx.bezierCurveTo(
        cx + (Math.random() - 0.5) * 200, 170,
        cx + (Math.random() - 0.5) * 200, 340,
        cx + (Math.random() - 0.5) * 100, 512
      );
      ctx.stroke();
    }

  } else {
    // Concrete
    ctx.fillStyle = color || '#64748b';
    ctx.fillRect(0, 0, 512, 512);

    // Subtle mottling & stains
    for (let i = 0; i < 15; i++) {
      const x = Math.random() * 512;
      const y = Math.random() * 512;
      const r = Math.random() * 120 + 30;
      const grad = ctx.createRadialGradient(x, y, 0, x, y, r);
      grad.addColorStop(0, 'rgba(0,0,0,0.12)');
      grad.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
    // Concrete cracks
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.15)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(100, 50);
    ctx.lineTo(150, 120);
    ctx.lineTo(130, 200);
    ctx.lineTo(220, 280);
    ctx.stroke();
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(5, 5);
  return texture;
};

// ----------------------------------------------------
// PROCEDURAL WALL TEXTURE GENERATOR
// ----------------------------------------------------
const generateWallTexture = (style: WallStyle, color: string): THREE.Texture => {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  if (!ctx) return new THREE.Texture();

  ctx.fillStyle = color || '#f8fafc';
  ctx.fillRect(0, 0, 512, 512);

  if (style === 'brick') {
    ctx.fillStyle = '#b45309';
    ctx.fillRect(0, 0, 512, 512);

    ctx.strokeStyle = '#f1f5f9';
    ctx.lineWidth = 2.5;

    const rowHeight = 32;
    const colWidth = 64;

    for (let y = 0; y < 512; y += rowHeight) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(512, y);
      ctx.stroke();

      const offset = (y / rowHeight) % 2 === 0 ? 0 : colWidth / 2;
      for (let x = offset; x < 512 + colWidth; x += colWidth) {
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x, y + rowHeight);
        ctx.stroke();
      }
    }
  } else if (style === 'wood_panel') {
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.15)';
    ctx.lineWidth = 2;
    const panelWidth = 64;
    for (let x = 0; x < 512; x += panelWidth) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, 512);
      ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.03)';
    ctx.lineWidth = 1;
    for (let i = 0; i < 20; i++) {
      const gx = Math.random() * 512;
      ctx.beginPath();
      ctx.moveTo(gx, 0);
      ctx.lineTo(gx + (Math.random() - 0.5) * 20, 512);
      ctx.stroke();
    }
  } else if (style === 'stripe') {
    ctx.fillStyle = 'rgba(255, 255, 255, 0.25)';
    const stripeWidth = 32;
    for (let x = 0; x < 512; x += stripeWidth * 2) {
      ctx.fillRect(x, 0, stripeWidth, 512);
    }
  } else if (style === 'floral') {
    ctx.fillStyle = 'rgba(255, 255, 255, 0.35)';
    const spacing = 32;
    for (let x = 16; x < 512; x += spacing) {
      for (let y = 16; y < 512; y += spacing) {
        ctx.fillRect(x - 2, y, 4, 1);
        ctx.fillRect(x, y - 2, 1, 4);
      }
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(2, 2);
  return texture;
};

// ----------------------------------------------------
// GEOMETRIC INTERSECTION MATH (For cutting walls around doors/windows)
// ----------------------------------------------------
interface WallSubSegment {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  hMin: number;
  hMax: number;
}

const calculateWallSegments = (
  wall: Wall,
  doors: Door[],
  windows: Window[],
  wallHeight: number
): WallSubSegment[] => {
  const segments: WallSubSegment[] = [];
  const dx = wall.x2 - wall.x1;
  const dy = wall.y2 - wall.y1;
  const wallLength = Math.sqrt(dx * dx + dy * dy);

  if (wallLength === 0) return [];

  // 1. Gather all openings along this wall
  interface WallOpening {
    t: number;      // projection parameter [0, 1]
    width: number;
    height: number;
    elevation: number; // 0 for door
    type: 'door' | 'window';
  }

  const openings: WallOpening[] = [];

  // Check doors
  for (const door of doors) {
    const pVecX = door.x - wall.x1;
    const pVecY = door.y - wall.y1;
    const dot = pVecX * dx + pVecY * dy;
    const t = dot / (wallLength * wallLength);

    // Calculate perpendicular distance to wall line
    const projX = wall.x1 + t * dx;
    const projY = wall.y1 + t * dy;
    const perpDist = Math.sqrt((door.x - projX) ** 2 + (door.y - projY) ** 2);

    // If close enough (within 0.35m) and project within bounds (or slightly bleeding)
    if (perpDist < 0.35 && t >= -0.1 && t <= 1.1) {
      openings.push({
        t: Math.max(0, Math.min(1, t)),
        width: door.width,
        height: door.height,
        elevation: 0,
        type: 'door'
      });
    }
  }

  // Check windows
  for (const win of windows) {
    const pVecX = win.x - wall.x1;
    const pVecY = win.y - wall.y1;
    const dot = pVecX * dx + pVecY * dy;
    const t = dot / (wallLength * wallLength);

    const projX = wall.x1 + t * dx;
    const projY = wall.y1 + t * dy;
    const perpDist = Math.sqrt((win.x - projX) ** 2 + (win.y - projY) ** 2);

    if (perpDist < 0.35 && t >= -0.1 && t <= 1.1) {
      openings.push({
        t: Math.max(0, Math.min(1, t)),
        width: win.width,
        height: win.height,
        elevation: win.elevation,
        type: 'window'
      });
    }
  }

  // If no openings, return a single full-size solid wall
  if (openings.length === 0) {
    return [{ x1: wall.x1, y1: wall.y1, x2: wall.x2, y2: wall.y2, hMin: 0, hMax: wallHeight }];
  }

  // Sort openings along the wall path (t from 0 to 1)
  openings.sort((a, b) => a.t - b.t);

  let tCurrent = 0;

  for (const op of openings) {
    // Translate opening width to parameter t-space
    const tWidthHalf = (op.width / 2) / wallLength;
    const tStart = Math.max(0, op.t - tWidthHalf);
    const tEnd = Math.min(1, op.t + tWidthHalf);

    // A. Solid wall segment before the opening
    if (tStart > tCurrent) {
      segments.push({
        x1: wall.x1 + tCurrent * dx,
        y1: wall.y1 + tCurrent * dy,
        x2: wall.x1 + tStart * dx,
        y2: wall.y1 + tStart * dy,
        hMin: 0,
        hMax: wallHeight
      });
    }

    // B. Header/Sill wall segments inside the opening
    const opX1 = wall.x1 + tStart * dx;
    const opY1 = wall.y1 + tStart * dy;
    const opX2 = wall.x1 + tEnd * dx;
    const opY2 = wall.y1 + tEnd * dy;

    if (op.type === 'door') {
      // Wall segment above the door
      if (op.height < wallHeight) {
        segments.push({
          x1: opX1,
          y1: opY1,
          x2: opX2,
          y2: opY2,
          hMin: op.height,
          hMax: wallHeight
        });
      }
    } else if (op.type === 'window') {
      // Sill segment (below window)
      if (op.elevation > 0) {
        segments.push({
          x1: opX1,
          y1: opY1,
          x2: opX2,
          y2: opY2,
          hMin: 0,
          hMax: op.elevation
        });
      }
      // Header segment (above window)
      const winTop = op.elevation + op.height;
      if (winTop < wallHeight) {
        segments.push({
          x1: opX1,
          y1: opY1,
          x2: opX2,
          y2: opY2,
          hMin: winTop,
          hMax: wallHeight
        });
      }
    }

    tCurrent = tEnd;
  }

  // C. Final solid segment after last opening
  if (tCurrent < 1) {
    segments.push({
      x1: wall.x1 + tCurrent * dx,
      y1: wall.y1 + tCurrent * dy,
      x2: wall.x2,
      y2: wall.y2,
      hMin: 0,
      hMax: wallHeight
    });
  }

  return segments;
};

// ----------------------------------------------------
// MAIN SCENE COMPONENT
// ----------------------------------------------------
export const ThreeScene: React.FC<ThreeSceneProps> = ({
  floorplan,
  onChange,
  sceneConfig,
  firstPersonMode
}) => {
  const { walls, doors, windows, furniture, rooms } = floorplan;

  const toggleDoor = (doorId: string) => {
    if (!onChange) return;
    const updated = doors.map(d => 
      d.id === doorId ? { ...d, openAngle: d.openAngle > 10 ? 0 : 80 } : d
    );
    onChange({ ...floorplan, doors: updated });
  };

  // 1. Generate floor texture based on config
  const floorTexture = useMemo(() => {
    return generateFloorTexture(sceneConfig.floorType, sceneConfig.floorColor);
  }, [sceneConfig.floorType, sceneConfig.floorColor]);

  // 1b. Generate wall texture based on config
  const wallTexture = useMemo(() => {
    return generateWallTexture(sceneConfig.wallStyle || 'paint', sceneConfig.wallColor);
  }, [sceneConfig.wallStyle, sceneConfig.wallColor]);

  // 2. Precompute wall segments to render
  const wallSubSegments = useMemo(() => {
    return walls.flatMap((w) =>
      calculateWallSegments(w, doors, windows, sceneConfig.wallHeight)
    );
  }, [walls, doors, windows, sceneConfig.wallHeight]);

  // 3. Environment settings based on Time Of Day
  const environment = useMemo(() => {
    switch (sceneConfig.timeOfDay) {
      case 'sunset':
        return {
          bg: '#1a101e',
          sunColor: '#f97316',
          sunIntensity: 0.95,
          sunPosition: [10, 4, -8] as [number, number, number],
          ambientColor: '#4c1d95',
          ambientIntensity: 0.45,
          interiorLightIntensity: 0.8
        };
      case 'night':
        return {
          bg: '#030712',
          sunColor: '#38bdf8',
          sunIntensity: 0.12,
          sunPosition: [-5, 8, 5] as [number, number, number],
          ambientColor: '#0f172a',
          ambientIntensity: 0.1,
          interiorLightIntensity: 1.2
        };
      case 'day':
      default:
        return {
          bg: '#e0f2fe',
          sunColor: '#fffbeb',
          sunIntensity: 1.4,
          sunPosition: [8, 15, 6] as [number, number, number],
          ambientColor: '#bae6fd',
          ambientIntensity: 0.65,
          interiorLightIntensity: 0.2
        };
    }
  }, [sceneConfig.timeOfDay]);

  // 4. Calculate dynamic ceiling bounds based on existing walls
  const ceilingBounds = useMemo(() => {
    if (walls.length === 0) {
      return {
        centerX: 6,
        centerZ: 4.5,
        width: 30,
        depth: 30
      };
    }

    let minX = Infinity;
    let maxX = -Infinity;
    let minY = Infinity;
    let maxY = -Infinity;

    for (const w of walls) {
      minX = Math.min(minX, w.x1, w.x2);
      maxX = Math.max(maxX, w.x1, w.x2);
      minY = Math.min(minY, w.y1, w.y2);
      maxY = Math.max(maxY, w.y1, w.y2);
    }

    // Add 1.0m buffer padding around the bounds
    const padding = 1.0;
    const paddedMinX = minX - padding;
    const paddedMaxX = maxX + padding;
    const paddedMinY = minY - padding;
    const paddedMaxY = maxY + padding;

    return {
      centerX: (paddedMinX + paddedMaxX) / 2,
      centerZ: (paddedMinY + paddedMaxY) / 2,
      width: paddedMaxX - paddedMinX,
      depth: paddedMaxY - paddedMinY
    };
  }, [walls]);

  // Dynamic sun light positioning and target centering
  const sunTarget = useMemo(() => {
    const obj = new THREE.Object3D();
    obj.position.set(ceilingBounds.centerX, 0, ceilingBounds.centerZ);
    return obj;
  }, [ceilingBounds.centerX, ceilingBounds.centerZ]);

  const sunPosition = useMemo(() => {
    const [rx, ry, rz] = environment.sunPosition;
    return [ceilingBounds.centerX + rx, ry, ceilingBounds.centerZ + rz] as [number, number, number];
  }, [ceilingBounds.centerX, ceilingBounds.centerZ, environment.sunPosition]);

  const shadowSize = useMemo(() => {
    return Math.max(15, ceilingBounds.width / 2 + 4, ceilingBounds.depth / 2 + 4);
  }, [ceilingBounds.width, ceilingBounds.depth]);

  // Render individual furniture types
  const renderFurniture = (item: Furniture) => {
    // Align with our 2D-to-3D coordinates (Y in 2D is Z in 3D)
    const scale: [number, number, number] = [item.scaleX || 1, item.scaleY || 1, item.scaleZ || 1];

    switch (item.type) {
      case 'bed':
        return <BedModel key={item.id} color={item.color} scale={scale} />;
      case 'sofa':
        return <SofaModel key={item.id} color={item.color} scale={scale} />;
      case 'table':
        return <TableModel key={item.id} color={item.color} scale={scale} />;
      case 'table_coffee':
        return <CoffeeTableModel key={item.id} color={item.color} scale={scale} />;
      case 'table_large':
        return <LargeTableModel key={item.id} color={item.color} scale={scale} />;
      case 'chair':
        return <ChairModel key={item.id} color={item.color} scale={scale} />;
      case 'plant':
        return <PlantModel key={item.id} scale={scale} />;
      case 'tv':
        return <TVModel key={item.id} scale={scale} />;
      case 'kitchen':
        return <KitchenModel key={item.id} scale={scale} />;
      case 'toilet':
        return <ToiletModel key={item.id} scale={scale} />;
      case 'bath':
        return <BathModel key={item.id} scale={scale} />;
      case 'desk':
        return <DeskModel key={item.id} color={item.color} scale={scale} />;
      case 'lamp_floor':
        return <FloorLampModel key={item.id} color={item.color} scale={scale} />;
      case 'lamp_desk':
        return <DeskLampModel key={item.id} color={item.color} scale={scale} />;
      case 'sink':
        return <SinkModel key={item.id} scale={scale} />;
      case 'curtain': {
        // Find nearest window to this curtain to match its height and elevation
        let nearestWindow = null;
        let minDist = Infinity;
        for (const win of windows) {
          const dist = Math.sqrt((win.x - item.x) ** 2 + (win.y - item.y) ** 2);
          if (dist < minDist) {
            minDist = dist;
            nearestWindow = win;
          }
        }

        // If a window is within 1.2 meters, align the curtain to it
        if (nearestWindow && minDist < 1.2) {
          const winTop = nearestWindow.elevation + nearestWindow.height;
          // Scale height: default curtain height is 1.45m in model. We hang from winTop + 0.1 down to floor (y = 0.0)
          const targetHeight = winTop + 0.1;
          const heightScale = targetHeight / 1.45;
          // Scale width: default curtain width is 1.6m in model. We stretch to nearestWindow.width * 1.15 for nice overlap
          const widthScale = (nearestWindow.width * 1.15) / 1.6;

          const finalScale: [number, number, number] = [
            widthScale * (item.scaleX || 1),
            heightScale,
            scale[2]
          ];
          return <CurtainModel key={item.id} color={item.color} scale={finalScale} />;
        }

        // Fallback: If no window nearby, make it a standard floor-to-ceiling curtain (2.4m height)
        const heightScale = 2.4 / 1.45;
        const finalScale: [number, number, number] = [scale[0], heightScale, scale[2]];
        return <CurtainModel key={item.id} color={item.color} scale={finalScale} />;
      }
      default:
        return null;
    }
  };

  return (
    <>
      {/* 3D Scene Background color */}
      <color attach="background" args={[environment.bg]} />

      {/* LIGHTING SYSTEM */}
      <ambientLight color={environment.ambientColor} intensity={environment.ambientIntensity} />
      
      {/* Light Target Object */}
      <primitive object={sunTarget} />

      <directionalLight
        color={environment.sunColor}
        intensity={environment.sunIntensity}
        position={sunPosition}
        target={sunTarget}
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-far={shadowSize * 4}
        shadow-camera-near={0.1}
        shadow-camera-left={-shadowSize}
        shadow-camera-right={shadowSize}
        shadow-camera-top={shadowSize}
        shadow-camera-bottom={-shadowSize}
        shadow-bias={-0.0005}
      />

      {/* Warm Interior Ceiling/Pendant pointlights when evening or night */}
      {(sceneConfig.timeOfDay === 'sunset' || sceneConfig.timeOfDay === 'night') &&
        rooms.map((room) => (
          <group key={room.id} position={[room.x, sceneConfig.wallHeight - 0.2, room.y]}>
            {/* Hanging Lamp Cord */}
            <mesh castShadow>
              <cylinderGeometry args={[0.012, 0.012, 0.4]} />
              <meshStandardMaterial color="#000000" roughness={0.9} />
            </mesh>
            {/* Small glowing bulb sphere */}
            <mesh position={[0, -0.2, 0]}>
              <sphereGeometry args={[0.08, 8, 8]} />
              <meshBasicMaterial color="#fef08a" />
            </mesh>
            {/* Actual Three.js PointLight */}
            <pointLight
              color="#fbbf24"
              intensity={environment.interiorLightIntensity}
              distance={6.5}
              decay={1.8}
              castShadow
            />
          </group>
        ))}

      {/* FLOOR PLANE */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow position={[0, 0, 0]}>
        <planeGeometry args={[40, 40]} />
        <meshStandardMaterial map={floorTexture} roughness={0.7} />
      </mesh>

      {/* WALLS GENERATOR */}
      <group>
        {wallSubSegments.map((seg, idx) => {
          const sdx = seg.x2 - seg.x1;
          const sdy = seg.y2 - seg.y1;
          const segmentLength = Math.sqrt(sdx * sdx + sdy * sdy);
          const angle = Math.atan2(sdy, sdx);

          // Positions in 3D: midpoints
          const px = (seg.x1 + seg.x2) / 2;
          const pz = (seg.y1 + seg.y2) / 2;
          const segmentHeight = seg.hMax - seg.hMin;
          const py = (seg.hMin + seg.hMax) / 2;

          return (
            <mesh
              key={idx}
              position={[px, py, pz]}
              rotation={[0, -angle, 0]}
              castShadow
              receiveShadow
            >
              <boxGeometry args={[segmentLength, segmentHeight, sceneConfig.wallThickness]} />
              <meshStandardMaterial
                color={sceneConfig.wallColor}
                map={sceneConfig.wallStyle !== 'paint' ? wallTexture : undefined}
                roughness={0.8}
                metalness={0.05}
              />
            </mesh>
          );
        })}
      </group>

      {/* DOORS RENDERING */}
      <group>
        {doors.map((door) => {
          // Main Panel coordinates
          const radians = door.angle;
          // Animate the door rotation (swing) based on openAngle
          const openRad = -(door.openAngle * Math.PI) / 180;

          return (
            <group key={door.id} position={[door.x, 0, door.y]} rotation={[0, -radians, 0]}>
              {/* Door Frame (Hollow structure: Left post, Right post, Top header) */}
              <mesh position={[-door.width / 2 - 0.02, door.height / 2, 0]} castShadow>
                <boxGeometry args={[0.04, door.height, 0.16]} />
                <meshStandardMaterial color="#cbd5e1" roughness={0.6} />
              </mesh>
              <mesh position={[door.width / 2 + 0.02, door.height / 2, 0]} castShadow>
                <boxGeometry args={[0.04, door.height, 0.16]} />
                <meshStandardMaterial color="#cbd5e1" roughness={0.6} />
              </mesh>
              <mesh position={[0, door.height + 0.02, 0]} castShadow>
                <boxGeometry args={[door.width + 0.08, 0.04, 0.16]} />
                <meshStandardMaterial color="#cbd5e1" roughness={0.6} />
              </mesh>

              {/* Hinge group to rotate the panel */}
              <group position={[-door.width / 2, 0, 0]} rotation={[0, openRad, 0]}>
                {/* Door Panel */}
                <mesh 
                  position={[door.width / 2, door.height / 2, 0]} 
                  castShadow
                  onClick={(e) => {
                    e.stopPropagation();
                    toggleDoor(door.id);
                  }}
                  onPointerOver={(e) => {
                    e.stopPropagation();
                    document.body.style.cursor = 'pointer';
                  }}
                  onPointerOut={(e) => {
                    e.stopPropagation();
                    document.body.style.cursor = 'auto';
                  }}
                >
                  <boxGeometry args={[door.width - 0.02, door.height - 0.02, 0.04]} />
                  <meshStandardMaterial color="#7c2d12" roughness={0.7} />
                </mesh>
                {/* Brass Door handle */}
                <mesh position={[door.width - 0.08, door.height / 2, 0.04]} castShadow>
                  <sphereGeometry args={[0.024, 8, 8]} />
                  <meshStandardMaterial color="#fbbf24" metalness={0.9} roughness={0.1} />
                </mesh>
              </group>
            </group>
          );
        })}
      </group>

      {/* WINDOWS RENDERING */}
      <group>
        {windows.map((win) => {
          const radians = win.angle;
          const winCenterY = win.elevation + win.height / 2;

          return (
            <group key={win.id} position={[win.x, winCenterY, win.y]} rotation={[0, -radians, 0]}>
              {/* Hollow Window Frame (Left, Right, Bottom, Top borders) */}
              <mesh position={[-win.width / 2 + 0.02, 0, 0]} castShadow>
                <boxGeometry args={[0.04, win.height, 0.16]} />
                <meshStandardMaterial color="#cbd5e1" roughness={0.5} />
              </mesh>
              <mesh position={[win.width / 2 - 0.02, 0, 0]} castShadow>
                <boxGeometry args={[0.04, win.height, 0.16]} />
                <meshStandardMaterial color="#cbd5e1" roughness={0.5} />
              </mesh>
              <mesh position={[0, -win.height / 2 + 0.02, 0]} castShadow>
                <boxGeometry args={[win.width - 0.08, 0.04, 0.16]} />
                <meshStandardMaterial color="#cbd5e1" roughness={0.5} />
              </mesh>
              <mesh position={[0, win.height / 2 - 0.02, 0]} castShadow>
                <boxGeometry args={[win.width - 0.08, 0.04, 0.16]} />
                <meshStandardMaterial color="#cbd5e1" roughness={0.5} />
              </mesh>

              {/* Glass Sheet */}
              <mesh position={[0, 0, 0]}>
                <boxGeometry args={[win.width - 0.08, win.height - 0.08, 0.02]} />
                <meshStandardMaterial
                  color="#e0f2fe"
                  transparent
                  opacity={0.25}
                  roughness={0.05}
                  metalness={0.9}
                />
              </mesh>
              {/* Frame crossbars */}
              <mesh castShadow>
                <boxGeometry args={[0.02, win.height - 0.08, 0.03]} />
                <meshStandardMaterial color="#94a3b8" />
              </mesh>
              <mesh castShadow>
                <boxGeometry args={[win.width - 0.08, 0.02, 0.03]} />
                <meshStandardMaterial color="#94a3b8" />
              </mesh>
            </group>
          );
        })}
      </group>

      {/* FURNITURE SPAWNER */}
      <group>
        {furniture.map((item) => (
          <group key={item.id} position={[item.x, 0, item.y]} rotation={[0, -item.rotation, 0]}>
            {renderFurniture(item)}
          </group>
        ))}
      </group>

      {/* CEILING PLANE (Toggled by configuration) */}
      {sceneConfig.showCeiling && (
        <mesh position={[ceilingBounds.centerX, sceneConfig.wallHeight + 0.05, ceilingBounds.centerZ]} receiveShadow castShadow>
          <boxGeometry args={[ceilingBounds.width, 0.15, ceilingBounds.depth]} />
          <meshStandardMaterial color="#f8fafc" roughness={0.9} />
        </mesh>
      )}

      {/* FIRST PERSON CAMERA MOVEMENT & COLLISION */}
      <WalkthroughControls
        walls={wallSubSegments}
        active={firstPersonMode}
        speed={sceneConfig.firstPersonSpeed}
      />
    </>
  );
};
