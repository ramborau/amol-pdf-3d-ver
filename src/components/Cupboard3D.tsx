import React, { useRef, useState, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { useStore, Section } from '../store';
import * as THREE from 'three';

const PANEL_THICKNESS = 2; // cm

function generateWoodTexture(baseColor: string, grainColor: string) {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  
  ctx.fillStyle = baseColor;
  ctx.fillRect(0, 0, 512, 512);
  
  ctx.fillStyle = grainColor;
  for (let i = 0; i < 2000; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    const w = Math.random() * 2 + 1;
    const h = Math.random() * 50 + 20;
    ctx.globalAlpha = Math.random() * 0.3;
    ctx.fillRect(x, y, w, h);
  }
  
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

const woodTextures = {
  teak: generateWoodTexture('#d1a779', '#9c6b30'),
  walnut: generateWoodTexture('#5c4033', '#3e2723'),
  oak: generateWoodTexture('#d2b48c', '#a0522d'),
  mahogany: generateWoodTexture('#4a0e0e', '#2a0808'),
  sheesham: generateWoodTexture('#5e2c04', '#3a1800'),
};

const getMaterialProps = (finish: string, color: string, woodPattern: string) => {
  const baseProps = { 
    transparent: false, 
    transmission: 0, 
    opacity: 1, 
    clearcoat: 0, 
    clearcoatRoughness: 0, 
    thickness: 0, 
    ior: 1.5 
  };
  if (finish === 'frosted_glass') {
    return {
      ...baseProps,
      color: new THREE.Color('#ffffff'),
      transmission: 0.9,
      opacity: 1,
      transparent: true,
      roughness: 0.4,
      ior: 1.5,
      thickness: 2,
      metalness: 0,
    };
  } else if (finish === 'glossy') {
    return {
      ...baseProps,
      color: new THREE.Color(color),
      roughness: 0.05,
      metalness: 0.1,
      clearcoat: 1.0,
      clearcoatRoughness: 0.1,
    };
  } else if (finish === 'matte') {
    return {
      ...baseProps,
      color: new THREE.Color(color),
      roughness: 0.9,
      metalness: 0.1,
    };
  } else {
    return {
      ...baseProps,
      color: new THREE.Color(color),
      map: woodTextures[woodPattern as keyof typeof woodTextures] || woodTextures.oak,
      roughness: 0.8,
      metalness: 0.05,
    };
  }
};

interface HandleProps {
  style: string;
  color: string;
  position: [number, number, number];
  rotation?: [number, number, number];
}

function Handle({ style, color, position, rotation = [0, 0, 0] }: HandleProps) {
  if (style === 'hidden') return null;

  const mat = <meshStandardMaterial color={color} metalness={0.9} roughness={0.1} />;

  switch (style) {
    case 'bar':
      return <mesh position={position} rotation={rotation}><cylinderGeometry args={[0.5, 0.5, 15, 16]} />{mat}</mesh>;
    case 'knob':
      return <mesh position={position}><sphereGeometry args={[1.5, 32, 32]} />{mat}</mesh>;
    case 'edge':
      return <mesh position={position}><boxGeometry args={[2, 10, 1]} />{mat}</mesh>;
    case 'ring':
      return <mesh position={position} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[1.5, 0.3, 16, 32]} />{mat}</mesh>;
    case 'cup':
      return <mesh position={position} rotation={[Math.PI / 2, 0, 0]}><sphereGeometry args={[2, 32, 16, 0, Math.PI]} />{mat}</mesh>;
    case 't-bar':
      return (
        <group position={position} rotation={rotation}>
          <mesh position={[0, 0, -1]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.4, 0.4, 2]} />{mat}</mesh>
          <mesh><cylinderGeometry args={[0.4, 0.4, 10]} />{mat}</mesh>
        </group>
      );
    case 'bow':
      return <mesh position={position} rotation={[0, 0, Math.PI / 2]}><torusGeometry args={[3, 0.4, 16, 32, Math.PI]} />{mat}</mesh>;
    case 'recessed':
      return <mesh position={position}><boxGeometry args={[3, 10, 0.5]} /><meshStandardMaterial color="#222" /></mesh>;
    case 'leather-pull':
      return <mesh position={position} rotation={rotation}><boxGeometry args={[1.5, 8, 0.5]} /><meshStandardMaterial color="#8b5a2b" roughness={0.9} /></mesh>;
    case 'modern-curve':
      return <mesh position={position} rotation={rotation}><boxGeometry args={[1.5, 12, 1.5]} />{mat}</mesh>;
    case 'sleek-edge':
      return <mesh position={position} rotation={rotation}><boxGeometry args={[12, 1.5, 1.5]} />{mat}</mesh>;
    case 'pill-bar':
      return <mesh position={position} rotation={rotation}><capsuleGeometry args={[1, 10, 4, 16]} />{mat}</mesh>;
    case 'classic-curve':
      return <mesh position={position} rotation={rotation}><torusGeometry args={[5, 0.6, 16, 32, Math.PI]} />{mat}</mesh>;
    case 'square-bar':
      return <mesh position={position} rotation={rotation}><boxGeometry args={[0.8, 14, 0.8]} />{mat}</mesh>;
    case 'thin-bar':
      return <mesh position={position} rotation={rotation}><cylinderGeometry args={[0.2, 0.2, 16, 16]} />{mat}</mesh>;
    case 'modern-knob':
      return <mesh position={position} rotation={rotation}><cylinderGeometry args={[1.2, 0.8, 2, 32]} />{mat}</mesh>;
    default:
      return null;
  }
}

interface PanelProps {
  position: [number, number, number];
  args: [number, number, number];
  color: string;
  finish: string;
  woodPattern: string;
}

function Panel({ position, args, color, finish, woodPattern }: PanelProps) {
  const materialProps = getMaterialProps(finish, color, woodPattern);

  return (
    <mesh position={position} castShadow receiveShadow>
      <boxGeometry args={args} />
      <meshPhysicalMaterial {...materialProps} />
    </mesh>
  );
}

interface DoorProps {
  position: [number, number, number];
  args: [number, number, number];
  color: string;
  finish: string;
  woodPattern: string;
  side: 'left' | 'right';
  width: number;
  handleStyle: string;
  handleColor: string;
  isOpen: boolean;
  onClick: () => void;
}

function Door({ position, args, color, finish, woodPattern, side, width, handleStyle, handleColor, isOpen, onClick }: DoorProps) {
  const groupRef = useRef<THREE.Group>(null);

  useFrame((state, delta) => {
    if (groupRef.current) {
      const targetRotation = isOpen ? (side === 'left' ? -Math.PI / 2 : Math.PI / 2) : 0;
      groupRef.current.rotation.y = THREE.MathUtils.damp(groupRef.current.rotation.y, targetRotation, 4, delta);
    }
  });

  const hingeX = side === 'left' ? -width / 2 : width / 2;
  const materialProps = getMaterialProps(finish, color, woodPattern);

  return (
    <group position={[position[0] + hingeX, position[1], position[2]]} ref={groupRef}>
      <mesh
        position={[-hingeX, 0, 0]}
        onClick={(e) => {
          e.stopPropagation();
          onClick();
        }}
        castShadow
        receiveShadow
      >
        <boxGeometry args={args} />
        <meshPhysicalMaterial {...materialProps} />
        
        <Handle 
          style={handleStyle} 
          color={handleColor} 
          position={[side === 'left' ? width / 2 - 4 : -width / 2 + 4, 0, PANEL_THICKNESS / 2 + 1]} 
          rotation={[0, 0, 0]} 
        />
      </mesh>
    </group>
  );
}

interface DrawerProps {
  position: [number, number, number];
  args: [number, number, number];
  color: string;
  finish: string;
  woodPattern: string;
  depth: number;
  handleStyle: string;
  handleColor: string;
  interiorColor: string;
  isOpen: boolean;
  onClick: () => void;
}

function Drawer({ position, args, color, finish, woodPattern, depth, handleStyle, handleColor, interiorColor, isOpen, onClick }: DrawerProps) {
  const groupRef = useRef<THREE.Group>(null);

  useFrame((state, delta) => {
    if (groupRef.current) {
      const targetZ = isOpen ? position[2] + depth * 0.8 : position[2];
      groupRef.current.position.z = THREE.MathUtils.damp(groupRef.current.position.z, targetZ, 4, delta);
    }
  });

  const frontArgs: [number, number, number] = [args[0], args[1], PANEL_THICKNESS];
  const materialProps = getMaterialProps(finish, color, woodPattern);
  
  return (
    <group position={position} ref={groupRef}>
      <mesh
        position={[0, 0, depth / 2 - PANEL_THICKNESS / 2]}
        onClick={(e) => {
          e.stopPropagation();
          onClick();
        }}
        castShadow
        receiveShadow
      >
        <boxGeometry args={frontArgs} />
        <meshPhysicalMaterial {...materialProps} />
        
        <Handle 
          style={handleStyle} 
          color={handleColor} 
          position={[0, 0, PANEL_THICKNESS / 2 + 1]} 
          rotation={[0, 0, Math.PI / 2]} 
        />
      </mesh>
      
      {/* Box */}
      <mesh position={[0, -args[1]/2 + PANEL_THICKNESS/2, 0]}>
        <boxGeometry args={[args[0] - 2, PANEL_THICKNESS, depth - 2 * PANEL_THICKNESS]} />
        <meshStandardMaterial color={interiorColor} />
      </mesh>
      <mesh position={[-args[0]/2 + PANEL_THICKNESS/2, 0, 0]}>
        <boxGeometry args={[PANEL_THICKNESS, args[1] - 2, depth - 2 * PANEL_THICKNESS]} />
        <meshStandardMaterial color={interiorColor} />
      </mesh>
      <mesh position={[args[0]/2 - PANEL_THICKNESS/2, 0, 0]}>
        <boxGeometry args={[PANEL_THICKNESS, args[1] - 2, depth - 2 * PANEL_THICKNESS]} />
        <meshStandardMaterial color={interiorColor} />
      </mesh>
      <mesh position={[0, 0, -depth/2 + PANEL_THICKNESS/2]}>
        <boxGeometry args={[args[0] - 2, args[1] - 2, PANEL_THICKNESS]} />
        <meshStandardMaterial color={interiorColor} />
      </mesh>
    </group>
  );
}

export function Cupboard3D() {
  const { 
    width, height, depth, 
    cabinetFinish, doorFinish, drawerFinish, 
    cabinetColor, doorColor, drawerColor, interiorColor, handleColor, 
    cabinetWoodPattern, doorWoodPattern, drawerWoodPattern, handleStyle, 
    sections, openStates, toggleOpen 
  } = useStore();

  const innerWidth = width - PANEL_THICKNESS * 2;
  const innerHeight = height - PANEL_THICKNESS * 2;
  const innerDepth = depth - PANEL_THICKNESS;

  const totalRatio = sections.reduce((sum, s) => sum + s.heightRatio, 0);

  let currentY = innerHeight / 2;

  return (
    <group position={[0, height / 2, 0]}>
      {/* Outer Frame */}
      <Panel position={[-width / 2 + PANEL_THICKNESS / 2, 0, 0]} args={[PANEL_THICKNESS, height, depth]} color={cabinetColor} finish={cabinetFinish} woodPattern={cabinetWoodPattern} />
      <Panel position={[width / 2 - PANEL_THICKNESS / 2, 0, 0]} args={[PANEL_THICKNESS, height, depth]} color={cabinetColor} finish={cabinetFinish} woodPattern={cabinetWoodPattern} />
      <Panel position={[0, height / 2 - PANEL_THICKNESS / 2, 0]} args={[innerWidth, PANEL_THICKNESS, depth]} color={cabinetColor} finish={cabinetFinish} woodPattern={cabinetWoodPattern} />
      <Panel position={[0, -height / 2 + PANEL_THICKNESS / 2, 0]} args={[innerWidth, PANEL_THICKNESS, depth]} color={cabinetColor} finish={cabinetFinish} woodPattern={cabinetWoodPattern} />
      
      {/* Back Panel */}
      <Panel position={[0, 0, -depth / 2 + PANEL_THICKNESS / 2]} args={[innerWidth, innerHeight, PANEL_THICKNESS]} color={cabinetColor} finish={cabinetFinish} woodPattern={cabinetWoodPattern} />

      {/* Inner Linings (Inside side colors) */}
      <mesh position={[-innerWidth / 2 + 0.05, 0, PANEL_THICKNESS / 2]} castShadow receiveShadow>
        <boxGeometry args={[0.1, innerHeight, innerDepth]} />
        <meshStandardMaterial color={interiorColor} />
      </mesh>
      <mesh position={[innerWidth / 2 - 0.05, 0, PANEL_THICKNESS / 2]} castShadow receiveShadow>
        <boxGeometry args={[0.1, innerHeight, innerDepth]} />
        <meshStandardMaterial color={interiorColor} />
      </mesh>
      <mesh position={[0, innerHeight / 2 - 0.05, PANEL_THICKNESS / 2]} castShadow receiveShadow>
        <boxGeometry args={[innerWidth, 0.1, innerDepth]} />
        <meshStandardMaterial color={interiorColor} />
      </mesh>
      <mesh position={[0, -innerHeight / 2 + 0.05, PANEL_THICKNESS / 2]} castShadow receiveShadow>
        <boxGeometry args={[innerWidth, 0.1, innerDepth]} />
        <meshStandardMaterial color={interiorColor} />
      </mesh>
      <mesh position={[0, 0, -depth / 2 + PANEL_THICKNESS + 0.05]} castShadow receiveShadow>
        <boxGeometry args={[innerWidth, innerHeight, 0.1]} />
        <meshStandardMaterial color={interiorColor} />
      </mesh>

      {/* Sections */}
      {sections.map((section, index) => {
        const sectionHeight = innerHeight * (section.heightRatio / totalRatio);
        const sectionCenterY = currentY - sectionHeight / 2;
        const isLast = index === sections.length - 1;
        const nextY = currentY - sectionHeight;

        const divider = !isLast ? (
          <mesh position={[0, nextY, -PANEL_THICKNESS / 2]} castShadow receiveShadow>
            <boxGeometry args={[innerWidth, PANEL_THICKNESS, innerDepth - PANEL_THICKNESS]} />
            <meshStandardMaterial color={interiorColor} />
          </mesh>
        ) : null;

        currentY = nextY;

        if (section.type === 'doors') {
          const shelfSpacing = sectionHeight / ((section.shelves || 0) + 1);
          
          return (
            <group key={section.id}>
              {divider}
              <group position={[0, sectionCenterY, 0]}>
                {/* Internal Shelves */}
                {Array.from({ length: section.shelves || 0 }).map((_, i) => {
                  const yPos = sectionHeight / 2 - shelfSpacing * (i + 1);
                  return (
                    <mesh key={i} position={[0, yPos, -PANEL_THICKNESS / 2]} castShadow receiveShadow>
                      <boxGeometry args={[innerWidth, PANEL_THICKNESS, innerDepth - PANEL_THICKNESS]} />
                      <meshStandardMaterial color={interiorColor} />
                    </mesh>
                  );
                })}

                {/* Doors */}
                {section.doorsType === 'single' ? (
                  <Door
                    position={[0, 0, depth / 2 - PANEL_THICKNESS / 2]}
                    args={[innerWidth - 1, sectionHeight - 1, PANEL_THICKNESS]}
                    color={doorColor}
                    finish={doorFinish}
                    woodPattern={doorWoodPattern}
                    side="left"
                    width={innerWidth - 1}
                    handleStyle={handleStyle}
                    handleColor={handleColor}
                    isOpen={openStates[`${section.id}-left`]}
                    onClick={() => toggleOpen(`${section.id}-left`)}
                  />
                ) : (
                  <>
                    <Door
                      position={[-(innerWidth - 1) / 4, 0, depth / 2 - PANEL_THICKNESS / 2]}
                      args={[(innerWidth - 1) / 2 - 0.5, sectionHeight - 1, PANEL_THICKNESS]}
                      color={doorColor}
                      finish={doorFinish}
                      woodPattern={doorWoodPattern}
                      side="left"
                      width={(innerWidth - 1) / 2}
                      handleStyle={handleStyle}
                      handleColor={handleColor}
                      isOpen={openStates[`${section.id}-left`]}
                      onClick={() => toggleOpen(`${section.id}-left`)}
                    />
                    <Door
                      position={[(innerWidth - 1) / 4, 0, depth / 2 - PANEL_THICKNESS / 2]}
                      args={[(innerWidth - 1) / 2 - 0.5, sectionHeight - 1, PANEL_THICKNESS]}
                      color={doorColor}
                      finish={doorFinish}
                      woodPattern={doorWoodPattern}
                      side="right"
                      width={(innerWidth - 1) / 2}
                      handleStyle={handleStyle}
                      handleColor={handleColor}
                      isOpen={openStates[`${section.id}-right`]}
                      onClick={() => toggleOpen(`${section.id}-right`)}
                    />
                  </>
                )}
              </group>
            </group>
          );
        } else {
          return (
            <group key={section.id}>
              {divider}
              <Drawer
                position={[0, sectionCenterY, PANEL_THICKNESS / 2]}
                args={[innerWidth - 1, sectionHeight - 1, innerDepth - 1]}
                color={drawerColor}
                finish={drawerFinish}
                woodPattern={drawerWoodPattern}
                depth={innerDepth}
                handleStyle={handleStyle}
                handleColor={handleColor}
                interiorColor={interiorColor}
                isOpen={openStates[section.id]}
                onClick={() => toggleOpen(section.id)}
              />
            </group>
          );
        }
      })}
    </group>
  );
}
