import { Injectable, OnDestroy } from '@angular/core';
import * as THREE from 'three';

/**
 * AfterDLifex Portfolio — Three.js Cosmic Background (Mobile Optimized)
 * Port of the legacy three-scene.js into an Angular service.
 * Black Hole, Accretion Disk, Nebula Particles, Star Birth, Supernova, Dust Trail
 * Pauses when tab hidden or while scrolling; reduced GPU load on mobile.
 */

interface ParticleSet {
  points: THREE.Points;
  geometry: THREE.BufferGeometry;
  material: THREE.PointsMaterial;
}

interface SupernovaParticle extends ParticleSet {
  positions: Float32Array;
  sizes: Float32Array;
  velocities: Float32Array;
  clock: number;
}

interface DustParticle extends ParticleSet {
  positions: Float32Array;
  sizes: Float32Array;
  lifetimes: Float32Array;
}

@Injectable({ providedIn: 'root' })
export class ThreeCosmosService implements OnDestroy {
  private scene: THREE.Scene | null = null;
  private camera: THREE.PerspectiveCamera | null = null;
  private renderer: THREE.WebGLRenderer | null = null;

  private blackHole: THREE.Mesh | null = null;
  private disk: THREE.Mesh | null = null;

  private nebulaParticles: ParticleSet[] = [];
  private starBirthParticles: ParticleSet[] = [];
  private supernovaParticlesList: SupernovaParticle[] = [];
  private dustParticles: DustParticle[] = [];

  private supernovaActive = false;
  private rotationAngle = 0;
  private nebulaPhase = 0;
  private animationId: number | null = null;
  private isRunning = false;
  private scrollTimer: ReturnType<typeof setTimeout> | null = null;

  private isSmallMobile = false;
  private isMobile = false;
  private disposed = false;

  private readonly cleanupFns: (() => void)[] = [];

  init(): void {
    this.disposed = false;
    this.isSmallMobile = window.innerWidth < 500;
    this.isMobile = window.innerWidth < 768;

    // On very small mobile, skip Three.js entirely to save GPU
    if (this.isSmallMobile && window.innerWidth < 360) return;

    this.buildScene();
    this.createNebulaParticles();
    this.createStarBirthParticles();
    this.createDustParticles();

    // Start after a small delay
    setTimeout(() => this.startAnimation(), 500);

    const onScroll = () => {
      if (!this.isRunning) return;
      this.stopAnimation();
      if (this.scrollTimer) clearTimeout(this.scrollTimer);
      this.scrollTimer = setTimeout(() => this.startAnimation(), 200);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    this.cleanupFns.push(() => window.removeEventListener('scroll', onScroll));

    const onVisibility = () => {
      if (document.hidden) {
        this.stopAnimation();
      } else {
        this.startAnimation();
      }
    };
    document.addEventListener('visibilitychange', onVisibility);
    this.cleanupFns.push(() => document.removeEventListener('visibilitychange', onVisibility));

    const onResize = () => this.handleResize();
    window.addEventListener('resize', onResize, { passive: true });
    this.cleanupFns.push(() => window.removeEventListener('resize', onResize));
  }

  ngOnDestroy(): void {
    this.destroy();
  }

  destroy(): void {
    this.disposed = true;
    this.stopAnimation();
    if (this.scrollTimer) clearTimeout(this.scrollTimer);
    this.cleanupFns.forEach((fn) => fn());
    this.cleanupFns.length = 0;

    [
      ...this.nebulaParticles,
      ...this.starBirthParticles,
      ...this.supernovaParticlesList,
      ...this.dustParticles,
    ].forEach((p) => this.disposeParticleSet(p));
    this.nebulaParticles = [];
    this.starBirthParticles = [];
    this.supernovaParticlesList = [];
    this.dustParticles = [];

    this.renderer?.dispose();
    this.renderer?.domElement.remove();
    this.renderer = null;
    this.scene = null;
    this.camera = null;
    this.blackHole = null;
    this.disk = null;
  }

  private buildScene(): void {
    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(
      this.isSmallMobile ? 60 : 75,
      window.innerWidth / window.innerHeight,
      0.1,
      1000,
    );
    this.camera.position.z = 5;

    this.renderer = new THREE.WebGLRenderer({
      alpha: true,
      antialias: false,
      powerPreference: 'high-performance',
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, this.isMobile ? 1 : 1.5));
    this.renderer.setSize(window.innerWidth, window.innerHeight);

    const canvas = this.renderer.domElement;
    canvas.id = 'three-canvas';
    canvas.style.position = 'fixed';
    canvas.style.top = '0';
    canvas.style.left = '0';
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    canvas.style.zIndex = '-2';
    canvas.style.pointerEvents = 'none';
    canvas.style.contain = 'paint style';
    document.body.appendChild(canvas);

    // Black Hole - low poly on mobile
    const bhSegments = this.isSmallMobile ? 8 : this.isMobile ? 12 : 24;
    const blackHoleGeometry = new THREE.SphereGeometry(1, bhSegments, bhSegments);
    const blackHoleMaterial = new THREE.MeshStandardMaterial({
      color: 0x000000,
      metalness: 0.9,
      roughness: 0.1,
    });
    this.blackHole = new THREE.Mesh(blackHoleGeometry, blackHoleMaterial);
    this.scene.add(this.blackHole);

    // Accretion Disk
    const diskSegments = this.isSmallMobile ? 8 : this.isMobile ? 12 : 24;
    const diskGeometry = new THREE.CircleGeometry(2, diskSegments);
    const diskMaterial = new THREE.MeshStandardMaterial({
      color: 0xffd700,
      metalness: 0.8,
      roughness: 0.2,
      side: THREE.DoubleSide,
    });
    this.disk = new THREE.Mesh(diskGeometry, diskMaterial);
    this.disk.rotation.x = Math.PI / 2;
    this.scene.add(this.disk);

    // Lights
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.5);
    this.scene.add(ambientLight);
    const directionalLight = new THREE.DirectionalLight(0xffffff, 1);
    directionalLight.position.set(5, 10, 7.5);
    this.scene.add(directionalLight);
  }

  private disposeParticleSet(p: ParticleSet): void {
    this.scene?.remove(p.points);
    p.geometry.dispose();
    p.material.dispose();
  }

  // Nebula Particles
  private createNebulaParticles(): void {
    this.nebulaParticles.forEach((p) => this.disposeParticleSet(p));
    this.nebulaParticles = [];

    const particleCount = this.isSmallMobile ? 20 : this.isMobile ? 60 : 300;
    const geometry = new THREE.BufferGeometry();
    const material = new THREE.PointsMaterial({
      color: 0x7c8cfd,
      size: this.isSmallMobile ? 0.04 : this.isMobile ? 0.06 : 0.1,
      transparent: true,
      opacity: 0.6,
      sizeAttenuation: true,
    });
    const positions = new Float32Array(particleCount * 3);

    for (let i = 0; i < particleCount; i++) {
      const radius = 3 + Math.random() * 5;
      const phi = Math.acos(2 * Math.random() - 1);
      const theta = 2 * Math.PI * Math.random();
      positions[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = radius * Math.sin(phi) * Math.sin(theta);
      positions[i * 3 + 2] = radius * Math.cos(phi);
    }

    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const points = new THREE.Points(geometry, material);
    this.scene?.add(points);
    this.nebulaParticles.push({ points, geometry, material });
  }

  // Star Birth Regions
  private createStarBirthParticles(): void {
    this.starBirthParticles.forEach((p) => this.disposeParticleSet(p));
    this.starBirthParticles = [];

    const particleCount = this.isSmallMobile ? 10 : this.isMobile ? 30 : 100;
    const geometry = new THREE.BufferGeometry();
    const material = new THREE.PointsMaterial({
      color: 0xff7eb3,
      size: this.isSmallMobile ? 0.02 : this.isMobile ? 0.03 : 0.05,
      transparent: true,
      opacity: 0.8,
      sizeAttenuation: true,
    });
    const positions = new Float32Array(particleCount * 3);

    for (let i = 0; i < particleCount; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 4;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 4;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 4;
    }

    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const points = new THREE.Points(geometry, material);
    this.scene?.add(points);
    this.starBirthParticles.push({ points, geometry, material });
  }

  // Supernova
  private triggerSupernova(): void {
    if (this.supernovaActive || this.isMobile || !this.scene) return;
    this.supernovaActive = true;

    const particleCount = 100;
    const geometry = new THREE.BufferGeometry();
    const material = new THREE.PointsMaterial({
      color: 0xff4757,
      size: 0.1,
      transparent: true,
      opacity: 0.9,
    });
    const positions = new Float32Array(particleCount * 3);
    const sizes = new Float32Array(particleCount);
    const velocities = new Float32Array(particleCount * 3);

    for (let i = 0; i < particleCount; i++) {
      const radius = Math.random() * 0.1;
      const phi = Math.acos(2 * Math.random() - 1);
      const theta = 2 * Math.PI * Math.random();
      positions[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = radius * Math.sin(phi) * Math.sin(theta);
      positions[i * 3 + 2] = radius * Math.cos(phi);
      const speed = 0.02 + Math.random() * 0.05;
      velocities[i * 3] = Math.sin(phi) * Math.cos(theta) * speed;
      velocities[i * 3 + 1] = Math.sin(phi) * Math.sin(theta) * speed;
      velocities[i * 3 + 2] = Math.cos(phi) * speed;
      sizes[i] = 0.05 + Math.random() * 0.1;
    }

    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('size', new THREE.BufferAttribute(sizes, 1));
    geometry.setAttribute('velocity', new THREE.BufferAttribute(velocities, 3));

    const points = new THREE.Points(geometry, material);
    this.scene.add(points);
    this.supernovaParticlesList = [
      { points, geometry, material, positions, sizes, velocities, clock: 0 },
    ];

    setTimeout(() => {
      this.supernovaActive = false;
      if (this.supernovaParticlesList.length > 0) {
        this.disposeParticleSet(this.supernovaParticlesList[0]);
        this.supernovaParticlesList = [];
      }
    }, 3000);
  }

  // Dust trail particles
  private createDustParticles(): void {
    this.dustParticles.forEach((p) => this.disposeParticleSet(p));
    this.dustParticles = [];

    const count = this.isSmallMobile ? 5 : this.isMobile ? 10 : 50;
    const geometry = new THREE.BufferGeometry();
    const material = new THREE.PointsMaterial({
      color: 0x7c8cfd,
      size: 0.05,
      transparent: true,
      opacity: 0.7,
    });
    const positions = new Float32Array(count * 3);
    const sizes = new Float32Array(count);
    const lifetimes = new Float32Array(count);

    for (let i = 0; i < count; i++) {
      positions[i * 3] = 0;
      positions[i * 3 + 1] = 0;
      positions[i * 3 + 2] = 0;
      sizes[i] = 0.02 + Math.random() * 0.03;
      lifetimes[i] = 0;
    }

    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('size', new THREE.BufferAttribute(sizes, 1));
    geometry.setAttribute('lifetime', new THREE.BufferAttribute(lifetimes, 1));

    const points = new THREE.Points(geometry, material);
    this.scene?.add(points);
    this.dustParticles.push({ points, geometry, material, positions, sizes, lifetimes });
  }

  private animate(): void {
    if (!this.scene || !this.camera || !this.renderer || !this.blackHole || !this.disk) return;

    this.rotationAngle += 0.005;
    this.blackHole.rotation.z = this.rotationAngle;
    this.disk.rotation.z = this.rotationAngle * 0.5;

    this.nebulaPhase += 0.005;

    this.starBirthParticles.forEach((particle) => {
      const sizeAttr = particle.geometry.getAttribute('size') as THREE.BufferAttribute;
      const sizeArray = sizeAttr.array as Float32Array;
      for (let i = 0; i < sizeArray.length; i++) {
        sizeArray[i] = 0.03 + 0.02 * Math.sin(Date.now() * 0.002 + i);
      }
      sizeAttr.needsUpdate = true;
    });

    this.supernovaParticlesList.forEach((particle) => {
      particle.clock += 0.016;
      if (particle.clock < 3) {
        const posAttr = particle.geometry.getAttribute('position') as THREE.BufferAttribute;
        const posArray = posAttr.array as Float32Array;
        const velAttr = particle.geometry.getAttribute('velocity') as THREE.BufferAttribute;
        const velArray = velAttr.array as Float32Array;
        const sizeAttr = particle.geometry.getAttribute('size') as THREE.BufferAttribute;
        const sizeArray = sizeAttr.array as Float32Array;
        for (let i = 0; i < posArray.length; i += 3) {
          posArray[i] += velArray[i];
          posArray[i + 1] += velArray[i + 1];
          posArray[i + 2] += velArray[i + 2];
          sizeArray[i / 3] *= 0.99;
        }
        posAttr.needsUpdate = true;
        sizeAttr.needsUpdate = true;
      }
    });

    this.dustParticles.forEach((particle) => {
      const posAttr = particle.geometry.getAttribute('position') as THREE.BufferAttribute;
      const posArray = posAttr.array as Float32Array;
      const lifeAttr = particle.geometry.getAttribute('lifetime') as THREE.BufferAttribute;
      const lifetimeArray = lifeAttr.array as Float32Array;
      const sizeAttr = particle.geometry.getAttribute('size') as THREE.BufferAttribute;
      const sizeArray = sizeAttr.array as Float32Array;
      for (let i = 0; i < lifetimeArray.length; i++) {
        if (lifetimeArray[i] > 0) {
          lifetimeArray[i] -= 0.016;
          const index = i * 3;
          posArray[index] += (Math.random() - 0.5) * 0.01;
          posArray[index + 1] += (Math.random() - 0.5) * 0.01;
          posArray[index + 2] += (Math.random() - 0.5) * 0.01;
          sizeArray[i] = 0.02 * lifetimeArray[i];
        }
      }
      posAttr.needsUpdate = true;
      lifeAttr.needsUpdate = true;
      sizeAttr.needsUpdate = true;
    });

    this.renderer.render(this.scene, this.camera);
  }

  private startAnimation(): void {
    if (this.isRunning || this.disposed || !this.renderer) return;
    this.isRunning = true;
    const loop = () => {
      if (!this.isRunning) return;
      this.animate();
      this.animationId = requestAnimationFrame(loop);
    };
    this.animationId = requestAnimationFrame(loop);
  }

  private stopAnimation(): void {
    if (!this.isRunning) return;
    this.isRunning = false;
    if (this.animationId !== null) {
      cancelAnimationFrame(this.animationId);
      this.animationId = null;
    }
  }

  private handleResize(): void {
    if (!this.camera || !this.renderer) return;
    const wasSmallMobile = this.isSmallMobile;
    this.isSmallMobile = window.innerWidth < 500;
    this.isMobile = window.innerWidth < 768;

    this.camera.aspect = window.innerWidth / window.innerHeight;
    this.camera.updateProjectionMatrix();
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, this.isMobile ? 1 : 1.5));
    this.renderer.setSize(window.innerWidth, window.innerHeight);

    // Recreate with lower settings when crossing the small-mobile breakpoint
    if (this.isSmallMobile && !wasSmallMobile) {
      this.destroy();
      this.disposed = false;
      this.init();
    }
  }
}
