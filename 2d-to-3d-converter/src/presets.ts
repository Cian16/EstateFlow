import type { Floorplan } from './types';

export interface PresetFloorplan {
  id: string;
  name: string;
  description: string;
  floorplan: Floorplan;
}

export const PRESET_FLOORPLANS: PresetFloorplan[] = [
  {
    id: 'studio',
    name: 'Cozy Studio Apartment',
    description: 'A modern, open-concept studio flat with a combined living/sleeping area, separate kitchen counter, and bathroom.',
    floorplan: {
      walls: [
        // Exterior perimeter (8m x 6m)
        { id: 'ext-w1', x1: 0, y1: 0, x2: 8, y2: 0, thickness: 0.2, height: 2.8 },
        { id: 'ext-w2', x1: 8, y1: 0, x2: 8, y2: 6, thickness: 0.2, height: 2.8 },
        { id: 'ext-w3', x1: 8, y1: 6, x2: 0, y2: 6, thickness: 0.2, height: 2.8 },
        { id: 'ext-w4', x1: 0, y1: 6, x2: 0, y2: 0, thickness: 0.2, height: 2.8 },
        // Bathroom Walls
        { id: 'bath-w1', x1: 0, y1: 2.5, x2: 3, y2: 2.5, thickness: 0.12, height: 2.8 },
        { id: 'bath-w2', x1: 3, y1: 2.5, x2: 3, y2: 0, thickness: 0.12, height: 2.8 }
      ],
      doors: [
        // Main entrance (x: 4.5, y: 0, pointing up)
        { id: 'door-main', x: 4.5, y: 0, angle: 0, width: 0.9, height: 2.0, openAngle: 35 },
        // Bathroom door (x: 3, y: 1.25, pointing left)
        { id: 'door-bath', x: 3, y: 1.25, angle: Math.PI / 2, width: 0.8, height: 2.0, openAngle: 45 }
      ],
      windows: [
        // Large living room window
        { id: 'win-living', x: 8, y: 4, angle: Math.PI / 2, width: 1.6, height: 1.5, elevation: 0.7 },
        // Bedroom window
        { id: 'win-bed', x: 6, y: 6, angle: 0, width: 1.2, height: 1.2, elevation: 0.9 },
        // Bathroom window (small)
        { id: 'win-bath', x: 0, y: 1.25, angle: Math.PI / 2, width: 0.6, height: 0.6, elevation: 1.6 }
      ],
      rooms: [
        { id: 'room-living', name: 'Living Area', x: 5.5, y: 4.5 },
        { id: 'room-bed', name: 'Sleeping Nook', x: 5.5, y: 1.5 },
        { id: 'room-bath', name: 'Bathroom', x: 1.5, y: 1.25 },
        { id: 'room-kitchen', name: 'Kitchenette', x: 1.5, y: 4.5 }
      ],
      furniture: [
        // Bed area
        { id: 'furn-bed', type: 'bed', x: 6.8, y: 1.5, rotation: Math.PI / 2 },
        // Living room (re-arranged to look at TV)
        { id: 'furn-sofa', type: 'sofa', x: 5.0, y: 4.0, rotation: Math.PI / 2 },
        { id: 'furn-coffee', type: 'table', x: 6.2, y: 4.0, rotation: Math.PI / 2, scaleX: 1.0, scaleY: 0.6, scaleZ: 0.4 },
        { id: 'furn-tv', type: 'tv', x: 7.7, y: 4.0, rotation: -Math.PI / 2 },
        { id: 'furn-living-lamp', type: 'lamp_floor', x: 5.0, y: 5.2, rotation: 0, color: '#fef08a' },
        // Dining/Work desk
        { id: 'furn-desk', type: 'desk', x: 3.5, y: 4.8, rotation: 0 },
        { id: 'furn-chair1', type: 'chair', x: 3.5, y: 4.2, rotation: Math.PI },
        { id: 'furn-desk-lamp', type: 'lamp_desk', x: 3.0, y: 4.8, rotation: 0, color: '#fef08a' },
        // Kitchenette (pushed flush to bottom wall)
        { id: 'furn-kitchen', type: 'kitchen', x: 1.2, y: 5.7, rotation: Math.PI },
        // Bathroom (with newly added sink!)
        { id: 'furn-toilet', type: 'toilet', x: 0.5, y: 0.5, rotation: 0 },
        { id: 'furn-bath', type: 'bath', x: 2.2, y: 0.6, rotation: -Math.PI / 2 },
        { id: 'furn-sink', type: 'sink', x: 1.2, y: 2.2, rotation: Math.PI },
        // Window Curtains
        { id: 'furn-curtain-living', type: 'curtain', x: 7.9, y: 4.0, rotation: Math.PI / 2, color: '#cbd5e1' },
        { id: 'furn-curtain-bed', type: 'curtain', x: 6.0, y: 5.9, rotation: 0, color: '#cbd5e1' },
        // Decor
        { id: 'furn-plant1', type: 'plant', x: 7.5, y: 5.4, rotation: 0 }
      ]
    }
  },
  {
    id: 'one-bedroom',
    name: 'Classic 1-Bedroom Flat',
    description: 'A modern L-shaped architectural flat with a foyer entrance, cozy master bedroom, guest-accessible bathroom, and an open living/dining lounge.',
    floorplan: {
      walls: [
        // Exterior perimeter (10m x 8m)
        { id: 'ext-w1', x1: 0, y1: 0, x2: 10, y2: 0, thickness: 0.2, height: 2.8 },
        { id: 'ext-w2', x1: 10, y1: 0, x2: 10, y2: 8, thickness: 0.2, height: 2.8 },
        { id: 'ext-w3', x1: 10, y1: 8, x2: 0, y2: 8, thickness: 0.2, height: 2.8 },
        { id: 'ext-w4', x1: 0, y1: 8, x2: 0, y2: 0, thickness: 0.2, height: 2.8 },
        // Bedroom divider (x: 4.5, y: 0 to 4.0) & Bedroom bottom wall (x: 0 to 4.5, y: 4.0)
        { id: 'bed-w1', x1: 4.5, y1: 0, x2: 4.5, y2: 4.0, thickness: 0.15, height: 2.8 },
        { id: 'bed-w2', x1: 4.5, y1: 4.0, x2: 0, y2: 4.0, thickness: 0.15, height: 2.8 },
        // Bathroom divider (x: 3.0, y: 4.0 to 7.0) & Bathroom bottom wall (x: 0 to 3.0, y: 7.0)
        { id: 'bath-w1', x1: 3.0, y1: 4.0, x2: 3.0, y2: 7.0, thickness: 0.15, height: 2.8 },
        { id: 'bath-w2', x1: 3.0, y1: 7.0, x2: 0, y2: 7.0, thickness: 0.15, height: 2.8 }
      ],
      doors: [
        // Main entrance in the foyer (x: 3.75, y: 8, pointing up)
        { id: 'door-main', x: 3.75, y: 8.0, angle: 0, width: 0.9, height: 2.0, openAngle: 30 },
        // Bedroom door (x: 4.5, y: 3.0, pointing left)
        { id: 'door-bed', x: 4.5, y: 3.0, angle: Math.PI / 2, width: 0.8, height: 2.0, openAngle: 40 },
        // Bathroom door (x: 3.0, y: 5.5, pointing right)
        { id: 'door-bath', x: 3.0, y: 5.5, angle: Math.PI / 2, width: 0.8, height: 2.0, openAngle: 50 }
      ],
      windows: [
        // Living room windows
        { id: 'win-living-top', x: 7.0, y: 0.0, angle: 0, width: 1.6, height: 1.5, elevation: 0.7 },
        { id: 'win-living-side', x: 10.0, y: 4.8, angle: Math.PI / 2, width: 1.4, height: 1.2, elevation: 0.9 },
        // Bedroom window
        { id: 'win-bed', x: 2.2, y: 0.0, angle: 0, width: 1.5, height: 1.2, elevation: 0.9 },
        // Bathroom window
        { id: 'win-bath', x: 0.0, y: 5.5, angle: Math.PI / 2, width: 0.6, height: 0.6, elevation: 1.6 }
      ],
      rooms: [
        { id: 'room-living', name: 'Living Lounge', x: 7.2, y: 2.2 },
        { id: 'room-bed', name: 'Master Bedroom', x: 2.2, y: 2.2 },
        { id: 'room-bath', name: 'Bathroom', x: 1.5, y: 5.5 },
        { id: 'room-kitchen', name: 'Kitchen & Dining', x: 7.2, y: 6.2 }
      ],
      furniture: [
        // Foyer
        { id: 'furn-foyer-plant', type: 'plant', x: 3.3, y: 7.5, rotation: 0 },
        // Bedroom
        { id: 'furn-bed', type: 'bed', x: 2.2, y: 1.5, rotation: 0 },
        { id: 'furn-bed-table1', type: 'table', x: 0.9, y: 1.2, rotation: 0, scaleX: 0.5, scaleY: 0.5, scaleZ: 0.5 },
        { id: 'furn-bed-table2', type: 'table', x: 3.5, y: 1.2, rotation: 0, scaleX: 0.5, scaleY: 0.5, scaleZ: 0.5 },
        { id: 'furn-bed-lamp1', type: 'lamp_desk', x: 0.9, y: 1.2, rotation: 0, color: '#fef08a' },
        { id: 'furn-bed-lamp2', type: 'lamp_desk', x: 3.5, y: 1.2, rotation: 0, color: '#fef08a' },
        { id: 'furn-bed-desk', type: 'desk', x: 1.0, y: 3.4, rotation: Math.PI / 2 },
        { id: 'furn-bed-chair', type: 'chair', x: 1.6, y: 3.4, rotation: -Math.PI / 2 },
        { id: 'furn-bed-desk-lamp', type: 'lamp_desk', x: 1.0, y: 3.4, rotation: 0, color: '#fef08a' },
        { id: 'furn-curtain-bed', type: 'curtain', x: 2.2, y: 0.1, rotation: 0, color: '#e2e8f0' },
        // Bathroom
        { id: 'furn-toilet', type: 'toilet', x: 0.5, y: 4.5, rotation: 0 },
        { id: 'furn-bath', type: 'bath', x: 1.0, y: 6.5, rotation: 0 },
        { id: 'furn-sink', type: 'sink', x: 2.5, y: 4.8, rotation: Math.PI / 2 },
        { id: 'furn-curtain-bath', type: 'curtain', x: 0.1, y: 5.5, rotation: Math.PI / 2, color: '#cbd5e1' },
        // Living Area (Optimized TV-Sofa layout)
        { id: 'furn-sofa', type: 'sofa', x: 6.5, y: 2.2, rotation: Math.PI / 2 },
        { id: 'furn-coffee', type: 'table', x: 7.8, y: 2.2, rotation: Math.PI / 2, scaleX: 1.2, scaleY: 0.7, scaleZ: 0.4 },
        { id: 'furn-tv', type: 'tv', x: 9.7, y: 2.2, rotation: -Math.PI / 2 },
        { id: 'furn-living-lamp', type: 'lamp_floor', x: 5.5, y: 1.5, rotation: 0, color: '#fef08a' },
        { id: 'furn-curtain-living', type: 'curtain', x: 7.0, y: 0.1, rotation: 0, color: '#e2e8f0' },
        // Kitchen & Dining (flush settings)
        { id: 'furn-kitchen', type: 'kitchen', x: 9.7, y: 6.5, rotation: -Math.PI / 2 },
        { id: 'furn-dining-table', type: 'table', x: 6.8, y: 6.2, rotation: 0, scaleX: 1.4, scaleY: 0.9, scaleZ: 0.75 },
        { id: 'furn-dining-c1', type: 'chair', x: 6.1, y: 6.2, rotation: Math.PI / 2 },
        { id: 'furn-dining-c2', type: 'chair', x: 7.5, y: 6.2, rotation: -Math.PI / 2 },
        { id: 'furn-curtain-dining', type: 'curtain', x: 9.9, y: 4.8, rotation: Math.PI / 2, color: '#e2e8f0' },
        // Decor / Plants
        { id: 'furn-plant1', type: 'plant', x: 9.4, y: 7.6, rotation: 0 },
        { id: 'furn-plant2', type: 'plant', x: 0.6, y: 3.8, rotation: 0 }
      ]
    }
  },
  {
    id: 'penthouse',
    name: 'Luxury 2-Bedroom Penthouse',
    description: 'A grand luxury layout featuring split master/guest bedroom wings, an open-concept gourmet kitchen with prep island, a dedicated dining bay, and floor-to-ceiling glass balconies.',
    floorplan: {
      walls: [
        // Exterior perimeter (12m x 9m)
        { id: 'ext-w1', x1: 0, y1: 0, x2: 12, y2: 0, thickness: 0.22, height: 3.0 },
        { id: 'ext-w2', x1: 12, y1: 0, x2: 12, y2: 9, thickness: 0.22, height: 3.0 },
        { id: 'ext-w3', x1: 12, y1: 9, x2: 0, y2: 9, thickness: 0.22, height: 3.0 },
        { id: 'ext-w4', x1: 0, y1: 9, x2: 0, y2: 0, thickness: 0.22, height: 3.0 },
        // Master Bedroom (x: 0 to 5, y: 0 to 5.0)
        { id: 'mbed-w1', x1: 5, y1: 0, x2: 5, y2: 5.0, thickness: 0.15, height: 3.0 },
        { id: 'mbed-w2', x1: 5, y1: 5.0, x2: 0, y2: 5.0, thickness: 0.15, height: 3.0 },
        // En-suite Bathroom (x: 0 to 2.5, y: 5.0 to 9.0)
        { id: 'mbath-w1', x1: 2.5, y1: 5.0, x2: 2.5, y2: 9.0, thickness: 0.15, height: 3.0 },
        // Guest Bedroom (x: 8 to 12, y: 0 to 4.5)
        { id: 'gbed-w1', x1: 8, y1: 0, x2: 8, y2: 4.5, thickness: 0.15, height: 3.0 },
        { id: 'gbed-w2', x1: 8, y1: 4.5, x2: 12, y2: 4.5, thickness: 0.15, height: 3.0 },
        // Common Bathroom (x: 8 to 12, y: 6.5 to 9)
        { id: 'cbath-w1', x1: 8, y1: 6.5, x2: 8, y2: 9.0, thickness: 0.15, height: 3.0 },
        { id: 'cbath-w2', x1: 8, y1: 6.5, x2: 12, y2: 6.5, thickness: 0.15, height: 3.0 }
      ],
      doors: [
        // Main Entrance (x: 6.5, y: 0, pointing up)
        { id: 'door-main', x: 6.5, y: 0, angle: 0, width: 1.0, height: 2.1, openAngle: 35 },
        // Master Bed Door (x: 5, y: 3.5, pointing left)
        { id: 'door-mbed', x: 5, y: 3.5, angle: Math.PI / 2, width: 0.85, height: 2.1, openAngle: 45 },
        // En-suite Bath Door (x: 1.25, y: 5.0, pointing up)
        { id: 'door-mbath', x: 1.25, y: 5.0, angle: 0, width: 0.8, height: 2.0, openAngle: 55 },
        // Guest Bed Door (x: 8.8, y: 4.5, pointing down)
        { id: 'door-gbed', x: 8.8, y: 4.5, angle: 0, width: 0.85, height: 2.1, openAngle: 40 },
        // Common Bath Door (x: 8.0, y: 7.5, pointing left)
        { id: 'door-cbath', x: 8.0, y: 7.5, angle: Math.PI / 2, width: 0.8, height: 2.0, openAngle: 45 }
      ],
      windows: [
        // Balcony-style glass walls (Living area)
        { id: 'win-living-l', x: 12.0, y: 2.8, angle: Math.PI / 2, width: 2.5, height: 2.2, elevation: 0.1 },
        // Master Bed Window
        { id: 'win-mbed', x: 2.5, y: 0, angle: 0, width: 1.8, height: 1.5, elevation: 0.7 },
        // En-suite Window
        { id: 'win-mbath', x: 0, y: 6.5, angle: Math.PI / 2, width: 0.8, height: 0.8, elevation: 1.4 },
        // Guest Bedroom Window
        { id: 'win-gbed', x: 10, y: 0, angle: 0, width: 1.6, height: 1.5, elevation: 0.7 },
        // Kitchen Window
        { id: 'win-kitchen', x: 0, y: 7.8, angle: Math.PI / 2, width: 0.7, height: 0.7, elevation: 1.4 },
        // Guest Bath Window
        { id: 'win-cbath', x: 12, y: 7.5, angle: Math.PI / 2, width: 0.6, height: 0.6, elevation: 1.6 }
      ],
      rooms: [
        { id: 'room-living', name: 'Grand Living Room', x: 9.0, y: 2.8 },
        { id: 'room-mbed', name: 'Master Suite', x: 2.5, y: 2.8 },
        { id: 'room-mbath', name: 'En-suite Bath', x: 1.25, y: 7.0 },
        { id: 'room-gbed', name: 'Guest Room', x: 10.0, y: 2.2 },
        { id: 'room-cbath', name: 'Guest Bathroom', x: 10.0, y: 7.5 },
        { id: 'room-kitchen', name: 'Gourmet Kitchen', x: 4.5, y: 8.0 }
      ],
      furniture: [
        // Master Bedroom (with bed, bedside tables, desk, and desk lamps)
        { id: 'furn-mbed', type: 'bed', x: 2.5, y: 1.8, rotation: 0 },
        { id: 'furn-mbed-table1', type: 'table', x: 1.2, y: 1.5, rotation: 0, scaleX: 0.5, scaleY: 0.5, scaleZ: 0.5 },
        { id: 'furn-mbed-table2', type: 'table', x: 3.8, y: 1.5, rotation: 0, scaleX: 0.5, scaleY: 0.5, scaleZ: 0.5 },
        { id: 'furn-mbed-lamp1', type: 'lamp_desk', x: 1.2, y: 1.5, rotation: 0, color: '#fef08a' },
        { id: 'furn-mbed-lamp2', type: 'lamp_desk', x: 3.8, y: 1.5, rotation: 0, color: '#fef08a' },
        { id: 'furn-mbed-desk', type: 'desk', x: 4.2, y: 3.5, rotation: -Math.PI / 2 },
        { id: 'furn-mbed-chair', type: 'chair', x: 3.5, y: 3.5, rotation: Math.PI / 2 },
        { id: 'furn-curtain-mbed', type: 'curtain', x: 2.5, y: 0.1, rotation: 0, color: '#e2e8f0' },
        // En-suite Bath (toilet, bath, newly added sink!)
        { id: 'furn-mtoilet', type: 'toilet', x: 0.5, y: 6.0, rotation: 0 },
        { id: 'furn-mbath', type: 'bath', x: 1.25, y: 8.0, rotation: 0 },
        { id: 'furn-mbath-sink', type: 'sink', x: 2.0, y: 6.0, rotation: Math.PI / 2 },
        { id: 'furn-curtain-mbath', type: 'curtain', x: 0.1, y: 6.5, rotation: Math.PI / 2, color: '#cbd5e1' },
        // Guest Bedroom (bed, bedside tables, desk, and lamps)
        { id: 'furn-gbed', type: 'bed', x: 10.0, y: 3.3, rotation: Math.PI },
        { id: 'furn-gbed-table1', type: 'table', x: 8.7, y: 3.5, rotation: Math.PI, scaleX: 0.5, scaleY: 0.5, scaleZ: 0.5 },
        { id: 'furn-gbed-table2', type: 'table', x: 11.3, y: 3.5, rotation: Math.PI, scaleX: 0.5, scaleY: 0.5, scaleZ: 0.5 },
        { id: 'furn-gbed-lamp1', type: 'lamp_desk', x: 8.7, y: 3.5, rotation: Math.PI, color: '#fef08a' },
        { id: 'furn-gbed-lamp2', type: 'lamp_desk', x: 11.3, y: 3.5, rotation: Math.PI, color: '#fef08a' },
        { id: 'furn-gdesk', type: 'desk', x: 8.5, y: 1.5, rotation: Math.PI / 2 },
        { id: 'furn-gchair', type: 'chair', x: 9.1, y: 1.5, rotation: -Math.PI / 2 },
        { id: 'furn-curtain-gbed', type: 'curtain', x: 10.0, y: 0.1, rotation: 0, color: '#e2e8f0' },
        // Grand Living Room (sofa, coffee table, TV console, and floor lamp)
        { id: 'furn-sofa-main', type: 'sofa', x: 6.5, y: 2.8, rotation: Math.PI / 2, scaleX: 1.2, scaleY: 1.0, scaleZ: 1.0 },
        { id: 'furn-table-main', type: 'table', x: 8.5, y: 2.8, rotation: Math.PI / 2, scaleX: 1.4, scaleY: 0.8, scaleZ: 0.4 },
        { id: 'furn-tv-main', type: 'tv', x: 11.7, y: 2.8, rotation: -Math.PI / 2 },
        { id: 'furn-sofa-chair1', type: 'chair', x: 7.5, y: 1.6, rotation: Math.PI / 4 },
        { id: 'furn-sofa-chair2', type: 'chair', x: 9.5, y: 1.6, rotation: -Math.PI / 4 },
        { id: 'furn-living-floor-lamp', type: 'lamp_floor', x: 5.5, y: 3.8, rotation: 0, color: '#fef08a' },
        { id: 'furn-curtain-living', type: 'curtain', x: 11.9, y: 2.8, rotation: Math.PI / 2, color: '#e2e8f0' },
        // Kitchen (kitchen cabinets, island, and kitchen window curtain)
        { id: 'furn-kitchen-cab', type: 'kitchen', x: 3.7, y: 8.7, rotation: Math.PI },
        { id: 'furn-kitchen-island', type: 'table', x: 3.7, y: 7.2, rotation: 0, scaleX: 1.5, scaleY: 0.7, scaleZ: 0.9 },
        { id: 'furn-dining-table', type: 'table', x: 6.2, y: 7.5, rotation: Math.PI / 2, scaleX: 1.4, scaleY: 0.9, scaleZ: 0.75 },
        { id: 'furn-dining-chair1', type: 'chair', x: 6.2, y: 6.6, rotation: 0 },
        { id: 'furn-dining-chair2', type: 'chair', x: 6.2, y: 8.4, rotation: Math.PI },
        { id: 'furn-curtain-kitchen', type: 'curtain', x: 0.1, y: 7.8, rotation: Math.PI / 2, color: '#e2e8f0' },
        // Guest Bathroom (toilet, bath, newly added sink!)
        { id: 'furn-ctoilet', type: 'toilet', x: 8.5, y: 7.5, rotation: Math.PI / 2 },
        { id: 'furn-cbath', type: 'bath', x: 10.0, y: 8.2, rotation: 0 },
        { id: 'furn-cbath-sink', type: 'sink', x: 11.5, y: 7.5, rotation: -Math.PI / 2 },
        { id: 'furn-curtain-cbath', type: 'curtain', x: 11.9, y: 7.5, rotation: Math.PI / 2, color: '#cbd5e1' },
        // Plants / Decor
        { id: 'furn-p1', type: 'plant', x: 11.4, y: 0.6, rotation: 0 },
        { id: 'furn-p2', type: 'plant', x: 5.4, y: 0.6, rotation: 0 }
      ]
    }
  }
];
