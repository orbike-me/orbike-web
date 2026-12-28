// SPDX-FileCopyrightText: 2026 Visaroy
// SPDX-License-Identifier: GPL-3.0-only
"use client";

import { useEffect, useRef, useState } from "react";
import { COM_HEIGHT, MAX_LEAN, MAX_STEER, SHAFT_HEIGHT, WHEELBASE, balancedSteer, camLift, comAngle, geodesic, orientation, rollRate, sideForce, turnRadius, wheelColour } from "@/lib/physics";
import type { Dict } from "@/content/types";
import { measure, number } from "@/i18n/translate";

const DEG = Math.PI / 180;
const MM = 1000;
const ROLLER = 150; // mm from the shaft to the cam roller
const LEDS = geodesic(15).filter((p) => p[2] > -0.86); // the bottom of the cover is open
const YAW = 40 * DEG; // the camera stands behind the vehicle, to its left
const PITCH = 14 * DEG;

const at = (r: number, phi: number) => `${(r * Math.sin(phi)).toFixed(1)} ${(-r * Math.cos(phi)).toFixed(1)}`;
const cam = Array.from({ length: 29 }, (_, i) => {
  const phi = (i / 14 - 1) * MAX_LEAN;
  const r = ROLLER - 24 + camLift(phi) * MM;
  return `${(r * Math.sin(phi)).toFixed(1)} ${(-SHAFT_HEIGHT * MM - r * Math.cos(phi)).toFixed(1)}`;
}).join(" L");

/** Outline of the rear cover: 340 mm half-width, 420 mm radius, centre 410 mm above the road, open at the bottom. */
const COVER = `M${Array.from({ length: 73 }, (_, i) => {
  const a = (i / 36 - 1) * Math.PI;
  const k = (Math.abs(Math.sin(a) / 340) ** 2.8 + Math.abs(Math.cos(a) / 420) ** 2.8) ** (-1 / 2.8);
  return [k * Math.sin(a), -410 - k * Math.cos(a)];
}).filter(([, y]) => y < -70).map((p) => p.map((n) => n.toFixed(1)).join(" ")).join(" L")}Z`;

/** Rear view to scale, in millimetres. The road is y = 0. */
function RearView({ phi, t }: { phi: number; t: Dict["lab"] }) {
  const shaft = SHAFT_HEIGHT * MM;
  const lift = camLift(phi) * MM;
  const com = COM_HEIGHT * MM;
  const seen = comAngle(phi), most = comAngle(MAX_LEAN);
  return (
    <svg className="rear" viewBox="-960 -1640 1920 1720" role="img" aria-label={t.rear}>
      <path className="cover" d={COVER} />
      <path className="road" d="M-960 0H960" />
      {[-120, 120].map((x) => (
        <g key={x} className="wheel">
          <rect x={x - 52} y={-356} width={104} height={356} rx={34} />
          <rect className="rim" x={x - 40} y={-254} width={80} height={152} rx={8} />
        </g>
      ))}
      <path className="frame" d="M-68 -178H68M0 -178V-140" />
      <path className="cam" d={`M${cam} L70 -128 L-70 -128Z`} />
      <g transform={`translate(0 ${-shaft}) rotate(${phi / DEG}) translate(0 ${shaft - lift})`}>
        <path className="limb" d="M-105 -780L-205 -570L-150 -305M105 -780L205 -610L150 -405" />
        <path className="crank" d="M-190 -293H-105M190 -393H105" />
        <path className="cradle" d="M0 -140V-690" />
        <circle className="roller" cy={-shaft - ROLLER} r={24} />
        <path className="limb" d="M-205 -1200L-270 -995M205 -1200L270 -995" />
        <path className="rider" d="M-150 -735C-180 -874 -235 -1104 -225 -1230C-215 -1330 -120 -1350 0 -1350C120 -1350 215 -1330 225 -1230C235 -1104 180 -874 150 -735Z" />
        <rect className="rider" x={-108} y={-1560} width={216} height={228} rx={100} />
        <path className="visor" d="M-62 -1378H62" />
        <rect className="seat" x={-130} y={-740} width={260} height={38} rx={19} />
      </g>
      <circle className="shaft" cy={-shaft} r={17} />
      <path className="arc" d={`M${at(com, -most)}A${com} ${com} 0 0 1 ${at(com, most)}`} />
      <path className="reach" d={`M0 0L${at(com, seen)}`} />
      <circle className="pivot" r={13} />
      <circle className="com" cx={com * Math.sin(seen)} cy={-com * Math.cos(seen)} r={20} />
    </svg>
  );
}

export default function LeanLab({ t, locale }: { t: Dict["lab"]; locale: string }) {
  const [speed, setSpeed] = useState(18);
  const [lean, setLean] = useState(22);
  const [bar, setBar] = useState(15);
  const canvas = useRef<HTMLCanvasElement>(null);

  const v = speed / 3.6;
  const parked = speed === 0;
  const phi = parked ? 0 : lean * DEG;
  const wanted = balancedSteer(v, phi);
  const tooTight = !parked && Math.abs(wanted) > MAX_STEER;
  const delta = parked ? -bar * DEG : Math.max(-MAX_STEER, Math.min(MAX_STEER, wanted));
  const live = useRef({ v, phi, delta });
  useEffect(() => {
    live.current = { v, phi, delta };
  }, [v, phi, delta]);

  useEffect(() => {
    const el = canvas.current;
    const ctx = el?.getContext("2d");
    if (!el || !ctx) return;
    const still = matchMedia("(prefers-reduced-motion: reduce)");
    const now = { phi: 0, delta: 0 };
    let alpha = 0.6, last = 0, frame = 0, size = 0;
    const cy = Math.cos(YAW), sy = Math.sin(YAW), cp = Math.cos(PITCH), sp = Math.sin(PITCH);

    const draw = (time: number) => {
      frame = requestAnimationFrame(draw);
      const dt = Math.min(0.05, (time - last) / 1000 || 0);
      last = time;
      const s = live.current;
      const ease = still.matches ? 1 : 1 - Math.exp(-dt * 9);
      now.phi += (s.phi - now.phi) * ease;
      now.delta += (s.delta - now.delta) * ease;
      if (!still.matches) alpha = (alpha + rollRate(s.v, now.delta, now.phi) * dt) % (2 * Math.PI);
      const o = orientation(now.delta, now.phi, alpha);
      const c = size / 2, r = size * 0.4, my = size * 0.46;
      ctx.clearRect(0, 0, size, size);
      const glow = ctx.createRadialGradient(c, my + r * 0.98, 0, c, my + r * 0.98, r);
      glow.addColorStop(0, "rgba(150,230,255,.2)");
      glow.addColorStop(1, "rgba(150,230,255,0)");
      ctx.save();
      ctx.translate(0, (my + r * 0.98) * 0.8);
      ctx.scale(1, 0.2);
      ctx.fillStyle = glow;
      ctx.fillRect(0, my, size, r * 2);
      ctx.restore();
      const body = ctx.createRadialGradient(c - r * 0.35, my - r * 0.5, r * 0.05, c, my, r);
      body.addColorStop(0, "#39444b");
      body.addColorStop(0.35, "#12181c");
      body.addColorStop(1, "#030405");
      ctx.fillStyle = body;
      ctx.beginPath();
      ctx.arc(c, my, r, 0, 2 * Math.PI);
      ctx.fill();
      for (const [x, y, z] of LEDS) {
        // Camera: rotate about z by YAW, then tilt down by PITCH. "depth" points away from the viewer.
        const fwd = x * cy - y * sy, left = x * sy + y * cy;
        const depth = fwd * cp - z * sp;
        if (depth > -0.06) continue;
        const up = z * cp + fwd * sp;
        const { white, accent } = wheelColour(o[0] * x + o[3] * y + o[6] * z, o[1] * x + o[4] * y + o[7] * z, o[2] * x + o[5] * y + o[8] * z);
        const i = Math.min(1, white + accent);
        const mix = (c: number) => Math.round((255 * white + c * accent) / (i || 1));
        const dot = r * (0.009 + 0.0125 * i) * (0.55 - 0.45 * depth);
        ctx.fillStyle = i > 0.08 ? `rgba(${mix(70)},${mix(175)},255,${0.2 + 0.8 * i})` : "rgba(130,160,172,.24)";
        ctx.beginPath();
        ctx.arc(c - left * r, my - up * r, dot, 0, 2 * Math.PI);
        ctx.fill();
      }
    };

    const fit = new ResizeObserver(() => {
      const dpr = Math.min(2, devicePixelRatio || 1);
      size = el.clientWidth;
      el.width = el.height = Math.round(size * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    });
    fit.observe(el);
    const seen = new IntersectionObserver(([e]) => {
      cancelAnimationFrame(frame);
      if (e.isIntersecting) frame = requestAnimationFrame(draw);
    });
    seen.observe(el);
    return () => {
      cancelAnimationFrame(frame);
      fit.disconnect();
      seen.disconnect();
    };
  }, []);

  const num = (n: number, digits = 0) => number(locale, n, digits);
  const radius = Math.max(4.1, parked ? WHEELBASE / Math.abs(Math.tan(delta)) : turnRadius(v, phi));
  const steerShown = Math.round(-delta / DEG);
  return (
    <div className="lab">
      <figure className="paper">
        <RearView phi={phi} t={t} />
        <figcaption>
          {t.rear}
          <span className="key"><i /> {t.com}, {t.road}</span>
        </figcaption>
      </figure>
      <figure className="night">
        <canvas ref={canvas} role="img" aria-label={t.sphere} />
        <figcaption>{t.sphere}</figcaption>
      </figure>
      <div className="desk">
        <div className="sliders">
          <label htmlFor="lab-speed">
            <span>{t.speed}</span><output>{measure(locale, speed, "km/h")}</output>
            <input id="lab-speed" type="range" min={0} max={25} value={speed} onChange={(e) => setSpeed(+e.target.value)} />
          </label>
          <label htmlFor="lab-lean" className={parked ? "off" : ""}>
            <span>{t.lean}{parked && <small> {t.locked}</small>}</span><output><bdi>{num(Math.round(phi / DEG))}°</bdi></output>
            <input id="lab-lean" type="range" min={-35} max={35} value={parked ? 0 : lean} disabled={parked} onChange={(e) => setLean(+e.target.value)} />
          </label>
          <label htmlFor="lab-steer" className={parked ? "" : "off"}>
            <span>{t.steer}{!parked && <small> {t.auto}</small>}</span><output><bdi>{num(steerShown)}°</bdi></output>
            <input id="lab-steer" type="range" min={-22} max={22} value={steerShown} disabled={!parked} onChange={(e) => setBar(+e.target.value)} />
          </label>
        </div>
        <dl>
          <div><dt>{t.lift}</dt><dd>{measure(locale, camLift(phi) * MM, "mm", 1)}</dd></div>
          <div><dt>{t.radius}</dt><dd>{delta === 0 ? t.straight : tooTight ? <bdi>&lt; {measure(locale, 4.1, "m", 1)}</bdi> : measure(locale, radius, "m", 1)}</dd></div>
          <div><dt>{t.force}</dt><dd><bdi>{num(parked ? 0 : sideForce(phi), 2)} g</bdi></dd></div>
        </dl>
        <p aria-live="polite" className={tooTight ? "warn" : ""}>{parked ? t.parked : tooTight ? t.tooTight : t.riding}</p>
      </div>
    </div>
  );
}
