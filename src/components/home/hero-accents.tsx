/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import { useEffect, useRef } from "react";
export function HeroAccents() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const heroRef = useRef<HTMLElement | null>(null);
  useEffect(() => {
    heroRef.current = canvasRef.current?.closest("section, main") ?? null;
    if (!canvasRef.current || !heroRef.current) return;
    const canvas = canvasRef.current;
        const ctx = canvas.getContext('2d')!;
        const hero = heroRef.current;

        let W = 0;
        let H = 0;

        function resize() {
            const rect = hero.getBoundingClientRect();
            const dpr = Math.min(window.devicePixelRatio || 1, 2);
            W = rect.width;
            H = rect.height;
            canvas.width = W * dpr;
            canvas.height = H * dpr;
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        }

        resize(); window.addEventListener('resize', resize);
        const darkQuery = window.matchMedia('(prefers-color-scheme: dark)');
        let dark = darkQuery.matches;
        const onScheme = (e: MediaQueryListEvent) => { dark = e.matches; };
        darkQuery.addEventListener('change', onScheme);

        const startTime = performance.now();

        function drawSilkBand(opts: any, t: number) {
            const step = 18;
            const topPts = [];
            const botPts = [];

            for (let x = -80; x <= W + 80; x += step) {
                const progress = (x + 80) / (W + 160);
                const diag = (progress - 0.5) * opts.slopeSpan;
                const yWave =
                    Math.sin(x * opts.freq1 + t * opts.speed1 + opts.phase) * opts.amp1 +
                    Math.cos(x * opts.freq2 - t * opts.speed2) * opts.amp2;

                const spineY = H * opts.baseY + diag + yWave;
                const halfThick = (opts.thickness + Math.sin(x * 0.0022 + t * 0.8) * 36) * 0.5;

                topPts.push({ x, y: spineY - halfThick });
                botPts.push({ x, y: spineY + halfThick });
            }

            ctx.beginPath();
            ctx.moveTo(topPts[0].x, topPts[0].y);
            for (let i = 1; i < topPts.length - 1; i++) {
                const xc = (topPts[i].x + topPts[i + 1].x) * 0.5;
                const yc = (topPts[i].y + topPts[i + 1].y) * 0.5;
                ctx.quadraticCurveTo(topPts[i].x, topPts[i].y, xc, yc);
            }
            ctx.lineTo(topPts[topPts.length - 1].x, topPts[topPts.length - 1].y);

            ctx.lineTo(botPts[botPts.length - 1].x, botPts[botPts.length - 1].y);
            for (let i = botPts.length - 2; i > 0; i--) {
                const xc = (botPts[i].x + botPts[i - 1].x) * 0.5;
                const yc = (botPts[i].y + botPts[i - 1].y) * 0.5;
                ctx.quadraticCurveTo(botPts[i].x, botPts[i].y, xc, yc);
            }
            ctx.lineTo(botPts[0].x, botPts[0].y);
            ctx.closePath();

            const grad = ctx.createLinearGradient(0, H * opts.baseY - opts.thickness, W, H * opts.baseY + opts.thickness);
            grad.addColorStop(0, opts.cStart);
            grad.addColorStop(0.5, opts.cMid);
            grad.addColorStop(1, opts.cEnd);

            ctx.fillStyle = grad;
            ctx.fill();
        }

        function drawHarmonicThread(opts: any, t: number) {
            ctx.beginPath();
            for (let x = -40; x <= W + 40; x += 14) {
                const progress = (x + 40) / (W + 80);
                const diag = (progress - 0.5) * opts.slopeSpan;
                const y =
                    H * opts.baseY +
                    diag +
                    Math.sin(x * opts.freq1 + t * opts.speed1 + opts.phase) * opts.amp1 +
                    Math.cos(x * opts.freq2 - t * opts.speed2) * opts.amp2;

                if (x === -40) ctx.moveTo(x, y);
                else ctx.lineTo(x, y);
            }
            ctx.strokeStyle = opts.stroke;
            ctx.lineWidth = opts.width;
            ctx.stroke();
        }

        /* Dedicated Top-Left Organic Flowing Wave Corner Accent (matches your checkmarked region) */
        function drawTopLeftCornerAccent(t: number) {
            ctx.save();
            ctx.beginPath();
            ctx.moveTo(-40, -40);

            const maxW = Math.min(540, W * 0.46);
            const maxH = Math.min(340, H * 0.48);

            // Top edge extending smoothly from top-left
            ctx.lineTo(maxW, -40);

            // Curved organic S-wave boundary sweeping from top edge down to the left edge
            const steps = 28;
            for (let i = 0; i <= steps; i++) {
                const p = i / steps; // 0 at top-right of corner zone -> 1 at bottom-left edge
                const baseX = maxW * Math.pow(1 - p, 1.15);
                const baseY = maxH * Math.pow(p, 0.92);

                const wave =
                    Math.sin(p * Math.PI * 2.2 + t * 1.15) * 26 +
                    Math.cos(p * Math.PI * 1.4 - t * 0.85) * 16;

                const px = baseX + wave * 0.85;
                const py = baseY + wave * 0.65;
                ctx.lineTo(px, py);
            }

            ctx.lineTo(-40, maxH + 30);
            ctx.closePath();

            const cornerGrad = ctx.createRadialGradient(
                40 + Math.cos(t * 0.7) * 22,
                35 + Math.sin(t * 0.8) * 18,
                10,
                110,
                90,
                maxW * 0.95
            );
            cornerGrad.addColorStop(0, dark ? 'rgba(37, 99, 235, 0.34)' : 'rgba(96, 165, 250, 0.30)');
            cornerGrad.addColorStop(0.55, dark ? 'rgba(59, 130, 246, 0.16)' : 'rgba(165, 180, 252, 0.18)');
            cornerGrad.addColorStop(1, dark ? 'rgba(11, 18, 38, 0.0)' : 'rgba(224, 242, 254, 0.0)');

            ctx.fillStyle = cornerGrad;
            ctx.fill();

            // Subtle glowing edge highlight along the top-left wave contour
            ctx.beginPath();
            for (let i = 0; i <= steps; i++) {
                const p = i / steps;
                const baseX = maxW * Math.pow(1 - p, 1.15);
                const baseY = maxH * Math.pow(p, 0.92);
                const wave =
                    Math.sin(p * Math.PI * 2.2 + t * 1.15) * 26 +
                    Math.cos(p * Math.PI * 1.4 - t * 0.85) * 16;

                const px = baseX + wave * 0.85;
                const py = baseY + wave * 0.65;
                if (i === 0) ctx.moveTo(px, py);
                else ctx.lineTo(px, py);
            }
            ctx.strokeStyle = dark ? 'rgba(96, 165, 250, 0.28)' : 'rgba(59, 130, 246, 0.18)';
            ctx.lineWidth = 1.4;
            ctx.stroke();
            ctx.restore();
        }

        function render(now: number) {
            const t = (now - startTime) * 0.001;
            ctx.clearRect(0, 0, W, H);

            // 1. Top-Left Organic Flowing Accent (fills the checkmarked top-left region)
            drawTopLeftCornerAccent(t);

            // 2. Top-Right Soft Lavender-Blue Aurora Wash
            const trX = W * 0.90 + Math.cos(t * 0.6) * 28;
            const trY = H * 0.16 + Math.sin(t * 0.7) * 22;
            const trGrad = ctx.createRadialGradient(trX, trY, 10, trX, trY, Math.max(320, W * 0.28));
            trGrad.addColorStop(0, dark ? 'rgba(99, 102, 241, 0.26)' : 'rgba(139, 152, 248, 0.24)');
            trGrad.addColorStop(0.55, dark ? 'rgba(37, 99, 235, 0.12)' : 'rgba(147, 197, 253, 0.10)');
            trGrad.addColorStop(1, dark ? 'rgba(11, 18, 38, 0)' : 'rgba(255, 255, 255, 0)');
            ctx.fillStyle = trGrad;
            ctx.fillRect(0, 0, W, H);

            // 3. Lower Sweeping Silk Wave Ribbons (60fps natural wave currents)
            drawSilkBand({
                baseY: 0.67,
                slopeSpan: -230,
                amp1: 54,
                freq1: 0.0022,
                speed1: 1.05,
                amp2: 24,
                freq2: 0.0046,
                speed2: 0.72,
                thickness: 255,
                phase: 0,
                cStart: dark ? 'rgba(37, 99, 235, 0.30)' : 'rgba(147, 197, 253, 0.24)',
                cMid: dark ? 'rgba(59, 130, 246, 0.22)' : 'rgba(199, 210, 254, 0.30)',
                cEnd: dark ? 'rgba(14, 116, 233, 0.18)' : 'rgba(186, 230, 253, 0.20)'
            }, t);

            drawSilkBand({
                baseY: 0.75,
                slopeSpan: -170,
                amp1: 62,
                freq1: 0.0019,
                speed1: -0.85,
                amp2: 28,
                freq2: 0.0039,
                speed2: -0.58,
                thickness: 285,
                phase: 1.8,
                cStart: dark ? 'rgba(79, 70, 229, 0.22)' : 'rgba(199, 210, 254, 0.18)',
                cMid: dark ? 'rgba(37, 99, 235, 0.20)' : 'rgba(186, 230, 253, 0.28)',
                cEnd: dark ? 'rgba(99, 102, 241, 0.20)' : 'rgba(165, 180, 252, 0.24)'
            }, t);

            // 4. Fine Harmonic Frequency Threads riding the wave crests
            drawHarmonicThread({
                baseY: 0.67,
                slopeSpan: -230,
                amp1: 54,
                freq1: 0.0022,
                speed1: 1.05,
                amp2: 24,
                freq2: 0.0046,
                speed2: 0.72,
                phase: 0,
                stroke: 'rgba(59, 130, 246, 0.18)',
                width: 1.35
            }, t);

            drawHarmonicThread({
                baseY: 0.75,
                slopeSpan: -170,
                amp1: 62,
                freq1: 0.0019,
                speed1: -0.85,
                amp2: 28,
                freq2: 0.0039,
                speed2: -0.58,
                phase: 1.8,
                stroke: dark ? 'rgba(129, 140, 248, 0.30)' : 'rgba(99, 102, 241, 0.15)',
                width: 1.15
            }, t);

            // 5. Soft Center Typography Shield (keeps central text & buttons completely clean)
            const shield = ctx.createRadialGradient(
                W * 0.5, 200, 75,
                W * 0.5, 200, Math.min(510, W * 0.50)
            );
            shield.addColorStop(0, dark ? 'rgba(11, 18, 38, 0.92)' : 'rgba(255, 255, 255, 0.96)');
            shield.addColorStop(0.68, dark ? 'rgba(13, 24, 48, 0.62)' : 'rgba(255, 255, 255, 0.65)');
            shield.addColorStop(1, dark ? 'rgba(11, 18, 38, 0)' : 'rgba(255, 255, 255, 0)');
            ctx.fillStyle = shield;
            ctx.fillRect(0, 0, W, H * 0.65);

            requestAnimationFrame(render);
        }

        requestAnimationFrame(render);

        
    return () => { window.removeEventListener("resize", resize); darkQuery.removeEventListener("change", onScheme); };
  }, []);
  return <><div className="hero-dot-matrix" aria-hidden="true" /><div className="hero-canvas-layer" aria-hidden="true"><canvas ref={canvasRef} /></div></>;
}
