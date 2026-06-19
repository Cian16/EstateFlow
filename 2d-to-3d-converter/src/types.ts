export interface Wall {
  id: string;
  x1: number; // grid coords (meters)
  y1: number;
  x2: number;
  y2: number;
  thickness: number; // meters, e.g. 0.15
  height: number;    // meters, e.g. 2.8
  color?: string;    // specific paint color
}

export interface Door {
  id: string;
  x: number;
  y: number;
  angle: number; // in radians
  width: number;  // e.g. 0.9
  height: number; // e.g. 2.0
  openAngle: number; // degrees, e.g. 0 to 90
}

export interface Window {
  id: string;
  x: number;
  y: number;
  angle: number;  // in radians
  width: number;   // e.g. 1.2
  height: number;  // e.g. 1.2
  elevation: number; // height from floor, e.g. 0.9
}

export type FurnitureType =
  | 'sofa'
  | 'bed'
  | 'table'
  | 'table_coffee'
  | 'table_large'
  | 'chair'
  | 'plant'
  | 'tv'
  | 'kitchen'
  | 'toilet'
  | 'bath'
  | 'rug'
  | 'desk'
  | 'lamp_floor'
  | 'lamp_desk'
  | 'sink'
  | 'curtain'
  | 'door_sensor'
  | 'window_sensor';

export interface Furniture {
  id: string;
  type: FurnitureType;
  x: number;
  y: number;
  rotation: number; // radians
  scaleX?: number;
  scaleY?: number;
  scaleZ?: number;
  color?: string;
}

export interface Room {
  id: string;
  name: string; // e.g., "Living Room", "Bedroom", "Bathroom"
  x: number;    // label center X
  y: number;    // label center Y
  area?: number;
}

export interface Floorplan {
  walls: Wall[];
  doors: Door[];
  windows: Window[];
  furniture: Furniture[];
  rooms: Room[];
}

export type FloorType = 'wood' | 'tile' | 'carpet' | 'concrete' | 'parquet' | 'marble';
export type WallStyle = 'paint' | 'brick' | 'wood_panel' | 'stripe' | 'floral';
export type TimeOfDay = 'day' | 'sunset' | 'night';

export interface SceneConfig {
  wallHeight: number;
  wallThickness: number;
  wallColor: string;
  wallStyle: WallStyle;
  floorType: FloorType;
  floorColor: string;
  timeOfDay: TimeOfDay;
  showCeiling: boolean;
  ambientIntensity: number;
  firstPersonSpeed: number;
}
