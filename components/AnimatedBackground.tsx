import React, { useRef, useEffect } from 'react';
import { useSettings } from '../contexts/SettingsContext';

export const AnimatedBackground: React.FC = () => {
  const { activeTheme: theme, settings } = useSettings();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const mouseRef = useRef({ x: 0, y: 0 });

  useEffect(() => {
    if (!settings.enableAnimations) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = window.innerWidth;
    let height = window.innerHeight;
    canvas.width = width;
    canvas.height = height;

    // Helper for color parsing
    const hexToRgb = (hex: string) => {
      const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
      return result ? {
        r: parseInt(result[1], 16),
        g: parseInt(result[2], 16),
        b: parseInt(result[3], 16)
      } : { r: 0, g: 0, b: 0 };
    };

    const pRgb = hexToRgb(theme.primary);

    // Determines counts based on Intensity
    let particleCount = 40;
    let speedMultiplier = 1;
    
    if (settings.animationIntensity === 'low') { particleCount = 20; speedMultiplier = 0.5; }
    if (settings.animationIntensity === 'medium') { particleCount = 40; speedMultiplier = 1; }
    if (settings.animationIntensity === 'ultra') { particleCount = 80; speedMultiplier = 1.5; }
    if (settings.animationIntensity === 'god') { particleCount = 200; speedMultiplier = 2.5; }

    const particles: any[] = [];
    const hexagons: any[] = [];
    const trail: any[] = [];

    // Initialize objects based on ParticleType
    if (settings.particleType === 'hexagons') {
        for(let i=0; i<8 * (speedMultiplier/1.5); i++) {
            hexagons.push({
                x: Math.random() * width,
                y: Math.random() * height,
                size: Math.random() * 40 + 20,
                dx: (Math.random() - 0.5) * speedMultiplier,
                dy: (Math.random() - 0.5) * speedMultiplier,
                angle: Math.random() * Math.PI * 2,
                spin: (Math.random() - 0.5) * 0.01 * speedMultiplier
            });
        }
    }

    for (let i = 0; i < particleCount; i++) {
      particles.push({
        x: Math.random() * width,
        y: Math.random() * height,
        r: Math.random() * 2 + 1,
        dx: (Math.random() - 0.5) * speedMultiplier,
        dy: (settings.particleType === 'rain' ? Math.random() * 2 + 2 : (Math.random() - 0.5)) * speedMultiplier,
        alpha: Math.random() * 0.5 + 0.1
      });
    }

    const drawHex = (x: number, y: number, r: number, angle: number) => {
        ctx.beginPath();
        for (let i = 0; i < 6; i++) {
            ctx.lineTo(x + r * Math.cos(angle + i * Math.PI / 3), y + r * Math.sin(angle + i * Math.PI / 3));
        }
        ctx.closePath();
        ctx.strokeStyle = `rgba(${pRgb.r}, ${pRgb.g}, ${pRgb.b}, 0.1)`;
        ctx.lineWidth = 1;
        ctx.stroke();
    };

    let animationFrameId: number;

    const render = () => {
      ctx.fillStyle = theme.bg;
      ctx.globalAlpha = settings.particleType === 'rain' ? 0.2 : 1; // Trails for rain
      ctx.fillRect(0, 0, width, height);

      // Mouse Trail logic
      if (settings.animationIntensity !== 'low') {
          trail.push({ x: mouseRef.current.x, y: mouseRef.current.y });
          if (trail.length > 20) trail.shift();
          
          ctx.beginPath();
          if(trail.length > 0) {
            ctx.moveTo(trail[0].x, trail[0].y);
            for(let i=1; i<trail.length; i++) {
                 const xc = (trail[i].x + trail[i-1].x) / 2;
                 const yc = (trail[i].y + trail[i-1].y) / 2;
                 ctx.quadraticCurveTo(trail[i-1].x, trail[i-1].y, xc, yc);
            }
            ctx.lineCap = 'round';
            ctx.lineWidth = 2;
            ctx.strokeStyle = `rgba(${pRgb.r}, ${pRgb.g}, ${pRgb.b}, 0.5)`;
            ctx.stroke();
          }
      }

      // Draw Hexagons
      hexagons.forEach(h => {
          h.x += h.dx;
          h.y += h.dy;
          h.angle += h.spin;
          if(h.x < -50) h.x = width + 50;
          if(h.x > width + 50) h.x = -50;
          if(h.y < -50) h.y = height + 50;
          if(h.y > height + 50) h.y = -50;
          drawHex(h.x, h.y, h.size, h.angle);
      });

      // Draw Particles
      particles.forEach((p) => {
        p.x += p.dx;
        p.y += p.dy;
        
        // Reset logic
        if (settings.particleType === 'rain') {
            if (p.y > height) { p.y = 0; p.x = Math.random() * width; }
        } else {
            if (p.x < 0) p.x = width;
            if (p.x > width) p.x = 0;
            if (p.y < 0) p.y = height;
            if (p.y > height) p.y = 0;
        }

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        
        // Firefly flicker
        if (settings.particleType === 'fireflies') {
            ctx.globalAlpha = Math.abs(Math.sin(Date.now() * 0.005 * p.dx)) * p.alpha;
            ctx.shadowBlur = 10;
            ctx.shadowColor = theme.primary;
        } else {
            ctx.globalAlpha = p.alpha;
        }

        ctx.fillStyle = theme.primary;
        ctx.fill();
        ctx.shadowBlur = 0;
        
        // Connecting lines
        if (settings.particleType === 'stars' || settings.particleType === 'hexagons') {
            const dx = mouseRef.current.x - p.x;
            const dy = mouseRef.current.y - p.y;
            const dist = Math.sqrt(dx*dx + dy*dy);
            if(dist < 150) {
                ctx.beginPath();
                ctx.moveTo(p.x, p.y);
                ctx.lineTo(mouseRef.current.x, mouseRef.current.y);
                ctx.strokeStyle = theme.primary;
                ctx.globalAlpha = 0.2 * (1 - dist/150);
                ctx.stroke();
            }
        }
      });

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    const handleResize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width;
      canvas.height = height;
    };

    const handleMouseMove = (e: MouseEvent) => {
        mouseRef.current = { x: e.clientX, y: e.clientY };
    };
    
    const handleTouchMove = (e: TouchEvent) => {
        if(e.touches.length > 0) {
            mouseRef.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
        }
    };

    window.addEventListener('resize', handleResize);
    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('touchmove', handleTouchMove);

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('touchmove', handleTouchMove);
    };
  }, [theme, settings]);

  return <canvas ref={canvasRef} className="fixed top-0 left-0 w-full h-full pointer-events-none z-0" />;
};
