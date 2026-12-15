import React from "react";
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
  const seed = h.portraitSeed || 0,
    id = `portrait-${h.id}`;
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
          <stop stopColor={h.color} />
          <stop offset="1" stopColor="#101d2b" />
        </linearGradient>
        <radialGradient id={`${id}-halo`}>
          <stop stopColor={h.color} stopOpacity=".7" />
          <stop offset="1" stopColor={h.color} stopOpacity="0" />
        </radialGradient>
      </defs>
      <path fill={`url(#${id})`} d="M0 0H200V260H0Z" />
      <circle cx="100" cy="100" r="105" fill={`url(#${id}-halo)`} />
      <g fill="none" stroke="#f5e6b4" opacity=".23">
        <circle cx="100" cy="97" r="76" />
        <circle cx="100" cy="97" r="69" />
        <path d={`M${20 + (seed % 20)} 0 180 260M0 190 200 40M0 220 200 70`} />
      </g>
      <g fill={h.color} opacity=".35">
        {[0, 1, 2, 3, 4].map((n) => (
          <path
            key={n}
            d={`M${n * 48 - (seed % 30)} 260v-${40 + ((seed * 17 + n * 31) % 70)}h28v100Z`}
          />
        ))}
      </g>
      <path
        d="M21 260 32 178Q45 151 78 148H122Q159 152 170 178L184 260Z"
        fill={h.hair}
      />
      <path
        d="M35 260 46 179 78 153 100 182 122 153 158 183 170 260Z"
        fill={h.color}
        stroke="#e7ce8f"
        strokeWidth="2"
      />
      <path d="M75 147 100 182 125 147 113 219H88Z" fill="#132937" />
      <path d="M84 132H116V159L100 174 84 159Z" fill={h.skin} />
      <path
        d={
          seed % 2
            ? "M58 69Q55 24 102 29T143 72L139 121 117 146H81L60 120Z"
            : "M55 72Q59 25 102 29T146 77L138 120 119 145H80L60 119Z"
        }
        fill={h.hair}
      />
      <path
        d="M65 74Q70 47 102 48T136 76L131 118Q101 153 72 117Z"
        fill={h.skin}
      />
      <path
        d={
          seed % 3 === 0
            ? "M58 83 57 44 75 22 80 40 104 13 111 39 144 25 138 81 119 53 102 68 83 55Z"
            : seed % 3 === 1
              ? "M58 80Q47 18 106 28Q154 26 143 86L122 54 99 74 87 52Z"
              : "M59 86Q41 35 82 25L141 43 147 79 111 51 77 67 70 90Z"
        }
        fill={h.hair}
      />
      <path
        d="M76 91 88 88M112 88 125 91"
        stroke={h.hair}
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
          fill={h.color}
          stroke="#e6cf8c"
          strokeWidth="2"
        />
      )}
      {seed % 6 === 1 && (
        <path
          d="M56 69Q52 30 99 30T145 69L161 77H56Z"
          fill={h.color}
          stroke="#f5e7bc"
          strokeWidth="2"
        />
      )}
      {seed % 6 === 2 && (
        <path
          d="M61 66 43 13 82 43M119 43 155 14 139 67"
          fill={h.color}
          stroke={h.hair}
          strokeWidth="5"
        />
      )}
      {seed % 6 === 3 && (
        <>
          <path d="M65 86H136L129 107H73Z" fill={h.hair} />
          <path d="M75 94H92M108 94H126" stroke={h.color} strokeWidth="5" />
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
          fill={h.color}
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
      <text x="100" y="224" textAnchor="middle" fill={h.color} fontSize="26">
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

const positions = {
  ally: [
    [32, 63],
    [17, 77],
    [13, 45],
    [29, 28],
    [9, 17],
  ],
  enemy: [
    [65, 57],
    [81, 77],
    [85, 42],
    [70, 25],
    [91, 17],
  ],
};
export function CombatEffects({ battle }) {
  return (
    <svg
      className="combat-effects"
      viewBox="0 0 100 100"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      {battle.events
        .filter((e) => e.type === "fx")
        .map((e) => {
          const a = battle.units.find((u) => u.id === e.source),
            b = battle.units.find((u) => u.id === e.unit);
          if (!a || !b) return null;
          const [x1, y1] = positions[a.side][a.slot],
            [x2, y2] = positions[b.side][b.slot];
          const effect = e.ultimate
            ? combatEffect(a)
            : e.technique
              ? a.fx.technique
              : a.fx?.basic || (["Mage", "Ranger", "Support"].includes(a.role)
              ? "projectile"
              : "dash");
          const path = `M${x1} ${y1 - 8}Q${(x1 + x2) / 2} ${Math.min(y1, y2) - 14 - (a.fx?.arc ?? ((a.portraitSeed || 0) % 7))} ${x2} ${y2 - 8}`;
          return (
            <g
              key={e.id}
              className={`combat-fx fx-${effect} ${e.ultimate ? "empowered" : ""}`}
              style={{ color: a.color, "--fx-hue": a.color }}
              fill="none"
              stroke="currentColor"
              strokeWidth=".65"
            >
              {["beam", "chain", "volley", "dash", "wave"].includes(effect) ? (
                <>
                  <path d={path} className="fx-trail" />
                  {effect === "chain" && (
                    <path
                      d={`M${x1} ${y1 - 8} ${x1 + 9} ${y1 - 15} ${x1 + 14} ${y1 - 3} ${x2 - 7} ${y2 - 18} ${x2} ${y2 - 8}`}
                      strokeWidth="1.1"
                    />
                  )}
                  {effect === "volley" &&
                    [-5, 5].map((dy) => (
                      <path
                        key={dy}
                        d={`M${x1} ${y1 - 8 + dy}Q50 ${y1 - 25 + dy} ${x2} ${y2 - 8}`}
                      />
                    ))}
                </>
              ) : (
                <circle
                  r={e.ultimate ? "2.3" : "1.2"}
                  fill="currentColor"
                  stroke="#fff1bd"
                  strokeWidth=".25"
                >
                  <animateMotion dur=".45s" path={path} fill="freeze" />
                </circle>
              )}
              <g transform={`translate(${x2}, ${y2 - 8})`}>
                <circle
                  className="fx-impact"
                  r={e.ultimate ? "7" : "3"}
                  strokeWidth={effect === "slam" ? "1.5" : ".5"}
                />
                {[
                  "starfall",
                  "rune",
                  "orbit",
                  "bloom",
                  "pulse",
                  "shield",
                ].includes(effect) && (
                  <>
                    <path
                      className="fx-sigil"
                      d={
                        effect === "shield"
                          ? "M-7-7 0-10 7-7V2L0 9-7 2Z"
                          : effect === "rune"
                            ? "M0-9 8 5H-8ZM0 9-8-5H8Z"
                            : "M0-10 2-3 9-3 4 2 6 9 0 5-6 9-4 2-9-3H-2Z"
                      }
                    />
                    <circle className="fx-sigil" r="10" strokeDasharray="2 3" />
                  </>
                )}
                {e.crit && a.fx && (
                  <path
                    className="fx-sparks"
                    d={Array.from({ length: a.fx.crit }, (_, i) => {
                      const angle = i * Math.PI * 2 / a.fx.crit;
                      const ray = (radius) => `${Math.cos(angle) * radius} ${Math.sin(angle) * radius}`;
                      return `M${ray(6)}L${ray(11)}`;
                    }).join("")}
                    strokeWidth="1.4"
                  />
                )}
                {a.fx?.spokes && (e.ultimate || e.technique) && (
                  <g transform={`rotate(${a.fx.rotation})`}>
                    <path
                      className="fx-sparks"
                      d={Array.from({ length: a.fx.spokes }, (_, i) => {
                        const theta = i * Math.PI * 2 / a.fx.spokes;
                        const point = (radius, bend = 0) =>
                          `${Math.cos(theta + bend) * radius} ${Math.sin(theta + bend) * radius}`;
                        return `M${point(8)}Q${point(14, 0.15)} ${point(e.ultimate ? 18 : 14, 0.3)}`;
                      }).join("")}
                      strokeWidth="1.2"
                    />
                  </g>
                )}
                {e.ultimate && !a.fx?.spokes && (
                  <path
                    className="fx-sparks"
                    d="M0-12V-8M0 8V12M-12 0H-8M8 0H12M-9-9-6-6M6 6 9 9M-9 9-6 6M6-6 9-9"
                    strokeWidth="1"
                  />
                )}
              </g>
            </g>
          );
        })}
    </svg>
  );
}
