import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';

export default function OrbitCanvas() {
  const mountRef = useRef(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const width = container.clientWidth || 260;
    const height = container.clientHeight || 220;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
    camera.position.z = 5;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    } catch {
      return;
    }
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    container.appendChild(renderer.domElement);

    // Wireframe planet
    const planetGeo = new THREE.IcosahedronGeometry(1.35, 2);
    const planetMat = new THREE.MeshBasicMaterial({
      color: 0x4ade80,
      wireframe: true,
      transparent: true,
      opacity: 0.35,
    });
    const planet = new THREE.Mesh(planetGeo, planetMat);
    scene.add(planet);

    // Orbit ring
    const ringGeo = new THREE.TorusGeometry(2.1, 0.02, 8, 64);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0x94a3b8,
      transparent: true,
      opacity: 0.45,
    });
    const ring = new THREE.Mesh(ringGeo, ringMat);
    ring.rotation.x = Math.PI / 2.6;
    scene.add(ring);

    // Small satellite
    const satGeo = new THREE.BoxGeometry(0.22, 0.22, 0.22);
    const satMat = new THREE.MeshBasicMaterial({ color: 0x4ade80 });
    const sat = new THREE.Mesh(satGeo, satMat);
    scene.add(sat);

    let frameId;
    let angle = 0;

    const renderFrame = () => {
      if (!prefersReduced) {
        planet.rotation.y += 0.004;
        angle += 0.015;
      }
      sat.position.x = Math.cos(angle) * 2.1;
      sat.position.z = Math.sin(angle) * 2.1 * Math.cos(Math.PI / 2.6);
      sat.position.y = Math.sin(angle) * 2.1 * Math.sin(Math.PI / 2.6);
      renderer.render(scene, camera);
      if (!prefersReduced) {
        frameId = requestAnimationFrame(renderFrame);
      }
    };

    renderFrame();

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || 260;
      const h = container.clientHeight || 220;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };

    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      if (frameId) cancelAnimationFrame(frameId);
      renderer.dispose();
      planetGeo.dispose();
      planetMat.dispose();
      ringGeo.dispose();
      ringMat.dispose();
      satGeo.dispose();
      satMat.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return <div ref={mountRef} className="w-full h-[220px]" aria-hidden="true" />;
}
