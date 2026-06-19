import { useState, useRef, useEffect } from 'react';
import { PRESET_FLOORPLANS } from './presets';
import type { Floorplan, SceneConfig, FloorType, WallStyle } from './types';
import { BlueprintCanvas } from './components/BlueprintCanvas';
import { ThreeCanvas } from './components/ThreeCanvas';
import { 
  Home, 
  Settings, 
  Layers, 
  Sun, 
  Moon, 
  CloudSun, 
  Eye, 
  Navigation, 
  RefreshCw, 
  Check, 
  Layout, 
  FileText,
  X
} from 'lucide-react';

export default function App() {
  // 1. Initial State
  const [activePresetId, setActivePresetId] = useState<string>('studio');
  const [floorplan, setFloorplan] = useState<Floorplan>(PRESET_FLOORPLANS[0].floorplan);
  const [bgImage, setBgImage] = useState<string | null>(null);
  
  // View states
  const [viewMode, setViewMode] = useState<'split' | '2d' | '3d'>('split');
  const [firstPersonMode, setFirstPersonMode] = useState<boolean>(false);

  // Split view resizing states
  const [splitWidth, setSplitWidth] = useState<number>(50); // range: 15 to 85
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [isResizerHovered, setIsResizerHovered] = useState<boolean>(false);
  const containerRef = useRef<HTMLDivElement | null>(null);

  const handleSplitterMouseDown = (e: React.MouseEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  useEffect(() => {
    if (!isDragging) return;

    const handleMouseMove = (e: MouseEvent) => {
      if (!containerRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
      let percentage = ((e.clientX - rect.left) / rect.width) * 100;
      percentage = Math.max(15, Math.min(85, percentage));
      setSplitWidth(percentage);
    };

    const handleMouseUp = () => {
      setIsDragging(false);
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isDragging]);

  // Sidebar resizing states
  const [sidebarWidth, setSidebarWidth] = useState<number>(320); // range: 240 to 450
  const [isSidebarDragging, setIsSidebarDragging] = useState<boolean>(false);
  const [isSidebarHovered, setIsSidebarHovered] = useState<boolean>(false);

  const handleSidebarMouseDown = (e: React.MouseEvent) => {
    e.preventDefault();
    setIsSidebarDragging(true);
  };

  useEffect(() => {
    if (!isSidebarDragging) return;

    const handleMouseMove = (e: MouseEvent) => {
      let newWidth = e.clientX;
      newWidth = Math.max(240, Math.min(450, newWidth));
      setSidebarWidth(newWidth);
    };

    const handleMouseUp = () => {
      setIsSidebarDragging(false);
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isSidebarDragging]);

  // Sidebar hiding / floating popup states
  const [isSidebarHidden, setIsSidebarHidden] = useState<boolean>(false);
  const [showSidebarFloatingCard, setShowSidebarFloatingCard] = useState<boolean>(false);
  const [isFloatingSidebarHovered, setIsFloatingSidebarHovered] = useState<boolean>(false);

  // Automatically hide sidebar when entering split screen mode
  useEffect(() => {
    if (viewMode === 'split') {
      setIsSidebarHidden(true);
    } else {
      setIsSidebarHidden(false);
    }
  }, [viewMode]);

  // Material & Lighting Config
  const [sceneConfig, setSceneConfig] = useState<SceneConfig>({
    wallHeight: 2.8,
    wallThickness: 0.15,
    wallColor: '#f8fafc', // standard off-white
    wallStyle: 'paint',
    floorType: 'wood',
    floorColor: '#b45309', // warm oak
    timeOfDay: 'day',
    showCeiling: false,
    ambientIntensity: 0.6,
    firstPersonSpeed: 4.0
  });

  // 2. Preset Change logic
  const handlePresetChange = (presetId: string) => {
    setActivePresetId(presetId);
    const selected = PRESET_FLOORPLANS.find(p => p.id === presetId);
    if (selected) {
      setFloorplan(selected.floorplan);
      setBgImage(null); // clear uploaded background
    }
  };

  // Helper to render the control panels (Choose Blueprint, Style, Lighting, Nav)
  const renderSidebarContents = (isFloating: boolean = false) => {
    return (
      <>
        {/* Floating Sidebar Header */}
        {isFloating && (
          <div style={floatingSidebarHeader}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Settings size={16} style={{ color: '#6366f1' }} />
              <h4 style={{ margin: 0, color: '#1e293b', fontSize: '13px', fontWeight: 'bold' }}>
                Control Dashboard
              </h4>
            </div>
            <div style={{ display: 'flex', gap: '6px' }}>
              <button
                onClick={() => {
                  setIsSidebarHidden(false);
                  setShowSidebarFloatingCard(false);
                }}
                style={dockBackBtn}
                title="Dock to sidebar"
              >
                Dock
              </button>
              <button
                onClick={() => setShowSidebarFloatingCard(false)}
                style={closePopupBtn}
                title="Close settings dashboard"
              >
                <X size={12} />
              </button>
            </div>
          </div>
        )}

        {/* SECTION A: PRESET BLUEPRINTS */}
        <div style={sidebarSection}>
          <h4 style={sectionTitle}>
            <Layers size={14} />
            1. Choose Blueprint
          </h4>
          <div style={presetsList}>
            {PRESET_FLOORPLANS.map((preset) => (
              <div 
                key={preset.id} 
                onClick={() => handlePresetChange(preset.id)}
                style={activePresetId === preset.id ? activePresetCard : presetCard}
              >
                <div style={presetInfo}>
                  <strong>{preset.name}</strong>
                  <span style={presetDesc}>{preset.description}</span>
                </div>
                {activePresetId === preset.id && <div style={checkBadge}><Check size={12} /></div>}
              </div>
            ))}
          </div>
        </div>

        {/* SECTION B: 3D MATERIAL & WALL STYLING */}
        <div style={sidebarSection}>
          <h4 style={sectionTitle}>
            <Settings size={14} />
            2. Style & Materials
          </h4>

          {/* Wall Paint Swatches */}
          <div style={configBlock}>
            <label style={configLabel}>Wall Paint Color</label>
            <div style={swatchGrid}>
              {wallColors.map((color) => (
                <button
                  key={color.hex}
                  onClick={() => setSceneConfig({ ...sceneConfig, wallColor: color.hex })}
                  style={{
                    ...swatchBtn,
                    backgroundColor: color.hex,
                    outline: sceneConfig.wallColor === color.hex ? '3px solid #6366f1' : 'none'
                  }}
                  title={color.name}
                />
              ))}
            </div>
          </div>

          {/* Wall Paint Style */}
          <div style={configBlock}>
            <label style={configLabel}>Wall Texture / Style</label>
            <select
              value={sceneConfig.wallStyle || 'paint'}
              onChange={(e) => setSceneConfig({ ...sceneConfig, wallStyle: e.target.value as WallStyle })}
              style={configSelect}
            >
              <option value="paint">Solid Paint</option>
              <option value="brick">Exposed Brick</option>
              <option value="wood_panel">Wood Paneling</option>
              <option value="stripe">Striped Wallpaper</option>
              <option value="floral">Floral Wallpaper</option>
            </select>
          </div>

          {/* Floor Materials */}
          <div style={configBlock}>
            <label style={configLabel}>Floor Material</label>
            <div style={tabGrid}>
              {(['wood', 'tile', 'carpet', 'concrete', 'parquet', 'marble'] as FloorType[]).map((type) => (
                <button
                  key={type}
                  onClick={() => handleFloorTypeChange(type)}
                  style={sceneConfig.floorType === type ? activeTabBtn : tabBtn}
                >
                  {type.toUpperCase()}
                </button>
              ))}
            </div>
          </div>

          {/* Wall Height Slider */}
          <div style={configBlock}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
              <label style={configLabel}>Wall Height</label>
              <span style={sliderVal}>{sceneConfig.wallHeight.toFixed(1)}m</span>
            </div>
            <input
              type="range"
              min="2.0"
              max="4.0"
              step="0.1"
              value={sceneConfig.wallHeight}
              onChange={(e) => setSceneConfig({ ...sceneConfig, wallHeight: parseFloat(e.target.value) })}
              style={sliderRange}
            />
          </div>
          
          {/* Ceiling Checkbox */}
          <div style={checkboxGroup}>
            <input
              type="checkbox"
              id="toggleCeiling"
              checked={sceneConfig.showCeiling}
              onChange={(e) => setSceneConfig({ ...sceneConfig, showCeiling: e.target.checked })}
              style={checkboxInput}
            />
            <label htmlFor="toggleCeiling" style={checkboxLabel}>Show Flat Ceiling</label>
          </div>
        </div>

        {/* SECTION C: LIGHTING & ENVIRONMENT */}
        <div style={sidebarSection}>
          <h4 style={sectionTitle}>
            <Sun size={14} />
            3. Lighting Environment
          </h4>
          <div style={lightingGrid}>
            <button
              onClick={() => setSceneConfig({ ...sceneConfig, timeOfDay: 'day' })}
              style={sceneConfig.timeOfDay === 'day' ? activeLightBtn : lightBtn}
            >
              <CloudSun size={18} />
              Day Sun
            </button>
            <button
              onClick={() => setSceneConfig({ ...sceneConfig, timeOfDay: 'sunset' })}
              style={sceneConfig.timeOfDay === 'sunset' ? activeLightBtn : lightBtn}
            >
              <Sun size={18} />
              Sunset Glow
            </button>
            <button
              onClick={() => setSceneConfig({ ...sceneConfig, timeOfDay: 'night' })}
              style={sceneConfig.timeOfDay === 'night' ? activeLightBtn : lightBtn}
            >
              <Moon size={18} />
              Moonlit Night
            </button>
          </div>
          {sceneConfig.timeOfDay === 'night' && (
            <div style={alertLampNotify}>
              💡 <em>Room lamps automatically turned on!</em>
            </div>
          )}
        </div>

        {/* SECTION D: CAMERA NAVIGATOR */}
        <div style={sidebarSection}>
          <h4 style={sectionTitle}>
            <Navigation size={14} />
            4. View / Exploration
          </h4>
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <button
              onClick={() => setFirstPersonMode(false)}
              style={!firstPersonMode ? activeNavBtn : navBtn}
            >
              <RefreshCw size={14} />
              3D Dollhouse View (Orbit)
            </button>
            <button
              onClick={() => {
                setFirstPersonMode(true);
                if (viewMode === '2d') {
                  setViewMode('3d');
                }
              }}
              style={firstPersonMode ? activeNavBtn : navBtn}
            >
              <Eye size={14} />
              Walkthrough View (WASD)
            </button>
          </div>

          {firstPersonMode && (
            <div style={configBlock}>
              <div style={{ display: 'flex', justifyContent: 'space-between', margin: '8px 0 4px' }}>
                <label style={configLabel}>Walking Speed</label>
                <span style={sliderVal}>{sceneConfig.firstPersonSpeed} m/s</span>
              </div>
              <input
                type="range"
                min="2.0"
                max="8.0"
                step="0.5"
                value={sceneConfig.firstPersonSpeed}
                onChange={(e) => setSceneConfig({ ...sceneConfig, firstPersonSpeed: parseFloat(e.target.value) })}
                style={sliderRange}
              />
            </div>
          )}
        </div>
      </>
    );
  };

  // Adjust default floor color when floor type changes for sensible presets
  const handleFloorTypeChange = (type: FloorType) => {
    let color = '#b45309'; // wood
    if (type === 'tile') color = '#e2e8f0';
    else if (type === 'carpet') color = '#cbd5e1';
    else if (type === 'concrete') color = '#64748b';
    else if (type === 'parquet') color = '#854d0e';
    else if (type === 'marble') color = '#f1f5f9';
    
    setSceneConfig({
      ...sceneConfig,
      floorType: type,
      floorColor: color
    });
  };

  // Wall Colors Swatches
  const wallColors = [
    { name: 'Chalk White', hex: '#f8fafc' },
    { name: 'Warm Sand', hex: '#fefcbf' },
    { name: 'Sage Green', hex: '#d1fae5' },
    { name: 'Slate Gray', hex: '#64748b' },
    { name: 'Royal Blue', hex: '#312e81' },
    { name: 'Soft Rose', hex: '#ffe4e6' }
  ];

  return (
    <div style={appContainer}>
      
      {/* 1. TOP HEADER BANNER */}
      <header style={appHeader}>
        <div style={brandGroup}>
          <div style={logoIcon}>
            <Home size={22} color="#ffffff" />
          </div>
          <div>
            <h2 style={logoTitle}>Plan3D</h2>
            <p style={logoSubtitle}>2D to 3D Blueprint Converter & Walkthrough</p>
          </div>
        </div>
        
        {/* VIEW SCHEME CONTROLS */}
        <div style={viewControls}>
          <button 
            style={viewMode === 'split' ? activeViewBtn : viewBtn} 
            onClick={() => { setViewMode('split'); }}
          >
            <Layout size={14} />
            Split View
          </button>
          <button 
            style={viewMode === '2d' ? activeViewBtn : viewBtn} 
            onClick={() => { setViewMode('2d'); }}
          >
            <FileText size={14} />
            2D Blueprint
          </button>
          <button 
            style={viewMode === '3d' ? activeViewBtn : viewBtn} 
            onClick={() => setViewMode('3d')}
          >
            <Eye size={14} />
            3D Render
          </button>
        </div>
      </header>

      {/* 2. MAIN HUB WORKSPACE */}
      <div style={{ ...mainHub, position: 'relative' }}>
        
        {/* LEFT CONTROL SIDEBAR */}
        {!isSidebarHidden && (
          <aside style={{ ...sidebar, width: `${sidebarWidth}px` }}>
            {/* Sidebar header with collapse button */}
            <div style={sidebarHeader}>
              <span style={{ fontSize: '11px', fontWeight: 'bold', color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                Control Sidebar
              </span>
              <button
                onClick={() => setIsSidebarHidden(true)}
                style={collapseSidebarBtn}
                title="Hide sidebar to floating icon"
              >
                Hide Sidebar
              </button>
            </div>
            {renderSidebarContents(false)}
          </aside>
        )}

        {/* SIDEBAR RESIZER HANDLE */}
        {!isSidebarHidden && (
          <div
            onMouseDown={handleSidebarMouseDown}
            onMouseEnter={() => setIsSidebarHovered(true)}
            onMouseLeave={() => setIsSidebarHovered(false)}
            style={{
              width: '8px',
              cursor: 'col-resize',
              backgroundColor: (isSidebarDragging || isSidebarHovered) ? '#6366f1' : '#e2e8f0',
              zIndex: 15,
              transition: 'background-color 0.15s, transform 0.15s',
              transform: (isSidebarDragging || isSidebarHovered) ? 'scaleX(1.5)' : 'none',
              alignSelf: 'stretch',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              userSelect: 'none',
              flexShrink: 0
            }}
            title="Drag to resize sidebar"
          >
            <div style={{
              width: '2px',
              height: '24px',
              backgroundColor: (isSidebarDragging || isSidebarHovered) ? '#ffffff' : '#94a3b8',
              borderRadius: '1px'
            }} />
          </div>
        )}

        {/* FLOATING SIDEBAR TOGGLE DASHBOARD */}
        {isSidebarHidden && (
          <div style={floatingSidebarBtnContainer}>
            <button
              onClick={() => setShowSidebarFloatingCard(!showSidebarFloatingCard)}
              onMouseEnter={() => setIsFloatingSidebarHovered(true)}
              onMouseLeave={() => setIsFloatingSidebarHovered(false)}
              style={{
                ...floatingSidebarBtn,
                transform: isFloatingSidebarHovered ? 'scale(1.1)' : 'scale(1)',
                backgroundColor: isFloatingSidebarHovered ? '#1e293b' : '#334155'
              }}
              title="Open Control Dashboard"
            >
              <Settings size={20} />
            </button>
            
            {showSidebarFloatingCard && (
              <div style={floatingSidebarCard}>
                {renderSidebarContents(true)}
              </div>
            )}
          </div>
        )}

        {/* VIEWPORTS CONTAINER */}
        <main 
          ref={containerRef}
          style={{
            ...viewportsArea,
            gap: viewMode === 'split' ? '8px' : '0px',
            pointerEvents: (isSidebarDragging || isDragging) ? 'none' : 'auto'
          }}
        >
          
          {/* A. 2D EDITOR SCREEN */}
          {(viewMode === 'split' || viewMode === '2d') && (
            <div 
              style={viewMode === 'split' ? {
                flex: `${splitWidth} ${splitWidth} 0%`,
                height: '100%',
                minWidth: 0,
                pointerEvents: isDragging ? 'none' : 'auto',
                position: 'relative'
              } : { ...fullViewport, position: 'relative' }}
            >
              <BlueprintCanvas
                floorplan={floorplan}
                onChange={setFloorplan}
                bgImage={bgImage}
                onBgImageUpload={setBgImage}
              />
            </div>
          )}

          {/* SPLITTER HANDLE */}
          {viewMode === 'split' && (
            <div
              onMouseDown={handleSplitterMouseDown}
              onMouseEnter={() => setIsResizerHovered(true)}
              onMouseLeave={() => setIsResizerHovered(false)}
              style={{
                width: '8px',
                cursor: 'col-resize',
                backgroundColor: (isDragging || isResizerHovered) ? '#6366f1' : '#cbd5e1',
                borderRadius: '4px',
                zIndex: 10,
                transition: 'background-color 0.15s, transform 0.15s',
                transform: (isDragging || isResizerHovered) ? 'scaleX(1.5)' : 'none',
                alignSelf: 'stretch',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                userSelect: 'none',
                flexShrink: 0
              }}
              title="Drag left/right to resize split view panels"
            >
              <div style={{
                width: '2px',
                height: '24px',
                backgroundColor: (isDragging || isResizerHovered) ? '#ffffff' : '#64748b',
                borderRadius: '1px'
              }} />
            </div>
          )}

          {/* B. 3D WEBGL SCREEN */}
          {(viewMode === 'split' || viewMode === '3d') && (
            <div 
              style={viewMode === 'split' ? {
                flex: `${100 - splitWidth} ${100 - splitWidth} 0%`,
                height: '100%',
                minWidth: 0,
                pointerEvents: isDragging ? 'none' : 'auto'
              } : fullViewport}
            >
              <ThreeCanvas
                floorplan={floorplan}
                onChange={setFloorplan}
                sceneConfig={sceneConfig}
                firstPersonMode={firstPersonMode}
              />
            </div>
          )}

        </main>

      </div>
    </div>
  );
}

// ----------------------------------------------------
// DYNAMIC PRESETS & COMPONENT STYLING (VANILLA IN-JS)
// ----------------------------------------------------
const appContainer: React.CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  height: '100vh',
  width: '100vw',
  overflow: 'hidden',
  fontFamily: 'Inter, system-ui, -apple-system, sans-serif',
  backgroundColor: '#f8fafc'
};

const appHeader: React.CSSProperties = {
  backgroundColor: '#1e1b4b',
  borderBottom: '1px solid rgba(255,255,255,0.1)',
  padding: '12px 24px',
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  zIndex: 100
};

const brandGroup: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  gap: '12px'
};

const logoIcon: React.CSSProperties = {
  backgroundColor: '#6366f1',
  borderRadius: '8px',
  padding: '8px',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center'
};

const logoTitle: React.CSSProperties = {
  color: '#ffffff',
  fontSize: '20px',
  fontWeight: 'bold',
  margin: 0,
  lineHeight: 1.1
};

const logoSubtitle: React.CSSProperties = {
  color: '#a5b4fc',
  fontSize: '11px',
  margin: 0,
  fontWeight: 400
};

const viewControls: React.CSSProperties = {
  display: 'flex',
  backgroundColor: 'rgba(255,255,255,0.06)',
  padding: '4px',
  borderRadius: '8px',
  gap: '4px'
};

const viewBtn: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  gap: '6px',
  backgroundColor: 'transparent',
  border: 'none',
  borderRadius: '6px',
  padding: '8px 16px',
  color: '#c7d2fe',
  fontSize: '13px',
  fontWeight: 500,
  cursor: 'pointer',
  transition: 'all 0.15s'
};

const activeViewBtn: React.CSSProperties = {
  ...viewBtn,
  backgroundColor: '#6366f1',
  color: '#ffffff'
};

const mainHub: React.CSSProperties = {
  display: 'flex',
  flex: 1,
  minHeight: 0,
  width: '100%'
};

const sidebar: React.CSSProperties = {
  width: '320px',
  flexShrink: 0,
  backgroundColor: '#ffffff',
  borderRight: '1px solid #e2e8f0',
  display: 'flex',
  flexDirection: 'column',
  overflowY: 'auto',
  boxShadow: '4px 0 6px -1px rgba(0,0,0,0.02)'
};

const sidebarSection: React.CSSProperties = {
  padding: '20px',
  borderBottom: '1px solid #e2e8f0',
  display: 'flex',
  flexDirection: 'column',
  gap: '12px'
};

const sectionTitle: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  gap: '8px',
  color: '#1e293b',
  fontSize: '14px',
  fontWeight: 'bold',
  margin: 0,
  textTransform: 'uppercase',
  letterSpacing: '0.05em'
};

const presetsList: React.CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  gap: '10px'
};

const presetCard: React.CSSProperties = {
  border: '1px solid #e2e8f0',
  borderRadius: '8px',
  padding: '12px',
  cursor: 'pointer',
  transition: 'all 0.2s',
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  backgroundColor: '#f8fafc',
  position: 'relative'
};

const activePresetCard: React.CSSProperties = {
  ...presetCard,
  borderColor: '#6366f1',
  backgroundColor: '#eef2ff',
  boxShadow: '0 4px 6px -1px rgba(99, 102, 241, 0.08)'
};

const presetInfo: React.CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  gap: '2px',
  paddingRight: '16px'
};

const presetDesc: React.CSSProperties = {
  fontSize: '11px',
  color: '#64748b'
};

const checkBadge: React.CSSProperties = {
  backgroundColor: '#6366f1',
  color: '#ffffff',
  borderRadius: '50%',
  padding: '4px',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  flexShrink: 0
};

const configBlock: React.CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  gap: '6px'
};

const configLabel: React.CSSProperties = {
  fontSize: '12px',
  fontWeight: 600,
  color: '#475569'
};

const swatchGrid: React.CSSProperties = {
  display: 'grid',
  gridTemplateColumns: 'repeat(6, 1fr)',
  gap: '8px'
};

const swatchBtn: React.CSSProperties = {
  height: '28px',
  borderRadius: '50%',
  border: '1px solid #cbd5e1',
  cursor: 'pointer',
  transition: 'transform 0.15s'
};

const tabGrid: React.CSSProperties = {
  display: 'grid',
  gridTemplateColumns: 'repeat(3, 1fr)',
  backgroundColor: '#f1f5f9',
  padding: '3px',
  borderRadius: '6px',
  gap: '4px'
};

const tabBtn: React.CSSProperties = {
  backgroundColor: 'transparent',
  border: 'none',
  padding: '6px 2px',
  fontSize: '9px',
  fontWeight: 'bold',
  borderRadius: '4px',
  color: '#64748b',
  cursor: 'pointer'
};

const activeTabBtn: React.CSSProperties = {
  ...tabBtn,
  backgroundColor: '#ffffff',
  color: '#6366f1',
  boxShadow: '0 1px 3px rgba(0,0,0,0.1)'
};

const configSelect: React.CSSProperties = {
  width: '100%',
  backgroundColor: '#f8fafc',
  border: '1px solid #cbd5e1',
  borderRadius: '6px',
  padding: '8px 12px',
  fontSize: '13px',
  color: '#334155',
  cursor: 'pointer',
  outline: 'none'
};

const sliderRange: React.CSSProperties = {
  width: '100%',
  cursor: 'pointer',
  accentColor: '#6366f1'
};

const sliderVal: React.CSSProperties = {
  fontSize: '11px',
  fontWeight: 'bold',
  color: '#6366f1'
};

const checkboxGroup: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  gap: '8px',
  marginTop: '4px'
};

const checkboxInput: React.CSSProperties = {
  cursor: 'pointer',
  accentColor: '#6366f1'
};

const checkboxLabel: React.CSSProperties = {
  fontSize: '12px',
  color: '#475569',
  cursor: 'pointer'
};

const lightingGrid: React.CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  gap: '8px'
};

const lightBtn: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  gap: '10px',
  backgroundColor: '#f8fafc',
  border: '1px solid #e2e8f0',
  borderRadius: '8px',
  padding: '10px 14px',
  fontSize: '13px',
  fontWeight: 500,
  color: '#475569',
  cursor: 'pointer',
  transition: 'all 0.15s'
};

const activeLightBtn: React.CSSProperties = {
  ...lightBtn,
  backgroundColor: '#6366f1',
  borderColor: '#4f46e5',
  color: '#ffffff'
};

const alertLampNotify: React.CSSProperties = {
  fontSize: '11px',
  color: '#d97706',
  backgroundColor: '#fffbeb',
  border: '1px solid #fef3c7',
  borderRadius: '6px',
  padding: '6px 12px',
  textAlign: 'center'
};

const navBtn: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  gap: '8px',
  backgroundColor: '#f8fafc',
  border: '1px solid #e2e8f0',
  borderRadius: '8px',
  padding: '10px',
  fontSize: '13px',
  fontWeight: 600,
  color: '#475569',
  cursor: 'pointer',
  transition: 'all 0.15s'
};

const activeNavBtn: React.CSSProperties = {
  ...navBtn,
  backgroundColor: '#1e293b',
  borderColor: '#0f172a',
  color: '#ffffff'
};

const viewportsArea: React.CSSProperties = {
  flex: 1,
  display: 'flex',
  gap: '16px',
  padding: '16px',
  minWidth: 0,
  height: '100%'
};

const fullViewport: React.CSSProperties = {
  width: '100%',
  height: '100%'
};

const sidebarHeader: React.CSSProperties = {
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  padding: '12px 20px',
  borderBottom: '1px solid #e2e8f0',
  backgroundColor: '#f8fafc'
};

const collapseSidebarBtn: React.CSSProperties = {
  backgroundColor: 'transparent',
  border: '1px solid #cbd5e1',
  borderRadius: '6px',
  padding: '4px 8px',
  fontSize: '11px',
  fontWeight: 'bold',
  color: '#64748b',
  cursor: 'pointer',
  transition: 'all 0.15s'
};

const floatingSidebarBtnContainer: React.CSSProperties = {
  position: 'absolute',
  top: '20px',
  left: '20px',
  zIndex: 100,
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'flex-start',
  gap: '8px'
};

const floatingSidebarBtn: React.CSSProperties = {
  color: '#ffffff',
  border: 'none',
  borderRadius: '50%',
  width: '46px',
  height: '46px',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  cursor: 'pointer',
  boxShadow: '0 10px 15px -3px rgba(0,0,0,0.3), 0 4px 6px -2px rgba(0,0,0,0.1)',
  transition: 'transform 0.15s, background-color 0.15s'
};

const floatingSidebarCard: React.CSSProperties = {
  backgroundColor: '#ffffff',
  border: '1px solid #e2e8f0',
  borderRadius: '16px',
  width: '320px',
  maxHeight: 'calc(100vh - 180px)',
  overflowY: 'auto',
  boxShadow: '0 20px 25px -5px rgba(0,0,0,0.15), 0 10px 10px -5px rgba(0,0,0,0.04)',
  display: 'flex',
  flexDirection: 'column',
  marginTop: '8px'
};

const floatingSidebarHeader: React.CSSProperties = {
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  padding: '16px 20px',
  borderBottom: '1px solid #e2e8f0',
  backgroundColor: '#f8fafc',
  borderTopLeftRadius: '16px',
  borderTopRightRadius: '16px',
  position: 'sticky',
  top: 0,
  zIndex: 2
};

const dockBackBtn: React.CSSProperties = {
  backgroundColor: '#f1f5f9',
  border: '1px solid #cbd5e1',
  borderRadius: '6px',
  padding: '4px 8px',
  fontSize: '11px',
  fontWeight: 'bold',
  color: '#6366f1',
  cursor: 'pointer',
  transition: 'all 0.15s',
  textAlign: 'center'
};

const closePopupBtn: React.CSSProperties = {
  backgroundColor: '#ef4444',
  border: 'none',
  borderRadius: '6px',
  padding: '4px 8px',
  fontSize: '11px',
  fontWeight: 'bold',
  color: '#ffffff',
  cursor: 'pointer',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  transition: 'all 0.15s'
};
