'use client';

/* eslint-disable react/no-unknown-property */

import { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { useReducedMotion } from 'motion/react';
import * as THREE from 'three';

import './Globe3D.css';

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

// Latitude / longitude in degrees to a point on the sphere, with 0° lng facing the camera.
const toVector = (lat, lng, radius) => {
  const phi = ((90 - lat) * Math.PI) / 180;
  const theta = ((lng + 180) * Math.PI) / 180;
  return new THREE.Vector3(
    -radius * Math.sin(phi) * Math.cos(theta),
    radius * Math.cos(phi),
    radius * Math.sin(phi) * Math.sin(theta)
  );
};

const initials = name => {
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

function DotField({ color, texture }) {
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

function Atmosphere({ color, strength }) {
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
}) {
  const group = useRef(null);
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
    if (!showArcs || bases.length < 2) return [];
    const color = new THREE.Color(arcColor);
    return bases
      .slice(0, -1)
      .map((base, index) => {
        const start = base.clone().normalize().multiplyScalar(1.012);
        const end = bases[index + 1].clone().normalize().multiplyScalar(1.012);
        const angle = start.angleTo(end);
        if (angle < 0.12) return null;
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
        return new THREE.Line(geometry, material);
      })
      .filter(Boolean);
  }, [bases, dark, arcColor, showArcs]);

  useEffect(
    () => () =>
      arcs.forEach(line => {
        line.geometry.dispose();
        line.material.dispose();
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

export default function Globe3D({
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
}) {
  const reduceMotion = useReducedMotion();
  const markerRefs = useRef(new Map());
  const [hovered, setHovered] = useState(null);
  const rotation = useRef({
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

  const handlePointerDown = event => {
    if (!dragRotate || event.button !== 0 || event.target.closest('[data-globe-marker]')) return;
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

  const handlePointerMove = event => {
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

  const handlePointerUp = event => {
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
      className={['globe3d', className].filter(Boolean).join(' ')}
      data-dark={dark ? '' : undefined}
      role="group"
      aria-label={`${label}${list.length ? `, ${list.length} markers` : ''}`}
      style={{ '--g3-size': `${size}px`, '--g3-marker-size': `${markerSize}px` }}
    >
      <div className="globe3d__halo" aria-hidden="true" />

      <div
        className="globe3d__stage"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
      >
        <Canvas
          camera={{ position: [0, 0, 3.2], fov: 42 }}
          dpr={[1, 2]}
          gl={{ antialias: true, alpha: true }}
          fallback={<div className="globe3d__fallback" />}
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

      <div className="globe3d__markers">
        {list.map((marker, index) => (
          <button
            key={`${marker.name}-${marker.lat}-${marker.lng}-${index}`}
            type="button"
            ref={element => {
              if (element) markerRefs.current.set(index, element);
              else markerRefs.current.delete(index);
            }}
            className={['globe3d__marker', markerClassName].filter(Boolean).join(' ')}
            data-globe-marker={marker.name}
            aria-label={
              marker.src
                ? `${marker.label || marker.name}${marker.label ? `, ${marker.name}` : ''}`
                : `${initials(marker.name)} ${marker.label || marker.name}${marker.label ? `, ${marker.name}` : ''}`
            }
            style={{ visibility: 'hidden', opacity: 0 }}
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
              <img className="globe3d__photo" src={marker.src} alt="" loading="lazy" draggable={false} />
            ) : (
              <span aria-hidden="true">{initials(marker.name)}</span>
            )}
            <span className="globe3d__tip" aria-hidden="true">
              {marker.label || marker.name}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}
