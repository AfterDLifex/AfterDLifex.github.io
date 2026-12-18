import { Injectable, OnDestroy } from '@angular/core';

/**
 * AfterDLifex Portfolio — COSMIC FX (Mobile Optimized)
 * Port of the legacy script.js into an Angular service.
 * Handles: star particle canvas, spaceship cursor, cosmic event
 * particles, scroll reveal, counters, parallax, theme-tag glow,
 * keyboard shortcuts, dynamic background hue and scroll pause.
 */

interface ParticleConfig {
  desktop: number;
  tablet: number;
  mobile: number;
}

interface CosmicParticle {
  x: number;
  y: number;
  size: number;
  speedX: number;
  speedY: number;
  opacity: number;
  twinkleSpeed: number;
  twinklePhase: number;
  color: string;
  update: () => void;
  draw: () => void;
  reset: () => void;
}

const SHORTCUT_EVENTS = [
  'black-hole', 'supernova', 'nebula-rebirth', 'wormhole',
  'quasar', 'pulsar', 'gamma-burst', 'solar-system', 'aurora',
];

const TRAIL_COLORS = [
  'rgba(124, 140, 253, 0.8)', 'rgba(168, 85, 247, 0.7)',
  'rgba(255, 126, 179, 0.6)', 'rgba(52, 211, 153, 0.5)', 'rgba(212, 168, 83, 0.6)',
];

const STAR_COLORS = [
  '255, 255, 255', '200, 220, 255', '255, 240, 200',
  '200, 180, 255', '180, 220, 255',
];

@Injectable({ providedIn: 'root' })
export class CosmicFxService implements OnDestroy {
  private readonly config = {
    particleCount: { desktop: 100, tablet: 50, mobile: 20 } as ParticleConfig,
    scrollThreshold: 0.3,
    isTouch: false,
    isMobile: false,
  };

  private canvas: HTMLCanvasElement | null = null;
  private ctx: CanvasRenderingContext2D | null = null;
  private particles: CosmicParticle[] = [];
  private particleAnimId: number | null = null;
  private particleRunning = false;
  private canvasMouseX = 0;
  private canvasMouseY = 0;

  private spaceship: HTMLElement | null = null;
  private mouseX = 0;
  private mouseY = 0;
  private shipX = 0;
  private shipY = 0;
  private isMoving = false;
  private moveTimeout: ReturnType<typeof setTimeout> | null = null;
  private spaceshipAnimId: number | null = null;
  private spaceshipRunning = false;

  private isScrollingFast = false;
  private scrollEndTimer: ReturnType<typeof setTimeout> | null = null;
  private resizeTimer: ReturnType<typeof setTimeout> | null = null;

  private observers: IntersectionObserver[] = [];
  private cleanupFns: (() => void)[] = [];

  init(): void {
    this.config.isTouch = window.matchMedia('(pointer: coarse)').matches;
    this.config.isMobile = window.innerWidth < 768;

    this.canvas = document.getElementById('particle-canvas') as HTMLCanvasElement | null;
    this.ctx = this.canvas?.getContext('2d') ?? null;
    this.spaceship = document.getElementById('spaceshipCursor');

    this.resizeCanvas();
    this.initParticles();
    this.startParticleAnimation();
    this.initSpaceshipCursor();
    this.initScrollReveal();
    this.initCounters();
    this.initParallax();
    this.initThemeTags();
    this.initBGCosmicEvents();
    this.initKeyboardShortcuts();
    this.initDynamicBackground();
    this.initScrollPause();

    const onResize = () => {
      if (this.resizeTimer) clearTimeout(this.resizeTimer);
      this.resizeTimer = setTimeout(() => {
        this.resizeCanvas();
        this.initParticles();
        this.config.isMobile = window.innerWidth < 768;
      }, 250);
    };
    window.addEventListener('resize', onResize, { passive: true });
    this.cleanupFns.push(() => window.removeEventListener('resize', onResize));

    const onVisibility = () => {
      if (document.hidden) {
        this.stopParticleAnimation();
        this.stopSpaceshipAnimation();
      } else {
        this.startParticleAnimation();
        this.startSpaceshipAnimation();
      }
    };
    document.addEventListener('visibilitychange', onVisibility);
    this.cleanupFns.push(() => document.removeEventListener('visibilitychange', onVisibility));

    if (this.canvas && !this.config.isTouch) {
      const onCanvasMouse = (e: MouseEvent) => {
        this.canvasMouseX = e.clientX;
        this.canvasMouseY = e.clientY;
      };
      this.canvas.addEventListener('mousemove', onCanvasMouse);
      this.cleanupFns.push(() => this.canvas?.removeEventListener('mousemove', onCanvasMouse));
    }
  }

  ngOnDestroy(): void {
    this.destroy();
  }

  destroy(): void {
    this.stopParticleAnimation();
    this.stopSpaceshipAnimation();
    this.observers.forEach((o) => o.disconnect());
    this.observers = [];
    this.cleanupFns.forEach((fn) => fn());
    this.cleanupFns = [];
    if (this.scrollEndTimer) clearTimeout(this.scrollEndTimer);
    if (this.moveTimeout) clearTimeout(this.moveTimeout);
    if (this.resizeTimer) clearTimeout(this.resizeTimer);
  }

  // ==========================================
  // SCROLL PAUSE MANAGER
  // ==========================================
  private rafThrottle(callback: (...args: unknown[]) => void) {
    let ticking = false;
    return (...args: unknown[]) => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(() => {
          callback(...args);
          ticking = false;
        });
      }
    };
  }

  // ==========================================
  // SPACESHIP CURSOR
  // ==========================================
  private initSpaceshipCursor(): void {
    const spaceship = this.spaceship;
    if (this.config.isTouch || !spaceship) return;

    const onMouseMove = (e: MouseEvent) => {
      this.mouseX = e.clientX;
      this.mouseY = e.clientY;
      this.isMoving = true;
      spaceship.classList.add('moving');

      if (this.moveTimeout) clearTimeout(this.moveTimeout);
      this.moveTimeout = setTimeout(() => {
        this.isMoving = false;
        spaceship.classList.remove('moving');
      }, 100);
    };
    document.addEventListener('mousemove', onMouseMove);
    this.cleanupFns.push(() => document.removeEventListener('mousemove', onMouseMove));

    document
      .querySelectorAll('a, button, .btn, .install-tab, .copy-btn')
      .forEach((el) => {
        const enter = () => {
          spaceship.style.transform = `translate(${this.shipX - 12}px, ${this.shipY - 12}px) scale(1.3)`;
        };
        const leave = () => {
          spaceship.style.transform = `translate(${this.shipX - 12}px, ${this.shipY - 12}px) scale(1)`;
        };
        el.addEventListener('mouseenter', enter);
        el.addEventListener('mouseleave', leave);
        this.cleanupFns.push(() => {
          el.removeEventListener('mouseenter', enter);
          el.removeEventListener('mouseleave', leave);
        });
      });

    this.startSpaceshipAnimation();
  }

  private startSpaceshipAnimation(): void {
    if (this.spaceshipRunning || !this.spaceship) return;
    this.spaceshipRunning = true;
    this.animateSpaceship();
  }

  private stopSpaceshipAnimation(): void {
    this.spaceshipRunning = false;
    if (this.spaceshipAnimId !== null) {
      cancelAnimationFrame(this.spaceshipAnimId);
      this.spaceshipAnimId = null;
    }
  }

  private animateSpaceship(): void {
    const spaceship = this.spaceship;
    if (!this.spaceshipRunning || !spaceship) return;

    this.shipX = this.mouseX;
    this.shipY = this.mouseY;

    const shipState = spaceship as HTMLElement & { _lastX?: number; _lastY?: number };
    const dx = this.mouseX - (shipState._lastX ?? this.mouseX);
    const dy = this.mouseY - (shipState._lastY ?? this.mouseY);
    shipState._lastX = this.mouseX;
    shipState._lastY = this.mouseY;

    const angle = Math.atan2(dy, dx) * (180 / Math.PI) + 90;
    const speed = Math.sqrt(dx * dx + dy * dy);

    spaceship.style.transform = `translate(${this.shipX - 12}px, ${this.shipY - 12}px) rotate(${angle}deg)`;

    if (speed > 5 && this.isMoving && Math.random() > 0.8) {
      this.spawnTrailParticle(this.shipX, this.shipY, angle);
    }

    this.spaceshipAnimId = requestAnimationFrame(() => this.animateSpaceship());
  }

  private spawnTrailParticle(x: number, y: number, _angle: number): void {
    const particle = document.createElement('div');
    particle.className = 'trail-particle';
    particle.style.background = TRAIL_COLORS[Math.floor(Math.random() * TRAIL_COLORS.length)];
    particle.style.left = x + (Math.random() - 0.5) * 8 + 'px';
    particle.style.top = y + (Math.random() - 0.5) * 8 + 'px';
    const size = Math.random() * 3 + 2;
    particle.style.width = size + 'px';
    particle.style.height = size + 'px';
    document.body.appendChild(particle);
    setTimeout(() => particle.remove(), 600);
  }

  // ==========================================
  // PARTICLE SYSTEM (Stars)
  // ==========================================
  private resizeCanvas(): void {
    if (!this.canvas) return;
    this.canvas.width = window.innerWidth;
    this.canvas.height = window.innerHeight;
  }

  private createParticle(): CosmicParticle {
    const canvas = this.canvas!;
    const ctx = this.ctx!;
    const svc = this;
    const particle = {
      x: 0,
      y: 0,
      size: 0,
      speedX: 0,
      speedY: 0,
      opacity: 0,
      twinkleSpeed: 0,
      twinklePhase: 0,
      color: '',
      reset(this: CosmicParticle) {
        this.x = Math.random() * canvas.width;
        this.y = Math.random() * canvas.height;
        this.size = Math.random() * 1.5 + 0.3;
        this.speedX = (Math.random() - 0.5) * 0.1;
        this.speedY = (Math.random() - 0.5) * 0.1;
        this.opacity = Math.random() * 0.6 + 0.2;
        this.twinkleSpeed = Math.random() * 0.02 + 0.005;
        this.twinklePhase = Math.random() * Math.PI * 2;
        this.color = STAR_COLORS[Math.floor(Math.random() * STAR_COLORS.length)];
      },
      update(this: CosmicParticle) {
        this.x += this.speedX;
        this.y += this.speedY;
        this.twinklePhase += this.twinkleSpeed;

        if (!svc.config.isTouch) {
          const dx = this.x - svc.canvasMouseX;
          const dy = this.y - svc.canvasMouseY;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < 100 && dist > 0) {
            const force = (100 - dist) / 100;
            this.x += (dx / dist) * force * 1.5;
            this.y += (dy / dist) * force * 1.5;
          }
        }

        if (this.x < 0) this.x = canvas.width;
        if (this.x > canvas.width) this.x = 0;
        if (this.y < 0) this.y = canvas.height;
        if (this.y > canvas.height) this.y = 0;
      },
      draw(this: CosmicParticle) {
        const twinkle = Math.sin(this.twinklePhase) * 0.3 + 0.7;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${this.color}, ${this.opacity * twinkle})`;
        ctx.fill();

        if (this.size > 1) {
          ctx.beginPath();
          ctx.arc(this.x, this.y, this.size * 3, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(${this.color}, ${this.opacity * twinkle * 0.1})`;
          ctx.fill();
        }
      },
    } as unknown as CosmicParticle;
    particle.reset();
    return particle;
  }

  private initParticles(): void {
    if (!this.canvas || !this.ctx) return;
    this.particles = [];
    const count = this.config.isTouch
      ? this.config.particleCount.mobile
      : window.innerWidth < 1024
        ? this.config.particleCount.tablet
        : this.config.particleCount.desktop;
    for (let i = 0; i < count; i++) this.particles.push(this.createParticle());
  }

  private drawConnections(): void {
    const ctx = this.ctx;
    if (!ctx) return;
    const maxDist = 100;
    const maxConnections = 2;
    for (let i = 0; i < this.particles.length; i++) {
      if (this.particles[i].size < 0.8) continue;
      let connections = 0;
      for (let j = i + 1; j < this.particles.length; j++) {
        if (connections >= maxConnections) break;
        if (this.particles[j].size < 0.8) continue;
        const dx = this.particles[i].x - this.particles[j].x;
        const dy = this.particles[i].y - this.particles[j].y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < maxDist) {
          const opacity = (1 - dist / maxDist) * 0.08;
          ctx.beginPath();
          ctx.moveTo(this.particles[i].x, this.particles[i].y);
          ctx.lineTo(this.particles[j].x, this.particles[j].y);
          ctx.strokeStyle = `rgba(200, 200, 255, ${opacity})`;
          ctx.lineWidth = 0.3;
          ctx.stroke();
          connections++;
        }
      }
    }
  }

  private startParticleAnimation(): void {
    if (this.particleRunning || !this.ctx || !this.canvas) return;
    this.particleRunning = true;
    const loop = () => {
      if (!this.particleRunning || !this.ctx || !this.canvas) return;
      this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
      this.particles.forEach((p) => {
        p.update();
        p.draw();
      });
      this.drawConnections();
      this.particleAnimId = requestAnimationFrame(loop);
    };
    loop();
  }

  private stopParticleAnimation(): void {
    this.particleRunning = false;
    if (this.particleAnimId !== null) {
      cancelAnimationFrame(this.particleAnimId);
      this.particleAnimId = null;
    }
  }

  // ==========================================
  // COSMIC EVENT GENERATORS
  // ==========================================
  private initBGCosmicEvents(): void {
    const particleMultiplier = this.config.isMobile ? 0.15 : 1;

    // Skip all DOM particle generation on mobile - GPU can't handle it
    if (this.config.isMobile) return;

    // Black Hole accretion particles
    const bhContainer = document.querySelector('#bg-black-hole .black-hole-container');
    if (bhContainer) {
      const count = Math.max(3, Math.floor(10 * particleMultiplier));
      for (let i = 0; i < count; i++) {
        const particle = document.createElement('div');
        particle.className = 'accretion-particle';
        const angle = Math.random() * Math.PI * 2;
        const distance = 40 + Math.random() * 40;
        const x = Math.cos(angle) * distance;
        const y = Math.sin(angle) * distance;
        particle.style.left = `calc(50% + ${x}px)`;
        particle.style.top = `calc(50% + ${y}px)`;
        particle.style.background = `hsl(${Math.random() * 60 + 240}, 80%, 60%)`;
        particle.style.animation = `accretionOrbit ${3 + Math.random() * 4}s linear infinite`;
        particle.style.animationDelay = `-${Math.random() * 5}s`;
        bhContainer.appendChild(particle);
      }
    }

    // Supernova debris
    const snContainer = document.querySelector('#bg-supernova .supernova-container');
    if (snContainer) {
      const count = Math.max(4, Math.floor(15 * particleMultiplier));
      for (let i = 0; i < count; i++) {
        const debris = document.createElement('div');
        debris.className = 'supernova-debris';
        const angle = (Math.PI * 2 / count) * i + Math.random() * 0.5;
        const distance = 20 + Math.random() * 40;
        const x = Math.cos(angle) * distance;
        const y = Math.sin(angle) * distance;
        debris.style.left = `calc(50% + ${x}px)`;
        debris.style.top = `calc(50% + ${y}px)`;
        const size = Math.random() * 2 + 1;
        debris.style.width = size + 'px';
        debris.style.height = size + 'px';
        debris.style.background = `hsl(${Math.random() * 60 + 10}, 100%, ${60 + Math.random() * 40}%)`;
        debris.style.animation = `debrisFloat ${2 + Math.random() * 3}s ease-in-out infinite alternate`;
        debris.style.animationDelay = `-${Math.random() * 2}s`;
        snContainer.appendChild(debris);
      }
    }

    // Nebula stars
    const nbContainer = document.querySelector('#bg-nebula-rebirth .nebula-rebirth-container');
    if (nbContainer) {
      const count = Math.max(2, Math.floor(8 * particleMultiplier));
      for (let i = 0; i < count; i++) {
        const star = document.createElement('div');
        star.className = 'nebula-star-birth';
        star.style.left = 20 + Math.random() * 60 + '%';
        star.style.top = 20 + Math.random() * 60 + '%';
        star.style.animationDelay = `-${Math.random() * 3}s`;
        star.style.animationDuration = `${2 + Math.random() * 2}s`;
        nbContainer.appendChild(star);
      }
    }

    // Asteroid belt
    const astContainer = document.querySelector('#bg-asteroid-belt .asteroid-container');
    if (astContainer) {
      const count = Math.max(3, Math.floor(10 * particleMultiplier));
      for (let i = 0; i < count; i++) {
        const asteroid = document.createElement('div');
        asteroid.className = 'asteroid';
        const angle = (Math.PI * 2 / count) * i + Math.random() * 0.3;
        const distance = 60 + Math.random() * 20;
        const x = Math.cos(angle) * distance;
        const y = Math.sin(angle) * distance;
        asteroid.style.left = `calc(50% + ${x}px)`;
        asteroid.style.top = `calc(50% + ${y}px)`;
        asteroid.style.width = Math.random() * 4 + 2 + 'px';
        asteroid.style.height = Math.random() * 4 + 2 + 'px';
        asteroid.style.animation = `asteroidOrbit ${15 + Math.random() * 20}s linear infinite`;
        asteroid.style.animationDelay = `-${Math.random() * 15}s`;
        astContainer.appendChild(asteroid);
      }
    }

    // Cosmic web — only on desktop
    if (!this.config.isMobile) {
      const cwContainer = document.querySelector('#bg-cosmic-web .cosmic-web-container');
      if (cwContainer) {
        const nodes: { x: number; y: number; el: HTMLElement }[] = [];
        const nodeCount = 8;
        for (let i = 0; i < nodeCount; i++) {
          const node = document.createElement('div');
          node.className = 'web-node';
          const x = 30 + (Math.random() - 0.5) * 60;
          const y = 30 + (Math.random() - 0.5) * 60;
          node.style.left = x + '%';
          node.style.top = y + '%';
          node.style.animationDelay = `-${Math.random() * 3}s`;
          cwContainer.appendChild(node);
          nodes.push({ x, y, el: node });
        }

        for (let i = 0; i < nodes.length; i++) {
          for (let j = i + 1; j < nodes.length; j++) {
            const dx = nodes[i].x - nodes[j].x;
            const dy = nodes[i].y - nodes[j].y;
            const dist = Math.sqrt(dx * dx + dy * dy);
            if (dist < 30) {
              const filament = document.createElement('div');
              filament.className = 'web-filament';
              const midX = (nodes[i].x + nodes[j].x) / 2;
              const midY = (nodes[i].y + nodes[j].y) / 2;
              const angle = Math.atan2(dy, dx) * (180 / Math.PI);
              filament.style.left = midX + '%';
              filament.style.top = midY + '%';
              filament.style.width = dist + '%';
              filament.style.transform = `translate(-50%, -50%) rotate(${angle}deg)`;
              filament.style.animationDelay = `-${Math.random() * 4}s`;
              cwContainer.appendChild(filament);
            }
          }
        }
      }
    }

    // Comet glow particles — minimal
    const cometContainers = document.querySelectorAll('.comet-container');
    cometContainers.forEach((container) => {
      const count = Math.max(1, Math.floor(3 * particleMultiplier));
      for (let i = 0; i < count; i++) {
        const particle = document.createElement('div');
        particle.style.position = 'absolute';
        particle.style.width = Math.random() * 2 + 2 + 'px';
        particle.style.height = particle.style.width;
        particle.style.borderRadius = '50%';
        particle.style.background = `rgba(255, 200, 100, ${0.3 + Math.random() * 0.4})`;
        particle.style.left = 30 + Math.random() * 40 + '%';
        particle.style.top = 30 + Math.random() * 40 + '%';
        particle.style.animation = `trailDrift ${3 + Math.random() * 2}s ease-in-out infinite`;
        particle.style.animationDelay = `-${Math.random() * 3}s`;
        container.appendChild(particle);
      }
    });
  }

  // ==========================================
  // SCROLL REVEAL (AOS-like)
  // ==========================================
  private initScrollReveal(): void {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('aos-animate');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1, rootMargin: '0px 0px -50px 0px' },
    );
    this.observers.push(observer);
    document.querySelectorAll('[data-aos]').forEach((el) => observer.observe(el));
  }

  // ==========================================
  // COUNTER ANIMATION
  // ==========================================
  private initCounters(): void {
    const counters = document.querySelectorAll<HTMLElement>('.stat-number');
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const target = parseInt(
              (entry.target as HTMLElement).dataset['count'] ?? '0',
              10,
            );
            this.animateCounter(entry.target as HTMLElement, target);
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.5 },
    );
    this.observers.push(observer);
    counters.forEach((counter) => observer.observe(counter));
  }

  private animateCounter(el: HTMLElement, target: number): void {
    let current = 0;
    const increment = target / 30;
    const stepTime = 30;
    const timer = setInterval(() => {
      current += increment;
      if (current >= target) {
        current = target;
        clearInterval(timer);
      }
      el.textContent = Math.floor(current).toString();
    }, stepTime);
  }

  // ==========================================
  // PARALLAX ON SCROLL
  // ==========================================
  private initParallax(): void {
    if (this.config.isTouch) return;
    const nebulas = document.querySelectorAll('.nebula');
    const planets = document.querySelectorAll('.planet');
    const sun = document.querySelector('.sun-container');
    const galaxy = document.querySelector('.galaxy-container');

    const applyParallax = this.rafThrottle(() => {
      const scrollY = window.scrollY;
      nebulas.forEach((neb, i) => {
        const speed = 0.05 + i * 0.02;
        (neb as HTMLElement).style.transform = `translateY(${scrollY * speed}px)`;
      });
      if (sun) (sun as HTMLElement).style.transform = `translateY(${scrollY * 0.03}px)`;
      if (galaxy) (galaxy as HTMLElement).style.transform = `translateY(${scrollY * 0.04}px)`;
      planets.forEach((planet, i) => {
        const speed = 0.08 + i * 0.03;
        (planet as HTMLElement).style.transform = `translateY(${scrollY * speed}px)`;
      });
    });

    window.addEventListener('scroll', applyParallax as EventListener, { passive: true });
    this.cleanupFns.push(() =>
      window.removeEventListener('scroll', applyParallax as EventListener),
    );
  }

  // ==========================================
  // THEME TAG GLOW
  // ==========================================
  private initThemeTags(): void {
    document.querySelectorAll<HTMLElement>('.theme-tag').forEach((tag) => {
      const accent = tag.style.getPropertyValue('--accent');
      if (accent) {
        const enter = () => {
          tag.style.borderColor = accent;
          tag.style.color = accent;
          tag.style.boxShadow = `0 0 12px ${accent}40`;
        };
        const leave = () => {
          tag.style.borderColor = '';
          tag.style.color = '';
          tag.style.boxShadow = '';
        };
        tag.addEventListener('mouseenter', enter);
        tag.addEventListener('mouseleave', leave);
        this.cleanupFns.push(() => {
          tag.removeEventListener('mouseenter', enter);
          tag.removeEventListener('mouseleave', leave);
        });
      }
    });
  }

  // ==========================================
  // COSMIC EVENT KEYBOARD SHORTCUTS
  // ==========================================
  private initKeyboardShortcuts(): void {
    const onKeydown = (e: KeyboardEvent) => {
      if (e.key >= '1' && e.key <= '9') {
        this.scrollToEvent(SHORTCUT_EVENTS[parseInt(e.key, 10) - 1]);
      } else if (e.key === '0') {
        this.scrollToEvent('asteroid-belt');
      }
    };
    document.addEventListener('keydown', onKeydown);
    this.cleanupFns.push(() => document.removeEventListener('keydown', onKeydown));
  }

  private scrollToEvent(eventId: string): void {
    const el = document.querySelector(`[data-cosmic-event="${eventId}"]`);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }

  // ==========================================
  // DYNAMIC BACKGROUND
  // ==========================================
  private initDynamicBackground(): void {
    const handleScroll = this.rafThrottle(() => {
      const scrollY = window.scrollY;
      const maxScroll = document.body.scrollHeight - window.innerHeight;
      if (maxScroll <= 0) return;
      const progress = scrollY / maxScroll;
      const hue = 240 + progress * 60;
      document.documentElement.style.setProperty('--bg-shift-hue', hue.toString());
    });

    window.addEventListener('scroll', handleScroll as EventListener, { passive: true });
    this.cleanupFns.push(() =>
      window.removeEventListener('scroll', handleScroll as EventListener),
    );
  }

  // ==========================================
  // SCROLL EVENTS — pause everything during fast scroll
  // ==========================================
  private initScrollPause(): void {
    const onScroll = () => {
      if (!this.isScrollingFast) {
        this.isScrollingFast = true;
        this.stopParticleAnimation();
        this.stopSpaceshipAnimation();
        document.body.classList.add('is-scrolling');
      }
      if (this.scrollEndTimer) clearTimeout(this.scrollEndTimer);
      this.scrollEndTimer = setTimeout(() => {
        this.isScrollingFast = false;
        this.startParticleAnimation();
        this.startSpaceshipAnimation();
        document.body.classList.remove('is-scrolling');
      }, 150);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    this.cleanupFns.push(() => window.removeEventListener('scroll', onScroll));
  }
}
