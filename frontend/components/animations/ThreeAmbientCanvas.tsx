'use client';

import { useEffect, useRef } from 'react';
import * as THREE from 'three';

function start2DFallback(container: HTMLDivElement, prefersReduced: boolean, isMobile: boolean) {
  const canvas = document.createElement('canvas');
  canvas.style.width = '100%';
  canvas.style.height = '100%';
  canvas.style.display = 'block';
  container.appendChild(canvas);

  const ctx = canvas.getContext('2d');
  if (!ctx) {
    return () => {
      if (canvas.parentNode === container) container.removeChild(canvas);
    };
  }

  let width = window.innerWidth;
  let height = window.innerHeight;
  const dpr = Math.min(window.devicePixelRatio || 1, 1.5);

  const resize = () => {
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  resize();

  const palette = ['rgba(59, 130, 246, 0.42)', 'rgba(56, 189, 248, 0.36)', 'rgba(139, 92, 246, 0.40)'];
  const count = isMobile ? 55 : 115;
  const particles = Array.from({ length: count }, (_, i) => ({
    x: Math.random() * width,
    y: Math.random() * height,
    r: isMobile ? 1 + Math.random() * 1.1 : 1.1 + Math.random() * 1.4,
    vx: (Math.random() - 0.5) * 0.22,
    vy: (Math.random() - 0.5) * 0.18,
    color: palette[i % palette.length]
  }));

  let mouseX = 0;
  let mouseY = 0;
  const onMouseMove = (e: MouseEvent) => {
    mouseX = (e.clientX / Math.max(width, 1) - 0.5) * 18;
    mouseY = (e.clientY / Math.max(height, 1) - 0.5) * 14;
  };

  window.addEventListener('resize', resize);
  window.addEventListener('mousemove', onMouseMove, { passive: true });

  let frameId = 0;
  const draw = () => {
    ctx.clearRect(0, 0, width, height);

    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      if (!prefersReduced) {
        p.x += p.vx;
        p.y += p.vy;
        if (p.x < -10) p.x = width + 10;
        if (p.x > width + 10) p.x = -10;
        if (p.y < -10) p.y = height + 10;
        if (p.y > height + 10) p.y = -10;
      }

      const px = p.x + mouseX * (p.r * 0.35);
      const py = p.y + mouseY * (p.r * 0.35);

      ctx.beginPath();
      ctx.arc(px, py, p.r, 0, Math.PI * 2);
      ctx.fillStyle = p.color;
      ctx.fill();
    }

    if (!prefersReduced) {
      frameId = requestAnimationFrame(draw);
    }
  };

  draw();

  return () => {
    cancelAnimationFrame(frameId);
    window.removeEventListener('resize', resize);
    window.removeEventListener('mousemove', onMouseMove);
    if (canvas.parentNode === container) {
      container.removeChild(canvas);
    }
  };
}

export function ThreeAmbientCanvas() {
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isMobile = window.innerWidth < 768;

    let renderer: THREE.WebGLRenderer | null = null;
    try {
      const testCanvas = document.createElement('canvas');
      const gl =
        testCanvas.getContext('webgl2', { failIfMajorPerformanceCaveat: false }) ||
        testCanvas.getContext('webgl', { failIfMajorPerformanceCaveat: false });
      if (!gl) {
        return start2DFallback(container, prefersReduced, isMobile);
      }

      renderer = new THREE.WebGLRenderer({
        alpha: true,
        antialias: false,
        powerPreference: 'default',
        failIfMajorPerformanceCaveat: false
      });
    } catch {
      return start2DFallback(container, prefersReduced, isMobile);
    }

    if (!renderer || !renderer.domElement) {
      return start2DFallback(container, prefersReduced, isMobile);
    }

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      55,
      window.innerWidth / Math.max(window.innerHeight, 1),
      0.1,
      1000
    );
    camera.position.z = 36;

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.25));
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setClearColor(0x000000, 0);
    container.appendChild(renderer.domElement);

    const count = isMobile ? 140 : 280;
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);

    const blue = new THREE.Color('#3B82F6');
    const cyan = new THREE.Color('#38BDF8');
    const violet = new THREE.Color('#8B5CF6');

    for (let i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 95;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 65;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 45;

      const c = i % 3 === 0 ? blue : i % 3 === 1 ? cyan : violet;
      colors[i * 3] = c.r;
      colors[i * 3 + 1] = c.g;
      colors[i * 3 + 2] = c.b;
    }

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    const material = new THREE.PointsMaterial({
      size: isMobile ? 0.16 : 0.19,
      vertexColors: true,
      transparent: true,
      opacity: 0.34,
      depthWrite: false
    });

    const points = new THREE.Points(geometry, material);
    scene.add(points);

    const wireGeo = new THREE.IcosahedronGeometry(14, 1);
    const wireMat = new THREE.MeshBasicMaterial({
      color: '#3B82F6',
      wireframe: true,
      transparent: true,
      opacity: 0.045
    });
    const wireMesh = new THREE.Mesh(wireGeo, wireMat);
    wireMesh.position.set(16, 4, -14);
    scene.add(wireMesh);

    let mouseX = 0;
    let mouseY = 0;
    let contextLost = false;
    let fallbackCleanup: (() => void) | null = null;
    let frameId = 0;

    const onMouseMove = (e: MouseEvent) => {
      mouseX = (e.clientX / Math.max(window.innerWidth, 1) - 0.5) * 2;
      mouseY = (e.clientY / Math.max(window.innerHeight, 1) - 0.5) * 2;
    };

    const onResize = () => {
      if (contextLost || !renderer) return;
      camera.aspect = window.innerWidth / Math.max(window.innerHeight, 1);
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    };

    const onContextLost = (e: Event) => {
      e.preventDefault();
      contextLost = true;
      cancelAnimationFrame(frameId);
      if (renderer && renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
      if (!fallbackCleanup) {
        fallbackCleanup = start2DFallback(container, prefersReduced, isMobile);
      }
    };

    renderer.domElement.addEventListener('webglcontextlost', onContextLost, false);
    window.addEventListener('mousemove', onMouseMove, { passive: true });
    window.addEventListener('resize', onResize);

    const animate = () => {
      if (contextLost || !renderer) return;
      if (!prefersReduced) {
        points.rotation.y += 0.00045;
        points.rotation.x += 0.00018;
        wireMesh.rotation.y -= 0.0007;
        wireMesh.rotation.x += 0.0004;

        camera.position.x += (mouseX * 1.8 - camera.position.x) * 0.025;
        camera.position.y += (-mouseY * 1.2 - camera.position.y) * 0.025;
        camera.lookAt(scene.position);
      }
      try {
        renderer.render(scene, camera);
      } catch {
        contextLost = true;
        if (renderer.domElement.parentNode === container) {
          container.removeChild(renderer.domElement);
        }
        if (!fallbackCleanup) {
          fallbackCleanup = start2DFallback(container, prefersReduced, isMobile);
        }
        return;
      }
      if (!prefersReduced) {
        frameId = requestAnimationFrame(animate);
      }
    };

    animate();

    return () => {
      cancelAnimationFrame(frameId);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('resize', onResize);
      if (renderer) {
        renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
        geometry.dispose();
        material.dispose();
        wireGeo.dispose();
        wireMat.dispose();
        renderer.dispose();
        if (renderer.domElement.parentNode === container) {
          container.removeChild(renderer.domElement);
        }
      }
      if (fallbackCleanup) {
        fallbackCleanup();
      }
    };
  }, []);

  return <div ref={containerRef} className="three-ambient-bg" aria-hidden="true" />;
}
