const cues = {
  tap: ["sine", 450, 330, 0.055, 0.045, [1], 0, 7],
  hit: ["triangle", 145, 70, 0.09, 0.055, [1], 0, 0],
  crit: ["triangle", 300, 115, 0.14, 0.08, [1, 1.5], 0.025, 14],
  ultimate: ["sine", 240, 480, 0.27, 0.075, [1, 1.5, 2], 0.045, [12, 28, 17]],
  Rare: ["sine", 392, 440, 0.18, 0.075, [1, 1.25], 0.06, 10],
  Epic: ["triangle", 392, 523, 0.23, 0.065, [1, 1.25, 1.5], 0.07, 16],
  Legendary: ["sine", 392, 587, 0.3, 0.08, [1, 1.25, 1.5, 2], 0.065, [14, 32, 20]],
  victory: ["triangle", 330, 350, 0.23, 0.06, [1, 1.25, 1.5, 2], 0.09, [12, 30, 14]],
  defeat: ["sine", 330, 240, 0.24, 0.08, [1, 0.8, 0.67], 0.08, 16],
};

export function combatCue(events, after) {
  let cue;
  for (const event of events) {
    if (event.id <= after) continue;
    if (event.type === "skill" && event.ultimate) return "ultimate";
    if (event.type === "crit") cue = "crit";
    else if (event.type === "damage") cue ??= "hit";
  }
  return cue;
}

export function summonCue(results) {
  return results.some((r) => r.rarity === "Legendary") ? "Legendary"
    : results.some((r) => r.rarity === "Epic") ? "Epic" : "Rare";
}

export function createFeedback(env = globalThis) {
  let context, output, resuming;
  const lastPlayed = new Map();
  function unlock({ sound }) {
    if (!sound) return;
    try {
      const Audio = env.AudioContext || env.webkitAudioContext;
      if (!Audio) return;
      context ??= new Audio();
      if (!output) {
        output = context.createGain();
        output.connect(context.destination);
      }
      output.gain.value = 1;
      if (context.state === "running" || resuming) return;
      resuming = Promise.resolve(context.resume()).catch(() => {}).finally(() => {
        resuming = null;
      });
    } catch {}
  }
  function sync({ sound, haptics }) {
    try {
      if (output) output.gain.value = sound ? 1 : 0;
    } catch {}
    try {
      if (!haptics && /Android/i.test(env.navigator?.userAgent || "")) {
        env.navigator.vibrate?.(0);
      }
    } catch {}
  }
  function play(cue, { sound, haptics }) {
    const spec = Object.hasOwn(cues, cue) && cues[cue];
    if (!spec || (!sound && !haptics)) return;
    const now = env.performance?.now() ?? Date.now();
    const limit = cue === "hit" ? 90 : cue === "crit" ? 130 : cue === "ultimate" ? 215 : 0;
    if (now - (lastPlayed.get(cue) ?? -Infinity) < limit) return;
    lastPlayed.set(cue, now);
    const [type, from, to, duration, volume, notes, spacing, vibration] = spec;
    if (haptics && vibration) {
      try {
        if (/Android/i.test(env.navigator?.userAgent || "")) env.navigator.vibrate?.(vibration);
      } catch {}
    }
    if (!sound || !context) return;
    function synthesize() {
      try {
        if (context.state !== "running" || !output || output.gain.value === 0) return;
        notes.forEach((ratio, i) => {
          const begin = context.currentTime + i * spacing;
          const end = begin + duration;
          const tone = context.createOscillator(), envelope = context.createGain();
          tone.type = type;
          tone.frequency.setValueAtTime(from * ratio, begin);
          tone.frequency.exponentialRampToValueAtTime(to * ratio, end);
          envelope.gain.setValueAtTime(0.001, begin);
          envelope.gain.exponentialRampToValueAtTime(volume, begin + 0.012);
          envelope.gain.exponentialRampToValueAtTime(0.001, end);
          tone.connect(envelope);
          envelope.connect(output);
          tone.onended = () => {
            try {
              tone.disconnect();
              envelope.disconnect();
            } catch {}
          };
          tone.start(begin);
          tone.stop(end);
        });
      } catch {}
    }
    if (resuming) resuming.then(synthesize);
    else synthesize();
  }
  return { unlock, play, sync };
}
