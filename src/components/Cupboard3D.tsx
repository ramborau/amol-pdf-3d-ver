import React, { useRef, useMemo, useEffect, useState } from 'react';
import { useFrame, useLoader, useThree } from '@react-three/fiber';
import { useGLTF } from '@react-three/drei';
import { useStore, Section, checkCollision } from '../store';
import { ASSET_MAP } from '../assetMap';
import * as THREE from 'three';
import { TextureLoader } from 'three';

const PANEL_THICKNESS = 2; // cm

// Load real wood images as textures — NO repeat, grain spans entire panel
function useWoodTextures() {
  const teak = useLoader(TextureLoader, '/images/wood finishes/teak.png');
  const walnut = useLoader(TextureLoader, '/images/wood finishes/walnut.png');
  const oak = useLoader(TextureLoader, '/images/wood finishes/oak.png');
  const mahogany = useLoader(TextureLoader, '/images/wood finishes/Mahogany.png');
  const sheesham = useLoader(TextureLoader, '/images/wood finishes/sheesham.png');

  return useMemo(() => {
    const textures = { teak, walnut, oak, mahogany, sheesham };
    Object.values(textures).forEach((tex) => {
      // NO repeat — texture covers panel once, following grain direction
      tex.wrapS = THREE.ClampToEdgeWrapping;
      tex.wrapT = THREE.ClampToEdgeWrapping;
      tex.repeat.set(1, 1);
      tex.offset.set(0, 0);
      tex.needsUpdate = true;
    });
    return textures;
  }, [teak, walnut, oak, mahogany, sheesham]);
}

function getMaterialProps(finish: string, color: string, woodTexture: THREE.Texture | null, woodTint: string = '#ffffff') {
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
      color: new THREE.Color(color),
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
  } else if (finish === 'metallic') {
    return {
      ...baseProps,
      color: new THREE.Color(color),
      roughness: 0.2,
      metalness: 0.8,
    };
  } else {
    // wood finish — use real texture, no repeat, tinted by woodTint
    return {
      ...baseProps,
      color: new THREE.Color(woodTint),
      map: woodTexture,
      roughness: 0.75,
      metalness: 0.05,
    };
  }
}

interface HandleProps {
  style: string;
  color: string;
  finish: 'matte' | 'metallic' | 'glossy';
  size: number; // multiplier
  panelType: 'door' | 'drawer';
  panelW: number;
  panelH: number;
  thickness: number;
  side?: 'left' | 'right';
}

function Handle({ style, color, finish, size, panelType, panelW, panelH, thickness, side }: HandleProps) {
  if (style === 'none' || style === 'hidden') return null;

  const matProps: any = { color, roughness: 0.1, metalness: 0.9 };
  if (finish === 'matte') { matProps.roughness = 0.9; matProps.metalness = 0.1; }
  else if (finish === 'glossy') { matProps.roughness = 0.05; matProps.metalness = 0.1; matProps.clearcoat = 1; }
  const mat = <meshStandardMaterial {...matProps} />;

  const isDrawer = panelType === 'drawer';
  const isLeft = side === 'left';

  let posX = 0;
  let posY = 0;
  let posZ = thickness / 2;
  let rotZ = 0;

  const s = size;
  const isEdge = style.startsWith('edge-');
  const isBar = style.startsWith('bar-');
  const lipWidth = 2 * s;
  const lipDepth = 2 * s;

  if (isEdge) {
    if (isDrawer) {
      posX = 0;
      posY = panelH / 2 - lipWidth / 2 + 0.1;
      rotZ = Math.PI / 2;
    } else {
      posX = isLeft ? panelW / 2 - lipWidth / 2 + 0.1 : -panelW / 2 + lipWidth / 2 - 0.1;
      posY = 0;
    }
  } else {
    if (isDrawer) {
       posX = 0;
       posY = 0;
       rotZ = Math.PI / 2;
    } else {
       posX = isLeft ? panelW / 2 - 4 : -panelW / 2 + 4;
       posY = 0;
    }
  }

  const length = isDrawer ? panelW : panelH;

  return (
    <group position={[posX, posY, posZ]} rotation={[0, 0, rotZ]}>
      <group scale={isBar ? [1, s, 1] : [s, s, s]}>
        {style === 'knob-round' && <mesh position={[0,0,1.5]}><sphereGeometry args={[1.5, 32, 32]}/>{mat}</mesh>}
        {style === 'knob-square' && <mesh position={[0,0,1]}><boxGeometry args={[3, 3, 2]}/>{mat}</mesh>}
        {style === 'knob-cylinder' && <mesh position={[0,0,1]} rotation={[Math.PI/2,0,0]}><cylinderGeometry args={[1.5, 1.5, 2, 32]}/>{mat}</mesh>}
        {style === 'knob-cone' && <mesh position={[0,0,1]} rotation={[Math.PI/2,0,0]}><cylinderGeometry args={[0.5, 2, 2, 32]}/>{mat}</mesh>}
        {style === 'knob-hexagon' && <mesh position={[0,0,1]} rotation={[Math.PI/2,0,0]}><cylinderGeometry args={[1.5, 1.5, 2, 6]}/>{mat}</mesh>}

        {style === 'bar-tube' && (
          <group>
            <mesh position={[0, 6, 1]} rotation={[Math.PI/2,0,0]}><cylinderGeometry args={[0.4, 0.4, 2]}/>{mat}</mesh>
            <mesh position={[0, -6, 1]} rotation={[Math.PI/2,0,0]}><cylinderGeometry args={[0.4, 0.4, 2]}/>{mat}</mesh>
            <mesh position={[0, 0, 2.3]}><cylinderGeometry args={[0.6, 0.6, 16, 16]}/>{mat}</mesh>
          </group>
        )}
        {style === 'bar-flat' && (
          <group>
            <mesh position={[0, 6, 1]}><boxGeometry args={[1, 2, 2]}/>{mat}</mesh>
            <mesh position={[0, -6, 1]}><boxGeometry args={[1, 2, 2]}/>{mat}</mesh>
            <mesh position={[0, 0, 2]}><boxGeometry args={[1.5, 16, 0.5]}/>{mat}</mesh>
          </group>
        )}
        {style === 'bar-square' && (
          <group>
            <mesh position={[0, 6, 1]}><boxGeometry args={[0.8, 0.8, 2]}/>{mat}</mesh>
            <mesh position={[0, -6, 1]}><boxGeometry args={[0.8, 0.8, 2]}/>{mat}</mesh>
            <mesh position={[0, 0, 2]}><boxGeometry args={[0.8, 16, 0.8]}/>{mat}</mesh>
          </group>
        )}
        {style === 'bar-pill' && <mesh position={[0,0,1.5]}><capsuleGeometry args={[1, 14, 16, 16]}/>{mat}</mesh>}
        {style === 'bar-bow' && <mesh position={[0,0,0]} rotation={[0, Math.PI/2, 0]}><torusGeometry args={[8, 0.5, 16, 32, Math.PI]}/>{mat}</mesh>}
        {style === 'bar-t-tube' && (
          <group>
            <mesh position={[0, 0, 1]} rotation={[Math.PI/2,0,0]}><cylinderGeometry args={[0.5, 0.5, 2]}/>{mat}</mesh>
            <mesh position={[0, 0, 2]}><cylinderGeometry args={[0.5, 0.5, 16, 16]}/>{mat}</mesh>
          </group>
        )}
        {style === 'bar-t-square' && (
          <group>
            <mesh position={[0, 0, 1]}><boxGeometry args={[1, 1, 2]}/>{mat}</mesh>
            <mesh position={[0, 0, 2]}><boxGeometry args={[1, 16, 1]}/>{mat}</mesh>
          </group>
        )}
        {style === 'bar-chamfered' && <mesh position={[0,0,1]}><boxGeometry args={[1.5, 16, 1]}/>{mat}</mesh>}
        {style === 'bar-modern-drop' && (
          <group>
            <mesh position={[0, 8, 1]} rotation={[Math.PI/2,0,0]}><cylinderGeometry args={[0.4, 0.4, 2]}/>{mat}</mesh>
            <mesh position={[0, -8, 1]} rotation={[Math.PI/2,0,0]}><cylinderGeometry args={[0.4, 0.4, 2]}/>{mat}</mesh>
            <mesh position={[0, 0, 2]}><cylinderGeometry args={[0.4, 0.4, 16, 16]}/>{mat}</mesh>
          </group>
        )}
      </group>

      {!isBar && !style.startsWith('knob-') && (
        <group>
          {style === 'edge-flat' && (
            <mesh position={[0, 0, lipDepth / 2]}><boxGeometry args={[lipWidth, length, lipDepth]}/>{mat}</mesh>
          )}
          {style === 'edge-j-profile' && (
            <group position={[0, 0, lipDepth/2]}>
              <mesh position={[0, 0, -lipDepth/2 + 0.2]}><boxGeometry args={[lipWidth, length, 0.4]}/>{mat}</mesh>
              <mesh position={[lipWidth/2 - 0.2, 0, 0]}><boxGeometry args={[0.4, length, lipDepth]}/>{mat}</mesh>
              <mesh position={[0, 0, lipDepth/2 - 0.2]}><boxGeometry args={[lipWidth, length, 0.4]}/>{mat}</mesh>
            </group>
          )}
          {style === 'edge-c-profile' && (
            <mesh position={[0, 0, lipDepth/2]}><cylinderGeometry args={[lipWidth/2, lipWidth/2, length, 16, 1, false, 0, Math.PI]}/>{mat}</mesh>
          )}
          {style === 'edge-angled' && (
            <mesh position={[0, 0, lipDepth/2]} rotation={[0, Math.PI/4, 0]}><boxGeometry args={[lipWidth, length, lipWidth]}/>{mat}</mesh>
          )}
          {style === 'edge-minimal' && (
            <mesh position={[0, 0, 0.5]}><boxGeometry args={[1, length, 1]}/>{mat}</mesh>
          )}
        </group>
      )}
    </group>
  );
}

// ─── Global UV Mapping logic for wood finish ───
// We manually set the UV coordinates of the FRONT face (material index 4)
// so the wood grain matches exactly across the entire cabinet face.
function mapGlobalUVs(geometry: THREE.BufferGeometry, globalX: number, globalY: number, sizeW: number, sizeH: number, cabinetW: number, cabinetH: number) {
  const uvAttribute = geometry.attributes.uv;
  if (!uvAttribute) return;
  const posAttribute = geometry.attributes.position;
  const normalAttribute = geometry.attributes.normal;

  // Find vertices belonging to the front face (normal +Z)
  for (let i = 0; i < posAttribute.count; i++) {
    const nx = normalAttribute.getX(i);
    const ny = normalAttribute.getY(i);
    const nz = normalAttribute.getZ(i);

    // Front face has +1 Z normal
    if (nz > 0.9) {
      // Local coordinate is from -size/2 to +size/2
      const lx = posAttribute.getX(i);
      const ly = posAttribute.getY(i);

      // Convert local coordinate to Cabinet's global UV space [0, 1]
      // where bottom-left of the entire cabinet is (0,0) and top-right is (1,1)
      const worldX = globalX + lx;
      const worldY = globalY + ly;

      const u = (worldX + cabinetW / 2) / cabinetW;
      const v = (worldY + cabinetH / 2) / cabinetH;

      uvAttribute.setXY(i, u, v);
    }
  }
  uvAttribute.needsUpdate = true;
}

interface PanelProps {
  position: [number, number, number];
  args: [number, number, number];
  color: string;
  finish: string;
  woodTexture: THREE.Texture | null;
  woodTint?: string;
}

function Panel({ position, args, color, finish, woodTexture, woodTint = '#ffffff' }: PanelProps) {
  const materialProps = getMaterialProps(finish, color, woodTexture, woodTint);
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
  woodTexture: THREE.Texture | null;
  woodTint: string;
  side: 'left' | 'right';
  width: number;
  handleStyle: string;
  handleColor: string;
  handleFinish: 'matte' | 'metallic' | 'glossy';
  handleSize: number;
  doorMirror: boolean;
  doorMirrorLights: boolean;
  lightTemperature: '2000K' | '4000K' | '6000K';
  isOpen: boolean;
  isSliding?: boolean;
  onClick: () => void;
  // For global UV mapping
  cabinetW: number;
  cabinetH: number;
  globalLightsOn: boolean;
}

function Door({ position, args, color, finish, woodTexture, woodTint, side, width, handleStyle, handleColor, handleFinish, handleSize, doorMirror, doorMirrorLights, lightTemperature, isOpen, isSliding, onClick, cabinetW, cabinetH, globalLightsOn }: DoorProps) {
  const groupRef = useRef<THREE.Group>(null);
  const geomRef = useRef<THREE.BoxGeometry>(null);

  useEffect(() => {
    if (geomRef.current && finish === 'wood') {
      const hingeX = side === 'left' ? -width / 2 : width / 2;
      // position[0] is the door group's base position. The mesh sits at -hingeX locally.
      const globalX = position[0];
      const globalY = position[1]; // Center Y of this panel relative to cabinet center
      // clone to avoid sharing geometry modifications
      const clonedGeom = geomRef.current.clone();
      mapGlobalUVs(clonedGeom, globalX, globalY, args[0], args[1], cabinetW, cabinetH);
      geomRef.current.copy(clonedGeom);
    }
  }, [position, args, finish, cabinetW, cabinetH, side, width]);

  useFrame((state, delta) => {
    if (groupRef.current) {
      if (isSliding) {
        // Slide door by its own width to stack on top of the other door
        const slideDistance = width;
        const targetX = isOpen ? position[0] + (side === 'left' ? slideDistance : -slideDistance) : position[0];
        groupRef.current.position.x = THREE.MathUtils.damp(groupRef.current.position.x, targetX, 4, delta);
        groupRef.current.rotation.y = 0;
      } else {
        const targetRotation = isOpen ? (side === 'left' ? -Math.PI / 2 : Math.PI / 2) : 0;
        groupRef.current.rotation.y = THREE.MathUtils.damp(groupRef.current.rotation.y, targetRotation, 4, delta);
        groupRef.current.position.x = position[0] + hingeX;
      }
    }
  });

  const hingeX = side === 'left' ? -width / 2 : width / 2;
  const materialProps = getMaterialProps(finish, color, woodTexture, woodTint);

  const mirrorWidth = args[0] - 0.1;
  const mirrorHeight = args[1] - 0.1;
  const mirrorZOffset = (args[2] / 2) + 0.1;

  const lightColors = {
    '2000K': { color: '#FFB46B', emissive: '#FFB46B' },
    '4000K': { color: '#FFD1A3', emissive: '#FFD1A3' },
    '6000K': { color: '#F1F5FF', emissive: '#F1F5FF' }
  };
  const light = lightTemperature && lightColors[lightTemperature] ? lightColors[lightTemperature] : lightColors['4000K'];

  const lightThickness = 1.1; // 2.2X wider profile light frame

  const doorContent = (
    <>
      <boxGeometry args={args} ref={geomRef} />
      <meshPhysicalMaterial {...materialProps} />

      {doorMirror && (
        <group position={[0, 0, mirrorZOffset]}>
          {/* Mirror Glass (Edge to Edge) */}
          <mesh>
            <boxGeometry args={[mirrorWidth, mirrorHeight, 0.2]} />
            <meshPhysicalMaterial color="#ffffff" metalness={1} roughness={0} clearcoat={1} envMapIntensity={1.5} reflectivity={1} />
          </mesh>

          {/* Profile Light Frame (On top of mirror edges) */}
          {doorMirrorLights && (
            <group position={[0, 0, 0.15]}>
              <mesh position={[0, mirrorHeight / 2 - lightThickness / 2, 0]}>
                <boxGeometry args={[mirrorWidth, lightThickness, 0.1]} />
                <meshStandardMaterial color={light.color} emissive={light.emissive} emissiveIntensity={globalLightsOn ? 10 : 0} toneMapped={false} />
              </mesh>
              <mesh position={[0, -mirrorHeight / 2 + lightThickness / 2, 0]}>
                <boxGeometry args={[mirrorWidth, lightThickness, 0.1]} />
                <meshStandardMaterial color={light.color} emissive={light.emissive} emissiveIntensity={globalLightsOn ? 10 : 0} toneMapped={false} />
              </mesh>
              <mesh position={[-mirrorWidth / 2 + lightThickness / 2, 0, 0]}>
                <boxGeometry args={[lightThickness, mirrorHeight - lightThickness * 2, 0.1]} />
                <meshStandardMaterial color={light.color} emissive={light.emissive} emissiveIntensity={globalLightsOn ? 10 : 0} toneMapped={false} />
              </mesh>
              <mesh position={[mirrorWidth / 2 - lightThickness / 2, 0, 0]}>
                <boxGeometry args={[lightThickness, mirrorHeight - lightThickness * 2, 0.1]} />
                <meshStandardMaterial color={light.color} emissive={light.emissive} emissiveIntensity={globalLightsOn ? 10 : 0} toneMapped={false} />
              </mesh>
            </group>
          )}
        </group>
      )}

      {/* Adjust handle Z-position outward so it sits seamlessly on the edge-to-edge mirror surface */}
      <group position={[0, 0, doorMirror ? 0.3 : 0]}>
        <Handle style={handleStyle} color={handleColor} finish={handleFinish} size={handleSize} panelType="door" panelW={args[0]} panelH={args[1]} thickness={PANEL_THICKNESS} side={side} />
      </group>
    </>
  );

  // Sliding doors: no hinge pivot, just translate horizontally
  if (isSliding) {
    return (
      <group position={[position[0], position[1], position[2]]} ref={groupRef}>
        <mesh onClick={(e) => { e.stopPropagation(); onClick(); }} castShadow receiveShadow>
          {doorContent}
        </mesh>
      </group>
    );
  }

  // Hinged doors: pivot around hinge edge
  return (
    <group position={[position[0] + hingeX, position[1], position[2]]} ref={groupRef}>
      <mesh position={[-hingeX, 0, 0]} onClick={(e) => { e.stopPropagation(); onClick(); }} castShadow receiveShadow>
        {doorContent}
      </mesh>
    </group>
  );
}

function Compartment({ comp, sectionW, innerDepth, innerHeight, yLocal, centerX, activeTool, sectionId, setDragging, removeCompartment }: any) {
  const {
    drawerColor, drawerFinish, drawerWoodPattern, drawerWoodTint,
    interiorColor, interiorFinish, interiorWoodPattern, interiorWoodTint,
    handleStyle, handleColor, handleFinish, handleSize
  } = useStore();

  const woodTextures = useWoodTextures();
  const drawerTex = woodTextures[drawerWoodPattern as keyof typeof woodTextures] || woodTextures.oak;
  const interiorTex = woodTextures[interiorWoodPattern as keyof typeof woodTextures] || woodTextures.oak;

  const drawerProps = getMaterialProps(drawerFinish, drawerColor, drawerTex, drawerWoodTint);
  const interiorProps = getMaterialProps(interiorFinish, interiorColor, interiorTex, interiorWoodTint);

  const INTERIOR_GAP = 5;
  const targetH = Math.max(2, comp.heightRatio * innerHeight);

  let content = null;

  if (comp.type === 'storage_shelf') {
    content = (
      <mesh castShadow receiveShadow>
        <boxGeometry args={[sectionW - 0.5, 2, innerDepth - 1]} />
        <meshPhysicalMaterial {...interiorProps} />
      </mesh>
    );
  } else if (comp.type === 'drawer_solid' || comp.type === 'drawer_compact') {
    const drawerDepth = innerDepth - 2;
    const drawerW = sectionW - 0.5;
    const drawerH = targetH - 0.5;
    const frontZ = drawerDepth / 2 - 0.5;
    content = (
      <group>
        <mesh position={[0, 0, -1]} castShadow receiveShadow>
          <boxGeometry args={[drawerW, drawerH, drawerDepth]} />
          <meshPhysicalMaterial {...interiorProps} />
        </mesh>
        <mesh position={[0, 0, frontZ]} castShadow receiveShadow>
          <boxGeometry args={[drawerW, drawerH, 1]} />
          <meshPhysicalMaterial {...drawerProps} />
        </mesh>
        <group position={[0, 0, frontZ + 0.6]}>
          <Handle style={handleStyle} color={handleColor} finish={handleFinish} size={handleSize} panelType="drawer" panelW={drawerW} panelH={drawerH} thickness={1} />
        </group>
      </group>
    );
  } else if (comp.type === 'drawer_glass_front') {
    const drawerDepth = innerDepth - 2;
    const drawerW = sectionW - 0.5;
    const drawerH = targetH - 0.5;
    const frontZ = drawerDepth / 2 - 0.5;
    content = (
      <group>
        <mesh position={[0, 0, -1]} castShadow receiveShadow>
          <boxGeometry args={[drawerW, drawerH, drawerDepth]} />
          <meshPhysicalMaterial {...interiorProps} />
        </mesh>
        {/* Frosted glass front panel */}
        <mesh position={[0, 0, frontZ]} castShadow receiveShadow>
          <boxGeometry args={[drawerW, drawerH, 1]} />
          <meshPhysicalMaterial color={drawerProps.color || '#ffffff'} transmission={0.7} transparent opacity={1} roughness={0.3} ior={1.5} thickness={2} metalness={0} />
        </mesh>
        <group position={[0, 0, frontZ + 0.6]}>
          <Handle style={handleStyle} color={handleColor} finish={handleFinish} size={handleSize} panelType="drawer" panelW={drawerW} panelH={drawerH} thickness={1} />
        </group>
      </group>
    );
  } else if (comp.type === 'drawer_framed') {
    const drawerDepth = innerDepth - 2;
    const drawerW = sectionW - 0.5;
    const drawerH = targetH - 0.5;
    const frontZ = drawerDepth / 2 - 0.5;
    const borderW = 1.5;
    content = (
      <group>
        <mesh position={[0, 0, -1]} castShadow receiveShadow>
          <boxGeometry args={[drawerW, drawerH, drawerDepth]} />
          <meshPhysicalMaterial {...interiorProps} />
        </mesh>
        {/* Inner panel */}
        <mesh position={[0, 0, frontZ - 0.2]} castShadow receiveShadow>
          <boxGeometry args={[drawerW - borderW * 2, drawerH - borderW * 2, 0.6]} />
          <meshPhysicalMaterial {...drawerProps} />
        </mesh>
        {/* Frame border */}
        <mesh position={[0, drawerH / 2 - borderW / 2, frontZ]} castShadow receiveShadow><boxGeometry args={[drawerW, borderW, 1]} /><meshPhysicalMaterial {...drawerProps} /></mesh>
        <mesh position={[0, -drawerH / 2 + borderW / 2, frontZ]} castShadow receiveShadow><boxGeometry args={[drawerW, borderW, 1]} /><meshPhysicalMaterial {...drawerProps} /></mesh>
        <mesh position={[-drawerW / 2 + borderW / 2, 0, frontZ]} castShadow receiveShadow><boxGeometry args={[borderW, drawerH - borderW * 2, 1]} /><meshPhysicalMaterial {...drawerProps} /></mesh>
        <mesh position={[drawerW / 2 - borderW / 2, 0, frontZ]} castShadow receiveShadow><boxGeometry args={[borderW, drawerH - borderW * 2, 1]} /><meshPhysicalMaterial {...drawerProps} /></mesh>
        <group position={[0, 0, frontZ + 0.6]}>
          <Handle style={handleStyle} color={handleColor} finish={handleFinish} size={handleSize} panelType="drawer" panelW={drawerW} panelH={drawerH} thickness={1} />
        </group>
      </group>
    );
  } else if (comp.type === 'drawer_framed_glass') {
    const drawerDepth = innerDepth - 2;
    const drawerW = sectionW - 0.5;
    const drawerH = targetH - 0.5;
    const frontZ = drawerDepth / 2 - 0.5;
    const borderW = 1.5;
    content = (
      <group>
        <mesh position={[0, 0, -1]} castShadow receiveShadow>
          <boxGeometry args={[drawerW, drawerH, drawerDepth]} />
          <meshPhysicalMaterial {...interiorProps} />
        </mesh>
        {/* Glass center insert */}
        <mesh position={[0, 0, frontZ - 0.2]} castShadow receiveShadow>
          <boxGeometry args={[drawerW - borderW * 2, drawerH - borderW * 2, 0.4]} />
          <meshPhysicalMaterial color="#ffffff" transmission={0.7} transparent opacity={1} roughness={0.3} ior={1.5} thickness={2} metalness={0} />
        </mesh>
        {/* Frame border */}
        <mesh position={[0, drawerH / 2 - borderW / 2, frontZ]} castShadow receiveShadow><boxGeometry args={[drawerW, borderW, 1]} /><meshPhysicalMaterial {...drawerProps} /></mesh>
        <mesh position={[0, -drawerH / 2 + borderW / 2, frontZ]} castShadow receiveShadow><boxGeometry args={[drawerW, borderW, 1]} /><meshPhysicalMaterial {...drawerProps} /></mesh>
        <mesh position={[-drawerW / 2 + borderW / 2, 0, frontZ]} castShadow receiveShadow><boxGeometry args={[borderW, drawerH - borderW * 2, 1]} /><meshPhysicalMaterial {...drawerProps} /></mesh>
        <mesh position={[drawerW / 2 - borderW / 2, 0, frontZ]} castShadow receiveShadow><boxGeometry args={[borderW, drawerH - borderW * 2, 1]} /><meshPhysicalMaterial {...drawerProps} /></mesh>
        <group position={[0, 0, frontZ + 0.6]}>
          <Handle style={handleStyle} color={handleColor} finish={handleFinish} size={handleSize} panelType="drawer" panelW={drawerW} panelH={drawerH} thickness={1} />
        </group>
      </group>
    );
  } else if (comp.type === 'basket_wire') {
    const basketW = sectionW - 2;
    const basketH = targetH - 1;
    const basketD = innerDepth - 4;
    const barRadius = 0.3;
    const barCount = 5;
    content = (
      <group>
        {/* Bottom bars */}
        {Array.from({ length: barCount }).map((_, i) => (
          <mesh key={`bbar-${i}`} position={[0, -basketH / 2, -basketD / 2 + (i + 1) * (basketD / (barCount + 1))]} rotation={[0, 0, Math.PI / 2]} castShadow receiveShadow>
            <cylinderGeometry args={[barRadius, barRadius, basketW, 8]} />
            <meshStandardMaterial color="#c0c0c0" metalness={0.8} roughness={0.3} />
          </mesh>
        ))}
        {/* Side bars */}
        {[-basketW / 2, basketW / 2].map((x, si) => (
          <mesh key={`sbar-${si}`} position={[x, 0, 0]} castShadow receiveShadow>
            <boxGeometry args={[barRadius * 2, basketH, basketD]} />
            <meshStandardMaterial color="#c0c0c0" metalness={0.8} roughness={0.3} />
          </mesh>
        ))}
        {/* Front bar */}
        <mesh position={[0, 0, basketD / 2]} rotation={[0, 0, Math.PI / 2]} castShadow receiveShadow>
          <cylinderGeometry args={[barRadius, barRadius, basketW, 8]} />
          <meshStandardMaterial color="#c0c0c0" metalness={0.8} roughness={0.3} />
        </mesh>
      </group>
    );
  } else if (comp.type === 'basket_solid') {
    const basketW = sectionW - 2;
    const basketH = targetH - 1;
    const basketD = innerDepth - 4;
    content = (
      <group>
        <mesh castShadow receiveShadow>
          <boxGeometry args={[basketW, basketH, basketD]} />
          <meshPhysicalMaterial {...interiorProps} />
        </mesh>
        {/* Front panel */}
        <mesh position={[0, 0, basketD / 2]} castShadow receiveShadow>
          <boxGeometry args={[basketW, basketH, 0.5]} />
          <meshPhysicalMaterial {...drawerProps} />
        </mesh>
      </group>
    );
  } else if (comp.type === 'shoe_shelf') {
    const shelfW = sectionW - 1;
    const shelfD = innerDepth - 2;
    content = (
      <group>
        {/* Angled shelf */}
        <mesh rotation={[0.2, 0, 0]} castShadow receiveShadow>
          <boxGeometry args={[shelfW, 1.5, shelfD]} />
          <meshPhysicalMaterial {...interiorProps} />
        </mesh>
        {/* Front lip */}
        <mesh position={[0, 1, shelfD / 2 - 0.5]} castShadow receiveShadow>
          <boxGeometry args={[shelfW, 3, 1]} />
          <meshPhysicalMaterial {...drawerProps} />
        </mesh>
      </group>
    );
  } else if (comp.type === 'trouser_rack') {
    const rackW = sectionW - 2;
    const barCount = 6;
    const spacing = (innerDepth - 6) / (barCount + 1);
    content = (
      <group>
        {Array.from({ length: barCount }).map((_, i) => (
          <mesh key={`tbar-${i}`} position={[0, 0, -innerDepth / 2 + 3 + (i + 1) * spacing]} rotation={[0, 0, Math.PI / 2]} castShadow receiveShadow>
            <cylinderGeometry args={[0.5, 0.5, rackW, 16]} />
            <meshStandardMaterial color="#c0c0c0" metalness={0.8} roughness={0.2} />
          </mesh>
        ))}
        {/* Side rails */}
        {[-rackW / 2, rackW / 2].map((x, si) => (
          <mesh key={`trail-${si}`} position={[x, 0, 0]} castShadow receiveShadow>
            <boxGeometry args={[1, 2, innerDepth - 4]} />
            <meshStandardMaterial color="#a0a0a0" metalness={0.9} roughness={0.3} />
          </mesh>
        ))}
      </group>
    );
  } else if (comp.type === 'drawer_base_mat') {
    content = (
      <mesh castShadow receiveShadow>
        <boxGeometry args={[sectionW - 1, 1, innerDepth - 2]} />
        <meshPhysicalMaterial {...drawerProps} />
      </mesh>
    );
  } else if (comp.type === 'drawer_organizer_set_6') {
    const gridW = sectionW - 2;
    const gridD = innerDepth - 4;
    const cellW = gridW / 3;
    const cellD = gridD / 2;
    const cellH = targetH - 1;
    content = (
      <group>
        {Array.from({ length: 6 }).map((_, i) => {
          const col = i % 3;
          const row = Math.floor(i / 3);
          const x = -gridW / 2 + cellW / 2 + col * cellW;
          const z = -gridD / 2 + cellD / 2 + row * cellD;
          return (
            <mesh key={`org-${i}`} position={[x, 0, z]} castShadow receiveShadow>
              <boxGeometry args={[cellW - 0.5, cellH, cellD - 0.5]} />
              <meshPhysicalMaterial {...drawerProps} />
            </mesh>
          );
        })}
      </group>
    );
  } else if (comp.type === 'hanging_rail') {
    content = (
      <group>
        <mesh rotation={[0, 0, Math.PI / 2]} castShadow receiveShadow>
          <cylinderGeometry args={[1.5, 1.5, sectionW - 1, 32]} />
          <meshStandardMaterial color="#c0c0c0" metalness={0.8} roughness={0.2} />
        </mesh>
        <mesh position={[-(sectionW - 1)/2 + 0.5, 0, 0]} rotation={[0, 0, Math.PI / 2]} castShadow receiveShadow>
          <cylinderGeometry args={[2, 2, 0.5, 32]} />
          <meshStandardMaterial color="#a0a0a0" metalness={0.9} roughness={0.3} />
        </mesh>
        <mesh position={[(sectionW - 1)/2 - 0.5, 0, 0]} rotation={[0, 0, Math.PI / 2]} castShadow receiveShadow>
          <cylinderGeometry args={[2, 2, 0.5, 32]} />
          <meshStandardMaterial color="#a0a0a0" metalness={0.9} roughness={0.3} />
        </mesh>
      </group>
    );
  } else {
    // Generic fallback for sliding_tray variants, fabric boxes, cases, etc.
    content = (
      <mesh castShadow receiveShadow>
        <boxGeometry args={[sectionW - 2, targetH - 2, innerDepth - 4]} />
        <meshPhysicalMaterial {...drawerProps} />
      </mesh>
    );
  }

  return (
    <group
      position={[centerX, yLocal + targetH / 2, 2 / 2 - INTERIOR_GAP / 2]}
      onPointerDown={(e) => {
        e.stopPropagation();
        const isLoft = comp.type === 'storage_shelf' && comp.posY === 0.9;
        const isRod = comp.type === 'hanging_rail';
        if (activeTool !== 'delete' && !isLoft && !isRod) {
          setDragging({ sid: sectionId, cid: comp.id });
        }
      }}
      onPointerUp={() => setDragging(null)}
      onClick={(e) => {
        if (activeTool === 'delete') {
          e.stopPropagation();
          removeCompartment(sectionId, comp.id);
        }
      }}
    >
      {content}
    </group>
  );
}

export function Cupboard3D() {
  const { gl, camera, scene } = useThree();
  const [dragging, setDragging] = useState<{sid: string, cid: string} | null>(null);
  const {
    width, height, depth,
    cabinetFinish, doorFinish, drawerFinish, interiorFinish,
    cabinetColor, doorColor, drawerColor, interiorColor, handleColor, handleFinish, handleSize,
    cabinetWoodPattern, doorWoodPattern, drawerWoodPattern, interiorWoodPattern,
    cabinetWoodTint, doorWoodTint, drawerWoodTint, interiorWoodTint, handleStyle,
    interiorProfileLights, doorMirror, doorMirrorLights, lightTemperature, globalLightsOn,
    numSections, globalDoorType, sections, openStates, toggleOpen, activeTool, addCompartment, removeCompartment, updateCompartment
  } = useStore();

  const woodTextures = useWoodTextures();

  const cabinetTex = woodTextures[cabinetWoodPattern as keyof typeof woodTextures] || woodTextures.oak;
  const doorTex = woodTextures[doorWoodPattern as keyof typeof woodTextures] || woodTextures.oak;
  const drawerTex = woodTextures[drawerWoodPattern as keyof typeof woodTextures] || woodTextures.oak;
  const interiorTex = woodTextures[interiorWoodPattern as keyof typeof woodTextures] || woodTextures.oak;

  const interiorProps = getMaterialProps(interiorFinish, interiorColor, interiorTex, interiorWoodTint);

  // Convert feet to CM for 3D rendering (1 ft = 30 cm for visual scaling)
  const renderWidth = width * 30;
  const renderHeight = height * 30;
  const renderDepth = depth * 30;

  const innerWidth = renderWidth - PANEL_THICKNESS * 2;
  const innerHeight = renderHeight - PANEL_THICKNESS * 2;
  const innerDepth = renderDepth - PANEL_THICKNESS;
  const INTERIOR_GAP = 5;

  // Columns are equally divided by numSections
  const lightColors = {
    '2000K': { color: '#ffcc99', emissive: '#ff9933' },
    '4000K': { color: '#fffbe6', emissive: '#ffea8c' },
    '6000K': { color: '#e4f0ff', emissive: '#99ccff' }
  };
  const light = lightColors[lightTemperature];

  const handleInteriorClick = (e: any) => {
    e.stopPropagation();
    if (activeTool === 'none' || activeTool === 'delete') return;

    const localX = e.point.x;
    const localY = e.point.y - renderHeight / 2;

    const sectionW = innerWidth / numSections;
    const sectionIndex = Math.min(Math.max(Math.floor((localX + innerWidth / 2) / sectionW), 0), numSections - 1);
    const targetSection = sections[sectionIndex];

    if (!targetSection) return;

    const posY = Math.max(0, Math.min(1, (localY + innerHeight / 2) / innerHeight));

    const isDrawerOrBasket = activeTool.startsWith('drawer') || activeTool.startsWith('basket_') || activeTool.includes('case') || activeTool.includes('box');

    addCompartment(targetSection.id, {
      id: `c${Date.now()}`,
      type: activeTool as any,
      posY,
      heightRatio: isDrawerOrBasket ? 0.075 : 0.05
    });
  };

  // HTML5 Drag and Drop into the 3D Canvas
  useEffect(() => {
    const handleDragOver = (e: DragEvent) => e.preventDefault();

    const handleDrop = (e: DragEvent) => {
      e.preventDefault();
      const type = e.dataTransfer?.getData('compartmentType');
      if (!type) return;

      const rect = gl.domElement.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

      const raycaster = new THREE.Raycaster();
      raycaster.setFromCamera(new THREE.Vector2(x, y), camera);

      // Find intersection with the back panel (which is at z = -renderDepth/2 + PANEL_THICKNESS/2)
      // The Cupboard is at position [0, renderHeight/2, 0] in world space
      const planeZ = -renderDepth / 2 + PANEL_THICKNESS / 2;
      const plane = new THREE.Plane(new THREE.Vector3(0, 0, 1), -planeZ);
      const targetPoint = new THREE.Vector3();
      raycaster.ray.intersectPlane(plane, targetPoint);

      if (targetPoint) {
        // Convert world coords to local coords of the cupboard group
        const localX = targetPoint.x;
        const localY = targetPoint.y - renderHeight / 2;

        const sectionW = innerWidth / numSections;
        const sectionIndex = Math.min(Math.max(Math.floor((localX + innerWidth / 2) / sectionW), 0), numSections - 1);
        const targetSection = sections[sectionIndex];
        if (!targetSection) return;

        const posY = Math.max(0, Math.min(1, (localY + innerHeight / 2) / innerHeight));

        const isDrawerOrBasket = type.startsWith('drawer') || type.startsWith('basket_') || type.includes('case') || type.includes('box');
        const heightRatio = type === 'safe_locker' ? 0.2 : isDrawerOrBasket ? 0.075 : 0.05;

        // Check collision before adding
        if (checkCollision(sections, targetSection.id, null, posY, heightRatio)) {
          return;
        }

        addCompartment(targetSection.id, {
          id: `c${Date.now()}`,
          type: type as any,
          posY,
          heightRatio
        });
      }
    };

    const canvasDom = gl.domElement;
    canvasDom.addEventListener('dragover', handleDragOver);
    canvasDom.addEventListener('drop', handleDrop);

    return () => {
      canvasDom.removeEventListener('dragover', handleDragOver);
      canvasDom.removeEventListener('drop', handleDrop);
    };
  }, [gl, camera, sections, width, height, depth, numSections]);

  return (
    <group position={[0, renderHeight / 2, 0]}>
      {/* Outer Frame */}
      <Panel position={[-renderWidth / 2 + PANEL_THICKNESS / 2, 0, 0]} args={[PANEL_THICKNESS, renderHeight, renderDepth]} color={cabinetColor} finish={cabinetFinish} woodTexture={cabinetTex} woodTint={cabinetWoodTint} />
      <Panel position={[renderWidth / 2 - PANEL_THICKNESS / 2, 0, 0]} args={[PANEL_THICKNESS, renderHeight, renderDepth]} color={cabinetColor} finish={cabinetFinish} woodTexture={cabinetTex} woodTint={cabinetWoodTint} />
      <Panel position={[0, renderHeight / 2 - PANEL_THICKNESS / 2, 0]} args={[innerWidth, PANEL_THICKNESS, renderDepth]} color={cabinetColor} finish={cabinetFinish} woodTexture={cabinetTex} woodTint={cabinetWoodTint} />
      <Panel position={[0, -renderHeight / 2 + PANEL_THICKNESS / 2, 0]} args={[innerWidth, PANEL_THICKNESS, renderDepth]} color={cabinetColor} finish={cabinetFinish} woodTexture={cabinetTex} woodTint={cabinetWoodTint} />
      {/* Back Panel */}
      <mesh
        position={[0, 0, -renderDepth / 2 + PANEL_THICKNESS / 2]}
        castShadow
        receiveShadow
        onPointerMove={(e) => {
          if (dragging) {
            e.stopPropagation();

            // Calculate new Y position
            const localY = e.point.y - renderHeight / 2;
            const posY = Math.max(0, Math.min(1, (localY + innerHeight / 2) / innerHeight));

            // Calculate new X section
            const localX = e.point.x;
            const sectionW = innerWidth / numSections;
            const sectionIndex = Math.min(Math.max(Math.floor((localX + innerWidth / 2) / sectionW), 0), numSections - 1);
            const targetSection = sections[sectionIndex];

            if (!targetSection) return;

            // Find current compartment to get its heightRatio
            const comp = sections.find(s => s.id === dragging.sid)?.compartments.find(c => c.id === dragging.cid);
            if (!comp) return;

            // Check for collision in the target section
            if (!checkCollision(sections, targetSection.id, comp.id, posY, comp.heightRatio)) {
              updateCompartment(dragging.sid, dragging.cid, { posY }, targetSection.id);
              if (targetSection.id !== dragging.sid) {
                setDragging({ sid: targetSection.id, cid: dragging.cid });
              }
            }
          }
        }}
        onPointerUp={(e) => {
          if (dragging) {
            e.stopPropagation();
            setDragging(null);
          }
        }}
        onPointerOut={(e) => {
          if (dragging) setDragging(null);
        }}
      >
        <boxGeometry args={[innerWidth, innerHeight, PANEL_THICKNESS]} />
        <meshPhysicalMaterial {...getMaterialProps(cabinetFinish, cabinetColor, cabinetTex, cabinetWoodTint)} />
      </mesh>

      {/* Interior Profile Lights */}
      {interiorProfileLights && (
        <group>
          {/* Left Inner Strip */}
          <mesh position={[-innerWidth / 2 + 0.2, 0, -renderDepth / 2 + PANEL_THICKNESS + 0.2]}>
            <boxGeometry args={[0.2, innerHeight - 2, 0.4]} />
            <meshStandardMaterial color="#fffbe6" emissive="#ffea8c" emissiveIntensity={5} toneMapped={false} />
          </mesh>
          {/* Right Inner Strip */}
          <mesh position={[innerWidth / 2 - 0.2, 0, -renderDepth / 2 + PANEL_THICKNESS + 0.2]}>
            <boxGeometry args={[0.2, innerHeight - 2, 0.4]} />
            <meshStandardMaterial color="#fffbe6" emissive="#ffea8c" emissiveIntensity={5} toneMapped={false} />
          </mesh>
        </group>
      )}

      {/* Interior Linings */}
      <mesh position={[-innerWidth / 2 + 0.05, 0, PANEL_THICKNESS / 2]} castShadow receiveShadow>
        <boxGeometry args={[0.1, innerHeight, innerDepth]} />
        <meshPhysicalMaterial {...interiorProps} />
      </mesh>
      <mesh position={[innerWidth / 2 - 0.05, 0, PANEL_THICKNESS / 2]} castShadow receiveShadow>
        <boxGeometry args={[0.1, innerHeight, innerDepth]} />
        <meshPhysicalMaterial {...interiorProps} />
      </mesh>
      <mesh position={[0, innerHeight / 2 - 0.05, PANEL_THICKNESS / 2]} castShadow receiveShadow>
        <boxGeometry args={[innerWidth, 0.1, innerDepth]} />
        <meshPhysicalMaterial {...interiorProps} />
      </mesh>
      <mesh position={[0, -innerHeight / 2 + 0.05, PANEL_THICKNESS / 2]} castShadow receiveShadow>
        <boxGeometry args={[innerWidth, 0.1, innerDepth]} />
        <meshPhysicalMaterial {...interiorProps} />
      </mesh>
      <mesh position={[0, 0, -renderDepth / 2 + PANEL_THICKNESS + 0.05]} castShadow receiveShadow>
        <boxGeometry args={[innerWidth, innerHeight, 0.1]} />
        <meshPhysicalMaterial {...interiorProps} />
      </mesh>
      {/* VERTICAL DIVIDERS FOR COLUMNS */}
      {Array.from({ length: numSections - 1 }).map((_, i) => {
        const sectionW = (innerWidth - (numSections - 1) * PANEL_THICKNESS) / numSections;
        const xPos = -innerWidth / 2 + (i + 1) * sectionW + (i + 0.5) * PANEL_THICKNESS;
        return (
          <mesh key={i} position={[xPos, 0, PANEL_THICKNESS / 2]} castShadow receiveShadow>
            <boxGeometry args={[PANEL_THICKNESS, innerHeight, innerDepth]} />
            <meshPhysicalMaterial {...interiorProps} />
          </mesh>
        );
      })}

      {/* COMPARTMENTS IN EACH SECTION */}
      {sections.map((section, sIdx) => {
        const sectionW = (innerWidth - (numSections - 1) * PANEL_THICKNESS) / numSections;
        const startX = -innerWidth / 2 + sIdx * (sectionW + PANEL_THICKNESS);
        const centerX = startX + sectionW / 2;

        return (
          <group key={section.id}>
            {section.compartments.map((comp) => {
              // posY is 0 to 1, representing bottom to top of interior
              // But 0 should be slightly off the floor, so Y goes from -innerHeight/2 to +innerHeight/2
              const yLocal = -innerHeight / 2 + (comp.posY * innerHeight);

              return (
                <Compartment
                  key={comp.id}
                  comp={comp}
                  sectionW={sectionW}
                  innerDepth={innerDepth}
                  innerHeight={innerHeight}
                  yLocal={yLocal}
                  centerX={centerX}
                  activeTool={activeTool}
                  sectionId={section.id}
                  setDragging={setDragging}
                  removeCompartment={removeCompartment}
                />
              );
            })}
          </group>
        );
      })}

      {/* GLOBAL DOORS */}
      {globalDoorType !== 'none' && (
        <group position={[0, 0, renderDepth / 2]}>
          {globalDoorType === 'hinged' && (
            <>
              <Door
                position={[-innerWidth / 4, 0, 0]}
                args={[innerWidth / 2 - 0.2, innerHeight - 0.2, PANEL_THICKNESS]}
                color={doorColor} finish={doorFinish} woodTexture={doorTex} woodTint={doorWoodTint}
                side="left" width={innerWidth / 2}
                handleStyle={handleStyle} handleColor={handleColor} handleFinish={handleFinish} handleSize={handleSize}
                doorMirror={doorMirror} doorMirrorLights={doorMirrorLights} lightTemperature={lightTemperature}
                isOpen={openStates['global-door-left']} onClick={() => toggleOpen('global-door-left')}
                cabinetW={renderWidth} cabinetH={renderHeight} globalLightsOn={globalLightsOn}
              />
              <Door
                position={[innerWidth / 4, 0, 0]}
                args={[innerWidth / 2 - 0.2, innerHeight - 0.2, PANEL_THICKNESS]}
                color={doorColor} finish={doorFinish} woodTexture={doorTex} woodTint={doorWoodTint}
                side="right" width={innerWidth / 2}
                handleStyle={handleStyle} handleColor={handleColor} handleFinish={handleFinish} handleSize={handleSize}
                doorMirror={doorMirror} doorMirrorLights={doorMirrorLights} lightTemperature={lightTemperature}
                isOpen={openStates['global-door-right']} onClick={() => toggleOpen('global-door-right')}
                cabinetW={renderWidth} cabinetH={renderHeight} globalLightsOn={globalLightsOn}
              />
            </>
          )}

          {globalDoorType === 'sliding' && (
            <>
              {/* Sliding Door Back */}
              <Door
                position={[-innerWidth / 4, 0, 0.5]}
                args={[innerWidth / 2 + 2, innerHeight - 0.2, PANEL_THICKNESS]}
                color={doorColor} finish={doorFinish} woodTexture={doorTex} woodTint={doorWoodTint}
                side="left" width={innerWidth / 2}
                handleStyle={handleStyle} handleColor={handleColor} handleFinish={handleFinish} handleSize={handleSize}
                doorMirror={doorMirror} doorMirrorLights={doorMirrorLights} lightTemperature={lightTemperature}
                isSliding={true}
                isOpen={openStates['global-door-slide-0'] || false} onClick={() => toggleOpen('global-door-slide-0')}
                cabinetW={renderWidth} cabinetH={renderHeight} globalLightsOn={globalLightsOn}
              />
              {/* Sliding Door Front */}
              <Door
                position={[innerWidth / 4, 0, 0.5 + PANEL_THICKNESS + 0.5]}
                args={[innerWidth / 2 + 2, innerHeight - 0.2, PANEL_THICKNESS]}
                color={doorColor} finish={doorFinish} woodTexture={doorTex} woodTint={doorWoodTint}
                side="right" width={innerWidth / 2}
                handleStyle={handleStyle} handleColor={handleColor} handleFinish={handleFinish} handleSize={handleSize}
                doorMirror={doorMirror} doorMirrorLights={doorMirrorLights} lightTemperature={lightTemperature}
                isSliding={true}
                isOpen={openStates['global-door-slide-1'] || false} onClick={() => toggleOpen('global-door-slide-1')}
                cabinetW={renderWidth} cabinetH={renderHeight} globalLightsOn={globalLightsOn}
              />
            </>
          )}
        </group>
      )}

      {/* Full bedroom room */}
      <BedroomRoom renderWidth={renderWidth} renderHeight={renderHeight} renderDepth={renderDepth} />
    </group>
  );
}

// ─── Clean Bedroom Room ───
function BedroomRoom({ renderWidth, renderHeight, renderDepth }: { renderWidth: number; renderHeight: number; renderDepth: number }) {
  // Room dimensions
  const roomW = renderWidth * 3;
  const roomH = renderHeight * 1.15;
  const roomD = renderDepth * 6;
  const wallThickness = 2;

  const floorY = -renderHeight / 2;
  const ceilY = floorY + roomH;
  const backZ = -renderDepth / 2 - 1;

  const wallColor = '#1e1e22';
  const sideWallColor = '#242428';

  // Oak plank floor — always loaded
  const oakTex = useLoader(TextureLoader, '/images/floors/oak-plank.png');
  const marbleTex = useLoader(TextureLoader, '/images/floors/marble-diamond.png');
  const herringboneTex = useLoader(TextureLoader, '/images/floors/herringbone-grey.png');

  const { floorTexture } = useStore();

  const texMap: Record<string, THREE.Texture> = useMemo(() => ({
    'oak-plank': oakTex,
    'marble-diamond': marbleTex,
    'herringbone-grey': herringboneTex,
  }), [oakTex, marbleTex, herringboneTex]);

  useMemo(() => {
    Object.values(texMap).forEach(tex => {
      tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
      tex.repeat.set(8, 8);
      tex.colorSpace = THREE.SRGBColorSpace;
    });
  }, [texMap]);

  // Use selected texture, fall back to oak-plank
  const activeKey = floorTexture !== 'none' ? floorTexture : 'oak-plank';
  const activeTex = texMap[activeKey] || oakTex;

  return (
    <group>
      {/* ── FLOOR — shiny oak plank ── */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, floorY - 0.1, backZ + roomD / 2]} receiveShadow>
        <planeGeometry args={[roomW, roomD]} />
        <meshPhysicalMaterial
          map={activeTex}
          roughness={0.2}
          metalness={0.05}
          clearcoat={0.8}
          clearcoatRoughness={0.15}
          reflectivity={0.6}
        />
      </mesh>

      {/* ── BACK WALL ── */}
      <mesh position={[0, floorY + roomH / 2, backZ - wallThickness / 2]} receiveShadow>
        <boxGeometry args={[roomW, roomH, wallThickness]} />
        <meshStandardMaterial color={wallColor} roughness={0.92} metalness={0.02} />
      </mesh>

      {/* ── LEFT WALL ── */}
      <mesh position={[-roomW / 2 + wallThickness / 2, floorY + roomH / 2, backZ + roomD / 2]} receiveShadow>
        <boxGeometry args={[wallThickness, roomH, roomD]} />
        <meshStandardMaterial color={sideWallColor} roughness={0.9} metalness={0.02} />
      </mesh>

      {/* ── RIGHT WALL ── */}
      <mesh position={[roomW / 2 - wallThickness / 2, floorY + roomH / 2, backZ + roomD / 2]} receiveShadow>
        <boxGeometry args={[wallThickness, roomH, roomD]} />
        <meshStandardMaterial color={sideWallColor} roughness={0.9} metalness={0.02} />
      </mesh>

      {/* ── CEILING ── */}
      <mesh position={[0, ceilY, backZ + roomD / 2]} rotation={[Math.PI / 2, 0, 0]}>
        <planeGeometry args={[roomW, roomD]} />
        <meshStandardMaterial color="#f0efe8" roughness={0.95} metalness={0} />
      </mesh>

      {/* ── CEILING LIGHTS ── */}
      {/* Central pendant */}
      <group position={[0, ceilY - 1, backZ + roomD * 0.4]}>
        <mesh>
          <cylinderGeometry args={[6, 6, 1.5, 32]} />
          <meshStandardMaterial color="#8B7355" roughness={0.3} metalness={0.8} />
        </mesh>
        <mesh position={[0, -15, 0]}>
          <cylinderGeometry args={[0.6, 0.6, 30, 8]} />
          <meshStandardMaterial color="#8B7355" roughness={0.3} metalness={0.8} />
        </mesh>
        <mesh position={[0, -34, 0]}>
          <cylinderGeometry args={[16, 18, 12, 32, 1, true]} />
          <meshStandardMaterial color="#f0e6d2" roughness={0.85} metalness={0} side={THREE.DoubleSide} transparent opacity={0.85} />
        </mesh>
        <pointLight position={[0, -38, 0]} color="#fff5e6" intensity={1.0} distance={200} decay={2} castShadow />
      </group>

      {/* Recessed downlights — 4 spots */}
      {[
        [-roomW * 0.3, backZ + roomD * 0.25],
        [roomW * 0.3, backZ + roomD * 0.25],
        [-roomW * 0.3, backZ + roomD * 0.6],
        [roomW * 0.3, backZ + roomD * 0.6],
      ].map(([x, z], i) => (
        <group key={`dl-${i}`} position={[x, ceilY - 0.5, z]}>
          <mesh>
            <cylinderGeometry args={[4, 4, 1.5, 16]} />
            <meshStandardMaterial color="#e0ddd5" roughness={0.8} metalness={0.1} />
          </mesh>
          <mesh position={[0, -1, 0]}>
            <circleGeometry args={[3, 16]} />
            <meshStandardMaterial color="#fff8ee" emissive="#fff5e6" emissiveIntensity={2} toneMapped={false} />
          </mesh>
          <pointLight position={[0, -3, 0]} color="#fff5e6" intensity={0.35} distance={120} decay={2} />
        </group>
      ))}
    </group>
  );
}

// Preload all dynamically generated GLTF assets into cache instantly
Object.values(ASSET_MAP).forEach((asset: any) => {
  useGLTF.preload(asset.url);
});
