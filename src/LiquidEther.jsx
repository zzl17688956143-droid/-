import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import './LiquidEther.css';

const DEFAULT_COLORS = ['#ff7a1a', '#ffbe80', '#38bdf8'];

function parseColor(value, fallback) {
  try {
    return new THREE.Color(value || fallback);
  } catch {
    return new THREE.Color(fallback);
  }
}

export default function LiquidEther({
  colors = DEFAULT_COLORS,
  mouseForce = 16,
  cursorSize = 140,
  resolution = 0.65,
  autoDemo = true,
  autoSpeed = 0.42,
  autoIntensity = 1.4,
  autoResumeDelay = 1600,
  className = '',
  style = {},
}) {
  const mountRef = useRef(null);
  const rafRef = useRef(null);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return undefined;

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const colorStops = colors.length ? colors : DEFAULT_COLORS;
    const pointer = new THREE.Vector2(0.28, -0.18);
    const target = new THREE.Vector2(0.28, -0.18);
    const previous = new THREE.Vector2(0.28, -0.18);
    let lastInteraction = performance.now();
    let pointerPower = 0;
    let renderer;

    try {
      renderer = new THREE.WebGLRenderer({
        antialias: false,
        alpha: true,
        depth: false,
        stencil: false,
        powerPreference: 'low-power',
      });
    } catch {
      mount.classList.add('liquid-ether-fallback');
      return () => mount.classList.remove('liquid-ether-fallback');
    }

    renderer.setClearColor(0x000000, 0);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    mount.prepend(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    const geometry = new THREE.PlaneGeometry(2, 2);
    const material = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      depthTest: false,
      uniforms: {
        uTime: { value: 0 },
        uResolution: { value: new THREE.Vector2(1, 1) },
        uPointer: { value: pointer },
        uPointerPower: { value: 0 },
        uCursorSize: { value: cursorSize },
        uColor0: { value: parseColor(colorStops[0], DEFAULT_COLORS[0]) },
        uColor1: { value: parseColor(colorStops[1], DEFAULT_COLORS[1]) },
        uColor2: { value: parseColor(colorStops[2], DEFAULT_COLORS[2]) },
      },
      vertexShader: `
        varying vec2 vUv;

        void main() {
          vUv = uv;
          gl_Position = vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        precision highp float;

        uniform float uTime;
        uniform vec2 uResolution;
        uniform vec2 uPointer;
        uniform float uPointerPower;
        uniform float uCursorSize;
        uniform vec3 uColor0;
        uniform vec3 uColor1;
        uniform vec3 uColor2;
        varying vec2 vUv;

        float blob(vec2 p, vec2 center, float radius) {
          vec2 d = p - center;
          return radius / max(dot(d, d), 0.012);
        }

        float ripple(vec2 p, vec2 center, float speed, float scale) {
          float d = length(p - center);
          return sin(d * scale - uTime * speed) * exp(-d * 1.45);
        }

        void main() {
          vec2 uv = vUv;
          vec2 p = uv * 2.0 - 1.0;
          float aspect = uResolution.x / max(uResolution.y, 1.0);
          p.x *= aspect;

          vec2 pointer = uPointer;
          pointer.x *= aspect;

          float t = uTime * 0.48;
          vec2 driftA = vec2(sin(t * 0.72) * 0.88, cos(t * 0.56) * 0.44);
          vec2 driftB = vec2(cos(t * 0.38 + 1.8) * 0.72, sin(t * 0.84 + 0.4) * 0.62);
          vec2 driftC = vec2(sin(t * 0.52 + 2.7) * 0.54, cos(t * 0.33 + 1.2) * 0.76);

          float field = 0.0;
          field += blob(p, driftA, 0.09);
          field += blob(p, driftB, 0.07);
          field += blob(p, driftC, 0.06);
          field += blob(p, pointer, mix(0.05, 0.15, clamp(uPointerPower, 0.0, 1.0)));

          float brush = smoothstep(0.72, 0.0, length((p - pointer) * vec2(1.0, aspect)));
          float wave = ripple(p, pointer, 5.4, mix(7.0, 13.0, clamp(uPointerPower, 0.0, 1.0)));
          float grain = sin((p.x + p.y) * 18.0 + uTime * 0.7) * 0.018;
          float veil = smoothstep(0.36, 1.42, field + wave * 0.18 + brush * 0.42 + grain);

          vec3 hot = mix(uColor0, uColor1, smoothstep(-0.7, 0.9, p.y + sin(t + p.x) * 0.22));
          vec3 chroma = mix(hot, uColor2, smoothstep(0.25, 1.2, field + brush * 0.7));
          chroma += uColor0 * brush * (0.18 + uPointerPower * 0.22);

          float edgeFade = smoothstep(1.55, 0.2, length(p * vec2(0.82, 1.06)));
          float alpha = veil * edgeFade * 0.5 + brush * 0.16;
          alpha *= 0.62;

          gl_FragColor = vec4(chroma, alpha);
        }
      `,
    });

    scene.add(new THREE.Mesh(geometry, material));

    const resize = () => {
      const rect = mount.getBoundingClientRect();
      const width = Math.max(1, Math.floor(rect.width * resolution));
      const height = Math.max(1, Math.floor(rect.height * resolution));
      renderer.setSize(rect.width || 1, rect.height || 1, false);
      material.uniforms.uResolution.value.set(width, height);
    };

    const setPointer = (clientX, clientY) => {
      const rect = mount.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const inside =
        clientX >= rect.left && clientX <= rect.right && clientY >= rect.top && clientY <= rect.bottom;
      if (!inside) return;
      target.set(((clientX - rect.left) / rect.width) * 2 - 1, -(((clientY - rect.top) / rect.height) * 2 - 1));
      lastInteraction = performance.now();
    };

    const handlePointerMove = (event) => {
      setPointer(event.clientX, event.clientY);
    };

    const handleTouchMove = (event) => {
      if (event.touches.length) setPointer(event.touches[0].clientX, event.touches[0].clientY);
    };

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(mount);
    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('touchmove', handleTouchMove, { passive: true });
    resize();

    const animate = (now) => {
      const seconds = now * 0.001;
      const idleFor = now - lastInteraction;

      if (autoDemo && idleFor > autoResumeDelay) {
        const autoT = seconds * autoSpeed;
        const autoRadius = 0.42 + Math.sin(autoT * 0.7) * 0.12;
        target.set(Math.sin(autoT * 1.2) * autoRadius, Math.cos(autoT * 0.84) * autoRadius);
        pointerPower = Math.max(pointerPower, 0.22 * autoIntensity);
      }

      previous.copy(pointer);
      pointer.lerp(target, reduceMotion ? 0.015 : 0.055);
      const motion = pointer.distanceTo(previous) * mouseForce;
      pointerPower = Math.max(motion * 0.18, pointerPower * 0.9);

      material.uniforms.uTime.value = reduceMotion ? 0.8 : seconds;
      material.uniforms.uPointer.value.copy(pointer);
      material.uniforms.uPointerPower.value = Math.min(pointerPower, 1.0);
      material.uniforms.uCursorSize.value = cursorSize;
      renderer.render(scene, camera);

      rafRef.current = requestAnimationFrame(animate);
    };

    rafRef.current = requestAnimationFrame(animate);

    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('touchmove', handleTouchMove);
      resizeObserver.disconnect();
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      geometry.dispose();
      material.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
      if (renderer.domElement.parentNode === mount) mount.removeChild(renderer.domElement);
    };
  }, [autoDemo, autoIntensity, autoResumeDelay, autoSpeed, colors, cursorSize, mouseForce, resolution]);

  return <div ref={mountRef} className={`liquid-ether-container ${className}`} style={style} />;
}
