import React, { useRef, useState, useEffect } from 'react';
import type { Floorplan, Wall, Door, Window, Furniture, Room, FurnitureType } from '../types';
import { Upload, RotateCw, Plus, Trash2, Type, Compass, Play, Ruler, Move, ZoomIn, ZoomOut, Sliders, Sparkles } from 'lucide-react';

interface BlueprintCanvasProps {
  floorplan: Floorplan;
  onChange: (newFloorplan: Floorplan) => void;
  bgImage: string | null;
  onBgImageUpload: (dataUrl: string) => void;
}

type EditorTool = 'select' | 'wall' | 'door' | 'window' | 'room' | 'furniture' | 'erase' | 'calibrate' | 'adjustBg';

export const BlueprintCanvas: React.FC<BlueprintCanvasProps> = ({
  floorplan,
  onChange,
  bgImage,
  onBgImageUpload
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const toolbarRef = useRef<HTMLDivElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  // Editor states
  const [toolbarWidth, setToolbarWidth] = useState<number>(180);
  const [isToolbarDragging, setIsToolbarDragging] = useState<boolean>(false);
  const [isToolbarHovered, setIsToolbarHovered] = useState<boolean>(false);

  const handleToolbarResizerMouseDown = (e: React.MouseEvent) => {
    e.preventDefault();
    setIsToolbarDragging(true);
  };

  useEffect(() => {
    if (!isToolbarDragging) return;

    const handleMouseMove = (e: MouseEvent) => {
      if (!toolbarRef.current) return;
      const rect = toolbarRef.current.getBoundingClientRect();
      let newWidth = e.clientX - rect.left;
      newWidth = Math.max(120, Math.min(260, newWidth));
      setToolbarWidth(newWidth);
    };

    const handleMouseUp = () => {
      setIsToolbarDragging(false);
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isToolbarDragging]);

  // Editor states
  const [tool, setTool] = useState<EditorTool>('select');
  const [selectedFurnitureType, setSelectedFurnitureType] = useState<FurnitureType>('sofa');
  const [roomNameInput, setRoomNameInput] = useState<string>('Living Room');
  
  // Interaction states
  const [isDrawingWall, setIsDrawingWall] = useState(false);
  const [wallStart, setWallStart] = useState<{ x: number; y: number } | null>(null);
  const [draggedElement, setDraggedElement] = useState<{ type: 'wallNode' | 'furniture' | 'door' | 'window'; id: string; nodeIndex?: number } | null>(null);
  const [mousePos, setMousePos] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [selectedElement, setSelectedElement] = useState<{ type: 'wall' | 'furniture' | 'door' | 'window'; id: string } | null>(null);
  
  // AI Scanner state
  const [scanProgress, setScanProgress] = useState<number | null>(null);
  const [scanStatusText, setScanStatusText] = useState<string>('');

  // Scale calibration state
  const [scale, setScale] = useState(50);
  const [calibrationPoints, setCalibrationPoints] = useState<{ x1: number; y1: number; x2: number; y2: number } | null>(null);
  const [isDrawingCalibrate, setIsDrawingCalibrate] = useState(false);
  const [showCalibrateDialog, setShowCalibrateDialog] = useState(false);
  const [calibrateInputValue, setCalibrateInputValue] = useState('3.0');

  // Background image transform states
  const [bgX, setBgX] = useState<number>(0); // offset X in meters
  const [bgY, setBgY] = useState<number>(0); // offset Y in meters
  const [bgScale, setBgScale] = useState<number>(0.03); // meters per pixel
  const [bgOpacity, setBgOpacity] = useState<number>(0.45); // opacity (0 to 1)
  const [isDraggingBg, setIsDraggingBg] = useState<boolean>(false);
  const [dragBgStart, setDragBgStart] = useState<{ x: number; y: number } | null>(null);

  // Gemini API Key states
  const [userApiKey, setUserApiKey] = useState<string>('');
  const [showApiKeyModal, setShowApiKeyModal] = useState<boolean>(false);

  // Load user API key from localStorage if it exists
  useEffect(() => {
    const saved = localStorage.getItem('user_gemini_api_key');
    if (saved) {
      setUserApiKey(saved);
    }
  }, []);

  // Auto-initialize background placement when image changes
  useEffect(() => {
    if (bgImage) {
      const img = new Image();
      img.src = bgImage;
      img.onload = () => {
        const defaultWidthMeters = 15; // default 15m grid width
        setBgScale(defaultWidthMeters / img.width);
        setBgX(0);
        setBgY(0);
      };
    }
  }, [bgImage]);

  // Dimensions & Grid scale (recalculated dynamically based on scale)
  const gridSpacing = 0.5; // snaps to 0.5m
  const [dimensions, setDimensions] = useState({ width: 600, height: 450 });
  // Resize handler to automatically update canvas size based on parent container
  useEffect(() => {
    if (!containerRef.current) return;

    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const { width, height } = entry.contentRect;
        // Subtract a small padding for nice UI spacing
        const padX = 48;
        const padY = 48;
        setDimensions({
          width: Math.max(300, Math.floor(width - padX)),
          height: Math.max(200, Math.floor(height - padY))
        });
      }
    });

    resizeObserver.observe(containerRef.current);
    return () => resizeObserver.disconnect();
  }, []);

  const autoFitScale = () => {
    if (floorplan.walls.length === 0) return;
    
    let maxX = -Infinity;
    let maxY = -Infinity;

    floorplan.walls.forEach((w) => {
      maxX = Math.max(maxX, w.x1, w.x2);
      maxY = Math.max(maxY, w.y1, w.y2);
    });

    if (maxX > 0 && maxY > 0) {
      const margin = 40; // safe margin in pixels
      const fitWidth = dimensions.width - margin;
      const fitHeight = dimensions.height - margin;
      const scaleX = fitWidth / maxX;
      const scaleY = fitHeight / maxY;
      let newScale = Math.min(scaleX, scaleY);
      newScale = Math.max(15, Math.min(100, newScale));
      setScale(newScale);
    }
  };

  // Auto-fit scale whenever container dimensions change to prevent clipping
  useEffect(() => {
    autoFitScale();
  }, [dimensions.width, dimensions.height, floorplan.walls.length]);

  // Snap coordinate to grid
  const snapToGrid = (val: number, spacing: number): number => {
    return Math.round(val / spacing) * spacing;
  };

  // Convert canvas pixel position to floorplan meters
  const getMeterCoords = (e: React.MouseEvent<HTMLCanvasElement>): { x: number; y: number } => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    const xPx = e.clientX - rect.left;
    const yPx = e.clientY - rect.top;
    
    return {
      x: xPx / scale,
      y: yPx / scale
    };
  };

  // ----------------------------------------------------
  // DRAW CANVAS WORKSPACE
  // ----------------------------------------------------
  const drawWorkspace = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Clear Canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Draw uploaded background floor plan image
    if (bgImage) {
      const img = new Image();
      img.src = bgImage;
      if (img.complete) {
        ctx.save();
        ctx.globalAlpha = bgOpacity; // user adjustable transparency
        // Draw the image scaled and positioned relative to grid meters
        ctx.drawImage(
          img,
          bgX * scale,
          bgY * scale,
          img.width * bgScale * scale,
          img.height * bgScale * scale
        );
        ctx.restore();
      } else {
        img.onload = () => drawWorkspace();
      }
    }

    // Draw Grid (0.5 meter intervals)
    ctx.strokeStyle = '#f1f5f9';
    ctx.lineWidth = 1;
    for (let x = 0; x < canvas.width; x += scale * gridSpacing) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, canvas.height);
      ctx.stroke();
    }
    for (let y = 0; y < canvas.height; y += scale * gridSpacing) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(canvas.width, y);
      ctx.stroke();
    }

    // Draw Walls
    floorplan.walls.forEach((wall) => {
      // Draw highlighted outline if selected
      if (selectedElement && selectedElement.type === 'wall' && selectedElement.id === wall.id) {
        ctx.save();
        ctx.strokeStyle = 'rgba(99, 102, 241, 0.4)';
        ctx.lineWidth = wall.thickness * scale + 6;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(wall.x1 * scale, wall.y1 * scale);
        ctx.lineTo(wall.x2 * scale, wall.y2 * scale);
        ctx.stroke();
        ctx.restore();
      }

      ctx.strokeStyle = '#334155';
      ctx.lineWidth = wall.thickness * scale;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(wall.x1 * scale, wall.y1 * scale);
      ctx.lineTo(wall.x2 * scale, wall.y2 * scale);
      ctx.stroke();

      // Draw Wall ends as small joints
      ctx.fillStyle = '#64748b';
      ctx.beginPath();
      ctx.arc(wall.x1 * scale, wall.y1 * scale, (wall.thickness * scale) / 2 + 1, 0, Math.PI * 2);
      ctx.arc(wall.x2 * scale, wall.y2 * scale, (wall.thickness * scale) / 2 + 1, 0, Math.PI * 2);
      ctx.fill();
    });

    // Draw Wall preview when drawing active
    if (isDrawingWall && wallStart) {
      ctx.strokeStyle = '#6366f1';
      ctx.lineWidth = 0.15 * scale;
      ctx.lineCap = 'round';
      ctx.setLineDash([5, 5]);
      ctx.beginPath();
      ctx.moveTo(wallStart.x * scale, wallStart.y * scale);
      // snap mouse coordinates
      const snappedMouse = {
        x: snapToGrid(mousePos.x, gridSpacing),
        y: snapToGrid(mousePos.y, gridSpacing)
      };
      ctx.lineTo(snappedMouse.x * scale, snappedMouse.y * scale);
      ctx.stroke();
      ctx.setLineDash([]); // clear dash
    }

    // Draw Windows
    floorplan.windows.forEach((win) => {
      const wPx = win.width * scale;
      ctx.save();
      ctx.translate(win.x * scale, win.y * scale);
      ctx.rotate(win.angle);

      // Draw selection indicator if selected
      if (selectedElement && selectedElement.type === 'window' && selectedElement.id === win.id) {
        ctx.save();
        ctx.strokeStyle = '#6366f1';
        ctx.lineWidth = 1.5;
        ctx.setLineDash([3, 3]);
        ctx.strokeRect(-wPx / 2 - 4, -8, wPx + 8, 16);
        ctx.restore();
      }

      // Window Frame
      ctx.fillStyle = '#38bdf8';
      ctx.strokeStyle = '#0284c7';
      ctx.lineWidth = 2;
      ctx.fillRect(-wPx / 2, -4, wPx, 8);
      ctx.strokeRect(-wPx / 2, -4, wPx, 8);

      // Double line for window symbol
      ctx.beginPath();
      ctx.moveTo(-wPx / 2, -1);
      ctx.lineTo(wPx / 2, -1);
      ctx.moveTo(-wPx / 2, 1);
      ctx.lineTo(wPx / 2, 1);
      ctx.strokeStyle = '#ffffff';
      ctx.stroke();

      ctx.restore();
    });

    // Draw Doors
    floorplan.doors.forEach((door) => {
      const dPx = door.width * scale;
      ctx.save();
      ctx.translate(door.x * scale, door.y * scale);
      ctx.rotate(door.angle);

      // Draw selection indicator if selected
      if (selectedElement && selectedElement.type === 'door' && selectedElement.id === door.id) {
        ctx.save();
        ctx.strokeStyle = '#6366f1';
        ctx.lineWidth = 1.5;
        ctx.setLineDash([3, 3]);
        ctx.strokeRect(-dPx / 2 - 4, -4, dPx + 8, 8);
        ctx.restore();
      }

      // Door Swing arc (architectural symbol)
      ctx.strokeStyle = '#ef4444';
      ctx.lineWidth = 1.5;
      ctx.setLineDash([3, 3]);
      ctx.beginPath();
      // Draw 90-deg swing arc
      ctx.arc(-dPx / 2, 0, dPx, 0, -Math.PI / 2, true);
      ctx.stroke();
      ctx.setLineDash([]);

      // Door frame line
      ctx.strokeStyle = '#475569';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(-dPx / 2, 0);
      ctx.lineTo(dPx / 2, 0);
      ctx.stroke();

      // Open Door Panel (swung open)
      ctx.strokeStyle = '#ef4444';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(-dPx / 2, 0);
      const angleOpen = -Math.PI / 2.5; // ~70 deg open
      ctx.lineTo(-dPx / 2 + Math.cos(angleOpen) * dPx, Math.sin(angleOpen) * dPx);
      ctx.stroke();

      ctx.restore();
    });

    // Draw Furniture
    floorplan.furniture.forEach((item) => {
      ctx.save();
      ctx.translate(item.x * scale, item.y * scale);
      ctx.rotate(item.rotation);

      // Box dimensions
      let fWidth = (item.scaleX !== undefined ? item.scaleX : 0.8) * scale;
      let fHeight = (item.scaleY !== undefined ? item.scaleY : 0.8) * scale;
      let name = item.type;

      if (item.scaleX === undefined || item.scaleY === undefined) {
        if (item.type === 'bed') { fWidth = 1.6 * scale; fHeight = 2.0 * scale; }
        else if (item.type === 'sofa') { fWidth = 2.0 * scale; fHeight = 0.8 * scale; }
        else if (item.type === 'table') { fWidth = 1.4 * scale; fHeight = 0.8 * scale; }
        else if (item.type === 'table_coffee') { fWidth = 1.0 * scale; fHeight = 0.6 * scale; }
        else if (item.type === 'table_large') { fWidth = 2.2 * scale; fHeight = 1.0 * scale; }
        else if (item.type === 'chair') { fWidth = 0.5 * scale; fHeight = 0.5 * scale; }
        else if (item.type === 'desk') { fWidth = 1.2 * scale; fHeight = 0.6 * scale; }
        else if (item.type === 'kitchen') { fWidth = 2.2 * scale; fHeight = 0.6 * scale; }
        else if (item.type === 'bath') { fWidth = 1.7 * scale; fHeight = 0.8 * scale; }
        else if (item.type === 'toilet') { fWidth = 0.5 * scale; fHeight = 0.6 * scale; }
        else if (item.type === 'tv') { fWidth = 1.8 * scale; fHeight = 0.4 * scale; }
        else if (item.type === 'lamp_floor') { fWidth = 0.4 * scale; fHeight = 0.4 * scale; }
        else if (item.type === 'lamp_desk') { fWidth = 0.3 * scale; fHeight = 0.3 * scale; }
        else if (item.type === 'sink') { fWidth = 0.8 * scale; fHeight = 0.6 * scale; }
        else if (item.type === 'curtain') { fWidth = 1.6 * scale; fHeight = 0.2 * scale; }
      }

      // Stylized box representation
      ctx.fillStyle = item.color || 'rgba(99, 102, 241, 0.15)';
      ctx.strokeStyle = '#6366f1';
      ctx.lineWidth = 2;

      // Draw selection indicator if selected
      if (selectedElement && selectedElement.type === 'furniture' && selectedElement.id === item.id) {
        ctx.save();
        ctx.strokeStyle = '#22c55e';
        ctx.lineWidth = 2.5;
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.roundRect(-fWidth / 2 - 4, -fHeight / 2 - 4, fWidth + 8, fHeight + 8, 8);
        ctx.stroke();
        ctx.restore();
      }
      
      // Draw rounded rectangular symbol
      ctx.beginPath();
      ctx.roundRect(-fWidth / 2, -fHeight / 2, fWidth, fHeight, 6);
      ctx.fill();
      ctx.stroke();

      // Draw facing direction arrow
      ctx.fillStyle = '#6366f1';
      ctx.beginPath();
      ctx.moveTo(0, -fHeight / 2);
      ctx.lineTo(-5, -fHeight / 2 + 8);
      ctx.lineTo(5, -fHeight / 2 + 8);
      ctx.fill();

      // Label text
      ctx.fillStyle = '#1e1b4b';
      ctx.font = '10px Inter, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(name.toUpperCase(), 0, 4);

      ctx.restore();
    });

    // Draw Room Labels
    floorplan.rooms.forEach((room) => {
      ctx.fillStyle = '#4f46e5';
      ctx.font = 'bold 12px Inter, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(room.name, room.x * scale, room.y * scale);
      
      ctx.fillStyle = '#64748b';
      ctx.font = '9px Inter, sans-serif';
      ctx.fillText('ROOM LABEL', room.x * scale, room.y * scale + 12);
    });

    // Draw AI scanner laser beam overlay if scanning
    if (scanProgress !== null) {
      const scanY = (scanProgress / 100) * canvas.height;
      
      // Glow laser line
      const gradient = ctx.createLinearGradient(0, scanY - 15, 0, scanY + 15);
      gradient.addColorStop(0, 'rgba(34, 197, 94, 0)');
      gradient.addColorStop(0.5, 'rgba(34, 197, 94, 0.4)');
      gradient.addColorStop(1, 'rgba(34, 197, 94, 0)');
      
      ctx.fillStyle = gradient;
      ctx.fillRect(0, scanY - 15, canvas.width, 30);
      
      ctx.strokeStyle = '#22c55e';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(0, scanY);
      ctx.lineTo(canvas.width, scanY);
      ctx.stroke();
    }

    // Draw calibration ruler preview if calibrating
    if (tool === 'calibrate' && calibrationPoints) {
      ctx.strokeStyle = '#ec4899'; // pink color for calibration ruler
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(calibrationPoints.x1 * scale, calibrationPoints.y1 * scale);
      ctx.lineTo(calibrationPoints.x2 * scale, calibrationPoints.y2 * scale);
      ctx.stroke();

      // End tick marks
      const angle = Math.atan2(calibrationPoints.y2 - calibrationPoints.y1, calibrationPoints.x2 - calibrationPoints.x1);
      const tickLength = 8;
      ctx.beginPath();
      ctx.moveTo(calibrationPoints.x1 * scale - Math.sin(angle) * tickLength, calibrationPoints.y1 * scale + Math.cos(angle) * tickLength);
      ctx.lineTo(calibrationPoints.x1 * scale + Math.sin(angle) * tickLength, calibrationPoints.y1 * scale - Math.cos(angle) * tickLength);
      ctx.moveTo(calibrationPoints.x2 * scale - Math.sin(angle) * tickLength, calibrationPoints.y2 * scale + Math.cos(angle) * tickLength);
      ctx.lineTo(calibrationPoints.x2 * scale + Math.sin(angle) * tickLength, calibrationPoints.y2 * scale - Math.cos(angle) * tickLength);
      ctx.stroke();

      // Label showing current pixel distance
      const cx = ((calibrationPoints.x1 + calibrationPoints.x2) / 2) * scale;
      const cy = ((calibrationPoints.y1 + calibrationPoints.y2) / 2) * scale;
      const pxLength = Math.hypot((calibrationPoints.x2 - calibrationPoints.x1) * scale, (calibrationPoints.y2 - calibrationPoints.y1) * scale);
      
      ctx.fillStyle = '#db2777';
      ctx.font = 'bold 11px Inter, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'bottom';
      ctx.fillText(`Calibrating... (${Math.round(pxLength)} px)`, cx, cy - 6);
    }
  };

  // Re-draw on load or state changes
  useEffect(() => {
    drawWorkspace();
  }, [
    floorplan,
    isDrawingWall,
    mousePos,
    bgImage,
    scanProgress,
    tool,
    calibrationPoints,
    scale,
    selectedElement,
    bgX,
    bgY,
    bgScale,
    bgOpacity
  ]);

  // ----------------------------------------------------
  // EVENT HANDLERS
  // ----------------------------------------------------
  const handleMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const coords = getMeterCoords(e);
    const snapped = {
      x: snapToGrid(coords.x, gridSpacing),
      y: snapToGrid(coords.y, gridSpacing)
    };

    if (tool === 'adjustBg') {
      setIsDraggingBg(true);
      setDragBgStart({ x: e.clientX, y: e.clientY });
      return;
    }

    if (tool === 'calibrate') {
      setIsDrawingCalibrate(true);
      setCalibrationPoints({
        x1: coords.x,
        y1: coords.y,
        x2: coords.x,
        y2: coords.y
      });
      return;
    }

    if (tool === 'wall') {
      if (!isDrawingWall) {
        setIsDrawingWall(true);
        setWallStart(snapped);
      } else if (wallStart) {
        // Create Wall segment
        // Avoid zero-length walls
        if (wallStart.x !== snapped.x || wallStart.y !== snapped.y) {
          const newWall: Wall = {
            id: `wall-${Date.now()}`,
            x1: wallStart.x,
            y1: wallStart.y,
            x2: snapped.x,
            y2: snapped.y,
            thickness: 0.15,
            height: 2.8
          };
          onChange({
            ...floorplan,
            walls: [...floorplan.walls, newWall]
          });
        }
        setIsDrawingWall(false);
        setWallStart(null);
      }
    } 
    
    else if (tool === 'door') {
      // Create door
      const newDoor: Door = {
        id: `door-${Date.now()}`,
        x: coords.x,
        y: coords.y,
        angle: 0,
        width: 0.9,
        height: 2.0,
        openAngle: 30
      };
      onChange({
        ...floorplan,
        doors: [...floorplan.doors, newDoor]
      });
    }

    else if (tool === 'window') {
      // Create window
      const newWin: Window = {
        id: `win-${Date.now()}`,
        x: coords.x,
        y: coords.y,
        angle: 0,
        width: 1.2,
        height: 1.2,
        elevation: 0.9
      };
      onChange({
        ...floorplan,
        windows: [...floorplan.windows, newWin]
      });
    }

    else if (tool === 'furniture') {
      const newFurn: Furniture = {
        id: `furn-${Date.now()}`,
        type: selectedFurnitureType,
        x: coords.x,
        y: coords.y,
        rotation: 0
      };
      onChange({
        ...floorplan,
        furniture: [...floorplan.furniture, newFurn]
      });
    }

    else if (tool === 'room') {
      const newRoom: Room = {
        id: `room-${Date.now()}`,
        name: roomNameInput,
        x: coords.x,
        y: coords.y
      };
      onChange({
        ...floorplan,
        rooms: [...floorplan.rooms, newRoom]
      });
    }

    else if (tool === 'erase') {
      // Eraser check closest element
      const eraseThreshold = 0.5; // meter radius
      
      const wallsLeft = floorplan.walls.filter(w => {
        // distance from point to segment
        const dx = w.x2 - w.x1;
        const dy = w.y2 - w.y1;
        const len = Math.sqrt(dx*dx + dy*dy);
        if (len === 0) return true;
        const t = Math.max(0, Math.min(1, ((coords.x - w.x1)*dx + (coords.y - w.y1)*dy) / (len*len)));
        const dist = Math.sqrt((coords.x - (w.x1 + t*dx))**2 + (coords.y - (w.y1 + t*dy))**2);
        return dist > 0.25;
      });

      const doorsLeft = floorplan.doors.filter(d => Math.hypot(d.x - coords.x, d.y - coords.y) > eraseThreshold);
      const windowsLeft = floorplan.windows.filter(w => Math.hypot(w.x - coords.x, w.y - coords.y) > eraseThreshold);
      const furnLeft = floorplan.furniture.filter(f => Math.hypot(f.x - coords.x, f.y - coords.y) > eraseThreshold);
      const roomsLeft = floorplan.rooms.filter(r => Math.hypot(r.x - coords.x, r.y - coords.y) > eraseThreshold);

      // Clear selected element if it was erased
      if (selectedElement) {
        const stillExists = 
          (selectedElement.type === 'wall' && wallsLeft.some(w => w.id === selectedElement.id)) ||
          (selectedElement.type === 'door' && doorsLeft.some(d => d.id === selectedElement.id)) ||
          (selectedElement.type === 'window' && windowsLeft.some(w => w.id === selectedElement.id)) ||
          (selectedElement.type === 'furniture' && furnLeft.some(f => f.id === selectedElement.id));
        if (!stillExists) {
          setSelectedElement(null);
        }
      }

      onChange({
        walls: wallsLeft,
        doors: doorsLeft,
        windows: windowsLeft,
        furniture: furnLeft,
        rooms: roomsLeft
      });
    }

    else if (tool === 'select') {
      // Check if clicking close to furniture, doors, windows to rotate or drag
      const dragThreshold = 0.6;
      
      // Furniture
      const clickedFurn = floorplan.furniture.find(f => Math.hypot(f.x - coords.x, f.y - coords.y) < dragThreshold);
      if (clickedFurn) {
        setDraggedElement({ type: 'furniture', id: clickedFurn.id });
        setSelectedElement({ type: 'furniture', id: clickedFurn.id });
        return;
      }

      // Doors
      const clickedDoor = floorplan.doors.find(d => Math.hypot(d.x - coords.x, d.y - coords.y) < dragThreshold);
      if (clickedDoor) {
        setDraggedElement({ type: 'door', id: clickedDoor.id });
        setSelectedElement({ type: 'door', id: clickedDoor.id });
        return;
      }

      // Windows
      const clickedWin = floorplan.windows.find(w => Math.hypot(w.x - coords.x, w.y - coords.y) < dragThreshold);
      if (clickedWin) {
        setDraggedElement({ type: 'window', id: clickedWin.id });
        setSelectedElement({ type: 'window', id: clickedWin.id });
        return;
      }

      // Check wall nodes (corners)
      for (const w of floorplan.walls) {
        if (Math.hypot(w.x1 - coords.x, w.y1 - coords.y) < 0.25) {
          setDraggedElement({ type: 'wallNode', id: w.id, nodeIndex: 1 });
          setSelectedElement({ type: 'wall', id: w.id });
          return;
        }
        if (Math.hypot(w.x2 - coords.x, w.y2 - coords.y) < 0.25) {
          setDraggedElement({ type: 'wallNode', id: w.id, nodeIndex: 2 });
          setSelectedElement({ type: 'wall', id: w.id });
          return;
        }
      }

      // Wall segment selection
      const clickedWall = floorplan.walls.find(w => {
        const dx = w.x2 - w.x1;
        const dy = w.y2 - w.y1;
        const len = Math.sqrt(dx*dx + dy*dy);
        if (len === 0) return false;
        const t = Math.max(0, Math.min(1, ((coords.x - w.x1)*dx + (coords.y - w.y1)*dy) / (len*len)));
        const dist = Math.sqrt((coords.x - (w.x1 + t*dx))**2 + (coords.y - (w.y1 + t*dy))**2);
        return dist < 0.25;
      });
      if (clickedWall) {
        setSelectedElement({ type: 'wall', id: clickedWall.id });
        return;
      }

      // Deselect if clicked empty space
      setSelectedElement(null);
    }
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const coords = getMeterCoords(e);
    setMousePos(coords);

    if (tool === 'adjustBg' && isDraggingBg && dragBgStart) {
      const dx = e.clientX - dragBgStart.x;
      const dy = e.clientY - dragBgStart.y;
      setBgX((prev) => prev + dx / scale);
      setBgY((prev) => prev + dy / scale);
      setDragBgStart({ x: e.clientX, y: e.clientY });
      return;
    }

    if (tool === 'calibrate' && isDrawingCalibrate && calibrationPoints) {
      setCalibrationPoints({
        ...calibrationPoints,
        x2: coords.x,
        y2: coords.y
      });
      return;
    }

    if (draggedElement) {
      if (draggedElement.type === 'furniture') {
        const updated = floorplan.furniture.map(f => 
          f.id === draggedElement.id ? { ...f, x: coords.x, y: coords.y } : f
        );
        onChange({ ...floorplan, furniture: updated });
      }
      
      else if (draggedElement.type === 'door') {
        const updated = floorplan.doors.map(d => 
          d.id === draggedElement.id ? { ...d, x: coords.x, y: coords.y } : d
        );
        onChange({ ...floorplan, doors: updated });
      }

      else if (draggedElement.type === 'window') {
        const updated = floorplan.windows.map(w => 
          w.id === draggedElement.id ? { ...w, x: coords.x, y: coords.y } : w
        );
        onChange({ ...floorplan, windows: updated });
      }

      else if (draggedElement.type === 'wallNode' && draggedElement.nodeIndex !== undefined) {
        const snapped = {
          x: snapToGrid(coords.x, gridSpacing),
          y: snapToGrid(coords.y, gridSpacing)
        };
        const updated = floorplan.walls.map(w => {
          if (w.id === draggedElement.id) {
            return draggedElement.nodeIndex === 1 
              ? { ...w, x1: snapped.x, y1: snapped.y }
              : { ...w, x2: snapped.x, y2: snapped.y };
          }
          return w;
        });
        onChange({ ...floorplan, walls: updated });
      }
    }
  };

  const handleMouseUp = () => {
    if (tool === 'adjustBg') {
      setIsDraggingBg(false);
      setDragBgStart(null);
      return;
    }

    if (tool === 'calibrate' && isDrawingCalibrate && calibrationPoints) {
      setIsDrawingCalibrate(false);
      const pxLength = Math.hypot(
        (calibrationPoints.x2 - calibrationPoints.x1) * scale,
        (calibrationPoints.y2 - calibrationPoints.y1) * scale
      );
      if (pxLength > 10) {
        setShowCalibrateDialog(true);
      } else {
        setCalibrationPoints(null);
      }
    }
    setDraggedElement(null);
  };

  const handleRotateSelected = () => {
    // 1. If an element is explicitly selected
    if (selectedElement) {
      if (selectedElement.type === 'furniture') {
        const updated = floorplan.furniture.map(f => {
          if (f.id === selectedElement.id) {
            return { ...f, rotation: ((f.rotation || 0) + Math.PI / 4) % (Math.PI * 2) };
          }
          return f;
        });
        onChange({ ...floorplan, furniture: updated });
      }
      
      else if (selectedElement.type === 'door') {
        const updated = floorplan.doors.map(d => {
          if (d.id === selectedElement.id) {
            return { ...d, angle: ((d.angle || 0) + Math.PI / 4) % (Math.PI * 2) };
          }
          return d;
        });
        onChange({ ...floorplan, doors: updated });
      }

      else if (selectedElement.type === 'window') {
        const updated = floorplan.windows.map(w => {
          if (w.id === selectedElement.id) {
            return { ...w, angle: ((w.angle || 0) + Math.PI / 4) % (Math.PI * 2) };
          }
          return w;
        });
        onChange({ ...floorplan, windows: updated });
      }

      else if (selectedElement.type === 'wall') {
        const updated = floorplan.walls.map(w => {
          if (w.id === selectedElement.id) {
            const cx = (w.x1 + w.x2) / 2;
            const cy = (w.y1 + w.y2) / 2;
            
            // Apply 45-degree (Math.PI / 4) rotation matrix
            const cos = Math.cos(Math.PI / 4);
            const sin = Math.sin(Math.PI / 4);
            
            const rx1 = cx + (w.x1 - cx) * cos - (w.y1 - cy) * sin;
            const ry1 = cy + (w.x1 - cx) * sin + (w.y1 - cy) * cos;
            const rx2 = cx + (w.x2 - cx) * cos - (w.y2 - cy) * sin;
            const ry2 = cy + (w.x2 - cx) * sin + (w.y2 - cy) * cos;
            
            return {
              ...w,
              x1: snapToGrid(rx1, gridSpacing),
              y1: snapToGrid(ry1, gridSpacing),
              x2: snapToGrid(rx2, gridSpacing),
              y2: snapToGrid(ry2, gridSpacing)
            };
          }
          return w;
        });
        onChange({ ...floorplan, walls: updated });
      }
    }
    // 2. Fallback to last added item if nothing is selected
    else {
      if (floorplan.furniture.length > 0) {
        const updated = [...floorplan.furniture];
        const lastIdx = updated.length - 1;
        updated[lastIdx].rotation = (updated[lastIdx].rotation + Math.PI / 4) % (Math.PI * 2);
        onChange({ ...floorplan, furniture: updated });
      }
    }
  };

  // ----------------------------------------------------
  // FILE UPLOAD AND AUTO-SCANNER SEGMENTER
  // ----------------------------------------------------
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          onBgImageUpload(event.target.result as string);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const triggerGeminiAIScan = async (apiKeyToUse: string) => {
    if (!bgImage) {
      alert("Please upload a 2D floor plan blueprint image first!");
      return;
    }

    setScanProgress(10);
    setScanStatusText("Preparing Blueprint Image...");

    const img = new Image();
    img.src = bgImage;
    img.onload = async () => {
      try {
        setScanProgress(20);
        setScanStatusText("Optimizing image size...");

        const matches = bgImage.match(/^data:(image\/[a-z0-9-+.]+);base64,(.+)$/i);
        if (!matches) {
          throw new Error("Invalid image format. Please upload PNG or JPEG.");
        }
        // We convert the image to image/jpeg for optimized transmission size below.

        // Downscale image to a max dimension of 1200px to speed up network transfer & Gemini parsing
        const maxDimension = 1200;
        let width = img.width;
        let height = img.height;
        if (width > maxDimension || height > maxDimension) {
          if (width > height) {
            height = Math.round((height * maxDimension) / width);
            width = maxDimension;
          } else {
            width = Math.round((width * maxDimension) / height);
            height = maxDimension;
          }
        }

        const resizeCanvas = document.createElement('canvas');
        resizeCanvas.width = width;
        resizeCanvas.height = height;
        const resizeCtx = resizeCanvas.getContext('2d');
        if (!resizeCtx) throw new Error("Could not create rendering context for image optimization.");
        resizeCtx.drawImage(img, 0, 0, width, height);

        // Convert to standard JPEG at 85% quality to minimize payload size (greatly improves upload speed)
        const optimizedDataUrl = resizeCanvas.toDataURL('image/jpeg', 0.85);
        const optimizedMatches = optimizedDataUrl.match(/^data:image\/jpeg;base64,(.+)$/i);
        if (!optimizedMatches) throw new Error("Could not compress optimized image.");
        const base64Data = optimizedMatches[1];
        const finalMimeType = 'image/jpeg';

        setScanProgress(40);
        setScanStatusText("Connecting to Gemini Vision AI...");

        const aspectRatio = img.width / img.height;
        console.log("[Plan3D] Initiating Gemini AI Smart Scan using model: gemini-2.5-flash (API v1)");
        const url = `https://generativelanguage.googleapis.com/v1/models/gemini-2.5-flash:generateContent?key=${apiKeyToUse}`;
        
        const promptText = `
          You are an advanced, professional architectural blueprint parser.
          Analyze the uploaded floor plan image and accurately extract all structural walls, doors, windows, rooms, and furniture.
          
          The aspect ratio (width / height) of this blueprint image is exactly ${aspectRatio.toFixed(2)}. 
          Ensure your coordinate layout respects this aspect ratio so that rooms and walls are not stretched or distorted in either direction.
          
          Normalize all coordinates as percentages (0.0 to 100.0) relative to the blueprint image dimensions:
          - Top-Left corner of the image is (x: 0.0, y: 0.0)
          - Bottom-Right corner of the image is (x: 100.0, y: 100.0)
          
          CRITICAL IMAGE READING RULES:
          1. IGNORE MEASUREMENT LABELS & DIMENSION LINES: Blueprints are filled with thin dimension lines showing lengths (e.g. thin black lines with arrowheads at the ends, tick marks, and numbers like "4.5m", "12'-6""). DO NOT interpret these dimension lines, extension lines, or arrows as walls. Ignore them completely.
          2. STRUCTURAL WALLS ONLY: Walls are thick black lines, solid blocks, or parallel double lines that divide rooms. Extract only the actual structural partitions.
          3. ENFORCE ORTHOGONALITY: Most walls are horizontal or vertical. Ensure horizontal walls have exactly identical y1 and y2 values. Ensure vertical walls have exactly identical x1 and x2 values. Do not output diagonal walls unless they are visibly diagonal on the blueprint.
          4. CONNECT CORNERS: Ensure walls connect cleanly at corners.
          5. SEGMENT-BASED OPENINGS:
             - Doors and windows should be specified as line segments representing their exact endpoints (where the wall opening is).
             - The client will compute center, width, and angle from these endpoints.
          6. NO FLOATING NOISE: Do not create random small walls. Only create walls that form the structure of the rooms.
          7. TRACE WALLS THROUGH OPENINGS: Draw structural walls continuously straight through doors, windows, and openings. Do NOT leave gaps in the walls where a door or window is located. The wall must exist beneath doors and windows.
          
          Output ONLY a structured JSON response. Do not include markdown code block formatting or any other text.
          
          Required JSON structure:
          {
            "walls": [
              { "x1": number, "y1": number, "x2": number, "y2": number, "thickness": number }
            ],
            "doors": [
              { "x1": number, "y1": number, "x2": number, "y2": number }
            ],
            "windows": [
              { "x1": number, "y1": number, "x2": number, "y2": number }
            ],
            "rooms": [
              { "name": string, "x": number, "y": number }
            ],
            "furniture": [
              { "type": string, "x": number, "y": number, "rotation": number }
            ]
          }
          
          Rules for elements:
          - thickness: wall thickness in meters (typically between 0.15 and 0.25).
          - furniture types: sofa, bed, table, chair, desk, lamp_floor, sink, curtain, kitchen, toilet, bath, tv, plant.
          - rooms: room centers in percentages (0.0 to 100.0).
        `;

        const response = await fetch(url, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            contents: [
              {
                parts: [
                  { text: promptText },
                  {
                    inlineData: {
                      mimeType: finalMimeType,
                      data: base64Data
                    }
                  }
                ]
              }
            ]
          })
        });

        if (!response.ok) {
          const errData = await response.json().catch(() => ({}));
          throw new Error(errData.error?.message || `API request failed with status ${response.status}`);
        }

        setScanProgress(70);
        setScanStatusText("Parsing structural layout...");

        const data = await response.json();
        let responseText = data.candidates?.[0]?.content?.parts?.[0]?.text;
        if (!responseText) {
          throw new Error("No response text returned from Gemini API.");
        }

        // Clean any markdown code blocks if the model wrapped it
        responseText = responseText.replace(/^```json\s*/i, '').replace(/```\s*$/, '').trim();
        const parsed = JSON.parse(responseText);

        const bgImgWidthMeters = img.width * bgScale;
        const bgImgHeightMeters = img.height * bgScale;

        // Map coordinates to our background position and scale
        const rawWalls: Wall[] = (parsed.walls || []).map((w: any, idx: number) => {
          const fx1 = w.x1 / 100.0;
          const fy1 = w.y1 / 100.0;
          const fx2 = w.x2 / 100.0;
          const fy2 = w.y2 / 100.0;

          let wx1 = bgX + fx1 * bgImgWidthMeters;
          let wy1 = bgY + fy1 * bgImgHeightMeters;
          let wx2 = bgX + fx2 * bgImgWidthMeters;
          let wy2 = bgY + fy2 * bgImgHeightMeters;

          // Enforce strict orthogonality for walls that are close to horizontal or vertical
          const dx = Math.abs(wx2 - wx1);
          const dy = Math.abs(wy2 - wy1);
          if (dx < 0.15 && dy > 0.15) {
            const avgX = (wx1 + wx2) / 2;
            wx1 = avgX;
            wx2 = avgX;
          } else if (dy < 0.15 && dx > 0.15) {
            const avgY = (wy1 + wy2) / 2;
            wy1 = avgY;
            wy2 = avgY;
          }

          return {
            id: `ai-wall-${idx}-${Date.now()}`,
            x1: snapToGrid(wx1, 0.05),
            y1: snapToGrid(wy1, 0.05),
            x2: snapToGrid(wx2, 0.05),
            y2: snapToGrid(wy2, 0.05),
            thickness: Math.max(0.1, Math.min(0.3, w.thickness || 0.16)),
            height: 2.8
          };
        });

        // Clean: Filter out short walls and isolated stray lines/noise
        const finalWalls = rawWalls.filter(w => {
          const length = Math.hypot(w.x2 - w.x1, w.y2 - w.y1);
          if (length > 1.5) return true; // Keep structural walls
          if (length < 0.45) return false; // Filter out short ticks/noise

          // For walls between 0.45m and 1.5m, check if they connect to any other wall segment
          let hasConnection = false;
          for (const other of rawWalls) {
            if (other.id === w.id) continue;
            const d11 = Math.hypot(w.x1 - other.x1, w.y1 - other.y1);
            const d12 = Math.hypot(w.x1 - other.x2, w.y1 - other.y2);
            const d21 = Math.hypot(w.x2 - other.x1, w.y2 - other.y1);
            const d22 = Math.hypot(w.x2 - other.x2, w.y2 - other.y2);
            if (d11 < 0.25 || d12 < 0.25 || d21 < 0.25 || d22 < 0.25) {
              hasConnection = true;
              break;
            }
          }
          return hasConnection;
        });

        // Vertex snapping: gather all wall endpoints and merge close ones
        const endpoints: { x: number; y: number; refs: { wallIdx: number; isStart: boolean }[] }[] = [];
        const snapThreshold = 0.25;

        finalWalls.forEach((w, wIdx) => {
          let foundStart = false;
          for (let ep of endpoints) {
            const dist = Math.sqrt((ep.x - w.x1) ** 2 + (ep.y - w.y1) ** 2);
            if (dist < snapThreshold) {
              ep.refs.push({ wallIdx: wIdx, isStart: true });
              foundStart = true;
              break;
            }
          }
          if (!foundStart) {
            endpoints.push({ x: w.x1, y: w.y1, refs: [{ wallIdx: wIdx, isStart: true }] });
          }

          let foundEnd = false;
          for (let ep of endpoints) {
            const dist = Math.sqrt((ep.x - w.x2) ** 2 + (ep.y - w.y2) ** 2);
            if (dist < snapThreshold) {
              ep.refs.push({ wallIdx: wIdx, isStart: false });
              foundEnd = true;
              break;
            }
          }
          if (!foundEnd) {
            endpoints.push({ x: w.x2, y: w.y2, refs: [{ wallIdx: wIdx, isStart: false }] });
          }
        });

        endpoints.forEach(ep => {
          if (ep.refs.length > 1) {
            const avgX = ep.refs.reduce((sum, r) => sum + (r.isStart ? finalWalls[r.wallIdx].x1 : finalWalls[r.wallIdx].x2), 0) / ep.refs.length;
            const avgY = ep.refs.reduce((sum, r) => sum + (r.isStart ? finalWalls[r.wallIdx].y1 : finalWalls[r.wallIdx].y2), 0) / ep.refs.length;
            
            const snappedX = snapToGrid(avgX, 0.05);
            const snappedY = snapToGrid(avgY, 0.05);

            ep.refs.forEach(r => {
              if (r.isStart) {
                finalWalls[r.wallIdx].x1 = snappedX;
                finalWalls[r.wallIdx].y1 = snappedY;
              } else {
                finalWalls[r.wallIdx].x2 = snappedX;
                finalWalls[r.wallIdx].y2 = snappedY;
              }
            });
          }
        });

        // Parse and snap doors to the closest structural wall segment
        const finalDoors: Door[] = (parsed.doors || []).map((d: any, idx: number) => {
          const fx1 = d.x1 / 100.0;
          const fy1 = d.y1 / 100.0;
          const fx2 = d.x2 / 100.0;
          const fy2 = d.y2 / 100.0;

          const wx1 = bgX + fx1 * bgImgWidthMeters;
          const wy1 = bgY + fy1 * bgImgHeightMeters;
          const wx2 = bgX + fx2 * bgImgWidthMeters;
          const wy2 = bgY + fy2 * bgImgHeightMeters;

          const mx = (wx1 + wx2) / 2;
          const my = (wy1 + wy2) / 2;
          const wDist = Math.sqrt((wx2 - wx1) ** 2 + (wy2 - wy1) ** 2);
          
          let doorX = mx;
          let doorY = my;
          let angleRad = Math.atan2(wy2 - wy1, wx2 - wx1);

          // Find closest wall to snap onto
          let closestWall: Wall | null = null;
          let minDist = Infinity;
          let snapT = 0.5;

          finalWalls.forEach(wall => {
            const wdx = wall.x2 - wall.x1;
            const wdy = wall.y2 - wall.y1;
            const lenSq = wdx * wdx + wdy * wdy;
            if (lenSq === 0) return;

            const t = Math.max(0, Math.min(1, ((mx - wall.x1) * wdx + (my - wall.y1) * wdy) / lenSq));
            const px = wall.x1 + t * wdx;
            const py = wall.y1 + t * wdy;
            const dist = Math.sqrt((mx - px) ** 2 + (my - py) ** 2);

            if (dist < minDist) {
              minDist = dist;
              closestWall = wall;
              snapT = t;
            }
          });

          // Snap to the closest wall within 1.5 meters
          if (closestWall && minDist < 1.5) {
            const wdx = (closestWall as Wall).x2 - (closestWall as Wall).x1;
            const wdy = (closestWall as Wall).y2 - (closestWall as Wall).y1;
            doorX = (closestWall as Wall).x1 + snapT * wdx;
            doorY = (closestWall as Wall).y1 + snapT * wdy;
            angleRad = Math.atan2(wdy, wdx);
          }

          // Clean rotation snapping in radians
          let finalAngle = angleRad;
          const tolerance = 0.25; // ~14 degrees
          if (Math.abs(finalAngle) < tolerance || Math.abs(finalAngle - Math.PI) < tolerance || Math.abs(finalAngle + Math.PI) < tolerance) {
            finalAngle = 0; // horizontal wall alignment
          } else if (Math.abs(finalAngle - Math.PI / 2) < tolerance || Math.abs(finalAngle + Math.PI / 2) < tolerance) {
            finalAngle = Math.PI / 2; // vertical wall alignment
          }

          return {
            id: `ai-door-${idx}-${Date.now()}`,
            x: snapToGrid(doorX, 0.05),
            y: snapToGrid(doorY, 0.05),
            angle: finalAngle,
            width: snapToGrid(wDist, 0.05),
            height: 2.0,
            openAngle: 0
          };
        });

        // Parse and snap windows to the closest structural wall segment
        const finalWindows: Window[] = (parsed.windows || []).map((w: any, idx: number) => {
          const fx1 = w.x1 / 100.0;
          const fy1 = w.y1 / 100.0;
          const fx2 = w.x2 / 100.0;
          const fy2 = w.y2 / 100.0;

          const wx1 = bgX + fx1 * bgImgWidthMeters;
          const wy1 = bgY + fy1 * bgImgHeightMeters;
          const wx2 = bgX + fx2 * bgImgWidthMeters;
          const wy2 = bgY + fy2 * bgImgHeightMeters;

          const mx = (wx1 + wx2) / 2;
          const my = (wy1 + wy2) / 2;
          const wDist = Math.sqrt((wx2 - wx1) ** 2 + (wy2 - wy1) ** 2);
          
          let winX = mx;
          let winY = my;
          let angleRad = Math.atan2(wy2 - wy1, wx2 - wx1);

          // Find closest wall to snap onto
          let closestWall: Wall | null = null;
          let minDist = Infinity;
          let snapT = 0.5;

          finalWalls.forEach(wall => {
            const wdx = wall.x2 - wall.x1;
            const wdy = wall.y2 - wall.y1;
            const lenSq = wdx * wdx + wdy * wdy;
            if (lenSq === 0) return;

            const t = Math.max(0, Math.min(1, ((mx - wall.x1) * wdx + (my - wall.y1) * wdy) / lenSq));
            const px = wall.x1 + t * wdx;
            const py = wall.y1 + t * wdy;
            const dist = Math.sqrt((mx - px) ** 2 + (my - py) ** 2);

            if (dist < minDist) {
              minDist = dist;
              closestWall = wall;
              snapT = t;
            }
          });

          // Snap to the closest wall within 1.5 meters
          if (closestWall && minDist < 1.5) {
            const wdx = (closestWall as Wall).x2 - (closestWall as Wall).x1;
            const wdy = (closestWall as Wall).y2 - (closestWall as Wall).y1;
            winX = (closestWall as Wall).x1 + snapT * wdx;
            winY = (closestWall as Wall).y1 + snapT * wdy;
            angleRad = Math.atan2(wdy, wdx);
          }

          // Clean rotation snapping in radians
          let finalAngle = angleRad;
          const tolerance = 0.25; // ~14 degrees
          if (Math.abs(finalAngle) < tolerance || Math.abs(finalAngle - Math.PI) < tolerance || Math.abs(finalAngle + Math.PI) < tolerance) {
            finalAngle = 0; // horizontal wall alignment
          } else if (Math.abs(finalAngle - Math.PI / 2) < tolerance || Math.abs(finalAngle + Math.PI / 2) < tolerance) {
            finalAngle = Math.PI / 2; // vertical wall alignment
          }

          return {
            id: `ai-win-${idx}-${Date.now()}`,
            x: snapToGrid(winX, 0.05),
            y: snapToGrid(winY, 0.05),
            angle: finalAngle,
            width: snapToGrid(wDist, 0.05),
            height: 1.2,
            elevation: 0.9
          };
        });

        const finalRooms: Room[] = (parsed.rooms || []).map((r: any, idx: number) => {
          const fx = r.x / 100.0;
          const fy = r.y / 100.0;
          return {
            id: `ai-room-${idx}-${Date.now()}`,
            name: r.name || 'Room',
            x: snapToGrid(bgX + fx * bgImgWidthMeters, 0.1),
            y: snapToGrid(bgY + fy * bgImgHeightMeters, 0.1)
          };
        });

        const finalFurniture: Furniture[] = (parsed.furniture || []).map((f: any, idx: number) => {
          const fx = f.x / 100.0;
          const fy = f.y / 100.0;
          return {
            id: `ai-furn-${idx}-${Date.now()}`,
            type: f.type || 'sofa',
            x: snapToGrid(bgX + fx * bgImgWidthMeters, 0.05),
            y: snapToGrid(bgY + fy * bgImgHeightMeters, 0.05),
            rotation: f.rotation || 0
          };
        });

        // Ensure there is a wall underneath every door and window so that sills and headers render properly
        const ensureWallsUnderOpenings = (wallsList: Wall[], openingsList: any[]) => {
          openingsList.forEach(op => {
            const fx1 = op.x1 / 100.0;
            const fy1 = op.y1 / 100.0;
            const fx2 = op.x2 / 100.0;
            const fy2 = op.y2 / 100.0;

            const wx1 = bgX + fx1 * bgImgWidthMeters;
            const wy1 = bgY + fy1 * bgImgHeightMeters;
            const wx2 = bgX + fx2 * bgImgWidthMeters;
            const wy2 = bgY + fy2 * bgImgHeightMeters;

            const wmx = (wx1 + wx2) / 2;
            const wmy = (wy1 + wy2) / 2;

            let covered = false;
            for (const wall of wallsList) {
              const dx = wall.x2 - wall.x1;
              const dy = wall.y2 - wall.y1;
              const lenSq = dx * dx + dy * dy;
              if (lenSq === 0) continue;

              const t = ((wmx - wall.x1) * dx + (wmy - wall.y1) * dy) / lenSq;
              const projX = wall.x1 + t * dx;
              const projY = wall.y1 + t * dy;
              const dist = Math.sqrt((wmx - projX) ** 2 + (wmy - projY) ** 2);

              if (dist < 0.25 && t >= -0.1 && t <= 1.1) {
                covered = true;
                break;
              }
            }

            if (!covered) {
              wallsList.push({
                id: `ai-wall-fill-${Date.now()}-${Math.random()}`,
                x1: snapToGrid(wx1, 0.05),
                y1: snapToGrid(wy1, 0.05),
                x2: snapToGrid(wx2, 0.05),
                y2: snapToGrid(wy2, 0.05),
                thickness: 0.16,
                height: 2.8
              });
            }
          });
        };

        ensureWallsUnderOpenings(finalWalls, parsed.doors || []);
        ensureWallsUnderOpenings(finalWalls, parsed.windows || []);

        setScanProgress(100);
        setScanStatusText("Assembling 3D Model...");
        
        setTimeout(() => {
          onChange({
            walls: finalWalls,
            doors: finalDoors,
            windows: finalWindows,
            rooms: finalRooms,
            furniture: finalFurniture
          });
          setScanProgress(null);
        }, 300);

      } catch (err: any) {
        console.error("[Plan3D] Gemini AI Scan Error:", err);
        alert(`Gemini AI Scan failed (Model: gemini-2.5-flash, API: v1): ${err.message || err}.`);
        setScanProgress(null);
      }
    };
  };

  const handleAIRequest = () => {
    const defaultApiKey = import.meta.env.VITE_GEMINI_API_KEY || '';
    const keyToUse = userApiKey || defaultApiKey;

    // Validate that it is a standard Google Cloud / AI Studio key starting with AIza or the new auth key starting with AQ.
    if (!keyToUse || (!keyToUse.trim().startsWith('AIza') && !keyToUse.trim().startsWith('AQ.'))) {
      setShowApiKeyModal(true);
    } else {
      triggerGeminiAIScan(keyToUse.trim());
    }
  };

  return (
    <div style={editorContainer}>
      {/* 2D CANVAS HEADER BAR */}
      <div style={headerBar}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Compass style={{ color: '#6366f1' }} size={20} />
          <h4 style={{ margin: 0, color: '#1e293b' }}>2D Blueprint Editor</h4>
        </div>
        
        {/* Upload and Scan Operations */}
        <div style={{ display: 'flex', gap: '8px' }}>
          <input
            type="file"
            accept="image/*"
            ref={fileInputRef}
            onChange={handleFileUpload}
            style={{ display: 'none' }}
          />
          <button 
            onClick={() => fileInputRef.current?.click()} 
            style={outlineBtn}
            title="Upload raw blueprint image"
          >
            <Upload size={14} />
            Upload Blueprint
          </button>
          

          {/* AI Smart Scan (Gemini API) */}
          <button
            onClick={handleAIRequest}
            style={{
              ...(bgImage ? actionBtnActive : actionBtnDisabled),
              backgroundColor: bgImage ? '#6366f1' : '#f3f4f6',
              borderColor: bgImage ? '#4f46e5' : '#e5e7eb',
              color: bgImage ? '#ffffff' : '#9ca3af'
            }}
            disabled={!bgImage}
            title="Run Google Gemini Vision AI scan to automatically extract walls, doors, windows, and rooms"
          >
            <Sparkles size={14} />
            AI Smart Scan
          </button>

        </div>
      </div>

      {/* WORKSPACE ROW */}
      <div style={workspaceRow}>
        {/* EDITING TOOLBAR */}
        <div ref={toolbarRef} style={{ ...toolbar, width: `${toolbarWidth}px` }}>
          <button 
            style={tool === 'select' ? activeToolBtn : toolBtn} 
            onClick={() => setTool('select')}
            title="Select and drag furniture/nodes"
          >
            <Play size={16} /> Select
          </button>
          <button 
            style={tool === 'calibrate' ? activeToolBtn : toolBtn} 
            onClick={() => setTool('calibrate')}
            title="Calibrate blueprint scale (click and drag a known length)"
          >
            <Ruler size={16} /> Calibrate
          </button>
          {bgImage && (
            <button 
              style={tool === 'adjustBg' ? activeToolBtn : toolBtn} 
              onClick={() => setTool('adjustBg')}
              title="Drag the background blueprint to reposition it"
            >
              <Move size={16} /> Move Blueprint
            </button>
          )}
          <button 
            style={tool === 'wall' ? activeToolBtn : toolBtn} 
            onClick={() => setTool('wall')}
            title="Click and drag to add walls"
          >
            <Plus size={16} /> Wall
          </button>
          <button 
            style={tool === 'door' ? activeToolBtn : toolBtn} 
            onClick={() => setTool('door')}
            title="Click to place doors"
          >
            Door
          </button>
          <button 
            style={tool === 'window' ? activeToolBtn : toolBtn} 
            onClick={() => setTool('window')}
            title="Click to place windows"
          >
            Window
          </button>
          
          {/* Room Label configuration */}
          <div style={toolBlock}>
            <div style={toolTitle}><Type size={12} /> Add Room</div>
            <input 
              type="text" 
              value={roomNameInput} 
              onChange={(e) => setRoomNameInput(e.target.value)}
              style={toolInput}
            />
            <button 
              style={tool === 'room' ? activeToolBtnSmall : toolBtnSmall} 
              onClick={() => setTool('room')}
            >
              Label Room
            </button>
          </div>

          {/* Furniture selection dropdown */}
          <div style={toolBlock}>
            <div style={toolTitle}>Place Furniture</div>
            <select 
              value={selectedFurnitureType} 
              onChange={(e) => setSelectedFurnitureType(e.target.value as FurnitureType)}
              style={toolSelect}
            >
              <option value="sofa">Sofa</option>
              <option value="bed">Bed</option>
              <option value="table">Dining Table (Std)</option>
              <option value="table_coffee">Coffee Table (Sml)</option>
              <option value="table_large">Dining Table (Lrg)</option>
              <option value="chair">Chair</option>
              <option value="desk">Desk / Laptop</option>
              <option value="lamp_floor">Floor Lamp (Tall)</option>
              <option value="lamp_desk">Table Lamp (Accent)</option>
              <option value="sink">Sink / Washbasin</option>
              <option value="curtain">Curtain Panel</option>
              <option value="kitchen">Kitchen Island</option>
              <option value="bath">Bathtub</option>
              <option value="toilet">Toilet Bowl</option>
              <option value="tv">TV Stand</option>
              <option value="plant">Houseplant</option>
            </select>
            <button 
              style={tool === 'furniture' ? activeToolBtnSmall : toolBtnSmall} 
              onClick={() => setTool('furniture')}
            >
              Spawn Item
            </button>
          </div>

          <div style={divider}></div>

          {/* Utility Tools */}
          <button 
            style={selectedElement ? activeToolBtn : toolBtn} 
            onClick={handleRotateSelected} 
            title={selectedElement ? `Rotate selected ${selectedElement.type} 45°` : "Rotate selected element or last added item 45°"}
          >
            <RotateCw size={16} /> Rotate Selected
          </button>

          <button 
            style={tool === 'erase' ? activeEraseBtn : toolBtn} 
            onClick={() => setTool('erase')}
            title="Click elements to remove"
          >
            <Trash2 size={16} /> Erase
          </button>

          <button 
            style={toolBtn} 
            onClick={autoFitScale} 
            title="Auto-fit blueprint to fill screen"
          >
            <Compass size={16} /> Auto-Fit View
          </button>
          <div style={toolBlock}>
            <div style={toolTitle}>
              Workspace Zoom
            </div>
            <div style={{ display: 'flex', gap: '6px', alignItems: 'center', marginTop: '4px' }}>
              <button
                onClick={() => setScale(prev => Math.max(15, prev - 5))}
                style={{ ...toolBtnSmall, flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '6px' }}
                title="Zoom Out"
              >
                <ZoomOut size={14} />
              </button>
              <span style={{ fontSize: '12px', fontWeight: 'bold', color: '#475569', minWidth: '35px', textAlign: 'center' }}>
                {Math.round(scale * 2)}%
              </span>
              <button
                onClick={() => setScale(prev => Math.min(150, prev + 5))}
                style={{ ...toolBtnSmall, flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '6px' }}
                title="Zoom In"
              >
                <ZoomIn size={14} />
              </button>
            </div>
          </div>

          {bgImage && (
            <div style={toolBlock}>
              <div style={toolTitle}>
                <Sliders size={12} /> Blueprint Map
              </div>
              
              {/* Opacity Slider */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', marginTop: '6px' }}>
                <span style={{ fontSize: '11px', fontWeight: 600, color: '#475569' }}>
                  Opacity: {Math.round(bgOpacity * 100)}%
                </span>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.05"
                  value={bgOpacity}
                  onChange={(e) => setBgOpacity(parseFloat(e.target.value))}
                  style={{ width: '100%', cursor: 'pointer', accentColor: '#6366f1' }}
                />
              </div>

              {/* Scale Adjustments */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', marginTop: '6px' }}>
                <span style={{ fontSize: '11px', fontWeight: 600, color: '#475569' }}>
                  Fine Scale:
                </span>
                <div style={{ display: 'flex', gap: '4px', alignItems: 'center' }}>
                  <button
                    onClick={() => setBgScale(prev => Math.max(0.001, prev * 0.95))}
                    style={{ ...toolBtnSmall, padding: '2px 6px', flex: 1, textAlign: 'center' }}
                    title="Shrink background by 5%"
                  >
                    -5%
                  </button>
                  <button
                    onClick={() => setBgScale(prev => Math.min(1.0, prev * 1.05))}
                    style={{ ...toolBtnSmall, padding: '2px 6px', flex: 1, textAlign: 'center' }}
                    title="Grow background by 5%"
                  >
                    +5%
                  </button>
                </div>
              </div>

              {/* Reset Background button */}
              <button
                onClick={() => {
                  setBgX(0);
                  setBgY(0);
                  const img = new Image();
                  img.src = bgImage;
                  img.onload = () => {
                    const defaultWidthMeters = 15;
                    setBgScale(defaultWidthMeters / img.width);
                  };
                }}
                style={{
                  ...toolBtnSmall,
                  width: '100%',
                  marginTop: '8px',
                  backgroundColor: '#f8fafc',
                  borderColor: '#cbd5e1',
                  color: '#64748b',
                  textAlign: 'center',
                  display: 'block'
                }}
              >
                Reset Placement
              </button>
            </div>
          )}

          <div style={divider}></div>
          
          <button 
            style={dangerBtn} 
            onClick={() => {
              setSelectedElement(null);
              onChange({ walls: [], doors: [], windows: [], furniture: [], rooms: [] });
            }}
            title="Clear canvas"
          >
            Clear All
          </button>
        </div>

        {/* TOOLBAR RESIZER HANDLE */}
        <div
          onMouseDown={handleToolbarResizerMouseDown}
          onMouseEnter={() => setIsToolbarHovered(true)}
          onMouseLeave={() => setIsToolbarHovered(false)}
          style={{
            width: '8px',
            cursor: 'col-resize',
            backgroundColor: (isToolbarDragging || isToolbarHovered) ? '#6366f1' : '#e2e8f0',
            zIndex: 15,
            transition: 'background-color 0.15s, transform 0.15s',
            transform: (isToolbarDragging || isToolbarHovered) ? 'scaleX(1.5)' : 'none',
            alignSelf: 'stretch',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            userSelect: 'none',
            flexShrink: 0
          }}
          title="Drag to resize toolbar"
        >
          <div style={{
            width: '2px',
            height: '24px',
            backgroundColor: (isToolbarDragging || isToolbarHovered) ? '#ffffff' : '#94a3b8',
            borderRadius: '1px'
          }} />
        </div>

        {/* WORKSPACE GRID CANVAS */}
        <div 
          ref={containerRef}
          style={{
            ...canvasOuterContainer,
            pointerEvents: isToolbarDragging ? 'none' : 'auto'
          }}
        >
          {scanProgress !== null && (
            <div style={scanningOverlay}>
              <div style={scanLoader}></div>
              <div style={scanPct}>{scanProgress}%</div>
              <div style={scanText}>{scanStatusText}</div>
            </div>
          )}

          {showCalibrateDialog && calibrationPoints && (
            <div style={calibrateModalStyle}>
              <div style={calibrateModalContentStyle}>
                <h5 style={{ margin: '0 0 10px 0', color: '#1e293b', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <Ruler size={16} style={{ color: '#db2777' }} />
                  Calibrate Scale
                </h5>
                <p style={{ margin: '0 0 12px 0', fontSize: '11.5px', color: '#475569', lineHeight: '1.4' }}>
                  Draw a line across a wall or room you know the real distance of. Enter that value below:
                </p>
                <div style={{ display: 'flex', gap: '8px', alignItems: 'center', marginBottom: '14px' }}>
                  <input
                    type="number"
                    step="0.1"
                    min="0.1"
                    value={calibrateInputValue}
                    onChange={(e) => setCalibrateInputValue(e.target.value)}
                    style={calibrateInputStyle}
                    autoFocus
                  />
                  <span style={{ fontSize: '13px', fontWeight: 600, color: '#334155' }}>meters</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
                  <button
                    onClick={() => {
                      setShowCalibrateDialog(false);
                      setCalibrationPoints(null);
                      setTool('select');
                    }}
                    style={outlineBtnSmall}
                  >
                    Cancel
                  </button>
                   <button
                    onClick={() => {
                      const enteredMeters = parseFloat(calibrateInputValue);
                      if (enteredMeters > 0 && calibrationPoints) {
                        const meterDistance = Math.hypot(
                          calibrationPoints.x2 - calibrationPoints.x1,
                          calibrationPoints.y2 - calibrationPoints.y1
                        );
                        if (meterDistance > 0.05) {
                          if (bgImage) {
                            const factor = enteredMeters / meterDistance;
                            // Calibrate background blueprint image scale
                            const newBgScale = bgScale * factor;
                            if (newBgScale > 0.0001 && newBgScale < 1.0) {
                              setBgScale(newBgScale);

                              // Scale all existing elements relative to background origin (bgX, bgY)
                              const updatedWalls = floorplan.walls.map(w => ({
                                ...w,
                                x1: snapToGrid(bgX + (w.x1 - bgX) * factor, 0.05),
                                y1: snapToGrid(bgY + (w.y1 - bgY) * factor, 0.05),
                                x2: snapToGrid(bgX + (w.x2 - bgX) * factor, 0.05),
                                y2: snapToGrid(bgY + (w.y2 - bgY) * factor, 0.05)
                              }));

                              const updatedDoors = floorplan.doors.map(d => ({
                                ...d,
                                x: snapToGrid(bgX + (d.x - bgX) * factor, 0.05),
                                y: snapToGrid(bgY + (d.y - bgY) * factor, 0.05),
                                width: snapToGrid(d.width * factor, 0.05)
                              }));

                              const updatedWindows = floorplan.windows.map(w => ({
                                ...w,
                                x: snapToGrid(bgX + (w.x - bgX) * factor, 0.05),
                                y: snapToGrid(bgY + (w.y - bgY) * factor, 0.05),
                                width: snapToGrid(w.width * factor, 0.05)
                              }));

                              const updatedRooms = floorplan.rooms.map(r => ({
                                ...r,
                                x: snapToGrid(bgX + (r.x - bgX) * factor, 0.1),
                                y: snapToGrid(bgY + (r.y - bgY) * factor, 0.1)
                              }));

                              const updatedFurniture = floorplan.furniture.map(f => ({
                                ...f,
                                x: snapToGrid(bgX + (f.x - bgX) * factor, 0.05),
                                y: snapToGrid(bgY + (f.y - bgY) * factor, 0.05)
                              }));

                              onChange({
                                ...floorplan,
                                walls: updatedWalls,
                                doors: updatedDoors,
                                windows: updatedWindows,
                                rooms: updatedRooms,
                                furniture: updatedFurniture
                              });
                            } else {
                              alert("Resulting scale is too extreme. Try drawing a longer line or verifying your input.");
                            }
                          } else {
                            // Fallback: Calibrate global workspace zoom level
                            const pxLength = meterDistance * scale;
                            const newScale = pxLength / enteredMeters;
                            if (newScale >= 10 && newScale <= 250) {
                              setScale(newScale);
                            } else {
                              alert("Resulting scale is too extreme. Try drawing a longer line or verifying your input.");
                            }
                          }
                        }
                      }
                      setShowCalibrateDialog(false);
                      setCalibrationPoints(null);
                      setTool('select');
                    }}
                    style={actionBtnSmall}
                  >
                    Apply Scale
                  </button>
                </div>
              </div>
            </div>
          )}

          {showApiKeyModal && (
            <div style={calibrateModalStyle}>
              <div style={calibrateModalContentStyle}>
                <h5 style={{ margin: '0 0 10px 0', color: '#1e293b', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <Sparkles size={16} style={{ color: '#6366f1' }} />
                  Enter Gemini API Key
                </h5>
                <p style={{ margin: '0 0 12px 0', fontSize: '11.5px', color: '#475569', lineHeight: '1.4' }}>
                  The AI Smart Scan uses Google's Gemini Vision AI to accurately extract walls, doors, windows, and rooms from your blueprint.
                  Please enter a Gemini API Key. You can get one for free in seconds from{" "}
                  <a 
                    href="https://aistudio.google.com/" 
                    target="_blank" 
                    rel="noopener noreferrer"
                    style={{ color: '#6366f1', textDecoration: 'underline', fontWeight: 600 }}
                  >
                    Google AI Studio
                  </a>.
                </p>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', marginBottom: '14px' }}>
                  <input
                    type="password"
                    placeholder="Enter your Gemini API key (AIzaSy...)"
                    value={userApiKey}
                    onChange={(e) => setUserApiKey(e.target.value)}
                    style={{ ...calibrateInputStyle, width: '100%', boxSizing: 'border-box' }}
                    autoFocus
                  />
                </div>
                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
                  <button
                    onClick={() => {
                      setShowApiKeyModal(false);
                    }}
                    style={outlineBtnSmall}
                  >
                    Cancel
                  </button>
                  <button
                    onClick={() => {
                      if (!userApiKey.trim()) {
                        alert("Please enter a valid API key.");
                        return;
                      }
                      localStorage.setItem('user_gemini_api_key', userApiKey.trim());
                      setShowApiKeyModal(false);
                      triggerGeminiAIScan(userApiKey.trim());
                    }}
                    style={actionBtnSmall}
                  >
                    Save & Scan
                  </button>
                </div>
              </div>
            </div>
          )}
          
           <canvas
            ref={canvasRef}
            width={dimensions.width}
            height={dimensions.height}
            onMouseDown={handleMouseDown}
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUp}
            style={{
              ...canvasStyle,
              cursor: tool === 'adjustBg' ? (isDraggingBg ? 'grabbing' : 'grab') : (tool === 'erase' ? 'no-drop' : (tool === 'select' ? 'default' : 'crosshair'))
            }}
          />
        </div>
      </div>
      
      {/* INSTRUCTION FOUNTAIN */}
      <div style={footerText}>
        💡 <strong>Tip:</strong> Select <strong>"Wall"</strong> and click-to-release to draw joints. 
        Select <strong>"Select"</strong> to drag walls, furniture, windows, or doors.
      </div>
    </div>
  );
};

// ----------------------------------------------------
// VANILLA STYLES
// ----------------------------------------------------
const editorContainer: React.CSSProperties = {
  backgroundColor: '#ffffff',
  borderRadius: '12px',
  border: '1px solid #e2e8f0',
  display: 'flex',
  flexDirection: 'column',
  overflow: 'hidden',
  height: '100%'
};

const headerBar: React.CSSProperties = {
  backgroundColor: '#f8fafc',
  borderBottom: '1px solid #e2e8f0',
  padding: '12px 16px',
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center'
};

const workspaceRow: React.CSSProperties = {
  display: 'flex',
  flex: 1,
  minHeight: 0
};

const toolbar: React.CSSProperties = {
  width: '180px',
  flexShrink: 0,
  backgroundColor: '#f1f5f9',
  borderRight: '1px solid #e2e8f0',
  padding: '12px',
  display: 'flex',
  flexDirection: 'column',
  gap: '8px',
  overflowY: 'auto'
};

const canvasOuterContainer: React.CSSProperties = {
  flex: 1,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  padding: '24px',
  backgroundColor: '#f8fafc',
  position: 'relative',
  overflow: 'auto'
};

const canvasStyle: React.CSSProperties = {
  backgroundColor: '#ffffff',
  borderRadius: '8px',
  boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.05), 0 2px 4px -1px rgba(0, 0, 0, 0.03)',
  cursor: 'crosshair',
  border: '1px solid #e2e8f0'
};

const toolBtn: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  gap: '8px',
  backgroundColor: '#ffffff',
  border: '1px solid #cbd5e1',
  borderRadius: '6px',
  padding: '8px 12px',
  fontSize: '13px',
  color: '#334155',
  cursor: 'pointer',
  textAlign: 'left',
  fontWeight: 500,
  transition: 'all 0.15s'
};

const activeToolBtn: React.CSSProperties = {
  ...toolBtn,
  backgroundColor: '#6366f1',
  borderColor: '#4f46e5',
  color: '#ffffff'
};

const activeEraseBtn: React.CSSProperties = {
  ...toolBtn,
  backgroundColor: '#ef4444',
  borderColor: '#dc2626',
  color: '#ffffff'
};

const dangerBtn: React.CSSProperties = {
  ...toolBtn,
  backgroundColor: '#fef2f2',
  borderColor: '#fca5a5',
  color: '#991b1b'
};

const outlineBtn: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  gap: '6px',
  backgroundColor: '#ffffff',
  border: '1px solid #d1d5db',
  borderRadius: '6px',
  padding: '6px 12px',
  fontSize: '12px',
  fontWeight: 'bold',
  color: '#4b5563',
  cursor: 'pointer'
};

const actionBtnActive: React.CSSProperties = {
  ...outlineBtn,
  backgroundColor: '#22c55e',
  borderColor: '#16a34a',
  color: '#ffffff'
};

const actionBtnDisabled: React.CSSProperties = {
  ...outlineBtn,
  backgroundColor: '#f3f4f6',
  borderColor: '#e5e7eb',
  color: '#9ca3af',
  cursor: 'not-allowed'
};

const divider: React.CSSProperties = {
  height: '1px',
  backgroundColor: '#cbd5e1',
  margin: '8px 0'
};

const toolBlock: React.CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  gap: '4px',
  backgroundColor: '#ffffff',
  border: '1px solid #cbd5e1',
  borderRadius: '6px',
  padding: '8px'
};

const toolTitle: React.CSSProperties = {
  fontSize: '11px',
  fontWeight: 'bold',
  color: '#64748b',
  textTransform: 'uppercase'
};

const toolInput: React.CSSProperties = {
  padding: '4px 6px',
  borderRadius: '4px',
  border: '1px solid #cbd5e1',
  fontSize: '12px'
};

const toolSelect: React.CSSProperties = {
  padding: '4px 6px',
  borderRadius: '4px',
  border: '1px solid #cbd5e1',
  fontSize: '12px'
};

const toolBtnSmall: React.CSSProperties = {
  backgroundColor: '#f1f5f9',
  border: '1px solid #cbd5e1',
  borderRadius: '4px',
  padding: '4px 8px',
  fontSize: '11px',
  cursor: 'pointer',
  fontWeight: 500,
  color: '#475569'
};

const activeToolBtnSmall: React.CSSProperties = {
  ...toolBtnSmall,
  backgroundColor: '#6366f1',
  borderColor: '#4f46e5',
  color: '#ffffff'
};

const footerText: React.CSSProperties = {
  backgroundColor: '#f8fafc',
  borderTop: '1px solid #e2e8f0',
  padding: '8px 16px',
  fontSize: '11px',
  color: '#64748b',
  textAlign: 'center'
};

const scanningOverlay: React.CSSProperties = {
  position: 'absolute',
  top: 0,
  left: 0,
  right: 0,
  bottom: 0,
  backgroundColor: 'rgba(15, 23, 42, 0.85)',
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  justifyContent: 'center',
  color: '#ffffff',
  zIndex: 10,
  fontFamily: 'Inter, sans-serif'
};

const scanLoader: React.CSSProperties = {
  width: '40px',
  height: '40px',
  border: '4px solid rgba(255, 255, 255, 0.1)',
  borderTopColor: '#22c55e',
  borderRadius: '50%',
  animation: 'spin 1s linear infinite'
};

const scanPct: React.CSSProperties = {
  fontSize: '28px',
  fontWeight: 'bold',
  marginTop: '16px',
  color: '#22c55e'
};

const scanText: React.CSSProperties = {
  fontSize: '14px',
  color: '#cbd5e1',
  marginTop: '8px',
  fontWeight: 500
};

const calibrateModalStyle: React.CSSProperties = {
  position: 'absolute',
  top: 0,
  left: 0,
  right: 0,
  bottom: 0,
  backgroundColor: 'rgba(15, 23, 42, 0.45)',
  backdropFilter: 'blur(4px)',
  display: 'flex',
  justifyContent: 'center',
  alignItems: 'center',
  zIndex: 30
};

const calibrateModalContentStyle: React.CSSProperties = {
  backgroundColor: '#ffffff',
  borderRadius: '12px',
  padding: '20px',
  boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)',
  width: '320px',
  display: 'flex',
  flexDirection: 'column',
  border: '1px solid #e2e8f0',
  fontFamily: 'Inter, sans-serif'
};

const calibrateInputStyle: React.CSSProperties = {
  padding: '8px 12px',
  borderRadius: '6px',
  border: '1px solid #cbd5e1',
  width: '100px',
  fontSize: '16px',
  fontWeight: '600',
  textAlign: 'center',
  outline: 'none',
  color: '#0f172a',
  backgroundColor: '#ffffff'
};

const outlineBtnSmall: React.CSSProperties = {
  padding: '6px 12px',
  borderRadius: '6px',
  border: '1px solid #cbd5e1',
  backgroundColor: '#ffffff',
  color: '#475569',
  fontSize: '12px',
  fontWeight: '500',
  cursor: 'pointer',
  transition: 'all 0.2s'
};

const actionBtnSmall: React.CSSProperties = {
  padding: '6px 12px',
  borderRadius: '6px',
  border: 'none',
  backgroundColor: '#6366f1',
  color: '#ffffff',
  fontSize: '12px',
  fontWeight: '500',
  cursor: 'pointer',
  transition: 'all 0.2s'
};
