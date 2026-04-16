import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls';

interface DramaticaDomain {
  name: string;
  position: [number, number, number];
  children: Array<{
    name: string;
    position: [number, number, number];
  }>;
}

const domains: DramaticaDomain[] = [
  {
    name: 'Universe',
    position: [-1, 1, 1],
    children: [
      { name: 'Past', position: [-1.5, 1.5, 1.5] },
      { name: 'Progress', position: [-0.5, 1.5, 1.5] },
      { name: 'Future', position: [-1.5, 0.5, 1.5] },
      { name: 'Present', position: [-0.5, 0.5, 1.5] }
    ]
  },
  {
    name: 'Physics',
    position: [1, 1, 1],
    children: [
      { name: 'Understanding', position: [1.5, 1.5, 1.5] },
      { name: 'Doing', position: [0.5, 1.5, 1.5] },
      { name: 'Obtaining', position: [1.5, 0.5, 1.5] },
      { name: 'Learning', position: [0.5, 0.5, 1.5] }
    ]
  },
  {
    name: 'Mind',
    position: [-1, -1, 1],
    children: [
      { name: 'Memory', position: [-1.5, -0.5, 1.5] },
      { name: 'Preconscious', position: [-0.5, -0.5, 1.5] },
      { name: 'Subconscious', position: [-1.5, -1.5, 1.5] },
      { name: 'Conscious', position: [-0.5, -1.5, 1.5] }
    ]
  },
  {
    name: 'Psychology',
    position: [1, -1, 1],
    children: [
      { name: 'Conceptualizing', position: [1.5, -0.5, 1.5] },
      { name: 'Being', position: [0.5, -0.5, 1.5] },
      { name: 'Becoming', position: [1.5, -1.5, 1.5] },
      { name: 'Conceiving', position: [0.5, -1.5, 1.5] }
    ]
  }
];

interface DramaticaDomainsChartProps {
  width?: number;
  height?: number;
}

export const DramaticaDomainsChart: React.FC<DramaticaDomainsChartProps> = ({
  width = 800,
  height = 600
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const controlsRef = useRef<OrbitControls | null>(null);

  useEffect(() => {
    if (!containerRef.current) {return;}

    // Initialize scene
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xf0f0f0);
    sceneRef.current = scene;

    // Initialize camera
    const camera = new THREE.PerspectiveCamera(75, width / height, 0.1, 1000);
    camera.position.set(3, 3, 3);
    camera.lookAt(0, 0, 0);
    cameraRef.current = camera;

    // Initialize renderer
    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(window.devicePixelRatio);
    containerRef.current.appendChild(renderer.domElement);
    rendererRef.current = renderer;

    // Add controls
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;
    controlsRef.current = controls;

    // Add ambient light
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.5);
    scene.add(ambientLight);

    // Add directional light
    const directionalLight = new THREE.DirectionalLight(0xffffff, 0.5);
    directionalLight.position.set(5, 5, 5);
    scene.add(directionalLight);

    // Create domains and their connections
    domains.forEach(domain => {
      // Create main domain sphere
      const geometry = new THREE.SphereGeometry(0.1);
      const material = new THREE.MeshPhongMaterial({ color: 0x2563eb });
      const sphere = new THREE.Mesh(geometry, material);
      sphere.position.set(...domain.position);
      scene.add(sphere);

      // Add domain label
      const textSprite = createTextSprite(domain.name);
      textSprite.position.set(
        domain.position[0],
        domain.position[1] + 0.2,
        domain.position[2]
      );
      scene.add(textSprite);

      // Create child nodes and connections
      domain.children.forEach(child => {
        // Child sphere
        const childGeometry = new THREE.SphereGeometry(0.05);
        const childMaterial = new THREE.MeshPhongMaterial({ color: 0x60a5fa });
        const childSphere = new THREE.Mesh(childGeometry, childMaterial);
        childSphere.position.set(...child.position);
        scene.add(childSphere);

        // Child label
        const childTextSprite = createTextSprite(child.name, 24);
        childTextSprite.position.set(
          child.position[0],
          child.position[1] + 0.1,
          child.position[2]
        );
        scene.add(childTextSprite);

        // Connection line
        const points = [
          new THREE.Vector3(...domain.position),
          new THREE.Vector3(...child.position)
        ];
        const lineGeometry = new THREE.BufferGeometry().setFromPoints(points);
        const lineMaterial = new THREE.LineBasicMaterial({ color: 0x94a3b8 });
        const line = new THREE.Line(lineGeometry, lineMaterial);
        scene.add(line);
      });
    });

    // Animation loop
    const animate = () => {
      requestAnimationFrame(animate);
      controls.update();
      renderer.render(scene, camera);
    };
    animate();

    // Cleanup
    return () => {
      if (containerRef.current) {
        containerRef.current.removeChild(renderer.domElement);
      }
      renderer.dispose();
    };
  }, [width, height]);

  // Helper function to create text sprites
  const createTextSprite = (text: string, fontSize: number = 32) => {
    const canvas = document.createElement('canvas');
    const context = canvas.getContext('2d')!;
    canvas.width = 256;
    canvas.height = 128;

    context.font = `${fontSize}px Arial`;
    context.fillStyle = '#000000';
    context.textAlign = 'center';
    context.fillText(text, 128, 64);

    const texture = new THREE.Texture(canvas);
    texture.needsUpdate = true;

    const spriteMaterial = new THREE.SpriteMaterial({ map: texture });
    const sprite = new THREE.Sprite(spriteMaterial);
    sprite.scale.set(0.5, 0.25, 1);

    return sprite;
  };

  return (
    <div 
      ref={containerRef} 
      style={{ 
        width, 
        height,
        borderRadius: '0.5rem',
        overflow: 'hidden'
      }}
    />
  );
}; 