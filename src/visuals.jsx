import React, { useEffect, useRef } from "react";
import { combatEffect } from "./multiverse.js";

export function HeroAccents({ u }) {
  const seed = u.portraitSeed;
  if (seed === undefined) return null;
  return (
    <g className="hero-accents" stroke={u.color} strokeWidth="2">
      {seed % 6 === 0 && (
        <path d="M27 24 23 4 41 17 53 1 65 18 78 8 72 30Z" fill={u.hair} />
      )}
      {seed % 6 === 1 && (
        <>
          <path d="M29 31Q25 8 50 9T73 31Z" fill={u.color} />
          <path d="M23 30H80" strokeWidth="6" />
        </>
      )}
      {seed % 6 === 2 && (
        <>
          <path d="M32 32 20 7 42 19M61 20 81 6 70 35" fill={u.color} />
          <path d="M28 43 40 50M63 50 75 43" />
        </>
      )}
      {seed % 6 === 3 && (
        <>
          <path d="M30 34H70V46H30Z" fill={u.hair} />
          <path d="M34 38H45M54 38H65" stroke="#bffbf6" strokeWidth="3" />
        </>
      )}
      {seed % 6 === 4 && (
        <>
          <ellipse cx="50" cy="6" rx="26" ry="5" fill="none" />
          <path
            d="M25 64Q-4 40 16 26L36 58M72 64Q103 41 86 26L65 58"
            fill={u.color}
            opacity=".6"
          />
        </>
      )}
      {seed % 6 === 5 && (
        <>
          <path d="M23 31 50-2 77 31Z" fill={u.color} />
          <circle cx="50" cy="20" r="4" fill="#fff3c9" />
        </>
      )}
      <path
        d={seed % 2 ? "m43 66 7-6 7 6-7 8Z" : "M43 61H57V74H43Z"}
        fill={u.color}
      />
    </g>
  );
}

export function VectorPortrait({ h, className = "" }) {
  const seed = h.portraitSeed ?? (Number.isInteger(h.art) ? h.art : 0),
    id = `portrait-${h.id}`,
    color = h.color || "#8fa998",
    hair = h.hair || "#3c2a21",
    skin = h.skin || "#efc9aa";
  const mark =
    {
      ball: "◉",
      mic: "♫",
      star: "✦",
      cannon: "⊕",
      blade: "†",
      bolt: "ϟ",
      book: "▤",
      bow: "➶",
      fist: "✊",
      hammer: "⚒",
      shell: "⬡",
      orb: "◎",
      disc: "◉",
      claw: "≋",
      brush: "✎",
      mushroom: "♣",
      trident: "♆",
      shield: "⬡",
      gear: "⚙",
    }[h.weapon] || "✦";
  return (
    <svg
      viewBox="0 0 200 260"
      role="img"
      aria-label={`${h.name}, ${h.title}`}
      className={`portrait vector-portrait ${className}`}
    >
      <defs>
        <linearGradient id={id} x2=".8" y2="1">
          <stop stopColor={color} />
          <stop offset="1" stopColor="#101d2b" />
        </linearGradient>
        <radialGradient id={`${id}-halo`}>
          <stop stopColor={color} stopOpacity=".7" />
          <stop offset="1" stopColor={color} stopOpacity="0" />
        </radialGradient>
      </defs>
      <path fill={`url(#${id})`} d="M0 0H200V260H0Z" />
      <circle cx="100" cy="100" r="105" fill={`url(#${id}-halo)`} />
      <g fill="none" stroke="#f5e6b4" opacity=".23">
        <circle cx="100" cy="97" r="76" />
        <circle cx="100" cy="97" r="69" />
        <path d={`M${20 + (seed % 20)} 0 180 260M0 190 200 40M0 220 200 70`} />
      </g>
      <g fill={color} opacity=".35">
        {[0, 1, 2, 3, 4].map((n) => (
          <path
            key={n}
            d={`M${n * 48 - (seed % 30)} 260v-${40 + ((seed * 17 + n * 31) % 70)}h28v100Z`}
          />
        ))}
      </g>
      <path
        d="M21 260 32 178Q45 151 78 148H122Q159 152 170 178L184 260Z"
        fill={hair}
      />
      <path
        d="M35 260 46 179 78 153 100 182 122 153 158 183 170 260Z"
        fill={color}
        stroke="#e7ce8f"
        strokeWidth="2"
      />
      <path d="M75 147 100 182 125 147 113 219H88Z" fill="#132937" />
      <path d="M84 132H116V159L100 174 84 159Z" fill={skin} />
      <path
        d={
          seed % 2
            ? "M58 69Q55 24 102 29T143 72L139 121 117 146H81L60 120Z"
            : "M55 72Q59 25 102 29T146 77L138 120 119 145H80L60 119Z"
        }
        fill={hair}
      />
      <path
        d="M65 74Q70 47 102 48T136 76L131 118Q101 153 72 117Z"
        fill={skin}
      />
      <path
        d={
          seed % 3 === 0
            ? "M58 83 57 44 75 22 80 40 104 13 111 39 144 25 138 81 119 53 102 68 83 55Z"
            : seed % 3 === 1
              ? "M58 80Q47 18 106 28Q154 26 143 86L122 54 99 74 87 52Z"
              : "M59 86Q41 35 82 25L141 43 147 79 111 51 77 67 70 90Z"
        }
        fill={hair}
      />
      <path
        d="M76 91 88 88M112 88 125 91"
        stroke={hair}
        strokeWidth="3"
        strokeLinecap="round"
      />
      <path
        d="M77 98h9m28 0h9"
        stroke="#25363b"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <path
        d="m99 99-3 13 7 1m-13 10q10 6 21-1"
        stroke="#996748"
        strokeWidth="2"
        fill="none"
      />
      {seed % 6 === 0 && (
        <path
          d="m58 56-7-33 25 16 23-30 20 31 31-14-10 35Z"
          fill={color}
          stroke="#e6cf8c"
          strokeWidth="2"
        />
      )}
      {seed % 6 === 1 && (
        <path
          d="M56 69Q52 30 99 30T145 69L161 77H56Z"
          fill={color}
          stroke="#f5e7bc"
          strokeWidth="2"
        />
      )}
      {seed % 6 === 2 && (
        <path
          d="M61 66 43 13 82 43M119 43 155 14 139 67"
          fill={color}
          stroke={hair}
          strokeWidth="5"
        />
      )}
      {seed % 6 === 3 && (
        <>
          <path d="M65 86H136L129 107H73Z" fill={hair} />
          <path d="M75 94H92M108 94H126" stroke={color} strokeWidth="5" />
        </>
      )}
      {seed % 6 === 4 && (
        <ellipse
          cx="100"
          cy="20"
          rx="37"
          ry="7"
          fill="none"
          stroke="#ffe8a1"
          strokeWidth="3"
        />
      )}
      {seed % 6 === 5 && (
        <path
          d="m52 64 51-63 48 63Z"
          fill={color}
          stroke="#e6cf8c"
          strokeWidth="2"
        />
      )}
      <circle
        cx="100"
        cy="215"
        r="18"
        fill="#183037"
        stroke="#f1d38a"
        strokeWidth="2"
      />
      <text x="100" y="224" textAnchor="middle" fill={color} fontSize="26">
        {mark}
      </text>
      <path
        d="M10 26V10H28M172 10H190V28M10 234V250H28M172 250H190V232"
        fill="none"
        stroke="#f2d694"
        strokeWidth="2"
      />
    </svg>
  );
}

export const fighterPositions = {
  ally: [[32, 63], [17, 77], [13, 45], [29, 28], [9, 17]],
  enemy: [[65, 57], [81, 77], [85, 42], [70, 25], [91, 17]],
};

const PARTICLE_LIMIT = 24;
const trailTypes = new Set(["beam", "chain", "volley", "dash", "wave"]);

export function CombatEffects({ battle, speed, paused }) {
  const canvasRef = useRef(null);
  const actions = useRef({ effects: [], known: 0, battle: null, start: null });
  const wake = useRef(null);
  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
    let width = 0, height = 0, frame = null;
    function draw(now) {
      frame = null;
      ctx.clearRect(0, 0, width, height);
      const { effects } = actions.current;
      const reduced = reducedMotion.matches;
      for (let i = effects.length - 1; i >= 0; i--) {
        if (now - effects[i].start >= effects[i].duration) effects.splice(i, 1);
      }
      for (const e of effects) {
        const t = reduced ? 0.57 : Math.max(0, (now - e.start) / e.duration);
        const progress = Math.min(1, (1 - (1 - t) ** 3) / 0.66);
        const [x1, x2, y1, y2] = [e.x1 * width, e.x2 * width, e.y1 * height, e.y2 * height];
        const cx = (x1 + x2) / 2, cy = Math.min(y1, y2) - height * e.arc;
        const x = (1 - progress) ** 2 * x1 + 2 * (1 - progress) * progress * cx + progress ** 2 * x2;
        const y = (1 - progress) ** 2 * y1 + 2 * (1 - progress) * progress * cy + progress ** 2 * y2;
        ctx.strokeStyle = e.color;
        ctx.fillStyle = e.color;
        ctx.lineWidth = e.ultimate ? 2.4 : e.type === "wave" ? 2 : 1.3;
        ctx.globalAlpha = (e.ultimate ? 0.92 : 0.76) * (1 - t);
        if (!reduced && t < 0.43) {
          ctx.beginPath();
          if (trailTypes.has(e.type)) {
            const paths = e.type === "volley" ? [-7, 0, 7] : [0];
            for (const offset of paths) {
              const tail = Math.max(0, progress - (e.ultimate ? .68 : .43));
              const tx = (1 - tail) ** 2 * x1 + 2 * (1 - tail) * tail * cx + tail ** 2 * x2;
              const ty = (1 - tail) ** 2 * y1 + 2 * (1 - tail) * tail * cy + tail ** 2 * y2;
              ctx.moveTo(tx, ty);
              if (e.type === "chain") {
                ctx.lineTo((x1 + x) * 0.5, (y1 + y) * 0.5 - 12);
                ctx.lineTo(x, y);
              } else {
                ctx.quadraticCurveTo((tx + x) / 2, (ty + y) / 2 - 9 + offset, x, y);
              }
            }
            ctx.stroke();
          } else {
            ctx.arc(x, y, e.ultimate ? 4 : 2, 0, Math.PI * 2);
            ctx.fill();
          }
        }
        if (t >= 0.3) {
          let shock = Math.max(0, (t - 0.3) / 0.7);
          if (!reduced && (e.critical || e.ultimate)) {
            // Hold the first impact silhouette before the particles expand.
            shock = Math.max(0, (shock - 0.09) / 0.91);
          }
          const radius = (e.ultimate ? 9 : 4) + (e.ultimate ? 24 : 12) * shock;
          ctx.beginPath();
          ctx.arc(x2, y2, radius, 0, Math.PI * 2);
          const count = e.ultimate || e.critical ? e.spokes : 0;
          for (let ray = 0; ray < count; ray++) {
            const angle = ray * Math.PI * 2 / count + e.rotation;
            const dx = Math.cos(angle), dy = Math.sin(angle);
            ctx.moveTo(x2 + dx * radius, y2 + dy * radius);
            ctx.lineTo(x2 + dx * (radius + 8), y2 + dy * (radius + 8));
          }
          ctx.stroke();
        }
      }
      ctx.globalAlpha = 1;
      if (effects.length) frame = requestAnimationFrame(draw);
    }
    wake.current = () => {
      if (frame === null) frame = requestAnimationFrame(draw);
    };
    const resize = new ResizeObserver(([entry]) => {
      ({ width, height } = entry.contentRect);
      const dpr = Math.min(devicePixelRatio || 1, 1.5);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      wake.current?.();
    });
    resize.observe(canvas);
    return () => {
      resize.disconnect();
      if (frame !== null) cancelAnimationFrame(frame);
      wake.current = null;
    };
  }, []);
  useEffect(() => {
    const state = actions.current;
    const freshBattle = state.battle !== battle.units[0]?.id || battle.serial < state.known || battle.elapsed === 0;
    if (freshBattle) {
      state.battle = battle.units[0]?.id;
      state.known = 0;
      state.effects.length = 0;
    }
    if (paused || battle.result) {
      state.effects.length = 0;
      state.known = battle.serial;
      wake.current?.();
      return;
    }
    const units = new Map(battle.units.map((u) => [u.id, u]));
    const start = performance.now();
    for (const event of battle.events) {
      if (event.type !== "fx" || event.id <= state.known) continue;
      const a = units.get(event.source), b = units.get(event.unit);
      if (!a || !b) continue;
      const [x1, y1] = fighterPositions[a.side][a.slot];
      const [x2, y2] = fighterPositions[b.side][b.slot];
      const type = event.ultimate ? combatEffect(a)
        : event.technique ? a.fx?.technique
          : a.fx?.basic || (["Mage", "Ranger", "Support"].includes(a.role) ? "projectile" : "dash");
      state.effects.push({
        x1: x1 / 100, x2: x2 / 100, y1: (y1 - 8) / 100, y2: (y2 - 8) / 100,
        arc: (14 + (a.fx?.arc ?? (a.portraitSeed || 0) % 7)) / 100,
        type, color: a.color, ultimate: event.ultimate, critical: event.crit,
        spokes: Math.min(10, a.fx?.spokes || a.fx?.crit || 6),
        rotation: (a.fx?.rotation || 0) * Math.PI / 180,
        start, duration: (event.ultimate ? 650 : 440) / Math.sqrt(speed),
      });
    }
    state.known = battle.serial;
    if (state.effects.length > PARTICLE_LIMIT) state.effects.splice(0, state.effects.length - PARTICLE_LIMIT);
    if (state.effects.length || freshBattle) wake.current?.();
  }, [battle, speed, paused]);
  return <canvas ref={canvasRef} className="combat-effects" aria-hidden="true" />;
}
