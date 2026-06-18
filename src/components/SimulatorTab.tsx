import React, { useState, useEffect, useRef } from 'react';
import { type StockItem } from '../types';
import { 
  Play, Pause, RotateCcw, Check, AlertCircle, Edit3, Save, RefreshCw, 
  Cpu, Battery, X, Volume2, VolumeX, Terminal, Gauge, Radio, Sparkles, 
  ShieldAlert, ShieldCheck, Eye, Compass, Waypoints
} from 'lucide-react';

interface SimulatorTabProps {
  stockItems: StockItem[];
  onUpdateStockItem: (id: string, updated: Partial<StockItem>) => void;
  onBulkUpdateStockItems?: (items: StockItem[]) => void;
  onCommitAuditToSheets: () => void;
  isSyncingSheets: boolean;
  spreadsheetUrl?: string | null;
  userConnected: boolean;
}

// Particle emitter types for laser scanning effects
interface ScanParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  alpha: number;
  color: string;
}

export function SimulatorTab({
  stockItems,
  onUpdateStockItem,
  onBulkUpdateStockItems,
  onCommitAuditToSheets,
  isSyncingSheets,
  spreadsheetUrl,
  userConnected
}: SimulatorTabProps) {
  // Simulator standard controls
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(-1);
  const [batteryLevel, setBatteryLevel] = useState(100);
  const [altitude, setAltitude] = useState(0.0);
  const [scanSpeed, setScanSpeed] = useState(3000); // ms per shelf
  const [isMuted, setIsMuted] = useState(true); // Default to muted politely for standard browser autoplay security

  // Display telemetry state trackers
  const [systemLogs, setSystemLogs] = useState<string[]>([
    'SYS: SkyAudit™ Flight Engine initialized.',
    'SENSORS: LiDAR SLAM online. Signal 99.4% [Optimal]',
    'UHF: ThingMagic RF stack waiting... [4 channels active]',
  ]);

  // Terminal active feed ref for auto scrolls
  const terminalBottomRef = useRef<HTMLDivElement | null>(null);

  // Manual editing items in stock table
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editWms, setEditWms] = useState(0);
  const [editScanned, setEditScanned] = useState(0);

  // 2D Canvas references
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const dronePos = useRef({ x: 45, y: 335 }); // Resting location coordinates
  const targetPos = useRef({ x: 45, y: 335 });
  const propellerAngle = useRef(0);
  const lastTriggeredBeepIndex = useRef(-1);
  const particlesList = useRef<ScanParticle[]>([]);

  // Statistics calculation helpers (calculated dynamically for active flight scanned items)
  const totalItems = stockItems.length;
  const scannedItems = currentIndex >= 0 ? stockItems.slice(0, currentIndex + 1) : [];
  const matches = scannedItems.filter(i => i.status === 'Match').length;
  const discrepancies = scannedItems.filter(i => i.status === 'Discrepancy').length;
  const missing = scannedItems.filter(i => i.status === 'Missing').length;
  const excess = scannedItems.filter(i => i.status === 'Excess').length;
  const accuracy = scannedItems.length > 0 ? Math.round((matches / scannedItems.length) * 100) : 100;

  // Active tracking item
  const activeItem = currentIndex >= 0 && currentIndex < stockItems.length ? stockItems[currentIndex] : null;

  // Append system feedback line
  const addLogLine = (line: string) => {
    const timeStr = new Date().toLocaleTimeString();
    setSystemLogs((prev) => [...prev.slice(-30), `[${timeStr}] ${line}`]);
  };

  // Scroll terminal logs automatically
  useEffect(() => {
    if (terminalBottomRef.current) {
      terminalBottomRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [systemLogs]);

  // Procedural futuristic synthesize chimes (Web Audio API)
  const playSynthesizerBeep = (type: 'match' | 'discrepancy' | 'laser' | 'startup') => {
    if (isMuted) return;
    try {
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioContextClass) return;
      const ctx = new AudioContextClass();

      if (type === 'startup') {
        // Futuristic double pulse upwards
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(330, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(660, ctx.currentTime + 0.15);
        gain.gain.setValueAtTime(0.06, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.25);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + 0.28);
      } else if (type === 'match') {
        // Beautiful perfect sci-fi high-pitch chime
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(987.77, ctx.currentTime); // B5 note
        osc.frequency.exponentialRampToValueAtTime(1479.98, ctx.currentTime + 0.12); // F#6
        gain.gain.setValueAtTime(0.08, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.4);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + 0.45);
      } else if (type === 'discrepancy') {
        // Cautious warning down-sliding alert tone
        const osc1 = ctx.createOscillator();
        const osc2 = ctx.createOscillator();
        const gain = ctx.createGain();
        
        osc1.type = 'sawtooth';
        osc2.type = 'triangle';
        osc1.frequency.setValueAtTime(261.63, ctx.currentTime); // C4
        osc1.frequency.linearRampToValueAtTime(164.81, ctx.currentTime + 0.3); // E3
        osc2.frequency.setValueAtTime(258.63, ctx.currentTime);
        osc2.frequency.linearRampToValueAtTime(161.81, ctx.currentTime + 0.3);

        gain.gain.setValueAtTime(0.08, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.5);
        
        osc1.connect(gain);
        osc2.connect(gain);
        gain.connect(ctx.destination);
        
        osc1.start();
        osc2.start();
        osc1.stop(ctx.currentTime + 0.52);
        osc2.stop(ctx.currentTime + 0.52);
      } else if (type === 'laser') {
        // Cybernetic quick telemetry laser blip
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(2200, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(250, ctx.currentTime + 0.15);
        gain.gain.setValueAtTime(0.02, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.16);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + 0.18);
      }
    } catch (err) {
      console.warn('AudioContext failed to trigger synthetic chime', err);
    }
  };

  // Convert Aisle/Level coordinates into visual pixels on Canvas
  // Coordinates are calibrated on 580x380 viewport size
  const getBinCoordinatesOnCanvas = (rackId: string, shelfId: string) => {
    let x = 160;
    let y = 275;

    if (rackId === 'Aisle A') x = 175;
    else if (rackId === 'Aisle B') x = 325;
    else if (rackId === 'Aisle C') x = 475;

    if (shelfId === 'Level 1') y = 280;
    else if (shelfId === 'Level 2') y = 185;
    else if (shelfId === 'Level 3') y = 90;

    return { x, y };
  };

  // Canvas drawing & coordinates interpolation loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId: number;

    const renderLoop = () => {
      const width = canvas.width;
      const height = canvas.height;

      // 1. Clear background structure
      ctx.fillStyle = '#070a13'; // Highly premium deep-space navy black
      ctx.fillRect(0, 0, width, height);

      // Fine tech grid lines background
      ctx.strokeStyle = 'rgba(79, 70, 229, 0.05)';
      ctx.lineWidth = 1;
      for (let i = 0; i < width; i += 25) {
        ctx.beginPath();
        ctx.moveTo(i, 0);
        ctx.lineTo(i, height);
        ctx.stroke();
      }
      for (let j = 0; j < height; j += 25) {
        ctx.beginPath();
        ctx.moveTo(0, j);
        ctx.lineTo(width, j);
        ctx.stroke();
      }

      // Draw aesthetic outer frame alignment corners
      ctx.strokeStyle = 'rgba(99, 102, 241, 0.3)';
      ctx.lineWidth = 2;
      // Top-Left
      ctx.beginPath(); ctx.moveTo(10, 25); ctx.lineTo(10, 10); ctx.lineTo(25, 10); ctx.stroke();
      // Top-Right
      ctx.beginPath(); ctx.moveTo(width - 10, 25); ctx.lineTo(width - 10, 10); ctx.lineTo(width - 25, 10); ctx.stroke();
      // Bottom-Left
      ctx.beginPath(); ctx.moveTo(10, height - 25); ctx.lineTo(10, height - 10); ctx.lineTo(25, height - 10); ctx.stroke();
      // Bottom-Right
      ctx.beginPath(); ctx.moveTo(width - 10, height - 25); ctx.lineTo(width - 10, height - 10); ctx.lineTo(width - 25, height - 10); ctx.stroke();

      // 2. DRAW CHARGING FOOTPADS landing station at (45, 335)
      ctx.strokeStyle = '#10b981';
      ctx.lineWidth = 1.5;
      ctx.fillStyle = 'rgba(16, 185, 129, 0.09)';
      
      // Draw landing circular frame
      ctx.beginPath();
      ctx.arc(45, 335, 24, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.font = 'bold 8px Courier';
      ctx.fillStyle = '#10b981';
      ctx.textAlign = 'center';
      ctx.fillText('HELI-DOCK', 45, 339);

      // 3. DRAW STORAGE AISLES STORAGE RACKS
      const aisles = ['Aisle A', 'Aisle B', 'Aisle C'];
      const levels = ['Level 3', 'Level 2', 'Level 1'];

      // Row headers and level markers line
      ctx.font = 'bold 8px system-ui';
      ctx.textAlign = 'center';

      aisles.forEach((aisle) => {
        // Draw physical upright structural grid columns (The metal legs of warehouse racks)
        const colCenter = aisle === 'Aisle A' ? 175 : aisle === 'Aisle B' ? 325 : 475;
        
        ctx.fillStyle = '#334155'; // metallic slate pillars
        ctx.fillRect(colCenter - 65, 50, 4, 275);
        ctx.fillRect(colCenter + 61, 50, 4, 275);

        // Header label
        ctx.fillStyle = '#94a3b8';
        ctx.fillText(aisle.toUpperCase(), colCenter, 40);

        levels.forEach((lvl) => {
          const binCoord = getBinCoordinatesOnCanvas(aisle, lvl);
          const shelfItem = stockItems.find(i => i.rackId === aisle && i.shelfId === lvl);
          const isUnderActiveTarget = activeItem?.rackId === aisle && activeItem?.shelfId === lvl;

          // Draw horizontal orange shelf line
          ctx.strokeStyle = '#475569';
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.moveTo(colCenter - 63, binCoord.y + 24);
          ctx.lineTo(colCenter + 63, binCoord.y + 24);
          ctx.stroke();

          // Define storage box outline bounds
          const boxW = 86;
          const boxH = 34;
          const boxX = binCoord.x - boxW / 2;
          const boxY = binCoord.y - boxH / 2;

          // State colors for crates
          let borderStrokeColor = 'rgba(99, 102, 241, 0.25)'; // indigo idle
          let innerFillColor = 'rgba(30, 41, 59, 0.4)';       // charcoal gray translucent

          if (shelfItem) {
            const itemIdx = stockItems.indexOf(shelfItem);
            const isScannedAlready = itemIdx < currentIndex;

            if (isUnderActiveTarget) {
              borderStrokeColor = '#4f46e5'; // Highlighted Indigo
              innerFillColor = 'rgba(79, 70, 229, 0.15)';
            } else if (isScannedAlready) {
              if (shelfItem.status === 'Match') {
                borderStrokeColor = '#10b981'; // Green Verified
                innerFillColor = 'rgba(16, 185, 129, 0.08)';
              } else if (shelfItem.status === 'Missing') {
                borderStrokeColor = '#f43f5e'; // Red alarming
                innerFillColor = 'rgba(244, 63, 94, 0.06)';
              } else if (shelfItem.status === 'Excess') {
                borderStrokeColor = '#06b6d4'; // Cyan overkill
                innerFillColor = 'rgba(6, 182, 212, 0.06)';
              } else {
                borderStrokeColor = '#f59e0b'; // Amber mismatch
                innerFillColor = 'rgba(245, 158, 11, 0.06)';
              }
            }
          }

          // Render physical box outline
          ctx.save();
          if (isUnderActiveTarget) {
            // Pulse active targets glows
            ctx.shadowBlur = 10;
            ctx.shadowColor = '#6366f1';
          }
          ctx.strokeStyle = borderStrokeColor;
          ctx.fillStyle = innerFillColor;
          ctx.lineWidth = isUnderActiveTarget ? 2 : 1.2;
          ctx.beginPath();
          ctx.roundRect(boxX, boxY, boxW, boxH, 4);
          ctx.fill();
          ctx.stroke();
          ctx.restore();

          // Crate internal labels/barcode lines
          if (shelfItem) {
            ctx.font = 'bold 8px system-ui';
            ctx.fillStyle = isUnderActiveTarget ? '#ffffff' : '#f8fafc';
            ctx.textAlign = 'center';
            // Short productName or Bin tag
            ctx.fillText(shelfItem.binLocation, binCoord.x, binCoord.y - 4);

            // Barcode text
            ctx.font = '7px font-mono, Courier';
            ctx.fillStyle = isUnderActiveTarget ? '#a5b4fc' : '#64748b';
            ctx.fillText(shelfItem.barcode, binCoord.x, binCoord.y + 6);

            // Scanned checkmark badge
            const isScannedAlready = stockItems.indexOf(shelfItem) < currentIndex;
            if (isScannedAlready && !isUnderActiveTarget) {
              ctx.fillStyle = shelfItem.status === 'Match' ? '#10b981' : shelfItem.status === 'Missing' ? '#f43f5e' : '#f59e0b';
              ctx.beginPath();
              ctx.arc(boxX + boxW - 8, boxY + 8, 4.5, 0, Math.PI * 2);
              ctx.fill();
              
              ctx.font = 'bold 6px system-ui';
              ctx.fillStyle = '#ffffff';
              ctx.textAlign = 'center';
              ctx.fillText(shelfItem.status === 'Match' ? '✓' : '!', boxX + boxW - 8, boxY + 10.2);
            }
          } else {
            ctx.font = 'italic 7px system-ui';
            ctx.fillStyle = '#475569';
            ctx.fillText('EMPTY SHELF', binCoord.x, binCoord.y + 2);
          }
        });
      });

      // 4. PHYSICS FLIGHT ENGINE - LERP INTERPOLATION
      // Interpolate drone coordinate position smoothly toward destination targetPos
      const dx = dronePos.current.x;
      const dy = dronePos.current.y;
      const tx = targetPos.current.x;
      const ty = targetPos.current.y;

      const deltaX = tx - dx;
      const deltaY = ty - dy;
      const distance = Math.sqrt(deltaX * deltaX + deltaY * deltaY);

      // Lerp speeds of flight (8% speed vector glide)
      dronePos.current.x += deltaX * 0.082;
      dronePos.current.y += deltaY * 0.082;

      // Update propellers angle continuously based on flight speed (spin faster when moving)
      const rotorsSpinRate = distance > 5 ? 0.35 : 0.14;
      propellerAngle.current = (propellerAngle.current + rotorsSpinRate) % (Math.PI * 2);

      // Determine active live laser scanning trigger
      const isAtDestination = distance < 8.0 && currentIndex >= 0;
      
      // 5. DRAW FLYING WAYPOINT PATH VECTOR (Fine dotted trails)
      if (currentIndex >= 0 && activeItem) {
        ctx.strokeStyle = 'rgba(79, 70, 229, 0.28)';
        ctx.lineWidth = 1;
        ctx.setLineDash([3, 5]);
        ctx.beginPath();
        // Path starting from dock to target pos
        ctx.moveTo(45, 335);
        ctx.lineTo(tx, ty);
        ctx.stroke();
        ctx.setLineDash([]);
      }

      // 6. DRAW EMITTED LASER INTERACTION BEAMS & PARTICLES
      if (isAtDestination && activeItem) {
        // Play futuristic sensor laser tick precisely once
        if (lastTriggeredBeepIndex.current !== currentIndex) {
          playSynthesizerBeep('laser');
          
          // Small delay then play positive match or warning chime based on result!
          const itemResult = activeItem.status;
          setTimeout(() => {
            if (itemResult === 'Match') {
              playSynthesizerBeep('match');
              addLogLine(`SCANNED: ${activeItem.binLocation} Matches register database [${activeItem.qtyInWMS} Qty]`);
            } else {
              playSynthesizerBeep('discrepancy');
              addLogLine(`ALERT: Discrepancy logged at ${activeItem.binLocation}! Scan Qty: ${activeItem.qtyScanned}, Expected WMS: ${activeItem.qtyInWMS}`);
            }
          }, 350);

          lastTriggeredBeepIndex.current = currentIndex;
        }

        // Project pulsating bright scanning lasers down onto the storage crate
        ctx.strokeStyle = 'rgba(244, 63, 94, 0.85)'; // glowing hyper red
        ctx.lineWidth = 2;
        
        ctx.beginPath();
        ctx.moveTo(dronePos.current.x - 12, dronePos.current.y + 6);
        ctx.lineTo(tx - 25, ty);
        ctx.moveTo(dronePos.current.x + 12, dronePos.current.y + 6);
        ctx.lineTo(tx + 25, ty);
        ctx.stroke();

        // Pulsing scanning reticle on the box
        const scanPulseWidth = 50 + Math.sin(Date.now() / 80) * 16;
        ctx.strokeStyle = 'rgba(6, 182, 212, 0.7)'; // neon cyan sweep bounding line
        ctx.lineWidth = 1;
        ctx.strokeRect(tx - scanPulseWidth / 2, ty - 12, scanPulseWidth, 24);

        // Spawn beautiful floating sensory feedback stars/particles
        if (Math.random() < 0.45) {
          const spawnColor = activeItem.status === 'Match' 
            ? '#10b981' // emerald matches
            : activeItem.status === 'Missing' 
            ? '#ef4444' // crimson absent
            : '#f59e0b'; // amber mismatch

          particlesList.current.push({
            x: tx + (Math.random() - 0.5) * 60,
            y: ty + 4,
            vx: (Math.random() - 0.5) * 1.5,
            vy: (Math.random() - 0.5) * 1.0 - 0.8, // floats upwards
            alpha: 1.0,
            color: spawnColor
          });
        }
      }

      // 7. RENDER SCAN PARTICLES LIST
      particlesList.current = particlesList.current.map((p) => {
        return {
          ...p,
          x: p.x + p.vx,
          y: p.y + p.vy,
          alpha: p.alpha - 0.024 // fade out
        };
      }).filter(p => p.alpha > 0);

      particlesList.current.forEach((p) => {
        ctx.save();
        ctx.globalAlpha = p.alpha;
        ctx.fillStyle = p.color;
        // Draw small round glowing particle
        ctx.beginPath();
        ctx.arc(p.x, p.y, 2, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      });

      // 8. RENDER FLYING HIGH-TECH DRONE GRAPHIC
      const curX = dronePos.current.x;
      const curY = dronePos.current.y;

      // Draw subtle propulsion hover ripple rings underneath the drone
      ctx.strokeStyle = 'rgba(99, 102, 241, 0.15)';
      ctx.lineWidth = 1.0;
      ctx.beginPath();
      ctx.ellipse(curX, curY + 28, 18, 5, 0, 0, Math.PI * 2);
      ctx.stroke();

      // Main structural drone cross arms
      ctx.strokeStyle = '#334155'; // hard metallic carbon
      ctx.lineWidth = 4.5;
      
      ctx.beginPath();
      ctx.moveTo(curX - 16, curY - 3);
      ctx.lineTo(curX + 16, curY + 3);
      ctx.moveTo(curX - 16, curY + 3);
      ctx.lineTo(curX + 16, curY - 3);
      ctx.stroke();

      // Four small landing stands
      ctx.strokeStyle = '#64748b';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(curX - 8, curY + 6); ctx.lineTo(curX - 10, curY + 12);
      ctx.moveTo(curX + 8, curY + 6); ctx.lineTo(curX + 10, curY + 12);
      ctx.stroke();

      // Central computational round sphere payload capsule (NVIDIA Orin core node)
      ctx.fillStyle = '#1e1b4b'; // Deep navy blue
      ctx.strokeStyle = '#6366f1'; // Glowing indigo aura border
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(curX, curY, 8.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Little shining green processor heart lamp
      ctx.fillStyle = isPlaying ? '#10b981' : '#f43f5e';
      ctx.beginPath();
      ctx.arc(curX, curY - 1, 2.2, 0, Math.PI * 2);
      ctx.fill();

      // Left rotor Brushless Motor and Propellers
      const drawPropellerBlade = (px: number, py: number) => {
        ctx.fillStyle = '#0f172a';
        ctx.beginPath();
        ctx.arc(px, py, 4, 0, Math.PI * 2);
        ctx.fill();

        // Propeller spinning visual circle arc
        ctx.strokeStyle = 'rgba(238, 242, 255, 0.35)'; // light whirl blur
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(px, py, 14, 0, Math.PI * 2);
        ctx.stroke();

        // Fine spinning blade lines
        const spinX1 = px + Math.cos(propellerAngle.current) * 13;
        const spinY1 = py + Math.sin(propellerAngle.current) * 3;
        const spinX2 = px - Math.cos(propellerAngle.current) * 13;
        const spinY2 = py - Math.sin(propellerAngle.current) * 3;

        ctx.strokeStyle = '#cbd5e1';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(spinX1, spinY1);
        ctx.lineTo(spinX2, spinY2);
        ctx.stroke();
      };

      // Draw all four dual brushless motor fans
      drawPropellerBlade(curX - 18, curY - 5);
      drawPropellerBlade(curX + 18, curY - 5);
      drawPropellerBlade(curX - 18, curY + 5);
      drawPropellerBlade(curX + 18, curY + 5);

      animId = requestAnimationFrame(renderLoop);
    };

    renderLoop();

    return () => cancelAnimationFrame(animId);
  }, [currentIndex, activeItem, isPlaying, stockItems, lastTriggeredBeepIndex]);


  // Synchronize target destination coordinate position smoothly when active index updates
  useEffect(() => {
    if (currentIndex >= 0 && currentIndex < stockItems.length) {
      const active = stockItems[currentIndex];
      const targetCoord = getBinCoordinatesOnCanvas(active.rackId, active.shelfId);
      
      // Target is set slightly above the rack shelf level to hover majestically in front of the box!
      targetPos.current = { x: targetCoord.x, y: targetCoord.y - 12 };

      // Vary altitude state values
      if (active.shelfId.includes('1')) setAltitude(1.3);
      else if (active.shelfId.includes('2')) setAltitude(2.5);
      else setAltitude(3.8);
    } else {
      // Park at Heli-dock charger board
      targetPos.current = { x: 45, y: 335 };
      setAltitude(0.0);
    }
  }, [currentIndex, stockItems]);


  // Play/Pause timer cycle handler
  useEffect(() => {
    if (isPlaying) {
      const loop = setInterval(() => {
        setCurrentIndex((prev) => {
          const nextIndex = prev + 1;
          if (nextIndex >= stockItems.length) {
            setIsPlaying(false);
            addLogLine('SYS: Automated warehouse scan cycle finished successfully.');
            return prev; // Hold at last position
          }
          
          setBatteryLevel(b => Math.max(8, b - 3));
          return nextIndex;
        });
      }, scanSpeed);

      return () => clearInterval(loop);
    }
  }, [isPlaying, stockItems, scanSpeed]);


  // Manual interactive override clicking on Canvas allows investors to command fly immediately!
  const handleCanvasMouseClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const mouseX = ((e.clientX - rect.left) / rect.width) * canvas.width;
    const mouseY = ((e.clientY - rect.top) / rect.height) * canvas.height;

    // Detect if mouse falls inside custom bounds of storage shelf zones
    const aisles = ['Aisle A', 'Aisle B', 'Aisle C'];
    const levels = ['Level 1', 'Level 2', 'Level 3'];

    let clickedItemIndex = -1;

    for (const aisle of aisles) {
      for (const lvl of levels) {
        const coord = getBinCoordinatesOnCanvas(aisle, lvl);
        const marginX = 45;
        const marginY = 18;

        if (
          mouseX >= coord.x - marginX && 
          mouseX <= coord.x + marginX &&
          mouseY >= coord.y - marginY &&
          mouseY <= coord.y + marginY
        ) {
          // Found matching shelf cell! Determine stockItems index equivalent
          const matchedItem = stockItems.find(i => i.rackId === aisle && i.shelfId === lvl);
          if (matchedItem) {
            clickedItemIndex = stockItems.indexOf(matchedItem);
          }
          break;
        }
      }
      if (clickedItemIndex !== -1) break;
    }

    if (clickedItemIndex !== -1) {
      setIsPlaying(false); // Stop loop and execute manual vector pilot jump command
      setCurrentIndex(clickedItemIndex);
      addLogLine(`MANUAL PILOT GOTO OVERRIDE: Flight redirected to bin [${stockItems[clickedItemIndex].binLocation}]`);
    } else {
      // Check if clicked dock coordinates area
      const distanceToDock = Math.sqrt(Math.pow(mouseX - 45, 2) + Math.pow(mouseY - 335, 2));
      if (distanceToDock < 25) {
        setIsPlaying(false);
        setCurrentIndex(-1);
        addLogLine('MANUAL PILOT GOTO OVERRIDE: Drone commanded to return to Charging footpad Dock.');
      }
    }
  };


  const handleStartSim = () => {
    playSynthesizerBeep('startup');
    const isNewFlight = (currentIndex >= stockItems.length - 1 || currentIndex === -1);
    
    if (isNewFlight) {
      // Randomize stock items completely on each new flight!
      const randomized = stockItems.map(item => {
        const qtyInWMS = Math.floor(Math.random() * 51) + 10; // Random 10 to 60
        const rand = Math.random();
        let qtyScanned = qtyInWMS;
        let status: 'Match' | 'Discrepancy' | 'Missing' | 'Excess' = 'Match';

        if (rand < 0.60) {
          // Match 60%
          qtyScanned = qtyInWMS;
          status = 'Match';
        } else if (rand < 0.78) {
          // Discrepancy 18% (e.g. minor discrepancy under count)
          const diff = Math.min(qtyInWMS - 2, Math.floor(Math.random() * 8) + 1); // 1 to 8 difference
          qtyScanned = Math.max(1, qtyInWMS - diff);
          status = 'Discrepancy';
        } else if (rand < 0.88) {
          // Missing 10%
          qtyScanned = 0;
          status = 'Missing';
        } else {
          // Excess 12%
          const add = Math.floor(Math.random() * 10) + 1; // 1 to 10 excess
          qtyScanned = qtyInWMS + add;
          status = 'Excess';
        }

        return {
          ...item,
          qtyInWMS,
          qtyScanned,
          status
        };
      });

      if (onBulkUpdateStockItems) {
        onBulkUpdateStockItems(randomized);
      } else {
        randomized.forEach(it => onUpdateStockItem(it.id, it));
      }

      setCurrentIndex(0);
      setBatteryLevel(99);
      addLogLine('SYS: Commencing fresh scan flight path with randomized mock inventory parameters.');
    } else {
      addLogLine('SYS: Resuming automatic scanning inspection routing.');
    }
    setIsPlaying(true);
  };

  const handlePauseSim = () => {
    setIsPlaying(false);
    addLogLine('SYS: Drone paused hovering on passive safety station.');
  };

  const handleResetSim = () => {
    setIsPlaying(false);
    setCurrentIndex(-1);
    setBatteryLevel(100);
    setAltitude(0.0);
    lastTriggeredBeepIndex.current = -1;

    // Randomize stock items completely upon resetting!
    const randomized = stockItems.map(item => {
      const qtyInWMS = Math.floor(Math.random() * 51) + 10; // Random 10 to 60
      const rand = Math.random();
      let qtyScanned = qtyInWMS;
      let status: 'Match' | 'Discrepancy' | 'Missing' | 'Excess' = 'Match';

      if (rand < 0.60) {
        qtyScanned = qtyInWMS;
        status = 'Match';
      } else if (rand < 0.78) {
        const diff = Math.min(qtyInWMS - 2, Math.floor(Math.random() * 8) + 1);
        qtyScanned = Math.max(1, qtyInWMS - diff);
        status = 'Discrepancy';
      } else if (rand < 0.88) {
        qtyScanned = 0;
        status = 'Missing';
      } else {
        const add = Math.floor(Math.random() * 10) + 1;
        qtyScanned = qtyInWMS + add;
        status = 'Excess';
      }

      return {
        ...item,
        qtyInWMS,
        qtyScanned,
        status
      };
    });

    if (onBulkUpdateStockItems) {
      onBulkUpdateStockItems(randomized);
    } else {
      randomized.forEach(it => onUpdateStockItem(it.id, it));
    }

    addLogLine('SYS: Drone safely parked at charging heli-pad dock. Recharging batteries. Stock ledger starting from scratch with random parameters.');
  };

  const startManualEdit = (item: StockItem) => {
    setEditingId(item.id);
    setEditWms(item.qtyInWMS);
    setEditScanned(item.qtyScanned);
  };

  const saveManualEdit = (id: string) => {
    const wms = Number(editWms);
    const scanned = Number(editScanned);
    let status: 'Match' | 'Discrepancy' | 'Missing' | 'Excess' = 'Match';
    if (scanned === 0 && wms > 0) status = 'Missing';
    else if (scanned > wms) status = 'Excess';
    else if (scanned < wms) status = 'Discrepancy';

    onUpdateStockItem(id, {
      qtyInWMS: wms,
      qtyScanned: scanned,
      status
    });
    setEditingId(null);
    addLogLine(`USER MANUAL UPDATE: Overwrote register baseline count parameters for cell SKU.`);
  };

  // Preset Scenario Injectors: Very strong for investor pitches
  const handleInjectPresetScenario = (scenario: 'perfect' | 'issues' | 'empty-aisle-c') => {
    setIsPlaying(false);
    setCurrentIndex(-1);
    lastTriggeredBeepIndex.current = -1;

    addLogLine(`PRESENTATION INJECTOR: Activating layout scenario [${scenario.toUpperCase()}]. Please wait...`);

    stockItems.forEach((item) => {
      let updatedScanned = item.qtyInWMS;
      let status: 'Match' | 'Discrepancy' | 'Missing' | 'Excess' = 'Match';

      if (scenario === 'perfect') {
        updatedScanned = item.qtyInWMS;
        status = 'Match';
      } else if (scenario === 'issues') {
        // Formulates complex discrepancies
        if (item.binLocation === 'A-02') {
          updatedScanned = item.qtyInWMS - 4;
          status = 'Discrepancy';
        } else if (item.binLocation === 'B-03') {
          updatedScanned = 0;
          status = 'Missing';
        } else if (item.binLocation === 'C-01') {
          updatedScanned = item.qtyInWMS + 6;
          status = 'Excess';
        } else {
          updatedScanned = item.qtyInWMS;
          status = 'Match';
        }
      } else if (scenario === 'empty-aisle-c') {
        // Outright clearance of aisle C (entire container rack gone!)
        if (item.rackId === 'Aisle C') {
          updatedScanned = 0;
          status = 'Missing';
        } else {
          updatedScanned = item.qtyInWMS;
          status = 'Match';
        }
      }

      onUpdateStockItem(item.id, {
        qtyScanned: updatedScanned,
        status
      });
    });

    setTimeout(() => {
      addLogLine(`PRESENTATION INJECTOR SUCCESS: Scenario state synced nicely. Click "Launch Drone Scan" to test.`);
    }, 400);
  };

  const challengesCount = () => {
    return discrepancies + excess;
  };

  return (
    <div className="space-y-6 animate-fade-in" id="simulator-tab-root">
      
      {/* Visual Header */}
      <div className="border-b border-slate-200 pb-5 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-lg font-black text-slate-900 flex items-center gap-2">
            <Radio className="h-5 w-5 text-indigo-600 animate-pulse" /> Live Warehouse SLAM & Aisle Scanner Simulation
          </h2>
          <p className="text-xs text-slate-500">
            Interactive digital clone mapping physical shelf stock parameters. Press play to automatic cycle or <strong className="text-indigo-600">click any crate block inside the CAD canvas</strong> to command instant manual pilot overrides.
          </p>
        </div>

        {/* Presentation Scenario Quick Select drop-down */}
        <div className="flex items-center gap-2 bg-slate-100 p-1.5 rounded-xl border border-slate-200 self-start md:self-auto uppercase tracking-wide text-3xs font-extrabold text-slate-700">
          <span>Pitch Presets:</span>
          <select 
            onChange={(e) => handleInjectPresetScenario(e.target.value as any)}
            className="bg-white border border-slate-202 text-[10px] py-1 px-2 rounded-lg text-slate-900 focus:outline-none focus:ring-1 focus:ring-indigo-500 cursor-pointer"
            defaultValue="issues"
          >
            <option value="issues">⚡ Normal Discrepancy Map</option>
            <option value="perfect">✓ 100% Match Warehouse Clearance</option>
            <option value="empty-aisle-c">☠ Severe Absence: Empty Aisle C</option>
          </select>
        </div>
      </div>

      {/* Primary Simulator Control Grid Layout */}
      <div className="grid gap-6 lg:grid-cols-12" id="sim-main-control-board">
        
        {/* Left Aspect Side: Refined high-fidelity canvas viewport */}
        <div className="rounded-xl border border-slate-900 bg-slate-950 p-5 lg:col-span-6 text-white shadow-xl flex flex-col justify-between" id="sim-visual-arena">
          
          {/* HUD Top Stats line */}
          <div className="flex items-center justify-between border-b border-white/10 pb-3 text-3xs font-mono uppercase tracking-widest text-slate-400">
            <span className="flex items-center gap-2 font-black text-slate-300">
              <span className="relative flex h-2 w-2">
                <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${isPlaying ? 'bg-emerald-400' : 'bg-red-400'}`}></span>
                <span className={`relative inline-flex h-2 w-2 rounded-full ${isPlaying ? 'bg-emerald-500' : 'bg-red-500'}`}></span>
              </span>
              TELEMETRY: {isPlaying ? 'ACTIVE SWEEP' : currentIndex >= stockItems.length - 1 ? 'TASK RESOLVED' : 'STATIONED'}
            </span>

            {/* Pilot flight altitude & speed markers */}
            <div className="flex items-center gap-4 text-slate-300">
              <span>ALT: <strong className="text-cyan-400 font-mono text-[10px]">{altitude.toFixed(1)}m</strong></span>
              <span className="flex items-center gap-1">
                <Battery className="h-3.5 w-3.5 text-emerald-400" /> {batteryLevel}%
              </span>
            </div>
          </div>

          {/* Interactive HTML5 drawing component stage */}
          <div className="relative my-4 flex-1 flex items-center justify-center">
            <canvas
              ref={canvasRef}
              width={580}
              height={380}
              onClick={handleCanvasMouseClick}
              className="border border-white/5 bg-slate-950 rounded-xl cursor-crosshair max-w-full shadow-inner"
              title="Click any storage item block to override target waypoint instantly!"
            />

            {/* Float visual instructions indicator */}
            <div className="absolute top-2 left-2 bg-indigo-950/70 border border-indigo-400/20 px-2 py-1 rounded text-[8px] font-mono uppercase tracking-wider flex items-center gap-1.5 pointer-events-none select-none text-indigo-300">
              <Waypoints className="h-3 w-3 text-indigo-400 animate-spin-slow" />
              <span>Interactive HUD: Click crates to pilot manually</span>
            </div>
          </div>

          {/* Simulator manual triggers deck */}
          <div className="border-t border-white/10 pt-4 space-y-4">
            
            {/* Dynamic parameters adjuster segment */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-white/2 p-3 rounded-lg border border-white/5 text-xs text-slate-300 font-mono">
              
              {/* Drone speed sweep slider block */}
              <div className="space-y-1.5">
                <div className="flex justify-between items-center text-3xs uppercase font-extrabold text-indigo-400">
                  <span>Inspection Speed</span>
                  <span className="text-cyan-400 font-bold">{(1000 / (scanSpeed / 1000)).toFixed(1)}Hz rate ({scanSpeed / 1000}s scan)</span>
                </div>
                <input
                  type="range"
                  min="900"
                  max="5000"
                  step="100"
                  value={scanSpeed}
                  onChange={(e) => setScanSpeed(Number(e.target.value))}
                  className="w-full accent-indigo-500 bg-white/10"
                />
              </div>

              {/* Sound synthesizer settings panel */}
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <span className="text-3xs uppercase font-extrabold text-indigo-405 text-indigo-400 block">Synthesizer (Web Audio)</span>
                  <span className="text-[10px] text-zinc-400">Generate telemetry sounds pro chimes</span>
                </div>

                <div className="flex gap-2">
                  <button 
                    onClick={() => playSynthesizerBeep('startup')}
                    className="p-1 px-2 text-[9px] border border-white/10 rounded bg-white/5 hover:bg-white/10 transition leading-none text-slate-100 font-bold cursor-pointer"
                    title="Play direct synthetic test sweep"
                  >
                    Test Beep
                  </button>

                  <button
                    onClick={() => {
                      setIsMuted(!isMuted);
                      if (isMuted) {
                        // Play a brief startup tone to trigger browser audio license context authorization
                        setTimeout(() => playSynthesizerBeep('startup'), 50);
                      }
                    }}
                    className={`p-1.5 rounded transition cursor-pointer flex items-center justify-center ${
                      !isMuted 
                        ? 'bg-indigo-600 hover:bg-indigo-700 text-white border border-indigo-500' 
                        : 'bg-white/5 border border-white/10 text-slate-400'
                    }`}
                    title={isMuted ? 'Telemetry sound synthesized is currently Muted' : 'Mute dynamic auditory alerts'}
                  >
                    {isMuted ? <VolumeX className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5 animate-pulse" />}
                  </button>
                </div>
              </div>

            </div>

            {/* Flight controls action block */}
            <div className="flex gap-3" id="sim-control-inputs">
              {isPlaying ? (
                <button
                  onClick={handlePauseSim}
                  id="btn-pause-sim"
                  className="flex-1 flex items-center justify-center gap-2 rounded-xl bg-white/10 border border-white/15 px-4 py-2.5 text-xs font-black uppercase text-white hover:bg-white/20 active:bg-white/30 transition-all cursor-pointer"
                >
                  <Pause className="h-4 w-4 text-indigo-400" /> Hold Safety Hover
                </button>
              ) : (
                <button
                  onClick={handleStartSim}
                  id="btn-play-sim"
                  className="flex-1 flex items-center justify-center gap-2 rounded-xl bg-indigo-650 bg-indigo-600 border border-indigo-550 border-indigo-500 px-4 py-2.5 text-xs font-black uppercase text-white hover:bg-indigo-700 active:bg-indigo-800 transition-all cursor-pointer shadow-md shadow-indigo-600/10"
                >
                  <Play className="h-4 w-4 text-emerald-400 animate-pulse" /> {
                    currentIndex >= stockItems.length - 1 
                      ? 'Re-Launch Inspect Routing' 
                      : currentIndex === -1 
                      ? 'Launch Drone Scan' 
                      : 'Resume Flight Trace'
                  }
                </button>
              )}

              <button
                onClick={handleResetSim}
                id="btn-reset-sim"
                className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-900 border border-slate-800 text-slate-400 hover:text-white transition-all cursor-pointer"
                title="Return flight drone home to charging plate dock station"
              >
                <RotateCcw className="h-4.5 w-4.5" />
              </button>
            </div>

          </div>
        </div>

        {/* Right Aspect Side: Static Live Audit Data telemetry logging terminal & stats */}
        <div className="rounded-xl border border-slate-200/80 bg-white p-5 lg:col-span-6 flex flex-col justify-between" id="sim-telemetry-reports">
          
          <div className="space-y-4">
            
            {/* Real-time stats title bar */}
            <div className="border-b border-slate-209 border-slate-100 pb-3 flex justify-between items-center">
              <div>
                <h3 className="text-sm font-extrabold text-slate-900 leading-none">Scanned Statistics Matrix</h3>
                <p className="text-3xs text-slate-400 uppercase tracking-widest mt-1">Live discrepancy indicators</p>
              </div>
              <div className="text-right">
                <span className={`px-2.5 py-1 rounded-full text-2xs font-extrabold ${accuracy === 100 ? 'bg-emerald-50 text-emerald-700' : 'bg-indigo-50 text-indigo-700'}`}>
                  SLA Accuracy: {accuracy}%
                </span>
              </div>
            </div>

            {/* Key KPI boxes layout */}
            <div className="grid grid-cols-4 gap-2 text-center select-none font-bold">
              <div className="rounded-xl bg-slate-50 border border-slate-150 border-slate-100 p-2.5">
                <span className="text-4xs uppercase text-slate-400 tracking-wider">Total Bins</span>
                <span className="block text-base font-black text-slate-900 mt-1">{totalItems}</span>
              </div>
              <div className="rounded-xl bg-emerald-50/60 border border-emerald-100 p-2.5">
                <span className="text-4xs uppercase text-emerald-600 tracking-wider">Matches</span>
                <span className="block text-base font-black text-emerald-800 mt-1">{matches}</span>
              </div>
              <div className="rounded-xl bg-amber-50/60 border border-amber-100 p-2.5">
                <span className="text-4xs uppercase text-amber-600 tracking-wider">Mismatches</span>
                <span className="block text-base font-black text-amber-800 mt-1">{challengesCount()}</span>
              </div>
              <div className="rounded-xl bg-rose-50/60 border border-rose-100 p-2.5">
                <span className="text-4xs uppercase text-rose-600 tracking-wider">Missing Box</span>
                <span className="block text-base font-black text-rose-800 mt-1">{missing}</span>
              </div>
            </div>

            {/* Futuristic Live Streaming Telemetry Terminal logs */}
            <div className="rounded-xl border border-slate-900 bg-slate-950 p-4 font-mono text-[11px] leading-relaxed relative overflow-hidden flex flex-col justify-between min-h-[220px]">
              
              <div className="space-y-1">
                <div className="flex items-center justify-between border-b border-white/10 pb-1.5 mb-2">
                  <span className="text-3xs uppercase tracking-wider text-indigo-400 font-extrabold flex items-center gap-1.5">
                    <Terminal className="h-3.5 w-3.5 text-indigo-400" /> Cockpit Diagnostics Stream
                  </span>
                  <span className="text-[9px] font-bold text-slate-500 font-mono tracking-wide bg-white/5 px-2 py-0.5 rounded">
                    BUFFER OK
                  </span>
                </div>

                <div className="text-slate-350 max-h-[140px] overflow-y-auto space-y-1 text-2xs scrollbar-thin scrollbar-thumb-white/10 pr-1 select-text">
                  {systemLogs.map((log, idx) => (
                    <div key={idx} className="hover:text-white transition">
                      {log}
                    </div>
                  ))}
                  <div ref={terminalBottomRef} />
                </div>
              </div>

              {/* Connected Active Scanner details panel */}
              <div className="border-t border-white/5 pt-2 mt-2">
                {activeItem ? (
                  <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-3xs text-slate-350 leading-relaxed font-mono">
                    <p className="col-span-2 text-indigo-300 font-bold flex items-center gap-1 truncate text-2xs mb-0.5">
                      <Sparkles className="h-3 w-3 animate-pulse text-indigo-400" /> scanning element: {activeItem.binLocation} • {activeItem.productName}
                    </p>
                    <p>Barcode probe: <strong className="text-white font-normal">{activeItem.barcode}</strong></p>
                    <p>WMS register: <strong className="text-white font-normal">{activeItem.qtyInWMS} units</strong></p>
                    <p>Drone detected: <strong className="text-indigo-400 font-extrabold">{activeItem.qtyScanned} units</strong></p>
                    <p>Comparison: {
                      activeItem.status === 'Match' 
                        ? <span className="text-emerald-400 font-black">✓ REGISTER ALIGNED</span> 
                        : <span className="text-rose-400 font-black animate-pulse">⚠️ ALARM OUT-OF-SYNC</span>
                    }</p>
                  </div>
                ) : (
                  <p className="text-slate-500 text-3xs text-center italic py-2">
                    Drone stationary at Charging footpad dock. Command Launch Scan to test point-cloud readings.
                  </p>
                )}
              </div>

            </div>

          </div>

          {/* Integration Google Sheets direct connector block */}
          <div className="border-t border-slate-100 mt-4 pt-4 shrink-0">
            {userConnected ? (
              <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-indigo-50/20 p-3 rounded-xl border border-indigo-100/40">
                <div className="text-xs font-semibold text-slate-700 leading-tight">
                  <p className="text-slate-900 font-bold">Workspace sheet sync active</p>
                  <p className="text-slate-500 text-[11px] font-normal">Push active scanned discrepancy checklist results into Google sheets live.</p>
                </div>
                <button
                  onClick={onCommitAuditToSheets}
                  id="btn-commit-audit-sheets"
                  disabled={isSyncingSheets}
                  className="w-full sm:w-auto flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-xs font-black uppercase text-white hover:bg-indigo-700 active:bg-indigo-800 disabled:opacity-50 transition cursor-pointer"
                >
                  {isSyncingSheets ? (
                    <>
                      <RefreshCw className="h-3.5 w-3.5 animate-spin" />
                      <span>Writing report...</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="h-3.5 w-3.5 text-amber-300" />
                      <span>Push Report to Sheet</span>
                    </>
                  )}
                </button>
              </div>
            ) : (
              <p className="text-3xs text-center text-slate-400 font-bold uppercase tracking-wider bg-slate-50 p-2.5 rounded-lg border border-slate-100">
                ⚠️ Connect Google Sheets account in header to commit drone waypoint audit scans into workspace sheets live
              </p>
            )}
          </div>

        </div>
      </div>

      {/* Manual counts edit adjustment table */}
      <div className="rounded-xl border border-slate-204 border-slate-200 bg-white p-5 space-y-4" id="sim-manual-inventory-edit">
        <div>
          <h3 className="text-sm font-black text-slate-900 uppercase tracking-wide flex items-center gap-1.5">
            <Gauge className="h-4.5 w-4.5 text-indigo-600" /> Dynamic Stocks Ledger & Discrepancies Modulator
          </h3>
          <p className="text-xs text-slate-500">
            Adjust the theoretical baseline counts (WMS count) or actual scanned cargo counts below. The visual drone simulation immediately adapts its scan results, warnings, and alerts on the fly!
          </p>
        </div>

        <div className="overflow-x-auto rounded-xl border border-slate-102 border-slate-100">
          <table className="min-w-full divide-y divide-slate-200 text-left text-xs bg-slate-50/50">
            <thead className="bg-slate-50 font-bold text-slate-600 uppercase tracking-wider text-4xs">
              <tr>
                <th className="px-4 py-3">Location Cell</th>
                <th className="px-4 py-3">Rfid Barcode Pin</th>
                <th className="px-4 py-3">Component product Description name</th>
                <th className="px-4 py-3 text-center">Qty in WMS Reserve</th>
                <th className="px-4 py-3 text-center">Drone Scanned</th>
                <th className="px-4 py-3">Status Assessment</th>
                <th className="px-4 py-3 text-right">Adjust Fields</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-semibold text-slate-700">
              {stockItems.map((item) => {
                const IsEditingStock = editingId === item.id;
                return (
                  <tr key={item.id} className="hover:bg-slate-100/50 bg-white transition-colors" id={`stock-row-${item.id}`}>
                    <td className="px-4 py-3 font-bold font-mono text-slate-900 text-sm">{item.binLocation}</td>
                    <td className="px-4 py-3 font-mono text-slate-500">{item.barcode}</td>
                    <td className="px-4 py-3 truncate max-w-[190px]">{item.productName}</td>
                    
                    {/* WMS Qty */}
                    <td className="px-4 py-3 text-center font-mono text-slate-900 text-sm">
                      {IsEditingStock ? (
                        <input
                          type="number"
                          value={editWms}
                          min="0"
                          onChange={(e) => setEditWms(Number(e.target.value))}
                          className="rounded border border-slate-300 w-16 p-1 text-center text-xs font-bold font-mono"
                        />
                      ) : (
                        item.qtyInWMS
                      )}
                    </td>

                    {/* Scanned Qty */}
                    <td className="px-4 py-3 text-center font-mono text-indigo-650 text-sm font-black">
                      {IsEditingStock ? (
                        <input
                          type="number"
                          value={editScanned}
                          min="0"
                          onChange={(e) => setEditScanned(Number(e.target.value))}
                          className="rounded border border-slate-300 w-16 p-1 text-center text-xs font-bold font-mono"
                        />
                      ) : (
                        item.qtyScanned
                      )}
                    </td>

                    {/* Alert Flag */}
                    <td className="px-4 py-3">
                      <span className={`inline-flex items-center rounded-lg px-2.5 py-1 text-3xs font-black uppercase tracking-wider select-none ${
                        item.status === 'Match'
                          ? 'bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-500/20'
                          : item.status === 'Missing'
                          ? 'bg-rose-50 text-rose-700 ring-1 ring-inset ring-rose-500/20 animate-pulse'
                          : item.status === 'Excess'
                          ? 'bg-cyan-50 text-cyan-700 ring-1 ring-inset ring-cyan-500/20'
                          : 'bg-amber-50 text-amber-700 ring-1 ring-inset ring-amber-500/25'
                      }`}>
                        {item.status === 'Match' ? '✓ MATCH' : item.status === 'Missing' ? '☠ MISSING RACK' : item.status === 'Excess' ? '✚ EXCESS' : '⚡ DISCREPANCY'}
                      </span>
                    </td>

                    {/* Modification trigger Adjust button */}
                    <td className="px-4 py-3 text-right">
                      {IsEditingStock ? (
                        <div className="flex justify-end gap-1.5">
                          <button
                            onClick={() => saveManualEdit(item.id)}
                            id={`btn-save-stock-${item.id}`}
                            className="flex h-7 w-7 items-center justify-center rounded-lg bg-indigo-50 text-indigo-700 hover:bg-indigo-100 transition shadow-inner cursor-pointer"
                          >
                            <Check className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => setEditingId(null)}
                            className="flex h-7 w-7 items-center justify-center rounded-lg bg-slate-100 text-slate-600 hover:bg-slate-200 transition cursor-pointer"
                          >
                            <X className="h-4 w-4" />
                          </button>
                        </div>
                      ) : (
                        <button
                          onClick={() => startManualEdit(item)}
                          id={`btn-edit-stock-${item.id}`}
                          className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-500 hover:text-slate-800 transition cursor-pointer"
                          title="Modify cell stock values"
                        >
                          <Edit3 className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </td>

                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
}
