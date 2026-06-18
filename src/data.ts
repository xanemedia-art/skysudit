import { DroneSpec, HardwareCostItem, OperationalCostItem, StockItem } from './types';

export const INITIAL_DRONE_SPECS: DroneSpec[] = [
  {
    id: 's1',
    name: 'Onboard Processor',
    category: 'Onboard Processing',
    value: 'NVIDIA Jetson Orin Nano (8GB)',
    sourcedFrom: 'NVIDIA Distributors ($199)',
    importance: 'Critical',
    notes: 'Executes real-time sensor fusion, collision avoidance, and neural network label verification.'
  },
  {
    id: 's2',
    name: 'Barcode Laser Engine',
    category: 'Scanning Payload',
    value: 'Newland EM3087 Decoded OEM Module',
    sourcedFrom: 'Newland Auto-ID OEM Sourcing ($120)',
    importance: 'Critical',
    notes: 'Omnidirectional high-density 1D/2D scanning capable of scanning moving targets in dim light.'
  },
  {
    id: 's3',
    name: 'UHF RFID RFID Module',
    category: 'Scanning Payload',
    value: 'ThingMagic M6e UHF RFID (4-Port)',
    sourcedFrom: 'JADAK / ThingMagic ($350)',
    importance: 'High',
    notes: 'Handles batch tag detection at distance (up to 4m) for quick audits without precise barcodes.'
  },
  {
    id: 's4',
    name: 'Stereo Depth Camera / IMU',
    category: 'Computer Vision',
    value: 'Intel RealSense D435i',
    sourcedFrom: 'Intel Robotics Developer Kits ($299)',
    importance: 'Critical',
    notes: 'Provides 3D spatial mapping and RGB-D image feeds to verify target item height & coordinates.'
  },
  {
    id: 's5',
    name: 'Collision Avoidance LiDAR',
    category: 'Sensors / Flight',
    value: 'LDROBOT LD19 DToF LiDAR (12m)',
    sourcedFrom: 'Shenzhen LDROBOT Co. ($149)',
    importance: 'High',
    notes: 'Completes 360-degree range finding for real-time indoor localization (SLAM).'
  },
  {
    id: 's6',
    name: 'Core Indoor Drone Frame',
    category: 'Drone Hardware',
    value: 'Quadcopter Frame with Prop Guards',
    sourcedFrom: 'Hextronik / Custom Mould ($1,400)',
    importance: 'Critical',
    notes: 'Carbon-fiber airframe, integrated high-voltage LED indicators and collision resilient bumpers.'
  },
  {
    id: 's7',
    name: 'Contact & Wireless Charging Dock',
    category: 'Stationing',
    value: 'Skycharge Autonomous Charging Pad',
    sourcedFrom: 'Skycharge B2B Enterprise ($2,200)',
    importance: 'High',
    notes: 'Sealed ground pad that engages automatically when the drone lands between flight logs.'
  },
  {
    id: 's8',
    name: 'M3 Titanium Fasteners Stack',
    category: 'Drone Hardware',
    value: 'M3 hex titanium alloy screws & spacers',
    sourcedFrom: 'Industrial Fastener Supply ($25)',
    importance: 'Medium',
    notes: 'Secures flight controller stacks, motors, camera mount brackets, and guards.'
  },
  {
    id: 's9',
    name: 'PETG Plastic 3D Enclosures',
    category: 'Drone Hardware',
    value: '3D printed impact-resistant PETG / Nylon shell',
    sourcedFrom: 'Xane Media FabLab ($45)',
    importance: 'High',
    notes: 'Protects Jetson processor core, LiDAR tower, and shields electrical buses from dust.'
  }
];

export const INITIAL_HARDWARE_COSTS: HardwareCostItem[] = [
  {
    id: 'h1',
    component: 'Autonomous Drone Carbon Airframe',
    specifications: '380mm carbon drone body, high efficiency brushless motors, ESC modules & prop guards',
    quantity: 1,
    unitCost: 1400,
    notes: 'Enables safe close-proximity rack navigation inside narrow aisles.'
  },
  {
    id: 'h2',
    component: 'NVIDIA Jetson Orin Nano Developer Kit',
    specifications: '8GB RAM, 40 TOPS AI performance, custom thermal assembly & heatsink',
    quantity: 1,
    unitCost: 199,
    notes: 'Primary onboard intelligence for local mapping.'
  },
  {
    id: 'h3',
    component: 'Intel RealSense D435i Depth Camera',
    specifications: 'Active Stereo depth tracking, wide field of view, built-in Bosch IMU sensor',
    quantity: 1,
    unitCost: 299,
    notes: 'Essential for flight collision feedback.'
  },
  {
    id: 'h4',
    component: 'Solid-State DToF LiDAR Scanner',
    specifications: '12m sensing radius, ultra-high accuracy distance scanning at 4500Hz sample rate',
    quantity: 1,
    unitCost: 149,
    notes: 'Assists SLAM algorithms to operate without GPS.'
  },
  {
    id: 'h5',
    component: 'Barcode & UHF RFID Multi-Module Block',
    specifications: 'Dual RFID multiplexer and omnidirectional barcode laser reader payload',
    quantity: 1,
    unitCost: 470,
    notes: 'Aggregated reader bundle custom mounted on adjustable stabilizer.'
  },
  {
    id: 'h6',
    component: 'Automation-Ready Charging Dock Station',
    specifications: 'Skycharge contactless terminal with auto magnetic docking grid and status LEDs',
    quantity: 1,
    unitCost: 2200,
    notes: 'Positioned in the warehouse corner for self-parking.'
  },
  {
    id: 'h7',
    component: 'Smart Swappable 6S LiPo Batteries',
    specifications: '8200mAh 22.2V LiPo batteries with state-of-charge tracking protocols',
    quantity: 3,
    unitCost: 150,
    notes: 'Rotating pool allows 24/7 scanning cycle capability.'
  },
  {
    id: 'h8',
    component: 'M3 Hex Titanium Fasteners Stack',
    specifications: 'High-tensile corrosion-resistant titanium screws, nuts, and standoffs',
    quantity: 1,
    unitCost: 25,
    notes: 'Assembles frame structural plates and holds sensors in place.'
  },
  {
    id: 'h9',
    component: 'PETG Plastic 3D Enclosures & Brackets',
    specifications: 'Custom 3D printed protective casing and mounts in PETG / Nylon',
    quantity: 1,
    unitCost: 45,
    notes: 'Weather-seals the processor unit and mounts scanner payload.'
  }
];

export const INITIAL_OPERATIONAL_COSTS: OperationalCostItem[] = [
  {
    id: 'o1',
    category: 'Software Sync Support',
    description: 'Enterprise WMS/SAP/Oracle Inventory API Integration License',
    frequency: 'Monthly',
    amount: 120,
    notes: 'Allows real-time inventory updates and discrepancies logging.'
  },
  {
    id: 'o2',
    category: 'SLAM Navigation Licenses',
    description: 'Autonomous Waypoint & Warehouse Mapping SLAM Engine Subscription',
    frequency: 'Annual',
    amount: 850,
    notes: 'Maintains digital twin of the racks and obstacles.'
  },
  {
    id: 'o3',
    category: 'Maintenance SLA',
    description: 'Annual Drone Frame Maintenance, Propeller Swap, & Battery SLA',
    frequency: 'Annual',
    amount: 900,
    notes: 'Enterprise replacement warranty covers up to 12 scheduled component replacements.'
  },
  {
    id: 'o4',
    category: 'Software Cloud Hosting',
    description: 'Auditing Analytics Dashboard Hosting, Storage, & Data Reporting Hub',
    frequency: 'Monthly',
    amount: 45,
    notes: 'Backs up PDF logs, spreadsheet histories, and visual inspection media.'
  },
  {
    id: 'o5',
    category: 'Warehouse Setup',
    description: 'Initial Onsite Room Layout 3D Multi-Map Scaffolding & Setup',
    frequency: 'One-Time',
    amount: 1500,
    notes: 'Professional field setup to calibrate waypoints and sensor tolerances.'
  },
  {
    id: 'o6',
    category: 'Electricity Utility',
    description: 'Continuous Automated Dock Station Charge Cost',
    frequency: 'Monthly',
    amount: 18,
    notes: 'Power usage estimation for daily multi-cycle flights.'
  }
];

export const INITIAL_STOCK_ITEMS: StockItem[] = [
  {
    id: 'st-01',
    rackId: 'Aisle A',
    shelfId: 'Level 1',
    binLocation: 'A-01-01',
    barcode: 'SPK-98210',
    productName: 'Heavy Duty Copper Brackets (Bulk)',
    qtyInWMS: 45,
    qtyScanned: 45,
    status: 'Match'
  },
  {
    id: 'st-02',
    rackId: 'Aisle A',
    shelfId: 'Level 2',
    binLocation: 'A-02-01',
    barcode: 'SPK-98211',
    productName: 'Pneumatic Actuator Tubes XR',
    qtyInWMS: 30,
    qtyScanned: 26,
    status: 'Discrepancy'
  },
  {
    id: 'st-03',
    rackId: 'Aisle A',
    shelfId: 'Level 3',
    binLocation: 'A-03-01',
    barcode: 'SPK-98212',
    productName: 'Stainless Steel Flanges 4-inch',
    qtyInWMS: 15,
    qtyScanned: 15,
    status: 'Match'
  },
  {
    id: 'st-04',
    rackId: 'Aisle B',
    shelfId: 'Level 1',
    binLocation: 'B-01-01',
    barcode: 'SPK-98213',
    productName: 'Brushless DC Servos 24V-40W',
    qtyInWMS: 12,
    qtyScanned: 0,
    status: 'Missing'
  },
  {
    id: 'st-05',
    rackId: 'Aisle B',
    shelfId: 'Level 2',
    binLocation: 'B-02-01',
    barcode: 'SPK-98214',
    productName: 'Fiberglass Isolator Sleeves',
    qtyInWMS: 85,
    qtyScanned: 85,
    status: 'Match'
  },
  {
    id: 'st-06',
    rackId: 'Aisle B',
    shelfId: 'Level 3',
    binLocation: 'B-03-01',
    barcode: 'SPK-98215',
    productName: 'Reinforced Nylon Spacing Clips',
    qtyInWMS: 120,
    qtyScanned: 120,
    status: 'Match'
  },
  {
    id: 'st-07',
    rackId: 'Aisle C',
    shelfId: 'Level 1',
    binLocation: 'C-01-01',
    barcode: 'SPK-98216',
    productName: 'Industrial Sealant Cartridges XL',
    qtyInWMS: 50,
    qtyScanned: 58,
    status: 'Excess'
  },
  {
    id: 'st-08',
    rackId: 'Aisle C',
    shelfId: 'Level 2',
    binLocation: 'C-02-01',
    barcode: 'SPK-98217',
    productName: 'Neodymium Round Magnet Bundles',
    qtyInWMS: 10,
    qtyScanned: 10,
    status: 'Match'
  },
  {
    id: 'st-09',
    rackId: 'Aisle C',
    shelfId: 'Level 3',
    binLocation: 'C-03-01',
    barcode: 'SPK-98218',
    productName: 'Modular Rack Polypropylene Bins',
    qtyInWMS: 75,
    qtyScanned: 75,
    status: 'Match'
  }
];
