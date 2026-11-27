'use client';

/* eslint-disable react/no-unknown-property */

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { useReducedMotion } from 'motion/react';
import * as THREE from 'three';

export interface GlobeMarker {
  lat: number;
  lng: number;
  name: string;
  src?: string;
  label?: string;
}

export interface Globe3DProps {
  markers?: GlobeMarker[];
  size?: number;
  markerSize?: number;
  rotateSpeed?: number;
  dragRotate?: boolean;
  showAtmosphere?: boolean;
  showArcs?: boolean;
  dotColor?: string;
  atmosphereColor?: string;
  dark?: boolean;
  label?: string;
  onMarkerClick?: (marker: GlobeMarker) => void;
  className?: string;
  markerClassName?: string;
}

interface RotationState {
  x: number;
  y: number;
  tx: number;
  ty: number;
  dragging: boolean;
  paused: boolean;
  velocity: number;
  lastX: number;
  lastTime: number;
  startX: number;
  startY: number;
  baseX: number;
  baseY: number;
}

interface MarkerRefs {
  current: Map<number, HTMLButtonElement>;
}

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

// Latitude / longitude in degrees to a point on the sphere, with 0° lng facing the camera.
const toVector = (lat: number, lng: number, radius: number) => {
  const phi = ((90 - lat) * Math.PI) / 180;
  const theta = ((lng + 180) * Math.PI) / 180;
  return new THREE.Vector3(
    -radius * Math.sin(phi) * Math.cos(theta),
    radius * Math.cos(phi),
    radius * Math.sin(phi) * Math.sin(theta)
  );
};

const initials = (name: string) => {
  const parts = String(name || '')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (!parts.length) return '?';
  return (parts[0][0] + (parts.length > 1 ? parts[parts.length - 1][0] : '')).toUpperCase();
};

// A soft round sprite so the point cloud reads as dots instead of squares.
const makeDotTexture = () => {
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 64;
  const context = canvas.getContext('2d');
  if (!context) return new THREE.CanvasTexture(canvas);
  const gradient = context.createRadialGradient(32, 32, 0, 32, 32, 32);
  gradient.addColorStop(0, 'rgba(255,255,255,1)');
  gradient.addColorStop(0.45, 'rgba(255,255,255,0.95)');
  gradient.addColorStop(1, 'rgba(255,255,255,0)');
  context.fillStyle = gradient;
  context.beginPath();
  context.arc(32, 32, 32, 0, Math.PI * 2);
  context.fill();
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
};

function DotField({ color, texture }: { color: string; texture: THREE.Texture }) {
  const geometry = useMemo(() => {
    const count = 3200;
    const positions = new Float32Array(count * 3);
    const golden = Math.PI * (3 - Math.sqrt(5));
    for (let index = 0; index < count; index += 1) {
      const y = 1 - (index / (count - 1)) * 2;
      const ring = Math.sqrt(Math.max(0, 1 - y * y));
      const angle = golden * index;
      positions[index * 3] = Math.cos(angle) * ring * 1.002;
      positions[index * 3 + 1] = y * 1.002;
      positions[index * 3 + 2] = Math.sin(angle) * ring * 1.002;
    }
    const buffer = new THREE.BufferGeometry();
    buffer.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    return buffer;
  }, []);

  useEffect(() => () => geometry.dispose(), [geometry]);

  return (
    <points geometry={geometry}>
      <pointsMaterial
        map={texture}
        color={color}
        size={0.03}
        sizeAttenuation
        transparent
        opacity={0.95}
        depthWrite={false}
      />
    </points>
  );
}

const ATMOSPHERE_VERTEX = `
  varying vec3 vNormal;
  void main() {
    vNormal = normalize(normalMatrix * normal);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const ATMOSPHERE_FRAGMENT = `
  uniform vec3 uColor;
  uniform float uStrength;
  varying vec3 vNormal;
  void main() {
    float rim = pow(0.66 - dot(vNormal, vec3(0.0, 0.0, 1.0)), 5.0);
    gl_FragColor = vec4(uColor, 1.0) * clamp(rim, 0.0, 1.0) * uStrength;
  }
`;

function Atmosphere({ color, strength }: { color: string; strength: number }) {
  const uniforms = useMemo(
    () => ({ uColor: { value: new THREE.Color(color) }, uStrength: { value: strength } }),
    [color, strength]
  );

  return (
    <mesh scale={1.18}>
      <sphereGeometry args={[1, 48, 48]} />
      <shaderMaterial
        side={THREE.BackSide}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        uniforms={uniforms}
        vertexShader={ATMOSPHERE_VERTEX}
        fragmentShader={ATMOSPHERE_FRAGMENT}
      />
    </mesh>
  );
}

interface SceneProps {
  bases: THREE.Vector3[];
  rotation: { current: RotationState };
  markerRefs: MarkerRefs;
  dark: boolean;
  rotateSpeed: number;
  reduceMotion: boolean;
  dotColor: string;
  atmosphereColor: string;
  showAtmosphere: boolean;
  showArcs: boolean;
  hoveredIndex: number | null;
}

function Scene({
  bases,
  rotation,
  markerRefs,
  dark,
  rotateSpeed,
  reduceMotion,
  dotColor,
  atmosphereColor,
  showAtmosphere,
  showArcs,
  hoveredIndex
}: SceneProps) {
  const group = useRef<THREE.Group>(null);
  const { camera, size } = useThree();
  const dotTexture = useMemo(() => makeDotTexture(), []);
  const euler = useMemo(() => new THREE.Euler(), []);
  const vector = useMemo(() => new THREE.Vector3(), []);
  const projected = useMemo(() => new THREE.Vector3(), []);
  const surface = dark ? '#0a1020' : '#cfd8ff';
  const arcColor = dark ? '#a5b4fc' : '#4f46e5';

  useEffect(() => () => dotTexture.dispose(), [dotTexture]);

  // Great-circle style arcs between neighbouring pins, fading out at both ends.
  const arcs = useMemo(() => {
    const lines: THREE.Line[] = [];
    if (!showArcs || bases.length < 2) return lines;
    const color = new THREE.Color(arcColor);
    for (let index = 0; index < bases.length - 1; index += 1) {
      const start = bases[index].clone().normalize().multiplyScalar(1.012);
      const end = bases[index + 1].clone().normalize().multiplyScalar(1.012);
      const angle = start.angleTo(end);
      if (angle < 0.12) continue;
      const mid = start
        .clone()
        .add(end)
        .normalize()
        .multiplyScalar(1 + Math.min(0.38, angle * 0.3));
      const curve = new THREE.QuadraticBezierCurve3(start, mid, end);
      const points = curve.getPoints(48);
      const positions = new Float32Array(points.length * 3);
      const colors = new Float32Array(points.length * 3);
      points.forEach((point, pointIndex) => {
        positions.set([point.x, point.y, point.z], pointIndex * 3);
        const fade = Math.sin((pointIndex / (points.length - 1)) * Math.PI);
        colors.set([color.r * fade, color.g * fade, color.b * fade], pointIndex * 3);
      });
      const geometry = new THREE.BufferGeometry();
      geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
      geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
      const material = new THREE.LineBasicMaterial({
        vertexColors: true,
        transparent: true,
        opacity: dark ? 0.7 : 0.75,
        depthWrite: false
      });
      lines.push(new THREE.Line(geometry, material));
    }
    return lines;
  }, [bases, dark, arcColor, showArcs]);

  useEffect(
    () => () =>
      arcs.forEach(line => {
        line.geometry.dispose();
        (line.material as THREE.Material).dispose();
      }),
    [arcs]
  );

  useFrame((_, delta) => {
    const state = rotation.current;
    const step = Math.min(delta, 0.05);

    if (!state.paused && !state.dragging && !reduceMotion) state.ty += step * rotateSpeed;

    // Fling: keep the drag velocity, then bleed it off.
    if (!state.dragging && state.velocity) {
      state.ty += state.velocity * step;
      state.velocity *= Math.exp(-step * 2.6);
      if (Math.abs(state.velocity) < 0.01) state.velocity = 0;
    }

    const smoothing = 1 - Math.exp(-step * 9);
    state.x += (state.tx - state.x) * smoothing;
    state.y += (state.ty - state.y) * smoothing;

    if (group.current) group.current.rotation.set(state.x, state.y, 0);
    euler.set(state.x, state.y, 0, 'XYZ');

    for (let index = 0; index < bases.length; index += 1) {
      const element = markerRefs.current.get(index);
      if (!element) continue;

      vector.copy(bases[index]).applyEuler(euler);
      projected.copy(vector).project(camera);

      const front = vector.z > 0.12;
      const depth = clamp(vector.z, 0, 1);
      const x = (projected.x * 0.5 + 0.5) * size.width;
      const y = (-projected.y * 0.5 + 0.5) * size.height;

      element.style.visibility = front ? 'visible' : 'hidden';
      element.style.opacity = front ? '1' : '0';
      const lift = hoveredIndex === index ? 1.14 : 1;
      element.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) translate(-50%, -50%) scale(${(
        (0.84 + depth * 0.16) *
        lift
      ).toFixed(3)})`;
      element.style.zIndex = String(20 + Math.round(depth * 20));
    }
  });

  return (
    <>
      <ambientLight intensity={dark ? 0.5 : 0.95} />
      <directionalLight position={[2.4, 1.8, 2.6]} intensity={dark ? 1.6 : 0.9} color="#c7d2fe" />
      <directionalLight position={[-2.2, -1.4, -1.6]} intensity={0.5} color={atmosphereColor} />

      <group ref={group}>
        {arcs.map((line, index) => (
          <primitive key={`arc-${index}`} object={line} />
        ))}
        <mesh>
          <sphereGeometry args={[0.996, 64, 64]} />
          <meshStandardMaterial color={surface} roughness={0.92} metalness={0.02} />
        </mesh>
        <DotField color={dotColor} texture={dotTexture} />
      </group>

      {showAtmosphere ? <Atmosphere color={atmosphereColor} strength={dark ? 0.9 : 0.5} /> : null}
    </>
  );
}

const Globe3D: React.FC<Globe3DProps> = ({
  markers = [],
  size = 380,
  markerSize = 44,
  rotateSpeed = 0.16,
  dragRotate = true,
  showAtmosphere = true,
  showArcs = true,
  dotColor = '',
  atmosphereColor = '',
  dark = false,
  label = 'Globe',
  onMarkerClick,
  className = '',
  markerClassName = ''
}) => {
  const reduceMotion = useReducedMotion();
  const markerRefs = useRef<Map<number, HTMLButtonElement>>(new Map());
  const [hovered, setHovered] = useState<number | null>(null);
  const rotation = useRef<RotationState>({
    x: 0.3,
    y: -0.9,
    tx: 0.3,
    ty: -0.9,
    dragging: false,
    paused: false,
    velocity: 0,
    startX: 0,
    startY: 0,
    baseX: 0,
    baseY: 0,
    lastX: 0,
    lastTime: 0
  });

  const list = Array.isArray(markers) ? markers : [];
  const dots = dotColor || (dark ? '#a5b4fc' : '#312e81');
  const glow = atmosphereColor || '#6366f1';
  const bases = useMemo(
    () =>
      (Array.isArray(markers) ? markers : []).map(marker =>
        toVector(Number(marker.lat) || 0, Number(marker.lng) || 0, 1.02)
      ),
    [markers]
  );

  const handlePointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    const target = event.target as HTMLElement;
    if (!dragRotate || event.button !== 0 || target.closest('[data-globe-marker]')) return;
    const state = rotation.current;
    state.dragging = true;
    state.startX = event.clientX;
    state.startY = event.clientY;
    state.baseX = state.tx;
    state.baseY = state.ty;
    state.velocity = 0;
    state.lastX = event.clientX;
    state.lastTime = performance.now();
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    const state = rotation.current;
    if (!state.dragging) return;
    const now = performance.now();
    const elapsed = Math.max(16, now - state.lastTime);
    state.velocity = clamp((((event.clientX - state.lastX) * 0.007) / elapsed) * 1000, -8, 8);
    state.lastX = event.clientX;
    state.lastTime = now;
    state.tx = clamp(state.baseX + (event.clientY - state.startY) * 0.006, -1.05, 1.05);
    state.ty = state.baseY + (event.clientX - state.startX) * 0.007;
  };

  const handlePointerUp = (event: React.PointerEvent<HTMLDivElement>) => {
    const state = rotation.current;
    if (!state.dragging) return;
    state.dragging = false;
    if (performance.now() - state.lastTime > 140) state.velocity = 0;
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
  };

  const pause = () => {
    rotation.current.paused = true;
  };
  const resume = () => {
    rotation.current.paused = false;
  };

  return (
    <div
      className={`relative aspect-square max-w-full select-none ${className}`}
      data-dark={dark ? '' : undefined}
      role="group"
      aria-label={`${label}${list.length ? `, ${list.length} markers` : ''}`}
      style={{ width: size, maxWidth: '100%' } as React.CSSProperties}
    >
      <div
        className={`pointer-events-none absolute inset-[13%] rounded-full bg-[radial-gradient(circle_at_50%_44%,rgba(99,102,241,0.24),rgba(99,102,241,0.08)_54%,transparent_72%)] blur-[12px] ${dark ? '' : 'opacity-0'}`}
        aria-hidden="true"
      />

      <div
        className="absolute inset-0 cursor-grab touch-none active:cursor-grabbing"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
      >
        <Canvas
          camera={{ position: [0, 0, 3.2], fov: 42 }}
          dpr={[1, 2]}
          gl={{ antialias: true, alpha: true }}
          fallback={
            <div className="h-full w-full rounded-full bg-[radial-gradient(circle_at_38%_32%,#c7d2fe,#4f46e5_62%,#1e1b4b)]" />
          }
        >
          <Scene
            bases={bases}
            rotation={rotation}
            markerRefs={markerRefs}
            dark={dark}
            rotateSpeed={reduceMotion ? 0 : rotateSpeed}
            reduceMotion={Boolean(reduceMotion)}
            dotColor={dots}
            atmosphereColor={glow}
            showAtmosphere={showAtmosphere}
            showArcs={showArcs}
            hoveredIndex={hovered}
          />
        </Canvas>
      </div>

      <div className="pointer-events-none absolute inset-0">
        {list.map((marker, index) => (
          <button
            key={`${marker.name}-${marker.lat}-${marker.lng}-${index}`}
            type="button"
            ref={element => {
              if (element) markerRefs.current.set(index, element);
              else markerRefs.current.delete(index);
            }}
            className={`group pointer-events-auto absolute top-0 left-0 grid cursor-pointer place-items-center rounded-full border-2 p-0 font-semibold shadow-[0_0_0_6px_rgba(99,102,241,0.12),0_6px_16px_rgba(2,6,23,0.38)] transition-shadow duration-200 hover:border-indigo-300 hover:shadow-[0_0_0_8px_rgba(99,102,241,0.18),0_8px_22px_rgba(2,6,23,0.45)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-indigo-400 ${
              dark ? 'border-zinc-900/95 bg-zinc-50 text-zinc-900' : 'border-white/90 bg-zinc-900 text-zinc-50'
            } ${markerClassName}`}
            data-globe-marker={marker.name}
            aria-label={
              marker.src
                ? `${marker.label || marker.name}${marker.label ? `, ${marker.name}` : ''}`
                : `${initials(marker.name)} ${marker.label || marker.name}${marker.label ? `, ${marker.name}` : ''}`
            }
            style={{
              width: markerSize,
              height: markerSize,
              fontSize: markerSize * 0.32,
              visibility: 'hidden',
              opacity: 0,
              willChange: 'transform, opacity'
            }}
            onPointerEnter={() => {
              pause();
              setHovered(index);
            }}
            onPointerLeave={() => {
              resume();
              setHovered(null);
            }}
            onFocus={() => {
              pause();
              setHovered(index);
            }}
            onBlur={() => {
              resume();
              setHovered(null);
            }}
            onClick={() => onMarkerClick?.(marker)}
          >
            {marker.src ? (
              <img
                className="h-full w-full rounded-full object-cover"
                src={marker.src}
                alt=""
                loading="lazy"
                draggable={false}
              />
            ) : (
              <span aria-hidden="true">{initials(marker.name)}</span>
            )}
            <span
              className={`pointer-events-none absolute bottom-[calc(100%+10px)] left-1/2 translate-y-1 -translate-x-1/2 rounded-lg px-2.5 py-1.5 text-[11px] font-medium whitespace-nowrap opacity-0 shadow-lg transition duration-150 group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:translate-y-0 group-focus-visible:opacity-100 ${
                dark ? 'border border-white/10 bg-zinc-900 text-zinc-50' : 'bg-zinc-50 text-zinc-900'
              }`}
              aria-hidden="true"
            >
              {marker.label || marker.name}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
};

export default Globe3D;
