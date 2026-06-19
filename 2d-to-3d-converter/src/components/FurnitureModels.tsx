import React from 'react';

interface ModelProps {
  color?: string;
  scale?: [number, number, number];
}

// 1. Bed Model
export const BedModel: React.FC<ModelProps> = ({ color = '#4f46e5', scale = [1, 1, 1] }) => {
  return (
    <group scale={scale}>
      {/* Wooden Frame / Headboard */}
      <mesh position={[0, 0.1, -0.95]} castShadow receiveShadow>
        <boxGeometry args={[1.6, 0.8, 0.1]} />
        <meshStandardMaterial color="#8b5a2b" roughness={0.7} />
      </mesh>
      <mesh position={[0, 0.05, 0]} castShadow receiveShadow>
        <boxGeometry args={[1.6, 0.15, 2.0]} />
        <meshStandardMaterial color="#8b5a2b" roughness={0.7} />
      </mesh>
      
      {/* Mattress */}
      <mesh position={[0, 0.2, 0.05]} castShadow receiveShadow>
        <boxGeometry args={[1.5, 0.22, 1.8]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.9} />
      </mesh>
      
      {/* Blanket/Duvet */}
      <mesh position={[0, 0.25, 0.4]} castShadow receiveShadow>
        <boxGeometry args={[1.52, 0.24, 1.1]} />
        <meshStandardMaterial color={color} roughness={0.8} />
      </mesh>
      
      {/* Pillows */}
      <mesh position={[-0.4, 0.32, -0.65]} rotation={[0.1, 0, 0]} castShadow>
        <boxGeometry args={[0.5, 0.1, 0.35]} />
        <meshStandardMaterial color="#e2e8f0" roughness={0.9} />
      </mesh>
      <mesh position={[0.4, 0.32, -0.65]} rotation={[0.1, 0, 0]} castShadow>
        <boxGeometry args={[0.5, 0.1, 0.35]} />
        <meshStandardMaterial color="#e2e8f0" roughness={0.9} />
      </mesh>
    </group>
  );
};

// 2. Sofa Model
export const SofaModel: React.FC<ModelProps> = ({ color = '#475569', scale = [1, 1, 1] }) => {
  return (
    <group scale={scale}>
      {/* Base cushion */}
      <mesh position={[0, 0.2, 0]} castShadow receiveShadow>
        <boxGeometry args={[2.0, 0.2, 0.8]} />
        <meshStandardMaterial color={color} roughness={0.6} />
      </mesh>
      {/* Backrest */}
      <mesh position={[0, 0.5, -0.32]} castShadow receiveShadow>
        <boxGeometry args={[2.0, 0.5, 0.16]} />
        <meshStandardMaterial color={color} roughness={0.6} />
      </mesh>
      {/* Left armrest */}
      <mesh position={[-0.92, 0.35, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.16, 0.5, 0.8]} />
        <meshStandardMaterial color={color} roughness={0.6} />
      </mesh>
      {/* Right armrest */}
      <mesh position={[0.92, 0.35, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.16, 0.5, 0.8]} />
        <meshStandardMaterial color={color} roughness={0.6} />
      </mesh>
      {/* Sofa legs (4 cylinders) */}
      {[[-0.9, -0.9], [-0.9, 0.3], [0.9, -0.9], [0.9, 0.3]].map(([x, z], idx) => (
        <mesh key={idx} position={[x, 0.05, z]} castShadow>
          <cylinderGeometry args={[0.03, 0.02, 0.1, 8]} />
          <meshStandardMaterial color="#1e293b" metalness={0.5} roughness={0.3} />
        </mesh>
      ))}
    </group>
  );
};

// 3. Table Model
export const TableModel: React.FC<ModelProps> = ({ color = '#d97706', scale = [1, 1, 1] }) => {
  return (
    <group scale={scale}>
      {/* Tabletop */}
      <mesh position={[0, 0.73, 0]} castShadow receiveShadow>
        <boxGeometry args={[1.4, 0.04, 0.8]} />
        <meshStandardMaterial color={color} roughness={0.6} />
      </mesh>
      {/* 4 Legs */}
      {[[-0.6, -0.3], [-0.6, 0.3], [0.6, -0.3], [0.6, 0.3]].map(([x, z], idx) => (
        <mesh key={idx} position={[x, 0.36, z]} castShadow>
          <cylinderGeometry args={[0.03, 0.03, 0.72, 8]} />
          <meshStandardMaterial color="#1e293b" metalness={0.7} roughness={0.2} />
        </mesh>
      ))}
    </group>
  );
};

// 4. Chair Model
export const ChairModel: React.FC<ModelProps> = ({ color = '#0284c7', scale = [1, 1, 1] }) => {
  return (
    <group scale={scale}>
      {/* Seat */}
      <mesh position={[0, 0.43, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.42, 0.04, 0.42]} />
        <meshStandardMaterial color={color} roughness={0.7} />
      </mesh>
      {/* Backrest */}
      <mesh position={[0, 0.72, -0.19]} castShadow>
        <boxGeometry args={[0.40, 0.54, 0.04]} />
        <meshStandardMaterial color={color} roughness={0.7} />
      </mesh>
      {/* Angled Legs */}
      {[[-0.18, -0.18, 0.05], [-0.18, 0.18, -0.05], [0.18, -0.18, 0.05], [0.18, 0.18, -0.05]].map(([x, z, angle], idx) => (
        <mesh
          key={idx}
          position={[x, 0.21, z]}
          rotation={[angle, 0, 0]}
          castShadow
        >
          <cylinderGeometry args={[0.02, 0.015, 0.42, 8]} />
          <meshStandardMaterial color="#1e293b" metalness={0.6} roughness={0.3} />
        </mesh>
      ))}
    </group>
  );
};

// 5. Plant Model
export const PlantModel: React.FC<ModelProps> = ({ scale = [1, 1, 1] }) => {
  return (
    <group scale={scale}>
      {/* Terracotta Pot */}
      <mesh position={[0, 0.2, 0]} castShadow>
        <cylinderGeometry args={[0.22, 0.15, 0.4, 16]} />
        <meshStandardMaterial color="#c2410c" roughness={0.8} />
      </mesh>
      {/* Soil */}
      <mesh position={[0, 0.38, 0]}>
        <cylinderGeometry args={[0.20, 0.19, 0.02, 16]} />
        <meshStandardMaterial color="#451a03" roughness={0.9} />
      </mesh>
      {/* Leaves (Multiple spheres & cones grouped) */}
      <mesh position={[0, 0.55, 0]} castShadow>
        <sphereGeometry args={[0.28, 12, 12]} />
        <meshStandardMaterial color="#15803d" roughness={0.9} />
      </mesh>
      <mesh position={[-0.15, 0.7, 0.1]} rotation={[0.2, 0, 0.3]} castShadow>
        <coneGeometry args={[0.16, 0.5, 8]} />
        <meshStandardMaterial color="#166534" roughness={0.9} />
      </mesh>
      <mesh position={[0.15, 0.72, -0.1]} rotation={[-0.2, 0, -0.3]} castShadow>
        <coneGeometry args={[0.14, 0.45, 8]} />
        <meshStandardMaterial color="#166534" roughness={0.9} />
      </mesh>
      <mesh position={[0.05, 0.8, 0.15]} rotation={[0.3, -0.2, 0.1]} castShadow>
        <coneGeometry args={[0.12, 0.4, 8]} />
        <meshStandardMaterial color="#22c55e" roughness={0.9} />
      </mesh>
    </group>
  );
};

// 6. TV & Console Model
export const TVModel: React.FC<ModelProps> = ({ scale = [1, 1, 1] }) => {
  return (
    <group scale={scale}>
      {/* Wooden Console */}
      <mesh position={[0, 0.25, 0]} castShadow receiveShadow>
        <boxGeometry args={[1.8, 0.5, 0.45]} />
        <meshStandardMaterial color="#3f2305" roughness={0.7} />
      </mesh>
      {/* Console details (shelves) */}
      <mesh position={[0, 0.25, 0.01]} castShadow>
        <boxGeometry args={[1.7, 0.36, 0.44]} />
        <meshStandardMaterial color="#1c0f02" roughness={0.9} />
      </mesh>
      {/* TV Screen */}
      <group position={[0, 0.5, 0]}>
        {/* Stand */}
        <mesh position={[0, 0.03, 0]} castShadow>
          <boxGeometry args={[0.4, 0.04, 0.2]} />
          <meshStandardMaterial color="#111" metalness={0.8} roughness={0.2} />
        </mesh>
        <mesh position={[0, 0.12, 0]} castShadow>
          <boxGeometry args={[0.08, 0.18, 0.05]} />
          <meshStandardMaterial color="#111" metalness={0.8} roughness={0.2} />
        </mesh>
        {/* Panel */}
        <mesh position={[0, 0.65, 0]} castShadow>
          <boxGeometry args={[1.5, 0.85, 0.06]} />
          <meshStandardMaterial color="#18181b" metalness={0.7} roughness={0.15} />
        </mesh>
        {/* Glowing Screen Content */}
        <mesh position={[0, 0.65, 0.035]}>
          <planeGeometry args={[1.44, 0.78]} />
          <meshBasicMaterial color="#0284c7" toneMapped={false} />
        </mesh>
        {/* Ambient Backlight (soft point light behind TV for premium vibe) */}
        <pointLight position={[0, 0.65, -0.2]} color="#38bdf8" intensity={0.4} distance={2.5} decay={2} />
      </group>
    </group>
  );
};

// 7. Kitchen Cabinet Model
export const KitchenModel: React.FC<ModelProps> = ({ scale = [1, 1, 1] }) => {
  return (
    <group scale={scale}>
      {/* Base Cabinets */}
      <mesh position={[0, 0.45, 0]} castShadow receiveShadow>
        <boxGeometry args={[2.2, 0.9, 0.6]} />
        <meshStandardMaterial color="#f1f5f9" roughness={0.4} />
      </mesh>
      {/* Countertop */}
      <mesh position={[0, 0.92, 0]} castShadow receiveShadow>
        <boxGeometry args={[2.22, 0.04, 0.62]} />
        <meshStandardMaterial color="#475569" roughness={0.2} />
      </mesh>
      {/* Sink cutout inside countertop */}
      <mesh position={[-0.4, 0.945, 0]} castShadow>
        <boxGeometry args={[0.5, 0.01, 0.4]} />
        <meshStandardMaterial color="#94a3b8" metalness={0.9} roughness={0.1} />
      </mesh>
      {/* Faucet */}
      <group position={[-0.4, 1.0, -0.15]}>
        <mesh castShadow>
          <cylinderGeometry args={[0.015, 0.015, 0.15]} />
          <meshStandardMaterial color="#cbd5e1" metalness={0.9} roughness={0.1} />
        </mesh>
        <mesh position={[0, 0.1, 0.05]} rotation={[Math.PI / 2, 0, 0]} castShadow>
          <cylinderGeometry args={[0.012, 0.012, 0.1]} />
          <meshStandardMaterial color="#cbd5e1" metalness={0.9} roughness={0.1} />
        </mesh>
      </group>
      {/* Stove Elements */}
      {[[0.3, -0.1], [0.3, 0.1], [0.6, -0.1], [0.6, 0.1]].map(([x, z], idx) => (
        <mesh key={idx} position={[x, 0.945, z]} rotation={[-Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.08, 0.08, 0.005, 12]} />
          <meshStandardMaterial color="#1e293b" metalness={0.5} roughness={0.4} />
        </mesh>
      ))}
      {/* Tall Fridge Block */}
      <mesh position={[1.3, 0.95, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.68, 1.9, 0.6]} />
        <meshStandardMaterial color="#cbd5e1" metalness={0.8} roughness={0.2} />
      </mesh>
      {/* Fridge Handles */}
      <mesh position={[1.05, 1.1, 0.31]} castShadow>
        <boxGeometry args={[0.02, 0.4, 0.02]} />
        <meshStandardMaterial color="#64748b" metalness={0.9} roughness={0.1} />
      </mesh>
      <mesh position={[1.05, 0.5, 0.31]} castShadow>
        <boxGeometry args={[0.02, 0.3, 0.02]} />
        <meshStandardMaterial color="#64748b" metalness={0.9} roughness={0.1} />
      </mesh>
    </group>
  );
};

// 8. Toilet Model
export const ToiletModel: React.FC<ModelProps> = ({ scale = [1, 1, 1] }) => {
  return (
    <group scale={scale}>
      {/* Base Bowl */}
      <mesh position={[0, 0.2, 0.1]} castShadow>
        <cylinderGeometry args={[0.2, 0.16, 0.4, 16]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.1} />
      </mesh>
      {/* Seat Cover */}
      <mesh position={[0, 0.41, 0.1]} rotation={[0.05, 0, 0]} castShadow>
        <boxGeometry args={[0.42, 0.03, 0.46]} />
        <meshStandardMaterial color="#f1f5f9" roughness={0.2} />
      </mesh>
      {/* Water Tank */}
      <mesh position={[0, 0.58, -0.2]} castShadow>
        <boxGeometry args={[0.48, 0.45, 0.22]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.1} />
      </mesh>
      {/* Flush Button */}
      <mesh position={[0.16, 0.81, -0.09]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.025, 0.025, 0.01, 8]} />
        <meshStandardMaterial color="#cbd5e1" metalness={0.9} roughness={0.1} />
      </mesh>
    </group>
  );
};

// 9. Bathtub Model
export const BathModel: React.FC<ModelProps> = ({ scale = [1, 1, 1] }) => {
  return (
    <group scale={scale}>
      {/* Outer Shell */}
      <mesh position={[0, 0.28, 0]} castShadow receiveShadow>
        <boxGeometry args={[1.7, 0.56, 0.85]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.1} />
      </mesh>
      {/* Inner tub water layer (translucent blue plane) */}
      <mesh position={[0, 0.48, 0]}>
        <boxGeometry args={[1.56, 0.02, 0.71]} />
        <meshStandardMaterial color="#38bdf8" transparent opacity={0.6} roughness={0.1} />
      </mesh>
    </group>
  );
};

// 10. Desk Model with Laptop
export const DeskModel: React.FC<ModelProps> = ({ color = '#451a03', scale = [1, 1, 1] }) => {
  return (
    <group scale={scale}>
      {/* Desk Top */}
      <mesh position={[0, 0.72, 0]} castShadow receiveShadow>
        <boxGeometry args={[1.2, 0.04, 0.6]} />
        <meshStandardMaterial color={color} roughness={0.6} />
      </mesh>
      {/* Two panel sides instead of legs (modern desk) */}
      <mesh position={[-0.56, 0.35, 0]} castShadow>
        <boxGeometry args={[0.04, 0.7, 0.58]} />
        <meshStandardMaterial color={color} roughness={0.6} />
      </mesh>
      <mesh position={[0.56, 0.35, 0]} castShadow>
        <boxGeometry args={[0.04, 0.7, 0.58]} />
        <meshStandardMaterial color={color} roughness={0.6} />
      </mesh>
      {/* Back privacy panel */}
      <mesh position={[0, 0.45, -0.26]} castShadow>
        <boxGeometry args={[1.08, 0.5, 0.02]} />
        <meshStandardMaterial color={color} roughness={0.7} />
      </mesh>
      
      {/* Stylized Laptop on the Desk */}
      <group position={[0, 0.74, 0]}>
        {/* Laptop Base */}
        <mesh position={[0, 0.005, 0]} castShadow>
          <boxGeometry args={[0.3, 0.01, 0.2]} />
          <meshStandardMaterial color="#64748b" metalness={0.9} roughness={0.2} />
        </mesh>
        {/* Laptop Screen (angled open) */}
        <mesh position={[0, 0.09, -0.09]} rotation={[-0.2, 0, 0]} castShadow>
          <boxGeometry args={[0.3, 0.18, 0.008]} />
          <meshStandardMaterial color="#64748b" metalness={0.9} roughness={0.2} />
        </mesh>
        {/* Glowing Screen display */}
        <mesh position={[0, 0.09, -0.084]} rotation={[-0.2, 0, 0]}>
          <planeGeometry args={[0.28, 0.16]} />
          <meshBasicMaterial color="#38bdf8" toneMapped={false} />
        </mesh>
        <pointLight position={[0, 0.12, 0.05]} color="#60a5fa" intensity={0.15} distance={1.0} />
      </group>
    </group>
  );
};

// 11. Floor Lamp Model with Real Point Light
export const FloorLampModel: React.FC<ModelProps> = ({ color = '#fef08a', scale = [1, 1, 1] }) => {
  return (
    <group scale={scale}>
      {/* Base */}
      <mesh position={[0, 0.02, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.2, 0.2, 0.04, 16]} />
        <meshStandardMaterial color="#334155" metalness={0.7} roughness={0.2} />
      </mesh>
      {/* Pole */}
      <mesh position={[0, 0.7, 0]} castShadow>
        <cylinderGeometry args={[0.02, 0.02, 1.4, 8]} />
        <meshStandardMaterial color="#475569" metalness={0.8} roughness={0.1} />
      </mesh>
      {/* Lampshade */}
      <mesh position={[0, 1.35, 0]} castShadow>
        <cylinderGeometry args={[0.18, 0.24, 0.3, 16]} />
        <meshStandardMaterial color={color} roughness={0.9} emissive="#fef08a" emissiveIntensity={0.2} />
      </mesh>
      {/* Bulb Light Source */}
      <pointLight position={[0, 1.35, 0]} color="#fef08a" intensity={0.9} distance={6.0} decay={2} castShadow />
    </group>
  );
};

// 12. Desk Lamp Model with Point Light
export const DeskLampModel: React.FC<ModelProps> = ({ scale = [1, 1, 1] }) => {
  return (
    <group scale={scale}>
      {/* Base */}
      <mesh position={[0, 0.015, 0]} castShadow>
        <cylinderGeometry args={[0.12, 0.12, 0.03, 16]} />
        <meshStandardMaterial color="#1e293b" metalness={0.6} roughness={0.3} />
      </mesh>
      {/* Neck (Angled stem) */}
      <mesh position={[0.05, 0.2, 0]} rotation={[0, 0, -0.3]} castShadow>
        <cylinderGeometry args={[0.015, 0.015, 0.35, 8]} />
        <meshStandardMaterial color="#475569" metalness={0.8} roughness={0.2} />
      </mesh>
      {/* Shade */}
      <mesh position={[0.12, 0.38, 0]} rotation={[0, 0, -0.6]} castShadow>
        <coneGeometry args={[0.1, 0.16, 16]} />
        <meshStandardMaterial color="#64748b" roughness={0.5} emissive="#fef08a" emissiveIntensity={0.2} />
      </mesh>
      {/* Light Source pointing down-ish */}
      <pointLight position={[0.12, 0.36, 0]} color="#fef08a" intensity={0.7} distance={3.5} decay={2} />
    </group>
  );
};

// 13. Coffee Table Model
export const CoffeeTableModel: React.FC<ModelProps> = ({ color = '#78350f', scale = [1, 1, 1] }) => {
  return (
    <group scale={scale}>
      {/* Tabletop */}
      <mesh position={[0, 0.4, 0]} castShadow receiveShadow>
        <boxGeometry args={[1.0, 0.03, 0.6]} />
        <meshStandardMaterial color={color} roughness={0.5} />
      </mesh>
      {/* 4 Legs */}
      {[[-0.42, -0.22], [-0.42, 0.22], [0.42, -0.22], [0.42, 0.22]].map(([x, z], idx) => (
        <mesh key={idx} position={[x, 0.19, z]} castShadow>
          <cylinderGeometry args={[0.02, 0.02, 0.38, 8]} />
          <meshStandardMaterial color="#1e293b" metalness={0.6} roughness={0.2} />
        </mesh>
      ))}
    </group>
  );
};

// 14. Large Table Model
export const LargeTableModel: React.FC<ModelProps> = ({ color = '#854d0e', scale = [1, 1, 1] }) => {
  return (
    <group scale={scale}>
      {/* Tabletop */}
      <mesh position={[0, 0.75, 0]} castShadow receiveShadow>
        <boxGeometry args={[2.2, 0.05, 1.0]} />
        <meshStandardMaterial color={color} roughness={0.6} />
      </mesh>
      {/* 4 Thick Legs */}
      {[[-0.96, -0.4], [-0.96, 0.4], [0.96, -0.4], [0.96, 0.4]].map(([x, z], idx) => (
        <mesh key={idx} position={[x, 0.36, z]} castShadow>
          <boxGeometry args={[0.08, 0.72, 0.08]} />
          <meshStandardMaterial color="#334155" roughness={0.7} />
        </mesh>
      ))}
    </group>
  );
};

// 15. Sink Model
export const SinkModel: React.FC<ModelProps> = ({ scale = [1, 1, 1] }) => {
  return (
    <group scale={scale}>
      {/* Countertop/Cabinet */}
      <mesh position={[0, 0.425, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.8, 0.85, 0.6]} />
        <meshStandardMaterial color="#f1f5f9" roughness={0.7} />
      </mesh>
      {/* Sink Basin Inner */}
      <mesh position={[0, 0.86, 0]} castShadow>
        <boxGeometry args={[0.6, 0.02, 0.45]} />
        <meshStandardMaterial color="#ffffff" roughness={0.1} metalness={0.9} />
      </mesh>
      {/* Faucet (metal pole + spout) */}
      <mesh position={[0, 0.94, -0.18]} castShadow>
        <cylinderGeometry args={[0.015, 0.015, 0.16, 8]} />
        <meshStandardMaterial color="#cbd5e1" metalness={0.9} roughness={0.1} />
      </mesh>
      <mesh position={[0, 1.02, -0.12]} rotation={[Math.PI / 2, 0, 0]} castShadow>
        <cylinderGeometry args={[0.012, 0.012, 0.12, 8]} />
        <meshStandardMaterial color="#cbd5e1" metalness={0.9} roughness={0.1} />
      </mesh>
    </group>
  );
};

// 16. Curtain Model
export const CurtainModel: React.FC<ModelProps> = ({ color = '#e2e8f0', scale = [1, 1, 1] }) => {
  return (
    <group scale={scale}>
      {/* Horizontal pole */}
      <mesh position={[0, 1.45, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
        <cylinderGeometry args={[0.02, 0.02, 1.6, 8]} />
        <meshStandardMaterial color="#d97706" metalness={0.5} roughness={0.4} />
      </mesh>
      {/* Left Curtain panel */}
      <mesh position={[-0.6, 0.7, 0.04]} castShadow receiveShadow>
        <boxGeometry args={[0.35, 1.4, 0.03]} />
        <meshStandardMaterial color={color} roughness={0.9} />
      </mesh>
      {/* Right Curtain panel */}
      <mesh position={[0.6, 0.7, 0.04]} castShadow receiveShadow>
        <boxGeometry args={[0.35, 1.4, 0.03]} />
        <meshStandardMaterial color={color} roughness={0.9} />
      </mesh>
    </group>
  );
};
