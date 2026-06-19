import React from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import { ThreeScene } from './ThreeScene';
import type { Floorplan, SceneConfig } from '../types';

interface ThreeCanvasProps {
  floorplan: Floorplan;
  onChange?: (newFloorplan: Floorplan) => void;
  sceneConfig: SceneConfig;
  firstPersonMode: boolean;
}

export const ThreeCanvas: React.FC<ThreeCanvasProps> = ({
  floorplan,
  onChange,
  sceneConfig,
  firstPersonMode
}) => {
  const [isLocked, setIsLocked] = React.useState(false);
  const containerRef = React.useRef<HTMLDivElement | null>(null);

  // Track pointer lock state to show/hide walkthrough instructions
  React.useEffect(() => {
    const handleLockChange = () => {
      const canvasEl = containerRef.current?.querySelector('canvas');
      setIsLocked(document.pointerLockElement === canvasEl);
    };

    document.addEventListener('pointerlockchange', handleLockChange);
    return () => {
      document.removeEventListener('pointerlockchange', handleLockChange);
    };
  }, []);

  const handleStartExploring = () => {
    const canvasEl = containerRef.current?.querySelector('canvas');
    if (canvasEl) {
      canvasEl.requestPointerLock();
    }
  };

  // Find approximate center of the floorplan to focus the OrbitControls camera
  const center = React.useMemo(() => {
    if (floorplan.walls.length === 0) return [4, 0, 3];
    
    let sumX = 0;
    let sumY = 0;
    let count = 0;
    
    floorplan.walls.forEach(w => {
      sumX += w.x1 + w.x2;
      sumY += w.y1 + w.y2;
      count += 2;
    });
    
    return [sumX / count, 0, sumY / count];
  }, [floorplan]);

  return (
    <div ref={containerRef} style={containerStyle}>
      <Canvas
        shadows
        camera={{
          position: firstPersonMode ? [center[0], 1.6, center[2]] : [center[0] - 5, 8, center[2] + 8],
          fov: 60,
          near: 0.1,
          far: 1000
        }}
      >
        <ThreeScene
          floorplan={floorplan}
          onChange={onChange}
          sceneConfig={sceneConfig}
          firstPersonMode={firstPersonMode}
        />
        
        {/* Only enable OrbitControls in Dollhouse/Orbit Mode */}
        {!firstPersonMode && (
          <OrbitControls
            makeDefault
            target={[center[0], 0, center[2]]}
            maxPolarAngle={Math.PI / 2.1} // prevent going below ground
            minDistance={2}
            maxDistance={40}
            enableDamping
            dampingFactor={0.05}
          />
        )}
      </Canvas>

      {/* WALKTHROUGH OVERLAYS */}
      {firstPersonMode && !isLocked && (
        <div style={instructionsStyle}>
          <div style={popupStyle}>
            <h3 style={popupTitle}>Walkthrough Mode</h3>
            <p style={popupDesc}>Click inside the 3D window to control the camera.</p>
            <div style={controlsLayout}>
              <div><strong>WASD / Arrows</strong>: Move around</div>
              <div><strong>Mouse Drag / Move</strong>: Look around</div>
              <div><strong>ESC</strong>: Exit controls / View rules</div>
            </div>
            <button onClick={handleStartExploring} style={btnStyle}>Start Exploring</button>
          </div>
        </div>
      )}

      {firstPersonMode && isLocked && (
        <div style={crosshairStyle}>+</div>
      )}
    </div>
  );
};

const containerStyle: React.CSSProperties = {
  width: '100%',
  height: '100%',
  position: 'relative',
  backgroundColor: '#0f172a',
  borderRadius: '12px',
  overflow: 'hidden'
};

const instructionsStyle: React.CSSProperties = {
  position: 'absolute',
  top: 0,
  left: 0,
  right: 0,
  bottom: 0,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  backgroundColor: 'rgba(15, 23, 42, 0.75)',
  color: 'white',
  fontFamily: 'Inter, system-ui, sans-serif',
  zIndex: 100,
  borderRadius: '12px',
  transition: 'opacity 0.2s ease-in-out'
};

const popupStyle: React.CSSProperties = {
  backgroundColor: '#1e293b',
  border: '1px solid #334155',
  borderRadius: '16px',
  padding: '24px 32px',
  maxWidth: '400px',
  textAlign: 'center',
  boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.5), 0 10px 10px -5px rgba(0, 0, 0, 0.5)'
};

const popupTitle: React.CSSProperties = {
  margin: '0 0 8px 0',
  fontSize: '20px',
  fontWeight: 'bold',
  color: '#f8fafc'
};

const popupDesc: React.CSSProperties = {
  margin: '0 0 16px 0',
  fontSize: '14px',
  color: '#94a3b8'
};

const controlsLayout: React.CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  gap: '8px',
  margin: '16px 0',
  textAlign: 'left',
  fontSize: '14px',
  color: '#cbd5e1'
};

const btnStyle: React.CSSProperties = {
  backgroundColor: '#6366f1',
  color: 'white',
  border: 'none',
  padding: '10px 20px',
  borderRadius: '8px',
  fontWeight: 'bold',
  cursor: 'pointer',
  transition: 'background-color 0.2s',
  marginTop: '8px',
  width: '100%'
};

const crosshairStyle: React.CSSProperties = {
  position: 'absolute',
  top: '50%',
  left: '50%',
  transform: 'translate(-50%, -50%)',
  color: 'rgba(255, 255, 255, 0.6)',
  fontSize: '24px',
  fontWeight: '300',
  pointerEvents: 'none',
  userSelect: 'none',
  zIndex: 99
};

export default ThreeCanvas;
