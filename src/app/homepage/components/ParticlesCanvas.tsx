'use client';
import React, { useEffect, useRef } from 'react';

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  opacity: number;
  color: string;
  layer: number; // 1=far, 2=mid, 3=near
  pulse: number;
  pulseSpeed: number;
}

interface Node {
  x: number;
  y: number;
  baseX: number;
  baseY: number;
  size: number;
  glowIntensity: number;
  glowDir: number;
  connections: number[];
  layer: number;
}

export default function ParticlesCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const particlesRef = useRef<Particle[]>([]);
  const nodesRef = useRef<Node[]>([]);
  const animRef = useRef<number>(0);
  const mouseRef = useRef({ x: 0, y: 0 });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      initNodes();
    };

    const initNodes = () => {
      const count = Math.min(12, Math.floor(canvas.width / 120));
      const nodes: Node[] = Array.from({ length: count }, (_, i) => {
        const bx = (canvas.width / (count + 1)) * (i + 1) + (Math.random() - 0.5) * 200;
        const by = canvas.height * 0.2 + Math.random() * canvas.height * 0.6;
        return {
          x: bx, y: by, baseX: bx, baseY: by,
          size: Math.random() * 3 + 2,
          glowIntensity: Math.random(),
          glowDir: Math.random() > 0.5 ? 1 : -1,
          connections: [],
          layer: Math.floor(Math.random() * 3) + 1,
        };
      });
      // Build connections (nearby nodes)
      nodes.forEach((n, i) => {
        nodes.forEach((n2, j) => {
          if (i !== j) {
            const dx = n.baseX - n2.baseX;
            const dy = n.baseY - n2.baseY;
            if (Math.sqrt(dx * dx + dy * dy) < 280) n.connections.push(j);
          }
        });
      });
      nodesRef.current = nodes;
    };

    resize();
    window.addEventListener('resize', resize);

    const handleMouseMove = (e: MouseEvent) => {
      mouseRef.current = { x: e.clientX, y: e.clientY };
    };
    window.addEventListener('mousemove', handleMouseMove);

    // Particles
    const colors = ['rgba(0,180,255,', 'rgba(96,207,255,', 'rgba(0,140,220,', 'rgba(0,220,255,'];
    particlesRef.current = Array.from({ length: 100 }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      vx: (Math.random() - 0.5) * 0.35,
      vy: (Math.random() - 0.5) * 0.35,
      size: Math.random() * 1.8 + 0.3,
      opacity: Math.random() * 0.45 + 0.08,
      color: colors[Math.floor(Math.random() * colors.length)],
      layer: Math.floor(Math.random() * 3) + 1,
      pulse: Math.random() * Math.PI * 2,
      pulseSpeed: 0.01 + Math.random() * 0.02,
    }));

    let frame = 0;
    const draw = () => {
      frame++;
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      const mx = mouseRef.current.x;
      const my = mouseRef.current.y;

      // Update and draw nodes
      nodesRef.current.forEach((node) => {
        node.glowIntensity += node.glowDir * 0.008;
        if (node.glowIntensity > 1) { node.glowIntensity = 1; node.glowDir = -1; }
        if (node.glowIntensity < 0.2) { node.glowIntensity = 0.2; node.glowDir = 1; }

        // Parallax offset by layer
        const parallaxFactor = node.layer * 0.008;
        const offsetX = (mx - canvas.width / 2) * parallaxFactor;
        const offsetY = (my - canvas.height / 2) * parallaxFactor;
        node.x = node.baseX + offsetX;
        node.y = node.baseY + offsetY;

        // Draw connections
        node.connections.forEach((ci) => {
          const other = nodesRef.current[ci];
          if (!other) return;
          const dx = node.x - other.x;
          const dy = node.y - other.y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < 300) {
            const alpha = (1 - dist / 300) * 0.25 * node.glowIntensity;
            const grad = ctx.createLinearGradient(node.x, node.y, other.x, other.y);
            grad.addColorStop(0, `rgba(0,180,255,${alpha})`);
            grad.addColorStop(1, `rgba(96,207,255,${alpha * 0.5})`);
            ctx.beginPath();
            ctx.moveTo(node.x, node.y);
            ctx.lineTo(other.x, other.y);
            ctx.strokeStyle = grad;
            ctx.lineWidth = 0.8;
            ctx.stroke();
          }
        });

        // Draw node glow
        const glowRadius = node.size * 8 * node.glowIntensity;
        const radialGrad = ctx.createRadialGradient(node.x, node.y, 0, node.x, node.y, glowRadius);
        radialGrad.addColorStop(0, `rgba(0,180,255,${0.4 * node.glowIntensity})`);
        radialGrad.addColorStop(0.4, `rgba(0,180,255,${0.15 * node.glowIntensity})`);
        radialGrad.addColorStop(1, 'rgba(0,180,255,0)');
        ctx.beginPath();
        ctx.arc(node.x, node.y, glowRadius, 0, Math.PI * 2);
        ctx.fillStyle = radialGrad;
        ctx.fill();

        // Draw node core
        ctx.beginPath();
        ctx.arc(node.x, node.y, node.size, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(0,180,255,${0.7 + node.glowIntensity * 0.3})`;
        ctx.shadowBlur = 12 * node.glowIntensity;
        ctx.shadowColor = '#00B4FF';
        ctx.fill();
        ctx.shadowBlur = 0;
      });

      // Draw particles with parallax
      particlesRef.current.forEach((p, i) => {
        p.pulse += p.pulseSpeed;
        const parallaxFactor = p.layer * 0.004;
        const offsetX = (mx - canvas.width / 2) * parallaxFactor;
        const offsetY = (my - canvas.height / 2) * parallaxFactor;

        const drawX = p.x + offsetX;
        const drawY = p.y + offsetY;
        const pulseOpacity = p.opacity * (0.7 + Math.sin(p.pulse) * 0.3);

        p.x += p.vx;
        p.y += p.vy;
        if (p.x < 0) p.x = canvas.width;
        if (p.x > canvas.width) p.x = 0;
        if (p.y < 0) p.y = canvas.height;
        if (p.y > canvas.height) p.y = 0;

        ctx.beginPath();
        ctx.arc(drawX, drawY, p.size, 0, Math.PI * 2);
        ctx.fillStyle = `${p.color}${pulseOpacity})`;
        ctx.fill();

        // Connections between nearby particles
        particlesRef.current.slice(i + 1, i + 8).forEach((p2) => {
          const dx = drawX - (p2.x + (mx - canvas.width / 2) * p2.layer * 0.004);
          const dy = drawY - (p2.y + (my - canvas.height / 2) * p2.layer * 0.004);
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < 100) {
            ctx.beginPath();
            ctx.moveTo(drawX, drawY);
            ctx.lineTo(p2.x + (mx - canvas.width / 2) * p2.layer * 0.004, p2.y + (my - canvas.height / 2) * p2.layer * 0.004);
            ctx.strokeStyle = `rgba(0,180,255,${0.04 * (1 - dist / 100)})`;
            ctx.lineWidth = 0.4;
            ctx.stroke();
          }
        });
      });

      animRef.current = requestAnimationFrame(draw);
    };

    draw();

    return () => {
      window.removeEventListener('resize', resize);
      window.removeEventListener('mousemove', handleMouseMove);
      cancelAnimationFrame(animRef.current);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      id="particles-canvas"
      style={{
        position: 'absolute',
        inset: 0,
        zIndex: 0,
        pointerEvents: 'none',
      }}
    />
  );
}