// ==================== Application State ====================
const AppState = {
    rooms: [],
    currentRoom: null,
    theme: 'dark',
    selectedObject: null,
    history: [],
    historyIndex: -1,
    maxHistory: 50,
    gridSnap: true,
    brightness: 1.0,
    placementMode: false,
    placingFurniture: null,
    cameraMode: 'orbit'
};

// ==================== Three.js Scene ====================
let scene, camera, renderer, controls, raycaster, mouse;
let roomGroup, furnitureGroup, wallsGroup, lightsGroup;
let floorMesh, wallMeshes = [];
let gridHelper;
let clock;

// ==================== Furniture Definitions with 3D Models ====================
const FurnitureLibrary = {
    sofas: [
        {
            id: 'sofa_3_seater',
            name: 'Modern Sofa',
            width: 2.2, height: 0.9, depth: 0.9,
            category: 'sofas',
            color: '#8B7355',
            type: 'sofa',
            model: 'createSofa'
        },
        {
            id: 'sofa_loveseat',
            name: 'Loveseat',
            width: 1.6, height: 0.9, depth: 0.9,
            category: 'sofas',
            color: '#5D5D5D',
            type: 'sofa',
            model: 'createSofaSmall'
        },
        {
            id: 'sofa_sectional',
            name: 'Sectional Sofa',
            width: 2.8, height: 0.9, depth: 1.5,
            category: 'sofas',
            color: '#A0522D',
            type: 'sofa',
            model: 'createSofaSectional'
        }
    ],
    beds: [
        {
            id: 'bed_double',
            name: 'Queen Bed',
            width: 1.6, height: 0.5, depth: 2.0,
            category: 'beds',
            color: '#8B7355',
            type: 'bed',
            model: 'createBed'
        },
        {
            id: 'bed_single',
            name: 'Single Bed',
            width: 1.0, height: 0.5, depth: 2.0,
            category: 'beds',
            color: '#5D5D5D',
            type: 'bed',
            model: 'createBedSmall'
        },
        {
            id: 'bed_bunk',
            name: 'Bunk Bed',
            width: 1.2, height: 1.8, depth: 2.0,
            category: 'beds',
            color: '#A0522D',
            type: 'bed',
            model: 'createBunkBed'
        }
    ],
    chairs: [
        {
            id: 'chair_dining',
            name: 'Dining Chair',
            width: 0.5, height: 0.9, depth: 0.5,
            category: 'chairs',
            color: '#8B4513',
            type: 'chair',
            model: 'createDiningChair'
        },
        {
            id: 'chair_arm',
            name: 'Armchair',
            width: 0.8, height: 0.9, depth: 0.8,
            category: 'chairs',
            color: '#5D5D5D',
            type: 'chair',
            model: 'createArmchair'
        },
        {
            id: 'chair_office',
            name: 'Office Chair',
            width: 0.6, height: 1.0, depth: 0.6,
            category: 'chairs',
            color: '#2F4F4F',
            type: 'chair',
            model: 'createOfficeChair'
        }
    ],
    tables: [
        {
            id: 'table_coffee',
            name: 'Coffee Table',
            width: 1.2, height: 0.4, depth: 0.6,
            category: 'tables',
            color: '#8B4513',
            type: 'table',
            model: 'createCoffeeTable'
        },
        {
            id: 'table_dining',
            name: 'Dining Table',
            width: 1.8, height: 0.75, depth: 0.9,
            category: 'tables',
            color: '#A0522D',
            type: 'table',
            model: 'createDiningTable'
        },
        {
            id: 'table_side',
            name: 'Side Table',
            width: 0.5, height: 0.6, depth: 0.5,
            category: 'tables',
            color: '#8B4513',
            type: 'table',
            model: 'createSideTable'
        }
    ],
    desks: [
        {
            id: 'desk_office',
            name: 'Office Desk',
            width: 1.4, height: 0.75, depth: 0.7,
            category: 'desks',
            color: '#8B4513',
            type: 'desk',
            model: 'createDesk'
        },
        {
            id: 'desk_standing',
            name: 'Standing Desk',
            width: 1.2, height: 1.1, depth: 0.7,
            category: 'desks',
            color: '#5D5D5D',
            type: 'desk',
            model: 'createStandingDesk'
        }
    ],
    storage: [
        {
            id: 'wardrobe',
            name: 'Wardrobe',
            width: 1.2, height: 2.0, depth: 0.6,
            category: 'storage',
            color: '#8B7355',
            type: 'storage',
            model: 'createWardrobe'
        },
        {
            id: 'shelf',
            name: 'Bookshelf',
            width: 0.8, height: 1.8, depth: 0.3,
            category: 'storage',
            color: '#A0522D',
            type: 'storage',
            model: 'createBookshelf'
        },
        {
            id: 'cabinet',
            name: 'Cabinet',
            width: 0.8, height: 1.2, depth: 0.5,
            category: 'storage',
            color: '#8B7355',
            type: 'storage',
            model: 'createCabinet'
        }
    ],
    lighting: [
        {
            id: 'lamp_floor',
            name: 'Floor Lamp',
            width: 0.3, height: 1.6, depth: 0.3,
            category: 'lighting',
            color: '#FFD700',
            type: 'lighting',
            model: 'createFloorLamp'
        },
        {
            id: 'lamp_table',
            name: 'Table Lamp',
            width: 0.25, height: 0.5, depth: 0.25,
            category: 'lighting',
            color: '#FFD700',
            type: 'lighting',
            model: 'createTableLamp'
        },
        {
            id: 'lamp_desk',
            name: 'Desk Lamp',
            width: 0.2, height: 0.4, depth: 0.2,
            category: 'lighting',
            color: '#FFD700',
            type: 'lighting',
            model: 'createDeskLamp'
        }
    ],
    decor: [
        {
            id: 'plant',
            name: 'Potted Plant',
            width: 0.4, height: 0.8, depth: 0.4,
            category: 'decor',
            color: '#228B22',
            type: 'decor',
            model: 'createPlant'
        },
        {
            id: 'rug',
            name: 'Area Rug',
            width: 2.0, height: 0.02, depth: 1.5,
            category: 'decor',
            color: '#DC143C',
            type: 'decor',
            model: 'createRug'
        },
        {
            id: 'mirror',
            name: 'Wall Mirror',
            width: 0.8, height: 1.2, depth: 0.05,
            category: 'decor',
            color: '#C0C0C0',
            type: 'decor',
            model: 'createMirror'
        }
    ],
    windows: [
        {
            id: 'window_standard',
            name: 'Standard Window',
            width: 1.5, height: 1.5, depth: 0.1,
            category: 'windows',
            color: '#87CEEB',
            type: 'window',
            model: 'createWindow'
        },
        {
            id: 'window_large',
            name: 'Large Window',
            width: 2.0, height: 2.0, depth: 0.1,
            category: 'windows',
            color: '#87CEEB',
            type: 'window',
            model: 'createWindowLarge'
        }
    ],
    doors: [
        {
            id: 'door_standard',
            name: 'Standard Door',
            width: 0.9, height: 2.1, depth: 0.1,
            category: 'doors',
            color: '#8B4513',
            type: 'door',
            model: 'createDoor'
        },
        {
            id: 'door_glass',
            name: 'Glass Door',
            width: 0.9, height: 2.1, depth: 0.1,
            category: 'doors',
            color: '#87CEEB',
            type: 'door',
            model: 'createGlassDoor'
        }
    ]
};

// ==================== Room Size Presets ====================
const RoomSizes = {
    small: { width: 6, length: 5, height: 3 },
    medium: { width: 8, length: 6, height: 3.2 },
    large: { width: 10, length: 8, height: 3.5 }
};

// ==================== Floor Materials ====================
const FloorMaterials = [
    { id: 'wood_oak', name: 'Oak Wood', color: '#D2B48C', texture: 'wood' },
    { id: 'wood_walnut', name: 'Walnut Wood', color: '#8B4513', texture: 'wood' },
    { id: 'tile_white', name: 'White Tile', color: '#FFFFFF', texture: 'tile' },
    { id: 'tile_grey', name: 'Grey Tile', color: '#A9A9A9', texture: 'tile' },
    { id: 'carpet_beige', name: 'Beige Carpet', color: '#F5DEB3', texture: 'carpet' },
    { id: 'carpet_grey', name: 'Grey Carpet', color: '#D3D3D3', texture: 'carpet' }
];

// ==================== Wall Colors ====================
const WallColors = [
    '#FFFFFF', '#F5F5F5', '#FAFAFA', '#F0F0F0', '#FFFAF0', '#FFF8DC',
    '#F5DEB3', '#FFE4C4', '#E6E6FA', '#FFF0F5', '#DCDCDC', '#D3D3D3',
    '#FFB6C1', '#87CEEB', '#98FB98', '#FFDAB9'
];

// ==================== Layout Presets ====================
const LayoutPresets = {
    living: [
        { furnitureId: 'sofa_3_seater', x: 2, z: 2, rotation: 0 },
        { furnitureId: 'table_coffee', x: 2.5, z: 3, rotation: 0 },
        { furnitureId: 'chair_arm', x: 1.5, z: 4, rotation: 180 },
        { furnitureId: 'lamp_floor', x: 4.5, z: 2, rotation: 0 },
        { furnitureId: 'rug', x: 2.5, z: 2.5, rotation: 0 },
        { furnitureId: 'plant', x: 5.5, z: 4.5, rotation: 0 }
    ],
    bedroom: [
        { furnitureId: 'bed_double', x: 2, z: 1.5, rotation: 0 },
        { furnitureId: 'table_side', x: 0.5, z: 1, rotation: 0 },
        { furnitureId: 'wardrobe', x: 5, z: 0.5, rotation: 90 },
        { furnitureId: 'lamp_floor', x: 1, z: 3.5, rotation: 0 },
        { furnitureId: 'rug', x: 2.5, z: 3.5, rotation: 0 }
    ],
    gaming: [
        { furnitureId: 'desk_office', x: 2, z: 1, rotation: 0 },
        { furnitureId: 'chair_office', x: 2, z: 1.8, rotation: 180 },
        { furnitureId: 'shelf', x: 0.5, z: 0.5, rotation: 90 },
        { furnitureId: 'lamp_desk', x: 2.5, z: 1, rotation: 0 },
        { furnitureId: 'chair_dining', x: 4, z: 3, rotation: 0 }
    ],
    studio: [
        { furnitureId: 'bed_single', x: 1.5, z: 1.5, rotation: 0 },
        { furnitureId: 'desk_standing', x: 4, z: 1, rotation: 0 },
        { furnitureId: 'chair_office', x: 4, z: 1.8, rotation: 180 },
        { furnitureId: 'sofa_loveseat', x: 2, z: 4, rotation: 0 },
        { furnitureId: 'table_coffee', x: 2, z: 3.5, rotation: 0 }
    ]
};

// ==================== Three.js Initialization ====================
function initThree() {
    // Scene
    scene = new THREE.Scene();
    scene.background = new THREE.Color(0x1a1a1a);
    scene.fog = new THREE.Fog(0x1a1a1a, 10, 30);
    
    // Camera
    camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.1, 100);
    camera.position.set(0, 5, 8);
    camera.lookAt(0, 0, 0);
    
    // Renderer
    renderer = new THREE.WebGLRenderer({ canvas: document.getElementById('room-canvas'), antialias: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.outputEncoding = THREE.sRGBEncoding;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.0;
    
    // Controls
    controls = new THREE.OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;
    controls.maxPolarAngle = Math.PI / 2.2;
    controls.minDistance = 3;
    controls.maxDistance = 20;
    controls.target.set(0, 0, 0);
    
    // Raycaster
    raycaster = new THREE.Raycaster();
    mouse = new THREE.Vector2();
    
    // Groups
    roomGroup = new THREE.Group();
    furnitureGroup = new THREE.Group();
    wallsGroup = new THREE.Group();
    lightsGroup = new THREE.Group();
    
    scene.add(roomGroup);
    scene.add(furnitureGroup);
    scene.add(wallsGroup);
    scene.add(lightsGroup);
    
    // Lighting
    setupLighting();
    
    // Clock for animations
    clock = new THREE.Clock();
    
    // Resize handler
    window.addEventListener('resize', onWindowResize);
    
    // Animation loop
    animate();
}

function setupLighting() {
    // Ambient light
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.4);
    lightsGroup.add(ambientLight);
    
    // Main directional light (sun)
    const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
    directionalLight.position.set(5, 10, 5);
    directionalLight.castShadow = true;
    directionalLight.shadow.mapSize.width = 2048;
    directionalLight.shadow.mapSize.height = 2048;
    directionalLight.shadow.camera.near = 0.5;
    directionalLight.shadow.camera.far = 50;
    lightsGroup.add(directionalLight);
    
    // Point light for warm interior lighting
    const pointLight = new THREE.PointLight(0xffd700, 0.5, 10);
    pointLight.position.set(0, 2.5, 0);
    lightsGroup.add(pointLight);
    
    // Store references for brightness adjustment
    lightsGroup.userData.ambient = ambientLight;
    lightsGroup.userData.directional = directionalLight;
    lightsGroup.userData.point = pointLight;
}

function onWindowResize() {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
}

function animate() {
    requestAnimationFrame(animate);
    const delta = clock.getDelta();
    controls.update();
    renderer.render(scene, camera);
}

// ==================== Room Creation ====================
function createRoom3D(roomData) {
    // Clear existing room
    roomGroup.clear();
    furnitureGroup.clear();
    wallsGroup.clear();
    
    const width = roomData.width || 8;
    const length = roomData.length || 6;
    const height = roomData.height || 3.2;
    const floorMaterial = roomData.floorMaterial || 'wood_oak';
    const wallColor = roomData.wallColor || '#FFFFFF';
    
    // Create floor
    createFloor(width, length, floorMaterial);
    
    // Create walls (2 walls for cutaway view)
    createWalls(width, length, height, wallColor);
    
    // Create ceiling (optional, semi-transparent)
    createCeiling(width, length, height, wallColor);
    
    // Create grid helper
    createGridHelper(width, length);
    
    // Add furniture if exists
    if (roomData.objects && roomData.objects.length > 0) {
        roomData.objects.forEach(obj => {
            addFurnitureToScene(obj);
        });
    }
    
    // Position camera
    camera.position.set(width / 2, height + 2, length + 3);
    camera.lookAt(width / 2, 0, length / 2);
    controls.target.set(width / 2, 0, length / 2);
}

function createFloor(width, length, materialId) {
    const geometry = new THREE.PlaneGeometry(width, length);
    const material = getFloorMaterial(materialId);
    const floor = new THREE.Mesh(geometry, material);
    
    floor.rotation.x = -Math.PI / 2;
    floor.position.set(width / 2, 0, length / 2);
    floor.receiveShadow = true;
    floor.name = 'floor';
    
    roomGroup.add(floor);
    floorMesh = floor;
}

function getFloorMaterial(materialId) {
    const material = FloorMaterials.find(m => m.id === materialId) || FloorMaterials[0];
    
    // Create procedural textures
    let texture;
    if (material.texture === 'wood') {
        texture = createWoodTexture(material.color);
    } else if (material.texture === 'tile') {
        texture = createTileTexture(material.color);
    } else {
        texture = createCarpetTexture(material.color);
    }
    
    return new THREE.MeshStandardMaterial({
        map: texture,
        roughness: 0.8,
        metalness: 0.0
    });
}

function createWoodTexture(baseColor) {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext('2d');
    
    // Base color
    ctx.fillStyle = baseColor;
    ctx.fillRect(0, 0, 512, 512);
    
    // Wood grain lines
    for (let i = 0; i < 50; i++) {
        const y = Math.random() * 512;
        const opacity = Math.random() * 0.3 + 0.1;
        ctx.strokeStyle = `rgba(0,0,0,${opacity})`;
        ctx.lineWidth = Math.random() * 2 + 0.5;
        ctx.beginPath();
        ctx.moveTo(0, y);
        for (let x = 0; x <= 512; x += 10) {
            ctx.lineTo(x, y + Math.sin(x * 0.02 + i) * 3);
        }
        ctx.stroke();
    }
    
    // Planks
    for (let i = 0; i < 8; i++) {
        const y = i * 64;
        ctx.strokeStyle = 'rgba(0,0,0,0.2)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(512, y);
        ctx.stroke();
    }
    
    const texture = new THREE.CanvasTexture(canvas);
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.RepeatWrapping;
    texture.repeat.set(2, 2);
    return texture;
}

function createTileTexture(baseColor) {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext('2d');
    
    // Base color
    ctx.fillStyle = baseColor;
    ctx.fillRect(0, 0, 256, 256);
    
    // Tile grid
    const tileSize = 64;
    ctx.strokeStyle = 'rgba(0,0,0,0.1)';
    ctx.lineWidth = 2;
    for (let i = 0; i <= 256; i += tileSize) {
        ctx.beginPath();
        ctx.moveTo(i, 0);
        ctx.lineTo(i, 256);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(0, i);
        ctx.lineTo(256, i);
        ctx.stroke();
    }
    
    // Tile variations
    for (let x = 0; x < 4; x++) {
        for (let y = 0; y < 4; y++) {
            const shade = Math.random() * 20 - 10;
            ctx.fillStyle = `rgba(${shade > 0 ? 255 : 0},${shade > 0 ? 255 : 0},${shade > 0 ? 255 : 0},0.05)`;
            ctx.fillRect(x * tileSize, y * tileSize, tileSize, tileSize);
        }
    }
    
    const texture = new THREE.CanvasTexture(canvas);
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.RepeatWrapping;
    texture.repeat.set(4, 4);
    return texture;
}

function createCarpetTexture(baseColor) {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext('2d');
    
    // Base color
    ctx.fillStyle = baseColor;
    ctx.fillRect(0, 0, 256, 256);
    
    // Noise pattern
    for (let i = 0; i < 5000; i++) {
        const x = Math.random() * 256;
        const y = Math.random() * 256;
        const shade = Math.random() * 30 - 15;
        ctx.fillStyle = `rgba(${shade > 0 ? 255 : 0},${shade > 0 ? 255 : 0},${shade > 0 ? 255 : 0},0.1)`;
        ctx.fillRect(x, y, 2, 2);
    }
    
    const texture = new THREE.CanvasTexture(canvas);
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.RepeatWrapping;
    texture.repeat.set(3, 3);
    return texture;
}

function createWalls(width, length, height, color) {
    const wallMaterial = new THREE.MeshStandardMaterial({
        color: new THREE.Color(color),
        roughness: 0.9,
        metalness: 0.0
    });
    
    // Back wall
    const backWall = new THREE.Mesh(
        new THREE.PlaneGeometry(width, height),
        wallMaterial
    );
    backWall.position.set(width / 2, height / 2, 0);
    backWall.receiveShadow = true;
    wallsGroup.add(backWall);
    wallMeshes.push(backWall);
    
    // Left wall
    const leftWall = new THREE.Mesh(
        new THREE.PlaneGeometry(length, height),
        wallMaterial
    );
    leftWall.rotation.y = Math.PI / 2;
    leftWall.position.set(0, height / 2, length / 2);
    leftWall.receiveShadow = true;
    wallsGroup.add(leftWall);
    wallMeshes.push(leftWall);
    
    // Add baseboards
    createBaseboards(width, length, height, color);
}

function createBaseboards(width, length, height, color) {
    const baseboardMaterial = new THREE.MeshStandardMaterial({
        color: new THREE.Color(0xFFFFFF),
        roughness: 0.7,
        metalness: 0.0
    });
    
    // Back wall baseboard
    const backBaseboard = new THREE.Mesh(
        new THREE.BoxGeometry(width, 0.1, 0.05),
        baseboardMaterial
    );
    backBaseboard.position.set(width / 2, 0.05, 0.025);
    wallsGroup.add(backBaseboard);
    
    // Left wall baseboard
    const leftBaseboard = new THREE.Mesh(
        new THREE.BoxGeometry(0.05, 0.1, length),
        baseboardMaterial
    );
    leftBaseboard.position.set(0.025, 0.05, length / 2);
    wallsGroup.add(leftBaseboard);
}

function createCeiling(width, length, height, color) {
    const ceilingMaterial = new THREE.MeshStandardMaterial({
        color: new THREE.Color(color),
        roughness: 0.9,
        metalness: 0.0,
        transparent: true,
        opacity: 0.3
    });
    
    const ceiling = new THREE.Mesh(
        new THREE.PlaneGeometry(width, length),
        ceilingMaterial
    );
    
    ceiling.rotation.x = Math.PI / 2;
    ceiling.position.set(width / 2, height, length / 2);
    wallsGroup.add(ceiling);
}

function createGridHelper(width, length) {
    const gridSize = Math.max(width, length);
    const divisions = Math.floor(gridSize / 0.5);
    
    gridHelper = new THREE.GridHelper(gridSize, divisions, 0x444444, 0x222222);
    gridHelper.position.set(width / 2, 0.01, length / 2);
    gridHelper.visible = AppState.gridSnap;
    
    roomGroup.add(gridHelper);
}

// ==================== Furniture Models ====================
function createSofa(color = '#8B7355') {
    const group = new THREE.Group();
    const material = new THREE.MeshStandardMaterial({ color: new THREE.Color(color), roughness: 0.8 });
    const cushionMaterial = new THREE.MeshStandardMaterial({ color: new THREE.Color(0x6D6D6D), roughness: 0.9 });
    
    // Base
    const base = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.4, 0.9), material);
    base.position.y = 0.2;
    base.castShadow = true;
    base.receiveShadow = true;
    group.add(base);
    
    // Backrest
    const backrest = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.6, 0.2), material);
    backrest.position.set(0, 0.7, -0.35);
    backrest.castShadow = true;
    group.add(backrest);
    
    // Armrests
    const armrestLeft = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.5, 0.9), material);
    armrestLeft.position.set(-1.05, 0.5, 0);
    armrestLeft.castShadow = true;
    group.add(armrestLeft);
    
    const armrestRight = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.5, 0.9), material);
    armrestRight.position.set(1.05, 0.5, 0);
    armrestRight.castShadow = true;
    group.add(armrestRight);
    
    // Cushions
    const cushion1 = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.15, 0.7), cushionMaterial);
    cushion1.position.set(-0.5, 0.5, 0.1);
    cushion1.castShadow = true;
    group.add(cushion1);
    
    const cushion2 = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.15, 0.7), cushionMaterial);
    cushion2.position.set(0.5, 0.5, 0.1);
    cushion2.castShadow = true;
    group.add(cushion2);
    
    // Legs
    const legMaterial = new THREE.MeshStandardMaterial({ color: 0x4A4A4A, roughness: 0.6 });
    const legPositions = [
        [-1, 0.05, -0.35], [1, 0.05, -0.35],
        [-1, 0.05, 0.35], [1, 0.05, 0.35]
    ];
    
    legPositions.forEach(pos => {
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.1), legMaterial);
        leg.position.set(pos[0], pos[1], pos[2]);
        group.add(leg);
    });
    
    return group;
}

function createSofaSmall(color = '#5D5D5D') {
    const group = createSofa(color);
    group.scale.set(0.75, 1, 1);
    return group;
}

function createSofaSectional(color = '#A0522D') {
    const group = new THREE.Group();
    const material = new THREE.MeshStandardMaterial({ color: new THREE.Color(color), roughness: 0.8 });
    
    // Main sofa
    const mainSofa = createSofa(color);
    group.add(mainSofa);
    
    // Sectional extension
    const extension = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.4, 0.9), material);
    extension.position.set(1.8, 0.2, 0.3);
    extension.castShadow = true;
    group.add(extension);
    
    const extensionBack = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.6, 0.2), material);
    extensionBack.position.set(1.8, 0.7, -0.15);
    extensionBack.castShadow = true;
    group.add(extensionBack);
    
    return group;
}

function createBed(color = '#8B7355') {
    const group = new THREE.Group();
    const frameMaterial = new THREE.MeshStandardMaterial({ color: new THREE.Color(color), roughness: 0.7 });
    const mattressMaterial = new THREE.MeshStandardMaterial({ color: 0xFFFFFF, roughness: 0.9 });
    const blanketMaterial = new THREE.MeshStandardMaterial({ color: 0x4169E1, roughness: 0.9 });
    const pillowMaterial = new THREE.MeshStandardMaterial({ color: 0xF5F5F5, roughness: 0.95 });
    
    // Frame
    const frame = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.3, 2.0), frameMaterial);
    frame.position.y = 0.15;
    frame.castShadow = true;
    frame.receiveShadow = true;
    group.add(frame);
    
    // Headboard
    const headboard = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.8, 0.1), frameMaterial);
    headboard.position.set(0, 0.4, -1.0);
    headboard.castShadow = true;
    group.add(headboard);
    
    // Mattress
    const mattress = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.2, 1.9), mattressMaterial);
    mattress.position.y = 0.4;
    mattress.castShadow = true;
    group.add(mattress);
    
    // Blanket
    const blanket = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.05, 1.0), blanketMaterial);
    blanket.position.set(0, 0.5, 0.4);
    blanket.castShadow = true;
    group.add(blanket);
    
    // Pillows
    const pillow1 = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.1, 0.4), pillowMaterial);
    pillow1.position.set(-0.35, 0.55, -0.6);
    pillow1.castShadow = true;
    group.add(pillow1);
    
    const pillow2 = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.1, 0.4), pillowMaterial);
    pillow2.position.set(0.35, 0.55, -0.6);
    pillow2.castShadow = true;
    group.add(pillow2);
    
    // Legs
    const legMaterial = new THREE.MeshStandardMaterial({ color: 0x4A4A4A, roughness: 0.6 });
    const legPositions = [
        [-0.7, 0.05, -0.9], [0.7, 0.05, -0.9],
        [-0.7, 0.05, 0.9], [0.7, 0.05, 0.9]
    ];
    
    legPositions.forEach(pos => {
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.1), legMaterial);
        leg.position.set(pos[0], pos[1], pos[2]);
        group.add(leg);
    });
    
    return group;
}

function createBedSmall(color = '#5D5D5D') {
    const group = createBed(color);
    group.scale.set(0.65, 1, 1);
    return group;
}

function createBunkBed(color = '#A0522D') {
    const group = new THREE.Group();
    const frameMaterial = new THREE.MeshStandardMaterial({ color: new THREE.Color(color), roughness: 0.7 });
    const mattressMaterial = new THREE.MeshStandardMaterial({ color: 0xFFFFFF, roughness: 0.9 });
    
    // Posts
    const postGeometry = new THREE.CylinderGeometry(0.05, 0.05, 1.8);
    const postPositions = [
        [-0.55, 0.9, -0.95], [0.55, 0.9, -0.95],
        [-0.55, 0.9, 0.95], [0.55, 0.9, 0.95]
    ];
    
    postPositions.forEach(pos => {
        const post = new THREE.Mesh(postGeometry, frameMaterial);
        post.position.set(pos[0], pos[1], pos[2]);
        post.castShadow = true;
        group.add(post);
    });
    
    // Bottom bed
    const bottomFrame = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.2, 2.0), frameMaterial);
    bottomFrame.position.y = 0.2;
    bottomFrame.castShadow = true;
    group.add(bottomFrame);
    
    const bottomMattress = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.15, 1.9), mattressMaterial);
    bottomMattress.position.y = 0.35;
    bottomMattress.castShadow = true;
    group.add(bottomMattress);
    
    // Top bed
    const topFrame = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.2, 2.0), frameMaterial);
    topFrame.position.y = 1.2;
    topFrame.castShadow = true;
    group.add(topFrame);
    
    const topMattress = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.15, 1.9), mattressMaterial);
    topMattress.position.y = 1.35;
    topMattress.castShadow = true;
    group.add(topMattress);
    
    // Ladder
    const ladderMaterial = new THREE.MeshStandardMaterial({ color: 0x8B4513, roughness: 0.7 });
    const ladder = new THREE.Mesh(new THREE.BoxGeometry(0.4, 1.8, 0.05), ladderMaterial);
    ladder.position.set(0.7, 0.9, 0);
    ladder.castShadow = true;
    group.add(ladder);
    
    return group;
}

function createDiningChair(color = '#8B4513') {
    const group = new THREE.Group();
    const material = new THREE.MeshStandardMaterial({ color: new THREE.Color(color), roughness: 0.7 });
    const seatMaterial = new THREE.MeshStandardMaterial({ color: 0xC0C0C0, roughness: 0.6 });
    
    // Seat
    const seat = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.05, 0.45), material);
    seat.position.y = 0.45;
    seat.castShadow = true;
    seat.receiveShadow = true;
    group.add(seat);
    
    // Backrest
    const backrest = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.5, 0.05), material);
    backrest.position.set(0, 0.75, -0.2);
    backrest.castShadow = true;
    group.add(backrest);
    
    // Legs
    const legGeometry = new THREE.CylinderGeometry(0.025, 0.025, 0.45);
    const legPositions = [
        [-0.18, 0.225, -0.18], [0.18, 0.225, -0.18],
        [-0.18, 0.225, 0.18], [0.18, 0.225, 0.18]
    ];
    
    legPositions.forEach(pos => {
        const leg = new THREE.Mesh(legGeometry, material);
        leg.position.set(pos[0], pos[1], pos[2]);
        leg.castShadow = true;
        group.add(leg);
    });
    
    return group;
}

function createArmchair(color = '#5D5D5D') {
    const group = new THREE.Group();
    const material = new THREE.MeshStandardMaterial({ color: new THREE.Color(color), roughness: 0.8 });
    const cushionMaterial = new THREE.MeshStandardMaterial({ color: 0x6D6D6D, roughness: 0.9 });
    
    // Base
    const base = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.4, 0.8), material);
    base.position.y = 0.2;
    base.castShadow = true;
    base.receiveShadow = true;
    group.add(base);
    
    // Backrest
    const backrest = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.5, 0.2), material);
    backrest.position.set(0, 0.65, -0.3);
    backrest.castShadow = true;
    group.add(backrest);
    
    // Armrests
    const armrestLeft = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.3, 0.8), material);
    armrestLeft.position.set(-0.35, 0.45, 0);
    armrestLeft.castShadow = true;
    group.add(armrestLeft);
    
    const armrestRight = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.3, 0.8), material);
    armrestRight.position.set(0.35, 0.45, 0);
    armrestRight.castShadow = true;
    group.add(armrestRight);
    
    // Cushion
    const cushion = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.1, 0.6), cushionMaterial);
    cushion.position.y = 0.45;
    cushion.castShadow = true;
    group.add(cushion);
    
    // Legs
    const legMaterial = new THREE.MeshStandardMaterial({ color: 0x4A4A4A, roughness: 0.6 });
    const legGeometry = new THREE.CylinderGeometry(0.03, 0.03, 0.1);
    const legPositions = [
        [-0.3, 0.05, -0.3], [0.3, 0.05, -0.3],
        [-0.3, 0.05, 0.3], [0.3, 0.05, 0.3]
    ];
    
    legPositions.forEach(pos => {
        const leg = new THREE.Mesh(legGeometry, legMaterial);
        leg.position.set(pos[0], pos[1], pos[2]);
        group.add(leg);
    });
    
    return group;
}

function createOfficeChair(color = '#2F4F4F') {
    const group = new THREE.Group();
    const material = new THREE.MeshStandardMaterial({ color: new THREE.Color(color), roughness: 0.7 });
    const metalMaterial = new THREE.MeshStandardMaterial({ color: 0xC0C0C0, roughness: 0.3, metalness: 0.8 });
    
    // Seat
    const seat = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.08, 0.5), material);
    seat.position.y = 0.5;
    seat.castShadow = true;
    seat.receiveShadow = true;
    group.add(seat);
    
    // Backrest
    const backrest = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.6, 0.08), material);
    backrest.position.set(0, 0.85, -0.25);
    backrest.castShadow = true;
    group.add(backrest);
    
    // Armrests
    const armrestLeft = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.2, 0.4), metalMaterial);
    armrestLeft.position.set(-0.28, 0.6, 0);
    group.add(armrestLeft);
    
    const armrestRight = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.2, 0.4), metalMaterial);
    armrestRight.position.set(0.28, 0.6, 0);
    group.add(armrestRight);
    
    // Central pole
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.5), metalMaterial);
    pole.position.y = 0.25;
    group.add(pole);
    
    // Base
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.25, 0.05, 8), metalMaterial);
    base.position.y = 0.025;
    base.castShadow = true;
    group.add(base);
    
    // Wheels
    const wheelGeometry = new THREE.SphereGeometry(0.03, 8, 8);
    for (let i = 0; i < 5; i++) {
        const angle = (i / 5) * Math.PI * 2;
        const wheel = new THREE.Mesh(wheelGeometry, metalMaterial);
        wheel.position.set(Math.cos(angle) * 0.2, 0.03, Math.sin(angle) * 0.2);
        group.add(wheel);
    }
    
    return group;
}

function createCoffeeTable(color = '#8B4513') {
    const group = new THREE.Group();
    const material = new THREE.MeshStandardMaterial({ color: new THREE.Color(color), roughness: 0.7 });
    
    // Top
    const top = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.05, 0.6), material);
    top.position.y = 0.4;
    top.castShadow = true;
    top.receiveShadow = true;
    group.add(top);
    
    // Legs
    const legGeometry = new THREE.BoxGeometry(0.08, 0.4, 0.08);
    const legPositions = [
        [-0.5, 0.2, -0.2], [0.5, 0.2, -0.2],
        [-0.5, 0.2, 0.2], [0.5, 0.2, 0.2]
    ];
    
    legPositions.forEach(pos => {
        const leg = new THREE.Mesh(legGeometry, material);
        leg.position.set(pos[0], pos[1], pos[2]);
        leg.castShadow = true;
        group.add(leg);
    });
    
    return group;
}

function createDiningTable(color = '#A0522D') {
    const group = new THREE.Group();
    const material = new THREE.MeshStandardMaterial({ color: new THREE.Color(color), roughness: 0.7 });
    
    // Top
    const top = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.05, 0.9), material);
    top.position.y = 0.75;
    top.castShadow = true;
    top.receiveShadow = true;
    group.add(top);
    
    // Legs
    const legGeometry = new THREE.BoxGeometry(0.1, 0.75, 0.1);
    const legPositions = [
        [-0.8, 0.375, -0.35], [0.8, 0.375, -0.35],
        [-0.8, 0.375, 0.35], [0.8, 0.375, 0.35]
    ];
    
    legPositions.forEach(pos => {
        const leg = new THREE.Mesh(legGeometry, material);
        leg.position.set(pos[0], pos[1], pos[2]);
        leg.castShadow = true;
        group.add(leg);
    });
    
    return group;
}

function createSideTable(color = '#8B4513') {
    const group = new THREE.Group();
    const material = new THREE.MeshStandardMaterial({ color: new THREE.Color(color), roughness: 0.7 });
    
    // Top
    const top = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.25, 0.05, 16), material);
    top.position.y = 0.6;
    top.castShadow = true;
    top.receiveShadow = true;
    group.add(top);
    
    // Leg
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.6), material);
    leg.position.y = 0.3;
    leg.castShadow = true;
    group.add(leg);
    
    // Base
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.03, 16), material);
    base.position.y = 0.015;
    group.add(base);
    
    return group;
}

function createDesk(color = '#8B4513') {
    const group = new THREE.Group();
    const material = new THREE.MeshStandardMaterial({ color: new THREE.Color(color), roughness: 0.7 });
    
    // Top
    const top = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.05, 0.7), material);
    top.position.y = 0.75;
    top.castShadow = true;
    top.receiveShadow = true;
    group.add(top);
    
    // Legs
    const legGeometry = new THREE.BoxGeometry(0.08, 0.75, 0.08);
    const legPositions = [
        [-0.6, 0.375, -0.25], [0.6, 0.375, -0.25],
        [-0.6, 0.375, 0.25], [0.6, 0.375, 0.25]
    ];
    
    legPositions.forEach(pos => {
        const leg = new THREE.Mesh(legGeometry, material);
        leg.position.set(pos[0], pos[1], pos[2]);
        leg.castShadow = true;
        group.add(leg);
    });
    
    return group;
}

function createStandingDesk(color = '#5D5D5D') {
    const group = new THREE.Group();
    const material = new THREE.MeshStandardMaterial({ color: new THREE.Color(color), roughness: 0.6, metalness: 0.3 });
    
    // Top
    const top = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.05, 0.7), material);
    top.position.y = 1.1;
    top.castShadow = true;
    top.receiveShadow = true;
    group.add(top);
    
    // Legs (adjustable)
    const legGeometry = new THREE.BoxGeometry(0.08, 1.1, 0.08);
    const legPositions = [
        [-0.5, 0.55, -0.25], [0.5, 0.55, -0.25],
        [-0.5, 0.55, 0.25], [0.5, 0.55, 0.25]
    ];
    
    legPositions.forEach(pos => {
        const leg = new THREE.Mesh(legGeometry, material);
        leg.position.set(pos[0], pos[1], pos[2]);
        leg.castShadow = true;
        group.add(leg);
    });
    
    return group;
}

function createWardrobe(color = '#8B7355') {
    const group = new THREE.Group();
    const material = new THREE.MeshStandardMaterial({ color: new THREE.Color(color), roughness: 0.7 });
    const handleMaterial = new THREE.MeshStandardMaterial({ color: 0xC0C0C0, roughness: 0.3, metalness: 0.8 });
    
    // Body
    const body = new THREE.Mesh(new THREE.BoxGeometry(1.2, 2.0, 0.6), material);
    body.position.y = 1.0;
    body.castShadow = true;
    body.receiveShadow = true;
    group.add(body);
    
    // Doors
    const doorGeometry = new THREE.BoxGeometry(0.58, 1.9, 0.02);
    const doorLeft = new THREE.Mesh(doorGeometry, material);
    doorLeft.position.set(-0.29, 1.0, 0.31);
    doorLeft.castShadow = true;
    group.add(doorLeft);
    
    const doorRight = new THREE.Mesh(doorGeometry, material);
    doorRight.position.set(0.29, 1.0, 0.31);
    doorRight.castShadow = true;
    group.add(doorRight);
    
    // Handles
    const handleGeometry = new THREE.CylinderGeometry(0.02, 0.02, 0.1);
    const handleLeft = new THREE.Mesh(handleGeometry, handleMaterial);
    handleLeft.rotation.z = Math.PI / 2;
    handleLeft.position.set(-0.05, 1.0, 0.33);
    group.add(handleLeft);
    
    const handleRight = new THREE.Mesh(handleGeometry, handleMaterial);
    handleRight.rotation.z = Math.PI / 2;
    handleRight.position.set(0.05, 1.0, 0.33);
    group.add(handleRight);
    
    return group;
}

function createBookshelf(color = '#A0522D') {
    const group = new THREE.Group();
    const material = new THREE.MeshStandardMaterial({ color: new THREE.Color(color), roughness: 0.7 });
    
    // Frame
    const frame = new THREE.Mesh(new THREE.BoxGeometry(0.8, 1.8, 0.3), material);
    frame.position.y = 0.9;
    frame.castShadow = true;
    frame.receiveShadow = true;
    group.add(frame);
    
    // Shelves
    const shelfMaterial = new THREE.MeshStandardMaterial({ color: 0x8B4513, roughness: 0.8 });
    for (let i = 0; i < 4; i++) {
        const shelf = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.03, 0.25), shelfMaterial);
        shelf.position.y = 0.3 + i * 0.4;
        shelf.castShadow = true;
        group.add(shelf);
    }
    
    // Books (random colored boxes)
    const bookColors = [0xFF6B6B, 0x4ECDC4, 0x45B7D1, 0xFFA07A, 0x98D8C8, 0xF7DC6F];
    for (let shelf = 0; shelf < 3; shelf++) {
        for (let i = 0; i < 5; i++) {
            const bookMaterial = new THREE.MeshStandardMaterial({
                color: bookColors[Math.floor(Math.random() * bookColors.length)],
                roughness: 0.8
            });
            const book = new THREE.Mesh(
                new THREE.BoxGeometry(0.08, 0.25, 0.2),
                bookMaterial
            );
            book.position.set(-0.3 + i * 0.15, 0.45 + shelf * 0.4, 0);
            book.castShadow = true;
            group.add(book);
        }
    }
    
    return group;
}

function createCabinet(color = '#8B7355') {
    const group = new THREE.Group();
    const material = new THREE.MeshStandardMaterial({ color: new THREE.Color(color), roughness: 0.7 });
    
    // Body
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.8, 1.2, 0.5), material);
    body.position.y = 0.6;
    body.castShadow = true;
    body.receiveShadow = true;
    group.add(body);
    
    // Doors
    const doorGeometry = new THREE.BoxGeometry(0.38, 1.1, 0.02);
    const doorLeft = new THREE.Mesh(doorGeometry, material);
    doorLeft.position.set(-0.19, 0.6, 0.26);
    doorLeft.castShadow = true;
    group.add(doorLeft);
    
    const doorRight = new THREE.Mesh(doorGeometry, material);
    doorRight.position.set(0.19, 0.6, 0.26);
    doorRight.castShadow = true;
    group.add(doorRight);
    
    // Legs
    const legGeometry = new THREE.BoxGeometry(0.05, 0.1, 0.05);
    const legPositions = [
        [-0.35, 0.05, -0.2], [0.35, 0.05, -0.2],
        [-0.35, 0.05, 0.2], [0.35, 0.05, 0.2]
    ];
    
    legPositions.forEach(pos => {
        const leg = new THREE.Mesh(legGeometry, material);
        leg.position.set(pos[0], pos[1], pos[2]);
        group.add(leg);
    });
    
    return group;
}

function createFloorLamp(color = '#FFD700') {
    const group = new THREE.Group();
    const metalMaterial = new THREE.MeshStandardMaterial({ color: 0xC0C0C0, roughness: 0.3, metalness: 0.8 });
    const shadeMaterial = new THREE.MeshStandardMaterial({
        color: new THREE.Color(color),
        roughness: 0.5,
        transparent: true,
        opacity: 0.8,
        emissive: new THREE.Color(color),
        emissiveIntensity: 0.3
    });
    
    // Base
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.2, 0.05, 16), metalMaterial);
    base.position.y = 0.025;
    base.castShadow = true;
    group.add(base);
    
    // Pole
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 1.5), metalMaterial);
    pole.position.y = 0.775;
    pole.castShadow = true;
    group.add(pole);
    
    // Shade
    const shade = new THREE.Mesh(new THREE.ConeGeometry(0.25, 0.4, 16), shadeMaterial);
    shade.position.y = 1.6;
    shade.castShadow = true;
    group.add(shade);
    
    // Light bulb glow
    const bulb = new THREE.Mesh(
        new THREE.SphereGeometry(0.05, 8, 8),
        new THREE.MeshStandardMaterial({
            color: 0xFFFFFF,
            emissive: new THREE.Color(color),
            emissiveIntensity: 2.0
        })
    );
    bulb.position.y = 1.45;
    group.add(bulb);
    
    return group;
}

function createTableLamp(color = '#FFD700') {
    const group = new THREE.Group();
    const baseMaterial = new THREE.MeshStandardMaterial({ color: 0x8B4513, roughness: 0.7 });
    const shadeMaterial = new THREE.MeshStandardMaterial({
        color: new THREE.Color(color),
        roughness: 0.5,
        transparent: true,
        opacity: 0.8,
        emissive: new THREE.Color(color),
        emissiveIntensity: 0.3
    });
    
    // Base
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.15, 0.05, 16), baseMaterial);
    base.position.y = 0.025;
    base.castShadow = true;
    group.add(base);
    
    // Stem
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.3), baseMaterial);
    stem.position.y = 0.2;
    group.add(stem);
    
    // Shade
    const shade = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.1, 0.2, 16), shadeMaterial);
    shade.position.y = 0.4;
    shade.castShadow = true;
    group.add(shade);
    
    // Bulb
    const bulb = new THREE.Mesh(
        new THREE.SphereGeometry(0.03, 8, 8),
        new THREE.MeshStandardMaterial({
            color: 0xFFFFFF,
            emissive: new THREE.Color(color),
            emissiveIntensity: 2.0
        })
    );
    bulb.position.y = 0.35;
    group.add(bulb);
    
    return group;
}

function createDeskLamp(color = '#FFD700') {
    const group = createTableLamp(color);
    group.scale.set(0.8, 0.8, 0.8);
    return group;
}

function createPlant(color = '#228B22') {
    const group = new THREE.Group();
    const potMaterial = new THREE.MeshStandardMaterial({ color: 0x8B4513, roughness: 0.8 });
    const leafMaterial = new THREE.MeshStandardMaterial({ color: new THREE.Color(color), roughness: 0.9 });
    
    // Pot
    const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.12, 0.3, 16), potMaterial);
    pot.position.y = 0.15;
    pot.castShadow = true;
    pot.receiveShadow = true;
    group.add(pot);
    
    // Soil
    const soil = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.02, 16), new THREE.MeshStandardMaterial({ color: 0x4A3728 }));
    soil.position.y = 0.3;
    group.add(soil);
    
    // Leaves (multiple spheres)
    for (let i = 0; i < 5; i++) {
        const angle = (i / 5) * Math.PI * 2;
        const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 8), leafMaterial);
        leaf.position.set(
            Math.cos(angle) * 0.1,
            0.4 + Math.random() * 0.1,
            Math.sin(angle) * 0.1
        );
        leaf.castShadow = true;
        group.add(leaf);
    }
    
    // Main stem
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.3), new THREE.MeshStandardMaterial({ color: 0x228B22 }));
    stem.position.y = 0.45;
    group.add(stem);
    
    // Top leaves
    for (let i = 0; i < 3; i++) {
        const angle = (i / 3) * Math.PI * 2;
        const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 8), leafMaterial);
        leaf.position.set(
            Math.cos(angle) * 0.08,
            0.6 + Math.random() * 0.05,
            Math.sin(angle) * 0.08
        );
        leaf.castShadow = true;
        group.add(leaf);
    }
    
    return group;
}

function createRug(color = '#DC143C') {
    const group = new THREE.Group();
    const material = new THREE.MeshStandardMaterial({ color: new THREE.Color(color), roughness: 0.95 });
    const borderMaterial = new THREE.MeshStandardMaterial({ color: 0xB22222, roughness: 0.95 });
    
    // Main rug
    const rug = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.02, 1.5), material);
    rug.position.y = 0.01;
    rug.receiveShadow = true;
    group.add(rug);
    
    // Border
    const border = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.025, 1.4), borderMaterial);
    border.position.y = 0.012;
    group.add(border);
    
    // Pattern
    const patternMaterial = new THREE.MeshStandardMaterial({ color: 0xFFD700, roughness: 0.95 });
    for (let i = 0; i < 3; i++) {
        const pattern = new THREE.Mesh(new THREE.CircleGeometry(0.15, 16), patternMaterial);
        pattern.rotation.x = -Math.PI / 2;
        pattern.position.set((i - 1) * 0.5, 0.025, 0);
        group.add(pattern);
    }
    
    return group;
}

function createMirror(color = '#C0C0C0') {
    const group = new THREE.Group();
    const frameMaterial = new THREE.MeshStandardMaterial({ color: new THREE.Color(color), roughness: 0.3, metalness: 0.8 });
    const mirrorMaterial = new THREE.MeshStandardMaterial({
        color: 0xFFFFFF,
        roughness: 0.1,
        metalness: 0.9,
        transparent: true,
        opacity: 0.3
    });
    
    // Frame
    const frame = new THREE.Mesh(new THREE.BoxGeometry(0.8, 1.2, 0.05), frameMaterial);
    frame.castShadow = true;
    group.add(frame);
    
    // Mirror surface
    const mirror = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 1.1), mirrorMaterial);
    mirror.position.z = 0.03;
    group.add(mirror);
    
    return group;
}

function createWindow(color = '#87CEEB') {
    const group = new THREE.Group();
    const frameMaterial = new THREE.MeshStandardMaterial({ color: 0xFFFFFF, roughness: 0.6 });
    const glassMaterial = new THREE.MeshStandardMaterial({
        color: new THREE.Color(color),
        roughness: 0.1,
        metalness: 0.2,
        transparent: true,
        opacity: 0.5
    });
    
    // Frame
    const frameTop = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.1, 0.1), frameMaterial);
    frameTop.position.y = 0.75;
    group.add(frameTop);
    
    const frameBottom = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.1, 0.1), frameMaterial);
    frameBottom.position.y = -0.75;
    group.add(frameBottom);
    
    const frameLeft = new THREE.Mesh(new THREE.BoxGeometry(0.1, 1.5, 0.1), frameMaterial);
    frameLeft.position.x = -0.7;
    group.add(frameLeft);
    
    const frameRight = new THREE.Mesh(new THREE.BoxGeometry(0.1, 1.5, 0.1), frameMaterial);
    frameRight.position.x = 0.7;
    group.add(frameRight);
    
    // Center divider
    const divider = new THREE.Mesh(new THREE.BoxGeometry(0.05, 1.5, 0.05), frameMaterial);
    group.add(divider);
    
    // Glass
    const glass = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 1.4), glassMaterial);
    group.add(glass);
    
    return group;
}

function createWindowLarge(color = '#87CEEB') {
    const group = createWindow(color);
    group.scale.set(1.3, 1.3, 1);
    return group;
}

function createDoor(color = '#8B4513') {
    const group = new THREE.Group();
    const material = new THREE.MeshStandardMaterial({ color: new THREE.Color(color), roughness: 0.7 });
    const handleMaterial = new THREE.MeshStandardMaterial({ color: 0xC0C0C0, roughness: 0.3, metalness: 0.8 });
    
    // Door panel
    const door = new THREE.Mesh(new THREE.BoxGeometry(0.9, 2.1, 0.05), material);
    door.position.y = 1.05;
    door.castShadow = true;
    group.add(door);
    
    // Frame
    const frameTop = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.1, 0.08), material);
    frameTop.position.y = 2.15;
    group.add(frameTop);
    
    const frameLeft = new THREE.Mesh(new THREE.BoxGeometry(0.1, 2.1, 0.08), material);
    frameLeft.position.x = -0.5;
    group.add(frameLeft);
    
    const frameRight = new THREE.Mesh(new THREE.BoxGeometry(0.1, 2.1, 0.08), material);
    frameRight.position.x = 0.5;
    group.add(frameRight);
    
    // Handle
    const handle = new THREE.Mesh(new THREE.SphereGeometry(0.03, 8, 8), handleMaterial);
    handle.position.set(0.35, 1.0, 0.05);
    group.add(handle);
    
    return group;
}

function createGlassDoor(color = '#87CEEB') {
    const group = createDoor('#8B4513');
    
    // Add glass panel
    const glassMaterial = new THREE.MeshStandardMaterial({
        color: new THREE.Color(color),
        roughness: 0.1,
        metalness: 0.2,
        transparent: true,
        opacity: 0.4
    });
    
    const glass = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 2.0), glassMaterial);
    glass.position.y = 1.05;
    glass.position.z = 0.03;
    group.add(glass);
    
    return group;
}

// ==================== Furniture Factory ====================
function createFurnitureModel(furnitureId) {
    const furniture = findFurnitureById(furnitureId);
    if (!furniture || !furniture.model) return null;
    
    const modelFunction = window[furniture.model];
    if (typeof modelFunction !== 'function') return null;
    
    const model = modelFunction(furniture.color);
    model.name = furnitureId;
    
    // Store metadata
    model.userData = {
        furnitureId: furnitureId,
        type: furniture.type,
        width: furniture.width,
        height: furniture.height,
        depth: furniture.depth,
        category: furniture.category,
        name: furniture.name
    };
    
    return model;
}

function addFurnitureToScene(objData) {
    const model = createFurnitureModel(objData.furnitureId);
    if (!model) return null;
    
    // Position and rotate
    model.position.set(objData.x, 0, objData.z);
    model.rotation.y = (objData.rotation || 0) * Math.PI / 180;
    
    // Enable shadows
    model.traverse(child => {
        if (child.isMesh) {
            child.castShadow = true;
            child.receiveShadow = true;
        }
    });
    
    // Store object ID
    model.userData.objectId = objData.id;
    model.userData.rotation = objData.rotation || 0;
    
    furnitureGroup.add(model);
    return model;
}

function findFurnitureById(id) {
    for (const category in FurnitureLibrary) {
        const item = FurnitureLibrary[category].find(f => f.id === id);
        if (item) return item;
    }
    return null;
}

// ==================== Interaction System ====================
let isDragging = false;
let draggedObject = null;
let dragOffset = new THREE.Vector3();
let placementPreview = null;

function setupInteraction() {
    const canvas = renderer.domElement;
    
    // Disable OrbitControls when interacting with objects
    controls.enabled = false;
    
    canvas.addEventListener('pointerdown', onPointerDown);
    canvas.addEventListener('pointermove', onPointerMove);
    canvas.addEventListener('pointerup', onPointerUp);
    canvas.addEventListener('pointerleave', onPointerUp);
    
    // Keyboard shortcuts
    document.addEventListener('keydown', onKeyDown);
}

function onPointerDown(event) {
    event.preventDefault();
    
    // Update mouse position
    updateMousePosition(event);
    
    // Raycast
    raycaster.setFromCamera(mouse, camera);
    
    // Check for placement mode
    if (AppState.placementMode && AppState.placingFurniture) {
        // Move preview to position
        const intersects = raycaster.intersectObject(floorMesh);
        if (intersects.length > 0) {
            const point = intersects[0].point;
            if (placementPreview) {
                let x = point.x;
                let z = point.z;
                
                // Apply grid snapping
                if (AppState.gridSnap) {
                    x = Math.round(x * 2) / 2;
                    z = Math.round(z * 2) / 2;
                }
                
                // Clamp to room bounds
                const room = AppState.currentRoom;
                const furniture = findFurnitureById(AppState.placingFurniture);
                if (furniture && room) {
                    x = Math.max(furniture.width / 2, Math.min(room.width - furniture.width / 2, x));
                    z = Math.max(furniture.depth / 2, Math.min(room.length - furniture.depth / 2, z));
                }
                
                placementPreview.position.set(x, 0, z);
            }
        }
        return;
    }
    
    // Check for object selection
    const intersects = raycaster.intersectObjects(furnitureGroup.children, true);
    
    if (intersects.length > 0) {
        // Find the root object (the group with userData)
        let object = intersects[0].object;
        while (object.parent && object.parent !== furnitureGroup) {
            object = object.parent;
        }
        
        if (object.userData && object.userData.objectId) {
            // Select and start dragging
            selectObject(object);
            isDragging = true;
            draggedObject = object;
            
            // Calculate drag offset
            const floorIntersects = raycaster.intersectObject(floorMesh);
            if (floorIntersects.length > 0) {
                const point = floorIntersects[0].point;
                dragOffset.set(
                    object.position.x - point.x,
                    0,
                    object.position.z - point.z
                );
            }
            
            controls.enabled = false;
            return;
        }
    }
    
    // Clicked on floor - deselect
    deselectObject();
    controls.enabled = true;
}

function onPointerMove(event) {
    event.preventDefault();
    
    updateMousePosition(event);
    
    // Update placement preview
    if (AppState.placementMode && placementPreview) {
        raycaster.setFromCamera(mouse, camera);
        const intersects = raycaster.intersectObject(floorMesh);
        if (intersects.length > 0) {
            const point = intersects[0].point;
            let x = point.x;
            let z = point.z;
            
            if (AppState.gridSnap) {
                x = Math.round(x * 2) / 2;
                z = Math.round(z * 2) / 2;
            }
            
            const room = AppState.currentRoom;
            const furniture = findFurnitureById(AppState.placingFurniture);
            if (furniture && room) {
                x = Math.max(furniture.width / 2, Math.min(room.width - furniture.width / 2, x));
                z = Math.max(furniture.depth / 2, Math.min(room.length - furniture.depth / 2, z));
            }
            
            placementPreview.position.set(x, 0, z);
        }
        return;
    }
    
    // Drag object
    if (isDragging && draggedObject) {
        raycaster.setFromCamera(mouse, camera);
        const floorIntersects = raycaster.intersectObject(floorMesh);
        
        if (floorIntersects.length > 0) {
            const point = floorIntersects[0].point;
            let newX = point.x + dragOffset.x;
            let newZ = point.z + dragOffset.z;
            
            // Apply grid snapping
            if (AppState.gridSnap) {
                newX = Math.round(newX * 2) / 2;
                newZ = Math.round(newZ * 2) / 2;
            }
            
            // Clamp to room bounds
            const room = AppState.currentRoom;
            const furniture = findFurnitureById(draggedObject.userData.furnitureId);
            if (furniture && room) {
                const halfWidth = furniture.width / 2;
                const halfDepth = furniture.depth / 2;
                newX = Math.max(halfWidth, Math.min(room.width - halfWidth, newX));
                newZ = Math.max(halfDepth, Math.min(room.length - halfDepth, newZ));
            }
            
            draggedObject.position.set(newX, 0, newZ);
        }
    }
}

function onPointerUp(event) {
    event.preventDefault();
    
    if (isDragging && draggedObject) {
        // Save state after drag
        saveState('move');
        isDragging = false;
        draggedObject = null;
        controls.enabled = true;
    }
}

function onKeyDown(event) {
    if (event.key === 'Escape') {
        if (AppState.placementMode) {
            cancelPlacement();
        } else {
            deselectObject();
        }
    }
    
    if (event.key === 'Delete' || event.key === 'Backspace') {
        if (AppState.selectedObject) {
            deleteSelectedObject();
        }
    }
    
    if (event.ctrlKey || event.metaKey) {
        if (event.key === 'z' && !event.shiftKey) {
            event.preventDefault();
            undo();
        } else if (event.key === 'z' && event.shiftKey) {
            event.preventDefault();
            redo();
        } else if (event.key === 'y') {
            event.preventDefault();
            redo();
        }
    }
}

function updateMousePosition(event) {
    const rect = renderer.domElement.getBoundingClientRect();
    mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
}

// ==================== Object Selection ====================
function selectObject(object) {
    // Deselect previous
    deselectObject();
    
    AppState.selectedObject = object;
    
    // Highlight with emissive
    object.traverse(child => {
        if (child.isMesh && child.material) {
            child.material.emissive = new THREE.Color(0x8b5cf6);
            child.material.emissiveIntensity = 0.2;
        }
    });
    
    // Show selection info
    const infoEl = document.getElementById('selection-info');
    const nameEl = document.getElementById('selected-object-name');
    nameEl.textContent = object.userData.name || 'Object';
    infoEl.classList.remove('hidden');
    
    // Enable controls
    controls.enabled = false;
}

function deselectObject() {
    if (AppState.selectedObject) {
        // Remove highlight
        AppState.selectedObject.traverse(child => {
            if (child.isMesh && child.material) {
                child.material.emissive = new THREE.Color(0x000000);
                child.material.emissiveIntensity = 0;
            }
        });
    }
    
    AppState.selectedObject = null;
    
    // Hide selection info
    document.getElementById('selection-info').classList.add('hidden');
    
    // Enable controls
    controls.enabled = true;
}

// ==================== Furniture Placement ====================
function startPlacement(furnitureId) {
    // Cancel any existing placement
    cancelPlacement();
    
    AppState.placementMode = true;
    AppState.placingFurniture = furnitureId;
    
    // Create preview
    const furniture = findFurnitureById(furnitureId);
    if (furniture) {
        placementPreview = createFurnitureModel(furnitureId);
        if (placementPreview) {
            // Make semi-transparent
            placementPreview.traverse(child => {
                if (child.isMesh && child.material) {
                    child.material.transparent = true;
                    child.material.opacity = 0.5;
                }
            });
            
            // Position at center initially
            const room = AppState.currentRoom;
            if (room) {
                placementPreview.position.set(
                    room.width / 2,
                    0,
                    room.length / 2
                );
            }
            
            furnitureGroup.add(placementPreview);
        }
    }
    
    // Show hint
    document.getElementById('placement-hint').classList.remove('hidden');
    
    // Disable orbit controls
    controls.enabled = false;
}

function confirmPlacement() {
    if (!AppState.placementMode || !placementPreview) return;
    
    // Create actual object
    const newObj = {
        id: Date.now().toString(),
        furnitureId: AppState.placingFurniture,
        x: placementPreview.position.x,
        z: placementPreview.position.z,
        rotation: 0
    };
    
    // Add to room data
    if (!AppState.currentRoom.objects) {
        AppState.currentRoom.objects = [];
    }
    AppState.currentRoom.objects.push(newObj);
    
    // Remove preview and add real object
    furnitureGroup.remove(placementPreview);
    placementPreview = null;
    
    addFurnitureToScene(newObj);
    
    // Save state
    saveState('add');
    
    // Exit placement mode
    AppState.placementMode = false;
    AppState.placingFurniture = null;
    document.getElementById('placement-hint').classList.add('hidden');
    
    // Re-enable controls
    controls.enabled = true;
    
    showToast('Furniture placed');
}

function cancelPlacement() {
    if (placementPreview) {
        furnitureGroup.remove(placementPreview);
        placementPreview = null;
    }
    
    AppState.placementMode = false;
    AppState.placingFurniture = null;
    document.getElementById('placement-hint').classList.add('hidden');
    
    controls.enabled = true;
}

// ==================== Object Operations ====================
function rotateSelectedObject() {
    if (!AppState.selectedObject) return;
    
    const currentRotation = AppState.selectedObject.userData.rotation || 0;
    const newRotation = (currentRotation + 90) % 360;
    
    AppState.selectedObject.rotation.y = newRotation * Math.PI / 180;
    AppState.selectedObject.userData.rotation = newRotation;
    
    // Update room data
    const objData = AppState.currentRoom.objects.find(
        obj => obj.id === AppState.selectedObject.userData.objectId
    );
    if (objData) {
        objData.rotation = newRotation;
    }
    
    saveState('rotate');
    showToast('Rotated');
}

function duplicateSelectedObject() {
    if (!AppState.selectedObject) return;
    
    const selected = AppState.selectedObject;
    const furnitureId = selected.userData.furnitureId;
    
    // Create new object data
    const newObj = {
        id: Date.now().toString(),
        furnitureId: furnitureId,
        x: selected.position.x + 0.5,
        z: selected.position.z + 0.5,
        rotation: selected.userData.rotation || 0
    };
    
    // Clamp to room bounds
    const room = AppState.currentRoom;
    const furniture = findFurnitureById(furnitureId);
    if (furniture && room) {
        newObj.x = Math.max(furniture.width / 2, Math.min(room.width - furniture.width / 2, newObj.x));
        newObj.z = Math.max(furniture.depth / 2, Math.min(room.length - furniture.depth / 2, newObj.z));
    }
    
    // Add to room data
    if (!AppState.currentRoom.objects) {
        AppState.currentRoom.objects = [];
    }
    AppState.currentRoom.objects.push(newObj);
    
    // Add to scene
    const newModel = addFurnitureToScene(newObj);
    if (newModel) {
        selectObject(newModel);
    }
    
    saveState('add');
    showToast('Duplicated');
}

function deleteSelectedObject() {
    if (!AppState.selectedObject) return;
    
    const objectId = AppState.selectedObject.userData.objectId;
    
    // Remove from scene
    furnitureGroup.remove(AppState.selectedObject);
    
    // Remove from room data
    const index = AppState.currentRoom.objects.findIndex(obj => obj.id === objectId);
    if (index > -1) {
        AppState.currentRoom.objects.splice(index, 1);
    }
    
    deselectObject();
    saveState('delete');
    showToast('Deleted');
}

// ==================== Camera Controls ====================
function resetCamera() {
    const room = AppState.currentRoom;
    if (!room) return;
    
    camera.position.set(room.width / 2, room.height + 2, room.length + 3);
    camera.lookAt(room.width / 2, 0, room.length / 2);
    controls.target.set(room.width / 2, 0, room.length / 2);
}

function focusOnObject() {
    if (!AppState.selectedObject) return;
    
    const object = AppState.selectedObject;
    const target = new THREE.Vector3(
        object.position.x,
        object.position.y + 0.5,
        object.position.z
    );
    
    controls.target.copy(target);
    camera.lookAt(target);
}

// ==================== History Management ====================
function saveState(action) {
    if (!AppState.currentRoom) return;
    
    // Remove any future states if we're not at the end
    if (AppState.historyIndex < AppState.history.length - 1) {
        AppState.history = AppState.history.slice(0, AppState.historyIndex + 1);
    }
    
    // Create deep copy of current room state
    const state = JSON.parse(JSON.stringify(AppState.currentRoom));
    state._action = action;
    state._timestamp = Date.now();
    
    AppState.history.push(state);
    
    // Limit history size
    if (AppState.history.length > AppState.maxHistory) {
        AppState.history.shift();
    } else {
        AppState.historyIndex++;
    }
    
    autoSave();
}

function undo() {
    if (AppState.historyIndex > 0) {
        AppState.historyIndex--;
        const state = AppState.history[AppState.historyIndex];
        
        // Update room data
        AppState.currentRoom = JSON.parse(JSON.stringify(state));
        
        // Rebuild scene
        createRoom3D(AppState.currentRoom);
        deselectObject();
        
        autoSave();
        showToast('Undone');
    }
}

function redo() {
    if (AppState.historyIndex < AppState.history.length - 1) {
        AppState.historyIndex++;
        const state = AppState.history[AppState.historyIndex];
        
        // Update room data
        AppState.currentRoom = JSON.parse(JSON.stringify(state));
        
        // Rebuild scene
        createRoom3D(AppState.currentRoom);
        deselectObject();
        
        autoSave();
        showToast('Redone');
    }
}

// ==================== LocalStorage ====================
const STORAGE_KEY = 'roomie_data';
const THEME_KEY = 'roomie_theme';

function saveToStorage() {
    try {
        const data = {
            rooms: AppState.rooms,
            theme: AppState.theme
        };
        localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
        updateSaveStatus('saved');
    } catch (e) {
        console.error('Failed to save to localStorage:', e);
        updateSaveStatus('error');
    }
}

function loadFromStorage() {
    try {
        const data = localStorage.getItem(STORAGE_KEY);
        if (data) {
            const parsed = JSON.parse(data);
            AppState.rooms = parsed.rooms || [];
            AppState.theme = parsed.theme || 'dark';
        }
        
        const theme = localStorage.getItem(THEME_KEY);
        if (theme) {
            AppState.theme = theme;
        }
    } catch (e) {
        console.error('Failed to load from localStorage:', e);
    }
}

function autoSave() {
    updateSaveStatus('saving');
    setTimeout(() => {
        saveToStorage();
    }, 500);
}

function clearAllData() {
    try {
        localStorage.removeItem(STORAGE_KEY);
        localStorage.removeItem(THEME_KEY);
        AppState.rooms = [];
        AppState.currentRoom = null;
        AppState.history = [];
        AppState.historyIndex = -1;
        renderRoomsList();
        showToast('All data cleared');
    } catch (e) {
        console.error('Failed to clear data:', e);
        showToast('Failed to clear data');
    }
}

function updateSaveStatus(status) {
    const statusEl = document.getElementById('save-status');
    statusEl.classList.remove('saving', 'saved', 'error');
    
    if (status === 'saving') {
        statusEl.textContent = 'Saving...';
        statusEl.classList.add('saving');
    } else if (status === 'saved') {
        statusEl.textContent = 'Saved';
        statusEl.classList.add('saved');
    } else if (status === 'error') {
        statusEl.textContent = 'Save failed';
        statusEl.classList.add('error');
    }
    
    // Reset to saved after 2 seconds
    if (status !== 'error') {
        setTimeout(() => {
            statusEl.textContent = 'Saved';
            statusEl.classList.remove('saving', 'error');
            statusEl.classList.add('saved');
        }, 2000);
    }
}

// ==================== UI Functions ====================
let roomToDelete = null;
let roomToRename = null;

function init() {
    loadFromStorage();
    applyTheme();
    renderRoomsList();
    setupEventListeners();
    
    // Initialize Three.js
    initThree();
}

function setupEventListeners() {
    // Theme toggle
    document.getElementById('theme-toggle').addEventListener('click', toggleTheme);
    
    // Create room
    document.getElementById('create-room-btn').addEventListener('click', () => {
        showModal('create-room-modal');
        populateFloorOptionsCreate();
    });
    
    // Create room form
    document.getElementById('create-room-form').addEventListener('submit', handleCreateRoom);
    
    // Modal close buttons
    document.querySelectorAll('.close-btn, .close-sheet-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const modal = e.target.closest('.modal');
            const sheet = e.target.closest('.bottom-sheet');
            if (modal) hideModal(modal.id);
            if (sheet) hideSheet(sheet.id);
        });
    });
    
    // Back button
    document.getElementById('back-btn').addEventListener('click', goBackToHome);
    
    // Settings button
    document.getElementById('settings-btn').addEventListener('click', () => {
        showModal('settings-modal');
        updateSettingsUI();
    });
    
    // Undo/Redo
    document.getElementById('undo-btn').addEventListener('click', undo);
    document.getElementById('redo-btn').addEventListener('click', redo);
    
    // Export
    document.getElementById('export-btn').addEventListener('click', handleExport);
    
    // Save
    document.getElementById('save-btn').addEventListener('click', () => {
        saveToStorage();
        showToast('Room saved');
    });
    
    // Mobile toolbar buttons
    document.getElementById('furniture-btn-mobile').addEventListener('click', () => {
        showSheet('furniture-panel');
        loadFurnitureCategory('sofas');
        setActiveToolbar('furniture-btn-mobile');
    });
    
    document.getElementById('select-btn').addEventListener('click', () => {
        deselectObject();
        setActiveToolbar('select-btn');
    });
    
    document.getElementById('rotate-btn-mobile').addEventListener('click', rotateSelectedObject);
    document.getElementById('duplicate-btn-mobile').addEventListener('click', duplicateSelectedObject);
    document.getElementById('delete-btn-mobile').addEventListener('click', deleteSelectedObject);
    
    document.getElementById('customize-btn-mobile').addEventListener('click', () => {
        showSheet('customize-panel');
        populateCustomizeOptions();
        setActiveToolbar('customize-btn-mobile');
    });
    
    // Category tabs
    document.querySelectorAll('.category-tab').forEach(tab => {
        tab.addEventListener('click', (e) => {
            document.querySelectorAll('.category-tab').forEach(t => t.classList.remove('active'));
            e.target.classList.add('active');
            loadFurnitureCategory(e.target.dataset.category);
        });
    });
    
    // Delete modal
    document.getElementById('cancel-delete-btn').addEventListener('click', () => {
        hideModal('delete-modal');
        roomToDelete = null;
    });
    document.getElementById('confirm-delete-btn').addEventListener('click', confirmDeleteRoom);
    
    // Rename form
    document.getElementById('rename-form').addEventListener('click', handleRenameRoom);
    
    // Settings
    document.querySelectorAll('.theme-option-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            setTheme(e.target.dataset.theme);
        });
    });
    document.getElementById('clear-data-btn').addEventListener('click', () => {
        if (confirm('Are you sure you want to clear all data? This cannot be undone.')) {
            clearAllData();
            hideModal('settings-modal');
        }
    });
    
    // Grid snap toggle
    document.getElementById('grid-snap-toggle').addEventListener('change', (e) => {
        AppState.gridSnap = e.target.checked;
        if (gridHelper) {
            gridHelper.visible = AppState.gridSnap;
        }
    });
    
    // Brightness slider
    document.getElementById('brightness-slider').addEventListener('input', (e) => {
        const value = e.target.value / 100;
        AppState.brightness = value;
        updateLighting();
    });
    
    // Close modals/sheets on backdrop click
    document.querySelectorAll('.modal').forEach(modal => {
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                hideModal(modal.id);
            }
        });
    });
}

function setActiveToolbar(buttonId) {
    document.querySelectorAll('.toolbar-btn').forEach(btn => btn.classList.remove('active'));
    document.getElementById(buttonId).classList.add('active');
}

function handleCreateRoom(e) {
    e.preventDefault();
    
    const name = document.getElementById('room-name').value.trim();
    const size = document.querySelector('input[name="room-size"]:checked').value;
    const layout = document.querySelector('input[name="room-layout"]:checked').value;
    const floorMaterial = document.querySelector('input[name="floor-material"]:checked')?.value || 'wood_oak';
    
    if (!name) return;
    
    const roomSize = RoomSizes[size];
    
    const newRoom = {
        id: Date.now().toString(),
        name: name,
        width: roomSize.width,
        length: roomSize.length,
        height: roomSize.height,
        floorMaterial: floorMaterial,
        wallColor: '#FFFFFF',
        objects: [],
        createdAt: Date.now(),
        updatedAt: Date.now()
    };
    
    // Add layout preset if not blank
    if (layout !== 'blank' && LayoutPresets[layout]) {
        LayoutPresets[layout].forEach(item => {
            newRoom.objects.push({
                id: Date.now().toString() + Math.random(),
                furnitureId: item.furnitureId,
                x: item.x,
                z: item.z,
                rotation: item.rotation
            });
        });
    }
    
    AppState.rooms.push(newRoom);
    saveToStorage();
    
    hideModal('create-room-modal');
    document.getElementById('create-room-form').reset();
    
    openRoom(newRoom.id);
}

function populateFloorOptionsCreate() {
    const container = document.getElementById('floor-options-create');
    container.innerHTML = '';
    
    FloorMaterials.forEach((material, index) => {
        const option = document.createElement('div');
        option.className = 'floor-option';
        option.style.backgroundColor = material.color;
        option.title = material.name;
        
        if (index === 0) option.classList.add('selected');
        
        const radio = document.createElement('input');
        radio.type = 'radio';
        radio.name = 'floor-material';
        radio.value = material.id;
        radio.checked = index === 0;
        radio.style.display = 'none';
        
        option.appendChild(radio);
        
        option.addEventListener('click', () => {
            container.querySelectorAll('.floor-option').forEach(o => o.classList.remove('selected'));
            option.classList.add('selected');
            radio.checked = true;
        });
        
        container.appendChild(option);
    });
}

function openRoom(roomId) {
    const room = AppState.rooms.find(r => r.id === roomId);
    if (!room) return;
    
    AppState.currentRoom = JSON.parse(JSON.stringify(room));
    AppState.history = [JSON.parse(JSON.stringify(room))];
    AppState.historyIndex = 0;
    AppState.selectedObject = null;
    
    document.getElementById('editor-room-name').textContent = room.name;
    updateSaveStatus('saved');
    
    showScreen('editor-screen');
    
    // Create 3D room
    createRoom3D(AppState.currentRoom);
    
    // Setup interaction
    setupInteraction();
    
    // Hide sheets
    hideSheet('furniture-panel');
    hideSheet('customize-panel');
    
    // Show furniture panel by default
    showSheet('furniture-panel');
    loadFurnitureCategory('sofas');
}

function goBackToHome() {
    if (AppState.currentRoom) {
        // Update the room in the list
        const index = AppState.rooms.findIndex(r => r.id === AppState.currentRoom.id);
        if (index > -1) {
            AppState.rooms[index] = JSON.parse(JSON.stringify(AppState.currentRoom));
            AppState.rooms[index].updatedAt = Date.now();
        }
    }
    
    AppState.currentRoom = null;
    AppState.selectedObject = null;
    AppState.history = [];
    AppState.historyIndex = -1;
    AppState.placementMode = false;
    AppState.placingFurniture = null;
    
    if (placementPreview) {
        furnitureGroup.remove(placementPreview);
        placementPreview = null;
    }
    
    deselectObject();
    hideSheet('furniture-panel');
    hideSheet('customize-panel');
    
    showScreen('home-screen');
    renderRoomsList();
    saveToStorage();
}

function renderRoomsList() {
    const container = document.getElementById('rooms-list');
    const emptyState = document.getElementById('empty-state');
    
    container.innerHTML = '';
    
    if (AppState.rooms.length === 0) {
        emptyState.style.display = 'flex';
        return;
    }
    
    emptyState.style.display = 'none';
    
    // Sort by updated date
    const sortedRooms = [...AppState.rooms].sort((a, b) => b.updatedAt - a.updatedAt);
    
    sortedRooms.forEach(room => {
        const card = createRoomCard(room);
        container.appendChild(card);
    });
}

function createRoomCard(room) {
    const card = document.createElement('div');
    card.className = 'room-card';
    
    const preview = document.createElement('div');
    preview.className = 'room-preview';
    
    // Create 3D preview using Three.js
    const canvas = document.createElement('canvas');
    canvas.width = 150;
    canvas.height = 120;
    
    // Render 3D preview
    renderRoomPreview(room, canvas);
    
    preview.appendChild(canvas);
    
    const info = document.createElement('div');
    info.className = 'room-info';
    
    const name = document.createElement('div');
    name.className = 'room-name';
    name.textContent = room.name;
    
    const meta = document.createElement('div');
    meta.className = 'room-meta';
    const date = new Date(room.updatedAt);
    meta.textContent = `Updated ${formatDate(date)}`;
    
    info.appendChild(name);
    info.appendChild(meta);
    
    const actions = document.createElement('div');
    actions.className = 'room-actions';
    
    const openBtn = document.createElement('button');
    openBtn.className = 'room-action-btn';
    openBtn.textContent = 'Open';
    openBtn.addEventListener('click', () => openRoom(room.id));
    
    const renameBtn = document.createElement('button');
    renameBtn.className = 'room-action-btn';
    renameBtn.textContent = 'Rename';
    renameBtn.addEventListener('click', () => showRenameModal(room.id));
    
    const deleteBtn = document.createElement('button');
    deleteBtn.className = 'room-action-btn delete';
    deleteBtn.textContent = 'Delete';
    deleteBtn.addEventListener('click', () => showDeleteModal(room.id));
    
    actions.appendChild(openBtn);
    actions.appendChild(renameBtn);
    actions.appendChild(deleteBtn);
    
    card.appendChild(preview);
    card.appendChild(info);
    card.appendChild(actions);
    
    return card;
}

function renderRoomPreview(room, canvas) {
    // Create temporary scene for preview
    const previewScene = new THREE.Scene();
    previewScene.background = new THREE.Color(0x2d2d2d);
    
    const previewCamera = new THREE.PerspectiveCamera(45, 150 / 120, 0.1, 100);
    previewCamera.position.set(room.width / 2, room.height + 2, room.length + 3);
    previewCamera.lookAt(room.width / 2, 0, room.length / 2);
    
    const previewRenderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true });
    previewRenderer.setSize(150, 120);
    previewRenderer.shadowMap.enabled = true;
    
    // Add lighting
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.4);
    previewScene.add(ambientLight);
    
    const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
    directionalLight.position.set(5, 10, 5);
    directionalLight.castShadow = true;
    previewScene.add(directionalLight);
    
    // Create floor
    const floorGeometry = new THREE.PlaneGeometry(room.width, room.length);
    const floorMaterial = getFloorMaterial(room.floorMaterial || 'wood_oak');
    const floor = new THREE.Mesh(floorGeometry, floorMaterial);
    floor.rotation.x = -Math.PI / 2;
    floor.position.set(room.width / 2, 0, room.length / 2);
    floor.receiveShadow = true;
    previewScene.add(floor);
    
    // Create walls
    const wallMaterial = new THREE.MeshStandardMaterial({
        color: new THREE.Color(room.wallColor || '#FFFFFF'),
        roughness: 0.9
    });
    
    const backWall = new THREE.Mesh(new THREE.PlaneGeometry(room.width, room.height), wallMaterial);
    backWall.position.set(room.width / 2, room.height / 2, 0);
    backWall.receiveShadow = true;
    previewScene.add(backWall);
    
    const leftWall = new THREE.Mesh(new THREE.PlaneGeometry(room.length, room.height), wallMaterial);
    leftWall.rotation.y = Math.PI / 2;
    leftWall.position.set(0, room.height / 2, room.length / 2);
    leftWall.receiveShadow = true;
    previewScene.add(leftWall);
    
    // Add furniture
    if (room.objects && room.objects.length > 0) {
        room.objects.forEach(obj => {
            const model = createFurnitureModel(obj.furnitureId);
            if (model) {
                model.position.set(obj.x, 0, obj.z);
                model.rotation.y = (obj.rotation || 0) * Math.PI / 180;
                model.traverse(child => {
                    if (child.isMesh) {
                        child.castShadow = true;
                        child.receiveShadow = true;
                    }
                });
                previewScene.add(model);
            }
        });
    }
    
    // Render
    previewRenderer.render(previewScene, previewCamera);
    
    // Cleanup
    previewRenderer.dispose();
}

function formatDate(date) {
    const now = new Date();
    const diff = now - date;
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    
    if (days === 0) return 'today';
    if (days === 1) return 'yesterday';
    if (days < 7) return `${days} days ago`;
    return date.toLocaleDateString();
}

function showDeleteModal(roomId) {
    roomToDelete = roomId;
    showModal('delete-modal');
}

function confirmDeleteRoom() {
    if (!roomToDelete) return;
    
    const index = AppState.rooms.findIndex(r => r.id === roomToDelete);
    if (index > -1) {
        AppState.rooms.splice(index, 1);
        saveToStorage();
        renderRoomsList();
        showToast('Room deleted');
    }
    
    hideModal('delete-modal');
    roomToDelete = null;
}

function showRenameModal(roomId) {
    roomToRename = roomId;
    const room = AppState.rooms.find(r => r.id === roomId);
    if (room) {
        document.getElementById('rename-input').value = room.name;
    }
    showModal('rename-modal');
}

function handleRenameRoom(e) {
    e.preventDefault();
    
    if (!roomToRename) return;
    
    const newName = document.getElementById('rename-input').value.trim();
    if (!newName) return;
    
    const room = AppState.rooms.find(r => r.id === roomToRename);
    if (room) {
        room.name = newName;
        room.updatedAt = Date.now();
        saveToStorage();
        renderRoomsList();
        showToast('Room renamed');
    }
    
    hideModal('rename-modal');
    roomToRename = null;
}

function loadFurnitureCategory(category) {
    const grid = document.getElementById('furniture-grid');
    grid.innerHTML = '';
    
    const items = FurnitureLibrary[category] || [];
    
    items.forEach(item => {
        const itemEl = document.createElement('div');
        itemEl.className = 'furniture-item';
        
        const preview = document.createElement('div');
        preview.className = 'furniture-preview';
        
        // Create 3D preview
        const canvas = document.createElement('canvas');
        canvas.width = 60;
        canvas.height = 60;
        
        renderFurniturePreview(item, canvas);
        
        preview.appendChild(canvas);
        
        const name = document.createElement('div');
        name.className = 'furniture-item-name';
        name.textContent = item.name;
        
        itemEl.appendChild(preview);
        itemEl.appendChild(name);
        
        itemEl.addEventListener('click', () => {
            startPlacement(item.id);
            hideSheet('furniture-panel');
        });
        
        grid.appendChild(itemEl);
    });
}

function renderFurniturePreview(item, canvas) {
    // Create temporary scene for preview
    const previewScene = new THREE.Scene();
    previewScene.background = new THREE.Color(0x2d2d2d);
    
    const previewCamera = new THREE.PerspectiveCamera(45, 60 / 60, 0.1, 100);
    previewCamera.position.set(item.width / 2, item.height + 1, item.depth / 2 + 2);
    previewCamera.lookAt(item.width / 2, item.height / 2, item.depth / 2);
    
    const previewRenderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true });
    previewRenderer.setSize(60, 60);
    previewRenderer.shadowMap.enabled = true;
    
    // Add lighting
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.4);
    previewScene.add(ambientLight);
    
    const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
    directionalLight.position.set(2, 5, 3);
    directionalLight.castShadow = true;
    previewScene.add(directionalLight);
    
    // Create model
    const model = createFurnitureModel(item.id);
    if (model) {
        model.traverse(child => {
            if (child.isMesh) {
                child.castShadow = true;
                child.receiveShadow = true;
            }
        });
        previewScene.add(model);
    }
    
    // Render
    previewRenderer.render(previewScene, previewCamera);
    
    // Cleanup
    previewRenderer.dispose();
}

function populateCustomizeOptions() {
    // Floor materials
    const floorOptions = document.getElementById('floor-material-options');
    floorOptions.innerHTML = '';
    
    FloorMaterials.forEach(material => {
        const option = document.createElement('div');
        option.className = 'material-option';
        option.textContent = material.name;
        option.style.backgroundColor = material.color;
        option.style.color = material.color === '#FFFFFF' || material.color === '#F5F5F5' ? '#000' : '#fff';
        
        if (AppState.currentRoom.floorMaterial === material.id) {
            option.classList.add('selected');
        }
        
        option.addEventListener('click', () => {
            AppState.currentRoom.floorMaterial = material.id;
            document.querySelectorAll('#floor-material-options .material-option').forEach(o => o.classList.remove('selected'));
            option.classList.add('selected');
            saveState('customize');
            createRoom3D(AppState.currentRoom);
        });
        
        floorOptions.appendChild(option);
    });
    
    // Wall colors
    const wallOptions = document.getElementById('wall-color-options');
    wallOptions.innerHTML = '';
    
    WallColors.forEach(color => {
        const option = document.createElement('div');
        option.className = 'color-option';
        option.style.backgroundColor = color;
        if (AppState.currentRoom.wallColor === color) {
            option.classList.add('selected');
        }
        option.addEventListener('click', () => {
            AppState.currentRoom.wallColor = color;
            document.querySelectorAll('#wall-color-options .color-option').forEach(o => o.classList.remove('selected'));
            option.classList.add('selected');
            saveState('customize');
            createRoom3D(AppState.currentRoom);
        });
        wallOptions.appendChild(option);
    });
    
    // Set grid snap toggle
    document.getElementById('grid-snap-toggle').checked = AppState.gridSnap;
    
    // Set brightness slider
    document.getElementById('brightness-slider').value = AppState.brightness * 100;
}

function updateLighting() {
    if (!lightsGroup.userData) return;
    
    const brightness = AppState.brightness;
    
    if (lightsGroup.userData.ambient) {
        lightsGroup.userData.ambient.intensity = 0.4 * brightness;
    }
    if (lightsGroup.userData.directional) {
        lightsGroup.userData.directional.intensity = 0.8 * brightness;
    }
    if (lightsGroup.userData.point) {
        lightsGroup.userData.point.intensity = 0.5 * brightness;
    }
}

function handleExport() {
    // Render current view to image
    renderer.render(scene, camera);
    const dataUrl = renderer.domElement.toDataURL('image/png');
    
    const link = document.createElement('a');
    link.download = `${AppState.currentRoom.name.replace(/\s+/g, '_')}_design.png`;
    link.href = dataUrl;
    link.click();
    
    showToast('Image exported');
}

// ==================== Theme Management ====================
function toggleTheme() {
    const newTheme = AppState.theme === 'dark' ? 'light' : 'dark';
    setTheme(newTheme);
}

function setTheme(theme) {
    AppState.theme = theme;
    applyTheme();
    localStorage.setItem(THEME_KEY, theme);
    updateSettingsUI();
    saveToStorage();
}

function applyTheme() {
    document.documentElement.setAttribute('data-theme', AppState.theme);
    document.querySelector('meta[name="theme-color"]').setAttribute('content', 
        AppState.theme === 'dark' ? '#0f0f0f' : '#f5f5f5'
    );
}

function updateSettingsUI() {
    document.querySelectorAll('.theme-option-btn').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.theme === AppState.theme);
    });
}

// ==================== UI Helpers ====================
function showScreen(screenId) {
    document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
    document.getElementById(screenId).classList.add('active');
}

function showModal(modalId) {
    document.getElementById(modalId).classList.add('active');
}

function hideModal(modalId) {
    document.getElementById(modalId).classList.remove('active');
}

function showSheet(sheetId) {
    document.querySelectorAll('.bottom-sheet').forEach(s => s.classList.remove('active'));
    document.getElementById(sheetId).classList.add('active');
}

function hideSheet(sheetId) {
    document.getElementById(sheetId).classList.remove('active');
}

function showToast(message) {
    const toast = document.getElementById('toast');
    toast.textContent = message;
    toast.classList.add('active');
    
    setTimeout(() => {
        toast.classList.remove('active');
    }, 2500);
}

// ==================== Initialize ====================
document.addEventListener('DOMContentLoaded', init);
