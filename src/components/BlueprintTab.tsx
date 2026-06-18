import { useState, useEffect, useRef } from 'react';
import { 
  Cpu, Maximize2, Layers, Zap, Info, Shield, Radio, CheckSquare, 
  Download, ClipboardCheck, Sliders, Sun, Activity, RotateCcw, 
  Compass, Eye, Play, Pause, ChevronRight, HelpCircle
} from 'lucide-react';

interface ComponentDetail {
  id: string;
  name: string;
  subsystem: string;
  electricalSpecs: string;
  mechanicalSpecs: string;
  interfaces: string;
  pinouts: string[];
  firmwareAPI: string;
  sourcingPart: string;
  hotspot: { x: number; y: number }; // Percentage coordinate labels
}

const BLUEPRINT_COMPONENTS: ComponentDetail[] = [
  {
    id: 'frame',
    name: 'T700 Carbon Fiber Chassis & Ducted Shrouds',
    subsystem: 'Structural / Propulsion Guarding',
    electricalSpecs: 'Electrostatic-discharge (ESD) safe matte coating. Grounded to main board shield.',
    mechanicalSpecs: '380mm diagonal motor wheel-to-axis distance. 2.0mm thick top/bottom dry weave plates. Integrated 3.5" high-impact polypropylene impact bumpers.',
    interfaces: 'M3 hardware mounting grid (30.5mm x 30.5mm standard stack mounting).',
    pinouts: [
      'GND (Frame grounding connection to power distribution board)',
      'Internal isolation silicone dampers rated for -40C to 120C'
    ],
    firmwareAPI: 'N/A: Passively tuned resonant frequency at 145Hz to avoid IMU aliasing loops.',
    sourcingPart: 'Custom AeroFrame Toray T700 B2B Carbon Kit',
    hotspot: { x: 50, y: 75 }
  },
  {
    id: 'coprocessor',
    name: 'NVIDIA Jetson Orin Nano (8GB)',
    subsystem: 'Onboard Edge Computing Matrix & Sensor Fusion',
    electricalSpecs: 'Input Voltage: 9V - 20V DC. Dynamic power profiling enabled (10W / 15W TDP modes). Typical active draw: 1.1A at 12V.',
    mechanicalSpecs: 'Core Module dimensions: 69mm x 45mm. Thermal Solution: Custom ribbed aluminum heatsink with a low-noise PWM brushless sub-fan rated for 60,000 hours MTBF.',
    interfaces: 'PCIe Gen3, USB 3.2 Gen2, Gigabit Ethernet, 2x MIPI CSI-2 Camera port channels, UART TTL to flight deck.',
    pinouts: [
      'Pin 1: VCC_IN (12V nominal input)',
      'Pin 2: GND (Common Power ground)',
      'Pin 3: UART_TX (3.3V Logic level - connected to MCU telemetry stream)',
      'Pin 4: UART_RX (3.3V Logic level - controls motors overrides)',
      'Pins 5-6: I2C_SDA / I2C_SCL (To master barometric / environmental metrics)'
    ],
    firmwareAPI: 'NVIDIA JetPack SDK 6.0 with local TensorRT deep learning wrappers for instant OCR serial barcode segment processing.',
    sourcingPart: 'NVIDIA Part: 900-13767-0030-000 Orin 8GB DevKit',
    hotspot: { x: 50, y: 48 }
  },
  {
    id: 'rfid',
    name: 'ThingMagic M6e UHF RFID Module Board',
    subsystem: 'Bulk Scanning Payload Subsystem',
    electricalSpecs: 'Operating current: Up to 1.5A during a continuous 31.5dBm RF scan sweep. Operating frequency spectrum: 860MHz - 960MHz.',
    mechanicalSpecs: 'Shielded carrier board: 46mm x 26mm x 4.0mm. Solder-down RF micro-coaxial connector ports supporting 4 separate antennas.',
    interfaces: 'TTL Serial link interface with dynamic baud-rate auto configuration (up to 921,600 bps).',
    pinouts: [
      'Pin 1: V_BAT (5.0V DC regulated input)',
      'Pin 2: GND (Digital / RF Ground partition)',
      'Pin 3: ENABLE_LINE (Allows Jetson GPIO to deep-sleep sleep mode)',
      'Pin 4: UART_TX (To Jetson serial-2 stream)',
      'Pin 5: UART_RX (From Jetson serial-2 system control)'
    ],
    firmwareAPI: 'MercuryAPI v1.31 wrapper tracking EPC Gen2 tags at maximum speeds of 750 tags/sec.',
    sourcingPart: 'ThingMagic Enterprise Micro-UHF Module M6e',
    hotspot: { x: 74, y: 55 }
  },
  {
    id: 'camera',
    name: 'Intel RealSense D435i Depth Camera',
    subsystem: 'Spatiotemproal Visual Mapping & Avoidance',
    electricalSpecs: 'Average current: 700mA at 5V via USB 3.0 controller. Integrated ESD protection on shield.',
    mechanicalSpecs: 'Housing dimensions: 90mm x 25mm x 25mm. Double micro-screws safety locking bracket. Weight: 72g.',
    interfaces: 'USB-C interface (USB 3.1 Gen 1 speed standard) using strict locking connection cable.',
    pinouts: [
      'Standard high-density USB 3.0 pinout',
      'Integrated Bosch BMI055 6-Axis Inertial Measurement Unit (IMU)'
    ],
    firmwareAPI: 'Intel librealsense2 cross-platform driver directly mapping depth streams to custom ROS2 mapping nodes.',
    sourcingPart: 'Intel Part: 994014 RealSense D435i Camera',
    hotspot: { x: 50, y: 28 }
  },
  {
    id: 'lidar',
    name: 'LDROBOT LD19 Solid-State DToF LiDAR',
    subsystem: '2D/3D Obstacle SLAM Range Finder',
    electricalSpecs: 'Input Voltage: 5.0V DC. Current Draw: < 180mA under 4500Hz sensor spinning cycle.',
    mechanicalSpecs: 'Sealed cylindrical layout: Weight 43g, height 33mm. Solid-state rotating motor assembly with internal photoelectric coupler.',
    interfaces: 'Single 4-pin JST-connector. UART logic output 3.3V.',
    pinouts: [
      'Red Wire: VCC (5.0V Input Power)',
      'Black Wire: GND (System Ground)',
      'Blue Wire: RX (LiDAR speed adjustment command / PWM input)',
      'Green Wire: TX (4500Hz high fidelity distance telemetry string)'
    ],
    firmwareAPI: 'LDROBOT official lidar SDK generating clear local pointcloud layers mapping aisles.',
    sourcingPart: 'Shenzhen LDROBOT LD-19 Distance Sensor Block',
    hotspot: { x: 50, y: 15 }
  },
  {
    id: 'propulsion',
    name: 'Brushless High-Torque 2204 2300KV Motors',
    subsystem: 'Coaxial Flight Propulsion System',
    electricalSpecs: 'Peak current per motor: 22A at 22.2V (6S LiPo). Integrated 30A ESC with BLHeli_32 digital firmware.',
    mechanicalSpecs: 'Precision CNC-machined 6061-T6 aluminum engine bell. Shaft diameter: 5.0mm. Gemfan tri-prop compatible.',
    interfaces: '3-phase brushless motor terminals directly soldered to speed controllers.',
    pinouts: [
      'Phase A: Sine-drive high tension line',
      'Phase B: Motor velocity velocity sync',
      'Phase C: Dynamic braking control terminal',
      'Telemetry Pin (ESC backchannel feeding RPM / temperature to Jetson)'
    ],
    firmwareAPI: 'DSHOT1200 high-speed digital flight protocol with bi-directional RPM filtering arrays.',
    sourcingPart: 'AeroDrive Motor 2204-2300KV + BLHeli Stack',
    hotspot: { x: 26, y: 52 }
  },
  {
    id: 'screws',
    name: 'M3 Titanium Fasteners & Spacers Set',
    subsystem: 'Structural / Assembly Fasteners',
    electricalSpecs: 'Non-conductive nylon washer isolation. Galvanic corrosion prevention layout.',
    mechanicalSpecs: 'M3 thread size, assorted lengths (6mm to 16mm). High tensile strength titanium alloy. Lightweight design (18g total set).',
    interfaces: 'Hex socket drive. Mounts directly into T700 carbon fiber pre-drilled layout.',
    pinouts: [
      'Mechanical attachment only. No active electrical pins.',
      'Includes thread-locking compound (Loctite 243) pre-applied.'
    ],
    firmwareAPI: 'N/A: Torqued to engineering specs of 0.8 Nm for optimal flight vibration resistance.',
    sourcingPart: 'Titanium-Fasteners-M3-Assortment-Kit',
    hotspot: { x: 38, y: 62 }
  },
  {
    id: 'plastics',
    name: 'PETG / Polycarbonate 3D Printed Protection Enclosure',
    subsystem: 'Physical Protection & Sensor Shrouding',
    electricalSpecs: 'Highly insulative dielectric material. Static-dissipative top coating.',
    mechanicalSpecs: '1.6mm wall thickness custom print. High impact strength PETG plastic. Dustproof rating IP54 for electronics compartment.',
    interfaces: 'Snap-fit joints with additional M3 screw locking anchors.',
    pinouts: [
      'Mechanical attachment only. No active electrical pins.',
      'Grounded shielding lining (copper tape) applied inside the main core shell.'
    ],
    firmwareAPI: 'N/A: Structured venting channels designed for 2.2 CFM passive heat dissipation.',
    sourcingPart: 'Xane-3D-PETG-Custom-Print-Enclosure-V2',
    hotspot: { x: 62, y: 38 }
  }
];

export function BlueprintTab() {
  const [viewMode, setViewMode] = useState<'blueprint' | 'showcase'>('showcase');
  const [selectedComp, setSelectedComp] = useState<ComponentDetail>(BLUEPRINT_COMPONENTS[1]);
  const [copiedCode, setCopiedCode] = useState(false);

  // 3D Matrix Navigation controls list
  const [pitch, setPitch] = useState(25); // in degrees
  const [yaw, setYaw] = useState(45);   // in degrees
  const [roll, setRoll] = useState(0);    // in degrees
  const [scale, setScale] = useState(110);
  const [autoRotate, setAutoRotate] = useState(true);

  // Simulator specifics for the drone presentation
  const [rotorSpeed, setRotorSpeed] = useState(45); // percentage rpm (0 - 100)
  const [laserActive, setLaserActive] = useState(true);
  const [lidarSweepActive, setLidarSweepActive] = useState(true);
  const [chassisMaterial, setChassisMaterial] = useState<'gold' | 'carbon' | 'inframatic' | 'titanium'>('carbon');

  // Animation ticks inside the prototype
  const [rotationalTick, setRotationalTick] = useState(0);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // continuous animation ticks
  useEffect(() => {
    let animId: number;
    const tick = () => {
      setRotationalTick((prev) => (prev + 1) % 3600);
      if (autoRotate) {
        setYaw((prev) => (prev + 0.5) % 360);
      }
      animId = requestAnimationFrame(tick);
    };
    animId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(animId);
  }, [autoRotate]);

  // CAD Dynamic vertex transformation matrix helper
  // Projects a 3D point (x, y, z) into 2D space with customizable Pitch, Yaw, and Roll
  const projectPoint = (
    x: number,
    y: number,
    z: number,
    centerX: number,
    centerY: number,
    pitchRad: number,
    yawRad: number,
    rollRad: number
  ) => {
    // 1. Rotation on Pitch (X-axis)
    let x1 = x;
    let y1 = y * Math.cos(pitchRad) - z * Math.sin(pitchRad);
    let z1 = y * Math.sin(pitchRad) + z * Math.cos(pitchRad);

    // 2. Rotation on Yaw (Y-axis)
    let x2 = x1 * Math.cos(yawRad) + z1 * Math.sin(yawRad);
    let y2 = y1;
    let z2 = -x1 * Math.sin(yawRad) + z1 * Math.cos(yawRad);

    // 3. Rotation on Roll (Z-axis)
    let x3 = x2 * Math.cos(rollRad) - y2 * Math.sin(rollRad);
    let y3 = x2 * Math.sin(rollRad) + y2 * Math.cos(rollRad);

    // Orthographic projection factor plus dynamic zoom scale
    const px = centerX + x3 * (scale / 100);
    const py = centerY + y3 * (scale / 100);

    return { x: px, y: py, z: z2 };
  };

  // Draw CAD Engine loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const width = canvas.width;
    const height = canvas.height;
    const centerX = width / 2;
    const centerY = height / 2;

    // Convert degrees to radians
    const pRad = (pitch * Math.PI) / 180;
    const yRad = (yaw * Math.PI) / 180;
    const rRad = (roll * Math.PI) / 180;

    // Clear with premium dark aesthetic
    ctx.clearRect(0, 0, width, height);
    ctx.fillStyle = '#090d16'; // Deep space dark background
    ctx.fillRect(0, 0, width, height);

    // Draw high contrast CAD Grid lines
    ctx.strokeStyle = 'rgba(79, 70, 229, 0.04)'; // Indigo subtle grid line
    ctx.lineWidth = 1;
    for (let i = 0; i < width; i += 20) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i, height);
      ctx.stroke();
    }
    for (let j = 0; j < height; j += 20) {
      ctx.beginPath();
      ctx.moveTo(0, j);
      ctx.lineTo(width, j);
      ctx.stroke();
    }

    // Concentric calibration rings in background
    ctx.strokeStyle = 'rgba(99, 102, 241, 0.12)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(centerX, centerY, 110, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(centerX, centerY, 160, 0, Math.PI * 2);
    ctx.stroke();

    // Corner targeting HUD guidelines
    ctx.strokeStyle = 'rgba(99, 102, 241, 0.25)';
    ctx.lineWidth = 1.5;
    // Top-left
    ctx.beginPath();
    ctx.moveTo(15, 30); ctx.lineTo(15, 15); ctx.lineTo(30, 15); ctx.stroke();
    // Top-right
    ctx.beginPath();
    ctx.moveTo(width - 15, 30); ctx.lineTo(width - 15, 15); ctx.lineTo(width - 30, 15); ctx.stroke();
    // Bottom-left
    ctx.beginPath();
    ctx.moveTo(15, height - 30); ctx.lineTo(15, height - 15); ctx.lineTo(30, height - 15); ctx.stroke();
    // Bottom-right
    ctx.beginPath();
    ctx.moveTo(width - 15, height - 30); ctx.lineTo(width - 15, height - 15); ctx.lineTo(width - 30, height - 15); ctx.stroke();

    // Define vertices for structural parts of the UAV Drone
    // fuselages points (Box)
    const fSizeX = 35;
    const fSizeY = 22;
    const fSizeZ = 45;
    const fusePoints = [
      { x: -fSizeX, y: -fSizeY, z: -fSizeZ },
      { x: fSizeX, y: -fSizeY, z: -fSizeZ },
      { x: fSizeX, y: fSizeY, z: -fSizeZ },
      { x: -fSizeX, y: fSizeY, z: -fSizeZ },
      { x: -fSizeX, y: -fSizeY, z: fSizeZ },
      { x: fSizeX, y: -fSizeY, z: fSizeZ },
      { x: fSizeX, y: fSizeY, z: fSizeZ },
      { x: -fSizeX, y: fSizeY, z: fSizeZ }
    ];

    // Project fuse points parameters
    const projFuse = fusePoints.map(p => projectPoint(p.x, p.y, p.z, centerX, centerY, pRad, yRad, rRad));

    // Choose Theme-specific color palettes
    let primaryColor = '#4f46e5'; // Indigo
    let secondaryColor = '#06b6d4'; // Cyan
    let fillGradStart = 'rgba(79, 70, 229, 0.15)';
    let fillGradEnd = 'rgba(30, 58, 138, 0.35)';
    let propColor = '#38bdf8';

    if (chassisMaterial === 'gold') {
      primaryColor = '#f59e0b'; // Gold
      secondaryColor = '#fbbf24'; // Warm amber
      fillGradStart = 'rgba(245, 158, 11, 0.2)';
      fillGradEnd = 'rgba(251, 191, 36, 0.45)';
      propColor = '#fef08a';
    } else if (chassisMaterial === 'inframatic') {
      primaryColor = '#f43f5e'; // Hot Coral Red
      secondaryColor = '#fda4af';
      fillGradStart = 'rgba(244, 63, 94, 0.25)';
      fillGradEnd = 'rgba(159, 18, 57, 0.4)';
      propColor = '#fb7185';
    } else if (chassisMaterial === 'titanium') {
      primaryColor = '#64748b'; // Sleek grey
      secondaryColor = '#94a3b8';
      fillGradStart = 'rgba(100, 116, 139, 0.15)';
      fillGradEnd = 'rgba(51, 65, 85, 0.35)';
      propColor = '#cbd5e1';
    }

    // DRAW THE CENTRAL FUSELAGE CHASSIS SHIELD WITH SHADED POLYGONS
    // Draw solid-shaded faces based on depth sorting to mimic true 3D lighting!
    // Front face
    ctx.strokeStyle = primaryColor;
    ctx.lineWidth = 1.5;
    ctx.fillStyle = fillGradStart;

    // Draw the 3D Wireframe structure of Fuselage
    const drawSide = (i1: number, i2: number, i3: number, i4: number) => {
      ctx.beginPath();
      ctx.moveTo(projFuse[i1].x, projFuse[i1].y);
      ctx.lineTo(projFuse[i2].x, projFuse[i2].y);
      ctx.lineTo(projFuse[i3].x, projFuse[i3].y);
      ctx.lineTo(projFuse[i4].x, projFuse[i4].y);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    };

    // Render back face first, then sides, then front for painter order approximation
    // To make it simple and clean, we render translucent polygons:
    ctx.fillStyle = fillGradEnd;
    drawSide(0, 1, 2, 3); // Top plate back end
    ctx.fillStyle = fillGradStart;
    drawSide(4, 5, 6, 7); // Bottom plate front end
    drawSide(0, 1, 5, 4); // Left side
    drawSide(2, 3, 7, 6); // Right side
    drawSide(1, 2, 6, 5); // Front plate
    drawSide(3, 0, 4, 7); // Back plate

    // DRONE CHASSIS INTERNAL PCB DETAILS (Glowing CPU grid inside)
    ctx.strokeStyle = secondaryColor;
    ctx.lineWidth = 1;
    // Draw internal logic board inside the translucent chassis
    const pcbZOffset = 2;
    const pcbPoints = [
      { x: -20, y: pcbZOffset, z: -25 },
      { x: 20, y: pcbZOffset, z: -25 },
      { x: 20, y: pcbZOffset, z: 25 },
      { x: -20, y: pcbZOffset, z: 25 }
    ].map(p => projectPoint(p.x, p.y, p.z, centerX, centerY, pRad, yRad, rRad));

    ctx.fillStyle = 'rgba(6, 182, 212, 0.15)';
    ctx.beginPath();
    ctx.moveTo(pcbPoints[0].x, pcbPoints[0].y);
    for (let k = 1; k < 4; k++) ctx.lineTo(pcbPoints[k].x, pcbPoints[k].y);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Direct CPU block inside PCB
    const cpuCenter = projectPoint(0, pcbZOffset - 2, 0, centerX, centerY, pRad, yRad, rRad);
    ctx.fillStyle = secondaryColor;
    ctx.beginPath();
    ctx.arc(cpuCenter.x, cpuCenter.y, 6, 0, Math.PI * 2);
    ctx.fill();

    // DRAW THE FOUR PROPULSION EXTENSION ARMS IN 3D
    const armDistance = 110;
    const motorMountZ = 12;

    const armTargets = [
      { x: -armDistance, y: motorMountZ, z: -armDistance },  // Rear Left arm
      { x: armDistance, y: motorMountZ, z: -armDistance },   // Rear Right arm
      { x: armDistance, y: motorMountZ, z: armDistance },    // Front Right arm
      { x: -armDistance, y: motorMountZ, z: armDistance }     // Front Left arm
    ];

    // For each arm, project line from center to extreme, draw brush motor mounts
    armTargets.forEach((target, index) => {
      const pArmEnd = projectPoint(target.x, target.y, target.z, centerX, centerY, pRad, yRad, rRad);
      
      // Draw 3D Arm Rod
      ctx.strokeStyle = primaryColor;
      ctx.lineWidth = 4;
      ctx.beginPath();
      // Connect to closest fuselage bottom corners
      let connectionPointIndex = index < 2 ? index : index + 4;
      if (connectionPointIndex > 7) connectionPointIndex = 7;
      
      ctx.moveTo(projFuse[connectionPointIndex].x, projFuse[connectionPointIndex].y);
      ctx.lineTo(pArmEnd.x, pArmEnd.y);
      ctx.stroke();

      // Motor Cylindrical Shrouds (drawn as 3D cylinder stub)
      ctx.fillStyle = '#1e293b';
      ctx.strokeStyle = secondaryColor;
      ctx.lineWidth = 1.5;

      const motorTop = projectPoint(target.x, target.y - 12, target.z, centerX, centerY, pRad, yRad, rRad);
      const motorBottom = projectPoint(target.x, target.y + 8, target.z, centerX, centerY, pRad, yRad, rRad);

      ctx.beginPath();
      ctx.moveTo(motorTop.x - 7, motorTop.y);
      ctx.lineTo(motorTop.x + 7, motorTop.y);
      ctx.lineTo(motorBottom.x + 7, motorBottom.y);
      ctx.lineTo(motorBottom.x - 7, motorBottom.y);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Double-ring ducted safety shrouds around motor area
      ctx.strokeStyle = 'rgba(99, 102, 241, 0.4)';
      ctx.lineWidth = 1.0;
      
      // Project circles representing ducted guards in perspective
      const steps = 30;
      const ductRadius = 24;
      ctx.beginPath();
      for (let s = 0; s <= steps; s++) {
        const theta = (s * Math.PI * 2) / steps;
        const dx = target.x + Math.cos(theta) * ductRadius;
        const dz = target.z + Math.sin(theta) * ductRadius;
        const pDuct = projectPoint(dx, target.y - 4, dz, centerX, centerY, pRad, yRad, rRad);
        if (s === 0) ctx.moveTo(pDuct.x, pDuct.y);
        else ctx.lineTo(pDuct.x, pDuct.y);
      }
      ctx.stroke();

      // ROTATING BLADES (ANIMATOR)
      // spin angle based on motor speed parameter
      const spinSpeed = (rotorSpeed / 100) * (rotationalTick * 0.45);
      const bladeRadius = 22;
      const angleOffset = (index * Math.PI) / 2; // Offset blades structurally
      
      const pBladeEnd1 = projectPoint(
        target.x + Math.cos(spinSpeed + angleOffset) * bladeRadius,
        target.y - 13,
        target.z + Math.sin(spinSpeed + angleOffset) * bladeRadius,
        centerX, centerY, pRad, yRad, rRad
      );

      const pBladeEnd2 = projectPoint(
        target.x + Math.cos(spinSpeed + angleOffset + Math.PI) * bladeRadius,
        target.y - 13,
        target.z + Math.sin(spinSpeed + angleOffset + Math.PI) * bladeRadius,
        centerX, centerY, pRad, yRad, rRad
      );

      ctx.strokeStyle = propColor;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(pBladeEnd1.x, pBladeEnd1.y);
      ctx.lineTo(motorTop.x, motorTop.y);
      ctx.lineTo(pBladeEnd2.x, pBladeEnd2.y);
      ctx.stroke();

      // Draw shiny rotor reflection dots at motor tops
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(motorTop.x, motorTop.y, 2.5, 0, Math.PI * 2);
      ctx.fill();
    });

    // SOLID STATE TOP-MOST LIDAR TOWER (DToF LIDAR)
    const lidarZ = -52; // Top placement on local Z
    const pLidarTop = projectPoint(0, -38, lidarZ, centerX, centerY, pRad, yRad, rRad);
    const pLidarBase = projectPoint(0, -22, lidarZ, centerX, centerY, pRad, yRad, rRad);

    // Draw cylindrical base
    ctx.fillStyle = '#0f172a';
    ctx.strokeStyle = primaryColor;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(pLidarTop.x - 12, pLidarTop.y);
    ctx.lineTo(pLidarTop.x + 12, pLidarTop.y);
    ctx.lineTo(pLidarBase.x + 12, pLidarBase.y);
    ctx.lineTo(pLidarBase.x - 12, pLidarBase.y);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Rotating 3D LiDAR Cap
    ctx.fillStyle = '#1e1b4b';
    ctx.beginPath();
    ctx.ellipse(pLidarTop.x, pLidarTop.y, 11, 4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Simulated high-glow scanning ray if active
    if (lidarSweepActive) {
      const sweepAngle = (rotationalTick * 0.05) % (Math.PI * 2);
      const sweepDistance = 140;
      const sweepX = Math.cos(sweepAngle) * sweepDistance;
      const sweepZ = Math.sin(sweepAngle) * sweepDistance;
      const pSweepTarget = projectPoint(sweepX, -22, sweepZ, centerX, centerY, pRad, yRad, rRad);

      // Gradient sweep line
      const sweepGrad = ctx.createLinearGradient(pLidarTop.x, pLidarTop.y, pSweepTarget.x, pSweepTarget.y);
      sweepGrad.addColorStop(0, 'rgba(6, 182, 212, 0.8)');
      sweepGrad.addColorStop(1, 'rgba(6, 182, 212, 0.0)');
      
      ctx.strokeStyle = sweepGrad;
      ctx.lineWidth = 2.0;
      ctx.beginPath();
      ctx.moveTo(pLidarTop.x, pLidarTop.y);
      ctx.lineTo(pSweepTarget.x, pSweepTarget.y);
      ctx.stroke();

      // Little particle dot at end
      ctx.fillStyle = '#22d3ee';
      ctx.beginPath();
      ctx.arc(pSweepTarget.x, pSweepTarget.y, 4, 0, Math.PI * 2);
      ctx.fill();
    }

    // FRONT INTEL REALSENSE DEPTH CAMERA ASSEMBLY (Stops forward)
    const camXLocation = 0;
    const camYLocation = -5;
    const camZLocation = 60; // front assembly nose
    const pCamCenter = projectPoint(camXLocation, camYLocation, camZLocation, centerX, centerY, pRad, yRad, rRad);
    
    // Draw visual camera block mounting bracket
    ctx.strokeStyle = secondaryColor;
    ctx.fillStyle = '#1e293b';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    // 3D camera shape coordinates
    const pC1 = projectPoint(camXLocation - 14, camYLocation - 6, camZLocation, centerX, centerY, pRad, yRad, rRad);
    const pC2 = projectPoint(camXLocation + 14, camYLocation - 6, camZLocation, centerX, centerY, pRad, yRad, rRad);
    const pC3 = projectPoint(camXLocation + 14, camYLocation + 6, camZLocation, centerX, centerY, pRad, yRad, rRad);
    const pC4 = projectPoint(camXLocation - 14, camYLocation + 6, camZLocation, centerX, centerY, pRad, yRad, rRad);

    ctx.moveTo(pC1.x, pC1.y);
    ctx.lineTo(pC2.x, pC2.y);
    ctx.lineTo(pC3.x, pC3.y);
    ctx.lineTo(pC4.x, pC4.y);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Draw dual optical lens holes
    ctx.fillStyle = '#000000';
    const lensLeft = projectPoint(camXLocation - 7, camYLocation, camZLocation + 1, centerX, centerY, pRad, yRad, rRad);
    const lensRight = projectPoint(camXLocation + 7, camYLocation, camZLocation + 1, centerX, centerY, pRad, yRad, rRad);
    ctx.beginPath();
    ctx.arc(lensLeft.x, lensLeft.y, 2.5, 0, Math.PI * 2);
    ctx.arc(lensRight.x, lensRight.y, 2.5, 0, Math.PI * 2);
    ctx.fill();

    // RENDER SCREWS AND STRUCTURAL FASTENERS
    const isScrewsSelected = selectedComp.id === 'screws';
    ctx.save();
    if (isScrewsSelected) {
      ctx.shadowBlur = 12;
      ctx.shadowColor = '#ffffff';
    }
    ctx.fillStyle = isScrewsSelected ? '#f8fafc' : '#94a3b8';
    ctx.strokeStyle = isScrewsSelected ? '#ffffff' : '#475569';
    ctx.lineWidth = 1;

    // Screw position coordinates in 3D: corners of top/bottom plate and motors
    const screwPositions = [
      { x: -fSizeX + 4, y: -fSizeY, z: -fSizeZ + 4 },
      { x: fSizeX - 4, y: -fSizeY, z: -fSizeZ + 4 },
      { x: fSizeX - 4, y: -fSizeY, z: fSizeZ - 4 },
      { x: -fSizeX + 4, y: -fSizeY, z: fSizeZ - 4 },
      
      { x: -fSizeX + 4, y: fSizeY, z: -fSizeZ + 4 },
      { x: fSizeX - 4, y: fSizeY, z: -fSizeZ + 4 },
      { x: fSizeX - 4, y: fSizeY, z: fSizeZ - 4 },
      { x: -fSizeX + 4, y: fSizeY, z: fSizeZ - 4 },
    ];

    armTargets.forEach(target => {
      // Screws on motor mounts
      screwPositions.push(
        { x: target.x - 6, y: target.y - 12, z: target.z - 6 },
        { x: target.x + 6, y: target.y - 12, z: target.z + 6 }
      );
    });

    screwPositions.forEach(pos => {
      const pScrew = projectPoint(pos.x, pos.y, pos.z, centerX, centerY, pRad, yRad, rRad);
      ctx.beginPath();
      ctx.arc(pScrew.x, pScrew.y, isScrewsSelected ? 3.2 : 1.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    });
    ctx.restore();

    // RENDER PETG / NYLON PROTECTIVE CANOPY (PLASTICS)
    const isPlasticsSelected = selectedComp.id === 'plastics';
    ctx.save();
    if (isPlasticsSelected) {
      ctx.shadowBlur = 15;
      ctx.shadowColor = '#22d3ee';
    }
    ctx.strokeStyle = isPlasticsSelected ? '#22d3ee' : 'rgba(99, 102, 241, 0.35)';
    ctx.lineWidth = isPlasticsSelected ? 2.2 : 1.0;
    ctx.fillStyle = isPlasticsSelected ? 'rgba(34, 211, 238, 0.22)' : 'rgba(99, 102, 241, 0.07)';

    // Canopy vertices (curved protection shell over processor stack)
    const canopyWidth = fSizeX + 2;
    const canopyLength = fSizeZ - 10;
    const canopyCoords = [
      { x: -canopyWidth, y: -fSizeY, z: -canopyLength },
      { x: -canopyWidth * 0.7, y: -fSizeY - 14, z: -canopyLength },
      { x: canopyWidth * 0.7, y: -fSizeY - 14, z: -canopyLength },
      { x: canopyWidth, y: -fSizeY, z: -canopyLength },
      
      { x: canopyWidth, y: -fSizeY, z: canopyLength },
      { x: canopyWidth * 0.7, y: -fSizeY - 14, z: canopyLength },
      { x: -canopyWidth * 0.7, y: -fSizeY - 14, z: canopyLength },
      { x: -canopyWidth, y: -fSizeY, z: canopyLength },
    ];

    const projCanopy = canopyCoords.map(p => projectPoint(p.x, p.y, p.z, centerX, centerY, pRad, yRad, rRad));

    // Draw main canopy body polygons
    ctx.beginPath();
    ctx.moveTo(projCanopy[0].x, projCanopy[0].y);
    for (let k = 1; k < 8; k++) {
      ctx.lineTo(projCanopy[k].x, projCanopy[k].y);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Draw rib-lines for mechanical styling
    ctx.beginPath();
    ctx.moveTo(projCanopy[1].x, projCanopy[1].y);
    ctx.lineTo(projCanopy[6].x, projCanopy[6].y);
    ctx.moveTo(projCanopy[2].x, projCanopy[2].y);
    ctx.lineTo(projCanopy[5].x, projCanopy[5].y);
    ctx.stroke();

    ctx.restore();

    // LASER SCAN TARGET PROJECTION (Emitted straight downwards outwards)
    if (laserActive) {
      // Cast down vertically
      const laserSourceY = camYLocation + 12;
      const pLaserStart = projectPoint(0, laserSourceY, 20, centerX, centerY, pRad, yRad, rRad);
      const pLaserEnd = projectPoint(0, laserSourceY + 120, 20, centerX, centerY, pRad, yRad, rRad);

      ctx.strokeStyle = '#f43f5e'; // Deep Coral Laser Beam
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(pLaserStart.x, pLaserStart.y);
      ctx.lineTo(pLaserEnd.x, pLaserEnd.y);
      ctx.stroke();

      // Glowing targeting rectangle crosshair at bottom surface
      ctx.strokeStyle = 'rgba(244, 63, 94, 0.45)';
      ctx.lineWidth = 1.0;
      ctx.strokeRect(pLaserEnd.x - 12, pLaserEnd.y - 4, 24, 8);
    }

    // DRAW SCHEMATIC ANNOTATION TAG IF IN BLUEPRINT HOTSPOT LOOKUP MODE OR SHOWCASE HIGHLIGHT MODE
    if (viewMode === 'blueprint' || viewMode === 'showcase') {
      // Find where selected element's hotspot translates to coordinates
      // We map hotspot indexes roughly to components points
      let target3D = { x: 0, y: 0, z: 0 };
      if (selectedComp.id === 'frame') target3D = { x: 0, y: 15, z: 0 };
      else if (selectedComp.id === 'coprocessor') target3D = { x: 0, y: 0, z: -10 };
      else if (selectedComp.id === 'rfid') target3D = { x: 22, y: 0, z: 22 };
      else if (selectedComp.id === 'camera') target3D = { x: 0, y: -5, z: 55 };
      else if (selectedComp.id === 'lidar') target3D = { x: 0, y: -35, z: -50 };
      else if (selectedComp.id === 'propulsion') target3D = { x: -armDistance, y: motorMountZ, z: armDistance };
      else if (selectedComp.id === 'screws') target3D = { x: -fSizeX + 4, y: -fSizeY, z: -fSizeZ + 4 };
      else if (selectedComp.id === 'plastics') target3D = { x: 0, y: -fSizeY - 14, z: 0 };

      const pSpot = projectPoint(target3D.x, target3D.y, target3D.z, centerX, centerY, pRad, yRad, rRad);

      if (viewMode === 'blueprint') {
        // Anchor pulsating locator node
        ctx.fillStyle = 'rgba(239, 68, 68, 0.25)';
        ctx.beginPath();
        ctx.arc(pSpot.x, pSpot.y, 16, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#ef4444';
        ctx.beginPath();
        ctx.arc(pSpot.x, pSpot.y, 4.5, 0, Math.PI * 2);
        ctx.fill();

        // Connector pin wire to right box
        ctx.strokeStyle = 'rgba(239,68,68,0.7)';
        ctx.lineWidth = 1.5;
        ctx.setLineDash([3, 3]);
        ctx.beginPath();
        ctx.moveTo(pSpot.x, pSpot.y);
        ctx.lineTo(width - 50, pSpot.y);
        ctx.stroke();
        ctx.setLineDash([]);
      } else {
        // Showcase mode locator: beautiful neon cyan target ring halo
        ctx.strokeStyle = 'rgba(6, 182, 212, 0.85)';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.arc(pSpot.x, pSpot.y, 14 + Math.sin(rotationalTick * 0.08) * 3, 0, Math.PI * 2);
        ctx.stroke();

        ctx.fillStyle = '#22d3ee';
        ctx.beginPath();
        ctx.arc(pSpot.x, pSpot.y, 3.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }

  }, [pitch, yaw, roll, scale, autoRotate, rotorSpeed, laserActive, lidarSweepActive, chassisMaterial, viewMode, selectedComp, rotationalTick]);

  const handleCopySpecCode = () => {
    const rawText = JSON.stringify(selectedComp, null, 2);
    navigator.clipboard.writeText(rawText);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 3000);
  };

  const handleDownloadSchematics = () => {
    const rawText = JSON.stringify(BLUEPRINT_COMPONENTS, null, 2);
    const blob = new Blob([rawText], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'SkyAudit_UAV_Engineering_Blueprint.json';
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleResetAngles = () => {
    setPitch(25);
    setYaw(45);
    setRoll(0);
    setScale(110);
    setAutoRotate(false);
  };

  return (
    <div className="space-y-8 animate-fade-in" id="blueprint-tab-container">
      
      {/* Visual Header */}
      <div className="border-b border-slate-205 pb-5 flex flex-col md:flex-row justify-between md:items-center gap-4">
        <div>
          <h2 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
            <Compass className="h-5 w-5 text-indigo-600 animate-spin-slow" /> Investor & Engineering Interactive 3D Assembly Blueprint
          </h2>
          <p className="text-xs text-slate-500">
            Rotate and customize the drone prototype with live physical materials, exact logic buses, internal component hotspot mapping, and pinouts.
          </p>
        </div>
        
        {/* Toggle between investor mode and detailed eng mode */}
        <div className="flex bg-slate-100 p-1.5 rounded-xl border border-slate-200/60 max-w-xs self-start md:self-auto">
          <button
            onClick={() => setViewMode('showcase')}
            className={`flex-1 transition-all px-3 py-1.5 rounded-lg text-2xs font-extrabold uppercase tracking-wide flex items-center gap-1 cursor-pointer ${
              viewMode === 'showcase' 
                ? 'bg-slate-950 text-white shadow-sm' 
                : 'text-slate-650 text-slate-600 hover:text-slate-900'
            }`}
          >
            <Activity className="h-3 w-3" /> Investor VR Pitch
          </button>
          <button
            onClick={() => setViewMode('blueprint')}
            className={`flex-1 transition-all px-3 py-1.5 rounded-lg text-2xs font-extrabold uppercase tracking-wide flex items-center gap-1 cursor-pointer ${
              viewMode === 'blueprint' 
                ? 'bg-slate-950 text-white shadow-sm' 
                : 'text-slate-655 text-slate-600 hover:text-slate-900'
            }`}
          >
            <Radio className="h-3 w-3" /> CAD Annotations
          </button>
        </div>
      </div>

      {/* Main Dual-Aspect Split */}
      <div className="grid gap-6 lg:grid-cols-12" id="blueprint-dual-panel">
        
        {/* Left Interactive 3D Model Rendering Arena */}
        <div className="rounded-xl border border-slate-900 bg-slate-950 relative overflow-hidden flex flex-col items-center justify-between p-5 lg:col-span-7 text-white shadow-xl min-h-[550px]" id="blueprint-cad-view">
          
          {/* HUD Top metrics */}
          <div className="w-full flex items-center justify-between pointer-events-none select-none border-b border-white/5 pb-2.5">
            <div className="flex flex-col">
              <span className="text-[10px] font-extrabold text-indigo-400 tracking-widest uppercase">UAV PROTOTYPE PRESENTATION v2.4</span>
              <span className="text-xs font-black font-mono text-zinc-100">STOCHASTIC ASSEMBLY MATRIX</span>
            </div>
            <div className="text-right font-mono text-[9px] text-zinc-400">
              <p>YAW: {Math.round(yaw)}° | PITCH: {Math.round(pitch)}°</p>
              <p>SYS PROPULSION: {rotorSpeed > 0 ? `${Math.round(rotorSpeed * 120)} RPM` : 'ARMED / SHUTDOWN'}</p>
            </div>
          </div>

          {/* Core Interactive Canvas drawing area */}
          <div className="relative my-4 flex-1 w-full flex items-center justify-center">
            
            <canvas
              ref={canvasRef}
              width={520}
              height={380}
              className="border border-white/5 rounded-xl max-w-full shadow-inner"
              id="uav-interactive-3d-canvas"
            />

            {/* Float visual warning badge */}
            <div className="absolute bottom-3 left-3 bg-indigo-900/40 border border-indigo-400/25 px-2.5 py-1 rounded text-[10px] font-mono flex items-center gap-1.5 select-none text-indigo-200">
              <div className="h-1.5 w-1.5 rounded-full bg-indigo-400 animate-ping"></div>
              <span>PROJECTION: ORTHOGRAPHIC ORBITAL</span>
            </div>

            {/* Quick calibration helper buttons right on stage */}
            <div className="absolute right-3 top-3 flex flex-col gap-1.5 min-w-[32px]">
              <button
                onClick={handleResetAngles}
                className="p-1.5 rounded bg-white/5 border border-white/10 text-white hover:bg-white/15 hover:text-white transition"
                title="Reset Camera Angles back to Standard"
              >
                <RotateCcw className="h-3.5 w-3.5" />
              </button>
              <button
                onClick={() => setAutoRotate(!autoRotate)}
                className={`p-1.5 rounded border transition flex items-center justify-center ${
                  autoRotate 
                    ? 'bg-indigo-650 bg-indigo-600 border-indigo-450 text-white' 
                    : 'bg-white/5 border-white/10 text-white hover:bg-white/15'
                }`}
                title="Toggle continuous Yaw automatic orbit simulation"
              >
                {autoRotate ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
              </button>
            </div>
          </div>

          {/* Interactive Panel controls (Investors can adjust specs, materials, and flight characteristics) */}
          <div className="w-full border-t border-white/10 pt-4 space-y-4">
            
            {/* Control category row 1: Orientation & Zoom */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-xs font-mono">
              <div>
                <label className="text-3xs text-zinc-400 font-bold uppercase tracking-wider block mb-1">Pitch Rotation</label>
                <input
                  type="range"
                  min="-90"
                  max="90"
                  value={pitch}
                  onChange={(e) => setPitch(Number(e.target.value))}
                  className="w-full accent-indigo-500 bg-white/10"
                />
              </div>

              <div>
                <label className="text-3xs text-zinc-400 font-bold uppercase tracking-wider block mb-1">Yaw Rotation</label>
                <input
                  type="range"
                  min="0"
                  max="360"
                  value={yaw}
                  onChange={(e) => setYaw(Number(e.target.value))}
                  disabled={autoRotate}
                  className="w-full accent-indigo-500 bg-white/10 disabled:opacity-40"
                />
              </div>

              <div>
                <label className="text-3xs text-zinc-400 font-bold uppercase tracking-wider block mb-1">Scale / Zoom</label>
                <input
                  type="range"
                  min="50"
                  max="180"
                  value={scale}
                  onChange={(e) => setScale(Number(e.target.value))}
                  className="w-full accent-indigo-500 bg-white/10"
                />
              </div>

              <div className="flex flex-col justify-end">
                <span className="text-3xs text-zinc-400 font-bold uppercase tracking-wider block mb-1">Chassis Material Finish</span>
                <div className="grid grid-cols-4 gap-1">
                  {(['carbon', 'gold', 'inframatic', 'titanium'] as const).map((mat) => (
                    <button
                      key={mat}
                      onClick={() => setChassisMaterial(mat)}
                      className={`text-[8px] p-1 font-bold uppercase rounded border truncate transition-all text-center ${
                        chassisMaterial === mat 
                          ? 'bg-white border-white text-slate-900' 
                          : 'bg-white/5 border-white/10 text-zinc-300 hover:bg-white/10'
                      }`}
                      title={`${mat} finish material preset`}
                    >
                      {mat}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Control category row 2: Dynamic simulation actuators */}
            <div className="flex flex-wrap items-center justify-between gap-4 border-t border-white/5 pt-3 text-xs bg-white/2 p-2.5 rounded-lg">
              
              <div className="flex items-center gap-3">
                <span className="text-[10px] uppercase font-bold text-indigo-400 tracking-wider">Presenters Control Pad:</span>
                
                {/* Rotor Slider */}
                <div className="flex items-center gap-2">
                  <span className="text-[9px] text-zinc-300">Rotor thrust speed:</span>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={rotorSpeed}
                    onChange={(e) => setRotorSpeed(Number(e.target.value))}
                    className="w-20 accent-cyan-400 bg-white/10"
                  />
                  <span className="text-[10px] text-cyan-300 font-bold w-7 text-right">{rotorSpeed}%</span>
                </div>
              </div>

              <div className="flex items-center gap-3">
                {/* LiDAR Toggle */}
                <button
                  onClick={() => setLidarSweepActive(!lidarSweepActive)}
                  className={`px-2 py-1 rounded text-[10px] font-bold border transition ${
                    lidarSweepActive 
                      ? 'bg-cyan-600 border-cyan-450 text-white' 
                      : 'bg-white/5 border-white/10 text-zinc-400'
                  }`}
                >
                  LiDAR Sweep: {lidarSweepActive ? 'ON' : 'OFF'}
                </button>

                {/* Laser Toggle */}
                <button
                  onClick={() => setLaserActive(!laserActive)}
                  className={`px-2 py-1 rounded text-[10px] font-bold border transition ${
                    laserActive 
                      ? 'bg-rose-600 border-rose-450 text-white' 
                      : 'bg-white/5 border-white/10 text-zinc-400'
                  }`}
                >
                  Precision Laser: {laserActive ? 'ON' : 'OFF'}
                </button>
              </div>

            </div>

          </div>
        </div>

        {/* Right Aspect Details Card */}
        <div className="rounded-xl border border-slate-200 bg-white p-6 lg:col-span-5 shadow-sm flex flex-col justify-between" id="blueprint-specs-card">
          
          {/* Content adaptive depending on view mode */}
          {viewMode === 'blueprint' ? (
            <div className="space-y-4">
              {/* Component Descriptor Header */}
              <div className="border-b border-slate-200 pb-4 space-y-1.5">
                <div className="flex items-center gap-1.5">
                  <span className="inline-flex items-center rounded bg-indigo-50 px-2 py-0.5 text-3xs font-bold text-indigo-750 font-mono">
                    {selectedComp.subsystem}
                  </span>
                </div>
                <h3 className="text-base font-extrabold text-slate-900 leading-tight">
                  {selectedComp.name}
                </h3>
                <p className="text-xs text-slate-500 font-medium select-all">Sourcing code reference: <code className="bg-slate-50 px-1 py-0.5 text-3xs font-bold text-indigo-600">{selectedComp.sourcingPart}</code></p>
              </div>

              {/* Core Technical Metric parameters splits */}
              <div className="divide-y divide-slate-100 overflow-y-auto max-h-[310px] pr-2 space-y-3.5 text-xs font-semibold text-slate-755">
                
                {/* Hotspots Quick Selection Pill list bar and instructions */}
                <div className="space-y-1 pt-1">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">Choose module to view logic connections</span>
                  <div className="grid grid-cols-4 gap-1 pt-1.5">
                    {BLUEPRINT_COMPONENTS.map((comp) => {
                      const IsSelected = selectedComp.id === comp.id;
                      return (
                        <button
                          key={comp.id}
                          onClick={() => setSelectedComp(comp)}
                          className={`px-1.5 py-1 rounded text-[9px] font-extrabold uppercase truncate tracking-wider transition border ${
                            IsSelected
                              ? 'bg-indigo-600 border-indigo-500 text-white'
                              : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                          }`}
                        >
                          {comp.id}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Mechanical Clearances */}
                <div className="pt-3 space-y-1">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1">
                    <Maximize2 className="h-3 w-3 text-slate-500" /> Physical Dimension / Footprint
                  </span>
                  <p className="text-slate-800 text-xs font-medium leading-relaxed pl-3 border-l-2 border-slate-300">
                    {selectedComp.mechanicalSpecs}
                  </p>
                </div>

                {/* Electrical Input & Voltage Limits */}
                <div className="pt-3 space-y-1">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1">
                    <Zap className="h-3 w-3 text-amber-500" /> Power / Electrical Draw
                  </span>
                  <p className="text-slate-800 text-xs font-medium leading-relaxed pl-3 border-l-2 border-slate-300">
                    {selectedComp.electricalSpecs}
                  </p>
                </div>

                {/* Logic Bus Communication protocols */}
                <div className="pt-3 space-y-1">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1">
                    <Info className="h-3 w-3 text-slate-500" /> interface bus configuration
                  </span>
                  <p className="text-slate-800 text-xs font-medium leading-relaxed pl-3 border-l-2 border-slate-300">
                    {selectedComp.interfaces}
                  </p>
                </div>

                {/* Micro pinout connection definitions */}
                <div className="pt-3 space-y-1">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1">
                    <Radio className="h-3 w-3 text-indigo-500" /> Micro pin configuration list
                  </span>
                  <ul className="list-disc pl-6 space-y-1 text-slate-700 font-mono text-[10px] leading-relaxed">
                    {selectedComp.pinouts.map((p, idx) => (
                      <li key={idx} className="select-all">{p}</li>
                    ))}
                  </ul>
                </div>

                {/* Firmware APIs bindings */}
                <div className="pt-3 space-y-1">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1">
                    <Cpu className="h-3 w-3 text-slate-500" /> Device SDK integrations
                  </span>
                  <p className="text-slate-800 text-xs font-medium leading-relaxed pl-3 border-l-2 border-slate-300">
                    {selectedComp.firmwareAPI}
                  </p>
                </div>

              </div>
            </div>
          ) : (
              // INSIGHTFUL INVESTOR PRESENTATION NOTES VIEW
              <div className="space-y-4">
                <div className="border-b border-slate-200 pb-3">
                  <h3 className="text-sm font-bold text-slate-900 tracking-wide uppercase">
                    Investor Assessment deck
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">UAV drone prototype capability audit highlights.</p>
                </div>

                {/* Hotspots Quick Selection for Showcase */}
                <div className="space-y-1">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">Select physical unit to showcase</span>
                  <div className="grid grid-cols-4 gap-1 pt-1.5">
                    {BLUEPRINT_COMPONENTS.map((comp) => {
                      const IsSelected = selectedComp.id === comp.id;
                      return (
                        <button
                          key={comp.id}
                          onClick={() => setSelectedComp(comp)}
                          className={`px-1.5 py-1 rounded text-[9px] font-extrabold uppercase truncate tracking-wider transition border ${
                            IsSelected
                              ? 'bg-cyan-600 border-cyan-500 text-white shadow-sm font-black'
                              : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                          }`}
                        >
                          {comp.id}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Dynamic highlighted component description */}
                <div className="p-3.5 bg-cyan-50/20 border border-cyan-100/50 rounded-lg space-y-1.5 animate-fade-in" key={selectedComp.id}>
                  <div className="flex justify-between items-center">
                    <span className="text-[9px] font-extrabold text-cyan-600 uppercase tracking-wider font-mono">Showcasing Component</span>
                    <span className="text-[9px] font-bold text-slate-400 font-mono">Part Ref: {selectedComp.sourcingPart}</span>
                  </div>
                  <h4 className="text-xs font-black text-slate-900 uppercase tracking-wide">
                    {selectedComp.name}
                  </h4>
                  <p className="text-slate-600 leading-relaxed font-semibold text-xs">
                    {selectedComp.id === 'frame' && "Toray T700 dry carbon body with integrated ducted guards ensures absolute crash-resilience in tight aisle spaces, avoiding costly hardware downtime."}
                    {selectedComp.id === 'coprocessor' && "Local edge intelligence executing deep learning neural networks. Runs real-time sensor fusion and neural verification loops without latency."}
                    {selectedComp.id === 'rfid' && "ThingMagic RFID payload reads inventory in bulk from up to 4m, enabling rapid audits without direct line-of-sight constraints."}
                    {selectedComp.id === 'camera' && "Intel RealSense active stereo camera outputs millions of depth points, enabling 3D navigation and exact vertical shelf leveling."}
                    {selectedComp.id === 'lidar' && "DToF LiDAR range finder maps coordinates at 4500Hz, enabling high-fidelity SLAM localization inside GPS-denied environments."}
                    {selectedComp.id === 'propulsion' && "Synchronized brushless motors running DSHOT1200 flight protocols provide microsecond thrust reactions for ultra-stable hovering."}
                    {selectedComp.id === 'screws' && "Assorted titanium alloy M3 hardware secures all flight-critical components, eliminating galvanic corrosion while shaving 24g off total airframe weight."}
                    {selectedComp.id === 'plastics' && "Static-dissipative PETG protective canopy seals the motherboard stack against warehouse dust, featuring optimized air vents for passive cooling."}
                  </p>
                </div>

                {/* Investor Quick pitching facts */}
                <div className="space-y-4 text-xs">
                  
                  {/* Fact 1 */}
                  <div className="p-3.5 bg-slate-50/70 border border-slate-100 rounded-lg space-y-1">
                    <span className="font-extrabold text-slate-900 block flex items-center gap-1 text-[11px] uppercase tracking-wider">
                      ★ proprietary OCR OCR scan engine
                    </span>
                    <p className="text-slate-600 leading-relaxed font-semibold">
                      The Intel RealSense spatial cameras feed real-time depth measurements to the local NVIDIA Orin computing stack, achieving a complete 360° bin mapping in ~2.5 seconds.
                    </p>
                  </div>

                  {/* Fact 2 */}
                  <div className="p-3.5 bg-indigo-50/50 border border-indigo-100/50 rounded-lg space-y-1">
                    <span className="font-extrabold text-indigo-900 block flex items-center gap-1 text-[11px] uppercase tracking-wider">
                      🔋 42-Minute continuous runtime capacity
                    </span>
                    <p className="text-indigo-950 font-medium text-slate-650 text-slate-600 leading-relaxed">
                      Custom BLHeli micro-motors are running on a synchronized 3S aerospace-grade Li-Ion stack structure, providing dual redundancy thrust with full emergency safety parachute landing mechanisms.
                    </p>
                  </div>

                  {/* Fact 3 */}
                  <div className="p-3.5 bg-emerald-50/50 border border-emerald-100/50 rounded-lg space-y-1">
                    <span className="font-extrabold text-emerald-900 block flex items-center gap-1 text-[11px] uppercase tracking-wider">
                      ✓ Instant ERP integration
                    </span>
                    <p className="text-emerald-950 font-medium text-slate-650 text-slate-600 leading-relaxed">
                      Syncs immediately into backoffice platforms like Google Sheets, Microsoft Excel, SAP and Oracle ERP systems via dynamic secure credentials protocols.
                    </p>
                  </div>

                  {/* Fact 4 */}
                  <div className="p-3.5 bg-amber-50/40 border border-amber-100/40 rounded-lg space-y-1">
                    <span className="font-extrabold text-amber-900 block flex items-center gap-1 text-[11px] uppercase tracking-wider">
                      ⚙ Mass Scalability
                    </span>
                    <p className="text-slate-600 leading-relaxed font-medium">
                      Low components tooling constraints allow the total structural assembly and PCB stacks to scale with direct marginal costs under <strong className="text-slate-900">$1,600 / kit</strong>.
                    </p>
                  </div>

                </div>
              </div>
            )}

          {/* Copy module specs buttons */}
          <div className="border-t border-slate-100 pt-4 flex items-center justify-between gap-3">
            <span className="text-3xs text-slate-400 font-bold uppercase tracking-wider flex items-center gap-0.5">
              <CheckSquare className="h-3.5 w-3.5 text-emerald-500 shrink-0" /> Tested standard
            </span>
            {viewMode === 'blueprint' ? (
              <button
                onClick={handleCopySpecCode}
                id="btn-copy-spec-code"
                className="px-3 py-1.5 rounded bg-slate-100 text-slate-700 hover:bg-slate-200 transition text-xs font-bold flex items-center gap-1.5 cursor-pointer"
              >
                <ClipboardCheck className="h-3.5 w-3.5" />
                {copiedCode ? 'Copied Specs!' : 'Copy Module JSON Specs'}
              </button>
            ) : (
              <button
                onClick={handleDownloadSchematics}
                className="px-3 py-1.5 rounded bg-zinc-950 text-white hover:bg-zinc-800 transition text-xs font-bold flex items-center gap-1.5 cursor-pointer"
              >
                <Download className="h-3.5 w-3.5" />
                Download JSON Specs
              </button>
            )}
          </div>

        </div>
      </div>

      {/* Assembly & Compliance Checklist grid */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-4" id="blueprint-checklist">
        <div>
          <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wide flex items-center gap-1.5">
            <Shield className="h-4.5 w-4.5 text-indigo-600" /> Pre-Flight Testing Hardware Verification Guidelines
          </h3>
          <p className="text-xs text-slate-500">Ensure these compliance protocols are signed off before loading drone waypoints:</p>
        </div>

        <div className="grid gap-4 sm:grid-cols-3 text-xs text-slate-700">
          <div className="p-3.5 bg-slate-50 border border-slate-100 rounded-lg space-y-1.5">
            <span className="text-2xs font-bold text-slate-900 block flex items-center gap-1.5 border-b border-slate-200 pb-1">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500"></span> 1. High-Decibel Signal Isolation
            </span>
            <p className="text-slate-500 leading-relaxed">
              Ensure physical proximity between the ThingMagic UHF antennas and the Intel RealSense depth cameras do not cause high impedance loopbacks or signal interference.
            </p>
          </div>

          <div className="p-3.5 bg-slate-50 border border-slate-100 rounded-lg space-y-1.5">
            <span className="text-2xs font-bold text-slate-900 block flex items-center gap-1.5 border-b border-slate-200 pb-1">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500"></span> 2. Dampened Gimbal Bushings
            </span>
            <p className="text-slate-550 text-slate-500 leading-relaxed">
              Verify the M3 structural isolation dampers reduce standard brushless motor oscillation by at least 85% to ensure active laser scanners maintain high-density point reading paths.
            </p>
          </div>

          <div className="p-3.5 bg-slate-50 border border-slate-100 rounded-lg space-y-1.5">
            <span className="text-2xs font-bold text-slate-900 block flex items-center gap-1.5 border-b border-slate-200 pb-1">
              <span className="h-1.5 w-1.5 rounded-full bg-indigo-500 animate-pulse"></span> 3. Dual Step-Down Regulators
            </span>
            <p className="text-slate-500 leading-relaxed">
              The NVIDIA Jetson Orin Nano requires stable 15W allocation during full TensorRT processes; separate this power network from the main motor power to prevent abrupt voltage drops.
            </p>
          </div>
        </div>
      </div>

    </div>
  );
}
