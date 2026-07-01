import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import './Prism.css';

export default function Prism({
  height = 3.5,
  baseWidth = 5.5,
  animationType = 'rotate',
  glow = 1,
  offset = { x: 0, y: 0 },
  noise = 0.32,
  transparent = true,
  scale = 3.6,
  hueShift = 0,
  colorFrequency = 1,
  hoverStrength = 1.25,
  inertia = 0.055,
  bloom = 1,
  suspendWhenOffscreen = true,
  timeScale = 0.5,
  maxPixelRatio = 1.25,
  className = '',
}) {
  const containerRef = useRef(null);
  const rafRef = useRef(null);
  const visibleRef = useRef(!suspendWhenOffscreen);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return undefined;

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const renderer = new THREE.WebGLRenderer({
      antialias: false,
      alpha: transparent,
      depth: false,
      stencil: false,
      powerPreference: 'low-power',
    });
    renderer.setClearColor(0x000000, transparent ? 0 : 1);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, maxPixelRatio));
    container.prepend(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    const geometry = new THREE.PlaneGeometry(2, 2);
    const pointer = new THREE.Vector2(0, 0);
    const targetPointer = new THREE.Vector2(0, 0);

    const material = new THREE.ShaderMaterial({
      transparent,
      depthWrite: false,
      depthTest: false,
      uniforms: {
        uTime: { value: 0 },
        uResolution: { value: new THREE.Vector2(1, 1) },
        uHeight: { value: Math.max(0.001, height) },
        uBaseHalf: { value: Math.max(0.001, baseWidth * 0.5) },
        uGlow: { value: Math.max(0, glow) },
        uOffset: { value: new THREE.Vector2(offset?.x ?? 0, offset?.y ?? 0) },
        uNoise: { value: Math.max(0, noise) },
        uScale: { value: Math.max(0.001, scale) },
        uHueShift: { value: hueShift || 0 },
        uColorFreq: { value: Math.max(0.01, colorFrequency || 1) },
        uBloom: { value: Math.max(0, bloom || 1) },
        uPointer: { value: pointer },
        uHoverStrength: { value: Math.max(0, hoverStrength || 1) },
        uMode: { value: animationType === '3drotate' ? 2 : animationType === 'hover' ? 1 : 0 },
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

        uniform vec2 uResolution;
        uniform float uTime;
        uniform float uHeight;
        uniform float uBaseHalf;
        uniform float uGlow;
        uniform vec2 uOffset;
        uniform float uNoise;
        uniform float uScale;
        uniform float uHueShift;
        uniform float uColorFreq;
        uniform float uBloom;
        uniform vec2 uPointer;
        uniform float uHoverStrength;
        uniform int uMode;
        varying vec2 vUv;

        float rand(vec2 co) {
          return fract(sin(dot(co, vec2(12.9898, 78.233))) * 43758.5453123);
        }

        mat2 rot(float a) {
          float c = cos(a);
          float s = sin(a);
          return mat2(c, -s, s, c);
        }

        mat3 hueRotation(float a) {
          float c = cos(a);
          float s = sin(a);
          mat3 w = mat3(
            0.299, 0.587, 0.114,
            0.299, 0.587, 0.114,
            0.299, 0.587, 0.114
          );
          mat3 u = mat3(
             0.701, -0.587, -0.114,
            -0.299,  0.413, -0.114,
            -0.300, -0.588,  0.886
          );
          mat3 v = mat3(
             0.168, -0.331,  0.500,
             0.328,  0.035, -0.500,
            -0.497,  0.296,  0.201
          );
          return w + u * c + v * s;
        }

        float sdTriangle(vec2 p, float width, float h) {
          vec2 q = vec2(abs(p.x), p.y);
          vec2 a = vec2(width, -h * 0.42);
          vec2 b = vec2(0.0, h * 0.58);
          vec2 e = b - a;
          vec2 pa = q - a;
          float side = dot(pa, normalize(vec2(e.y, -e.x)));
          float base = q.y + h * 0.42;
          return max(side, -base);
        }

        void main() {
          vec2 frag = gl_FragCoord.xy;
          vec2 uv = (frag - 0.5 * uResolution - uOffset) / max(uResolution.y, 1.0);
          uv *= uScale;

          float t = uTime;
          if (uMode == 0) {
            uv *= rot(sin(t * 0.32) * 0.11);
          } else if (uMode == 1) {
            uv.x += uPointer.x * 0.16 * uHoverStrength;
            uv.y += uPointer.y * 0.12 * uHoverStrength;
            uv *= rot(uPointer.x * -0.18 * uHoverStrength);
          } else {
            uv *= rot(t * 0.18);
            uv.y += sin(t * 0.37) * 0.08;
          }

          float width = uBaseHalf * 0.105;
          float h = uHeight * 0.15;
          float d = sdTriangle(uv, width, h);
          float body = exp(-abs(d) * 16.0);

          vec2 leftAxis = uv - vec2(-width * 0.42, -h * 0.05);
          vec2 rightAxis = uv - vec2(width * 0.42, -h * 0.05);
          float leftRay = exp(-abs(leftAxis.x + leftAxis.y * 0.72) * 18.0);
          float rightRay = exp(-abs(rightAxis.x - rightAxis.y * 0.72) * 18.0);
          float core = smoothstep(0.56, 0.0, length(uv * vec2(0.78, 1.24)));

          float bands = sin((uv.y * 5.6 + uv.x * 2.7 + t * 0.9) * uColorFreq);
          vec3 orange = vec3(1.0, 0.33, 0.05);
          vec3 amber = vec3(1.0, 0.77, 0.38);
          vec3 cyan = vec3(0.2, 0.76, 1.0);
          vec3 violet = vec3(0.56, 0.34, 1.0);
          vec3 color = mix(orange, amber, smoothstep(-0.4, 0.9, bands));
          color = mix(color, cyan, smoothstep(0.18, 0.82, rightRay + core * 0.42));
          color = mix(color, violet, smoothstep(0.3, 0.9, leftRay * 0.7));

          float prism = (body * 0.82 + core * 0.28 + leftRay * 0.23 + rightRay * 0.27) * uGlow * uBloom;
          float bleed = exp(-length(uv * vec2(0.74, 1.05)) * 2.05) * 0.22 * uGlow;
          float alpha = clamp(prism * 0.52 + bleed, 0.0, 0.72);

          float grain = rand(frag + t * 23.0) - 0.5;
          color += grain * uNoise * 0.14;
          color = clamp(color, 0.0, 1.0);

          if (abs(uHueShift) > 0.0001) {
            color = clamp(hueRotation(uHueShift) * color, 0.0, 1.0);
          }

          gl_FragColor = vec4(color, alpha);
        }
      `,
    });

    scene.add(new THREE.Mesh(geometry, material));

    const resize = () => {
      const rect = container.getBoundingClientRect();
      renderer.setSize(rect.width || 1, rect.height || 1, false);
      material.uniforms.uResolution.value.set(rect.width || 1, rect.height || 1);
    };

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(container);
    resize();

    const handlePointerMove = (event) => {
      const rect = container.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      targetPointer.set(((event.clientX - rect.left) / rect.width) * 2 - 1, -(((event.clientY - rect.top) / rect.height) * 2 - 1));
    };

    if (animationType === 'hover') {
      window.addEventListener('pointermove', handlePointerMove, { passive: true });
    }

    const startedAt = performance.now();
    let running = false;

    const renderFrame = (now) => {
      pointer.lerp(targetPointer, inertia);
      material.uniforms.uPointer.value.copy(pointer);
      material.uniforms.uTime.value = reduceMotion ? 0.6 : ((now - startedAt) * 0.001 * timeScale);
      renderer.render(scene, camera);
    };

    const stopLoop = () => {
      running = false;
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    };

    const tick = (now) => {
      if (document.hidden || (suspendWhenOffscreen && !visibleRef.current)) {
        stopLoop();
        return;
      }

      renderFrame(now);
      rafRef.current = requestAnimationFrame(tick);
    };

    const startLoop = () => {
      if (running || reduceMotion) return;
      running = true;
      rafRef.current = requestAnimationFrame(tick);
    };

    let observer = null;
    if (suspendWhenOffscreen) {
      observer = new IntersectionObserver(([entry]) => {
        visibleRef.current = Boolean(entry?.isIntersecting);
        if (visibleRef.current) {
          if (reduceMotion) renderFrame(performance.now());
          startLoop();
        } else {
          stopLoop();
        }
      });
      observer.observe(container);
    }

    const handleVisibility = () => {
      if (document.hidden) {
        stopLoop();
      } else if (!suspendWhenOffscreen || visibleRef.current) {
        if (reduceMotion) renderFrame(performance.now());
        startLoop();
      }
    };

    document.addEventListener('visibilitychange', handleVisibility);

    if (reduceMotion) {
      renderFrame(performance.now());
    } else if (!suspendWhenOffscreen) {
      startLoop();
    }

    return () => {
      stopLoop();
      document.removeEventListener('visibilitychange', handleVisibility);
      if (animationType === 'hover') window.removeEventListener('pointermove', handlePointerMove);
      resizeObserver.disconnect();
      observer?.disconnect();
      geometry.dispose();
      material.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
      if (renderer.domElement.parentNode === container) container.removeChild(renderer.domElement);
    };
  }, [
    animationType,
    baseWidth,
    bloom,
    colorFrequency,
    glow,
    height,
    hoverStrength,
    inertia,
    maxPixelRatio,
    noise,
    offset?.x,
    offset?.y,
    scale,
    suspendWhenOffscreen,
    timeScale,
    transparent,
    hueShift,
  ]);

  return <div className={`prism-container ${className}`} ref={containerRef} />;
}
