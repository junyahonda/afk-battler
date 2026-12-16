// Wave 5 parody cast & enemies (97 heroes, 36 enemies including 4 Guild Mega-Bosses).
// id | name | role | element | FX | technique | ultimate | signature | lore | franchise (optional)
const casts = {
  Nintendo: [
    "midna-memo|Twilight Imp|Mage|Void|rune|Twilight Sticky Note|Shadow Courier|drain|Leaves cryptic twilight notes on every mirror in the palace.|Zelda",
    "dark-samus-spam|Phazon Phantom|Ranger|Void|beam|Phazon Phishing|Corrupted Inbox|poison|Every corrupted scan turns out to be an unsubscribed newsletter.|Metroid",
    "meta-knight-shift|Masked Swordsman|Assassin|Void|dash|Dimensional Punch-In|Galaxia Overtime|focus|Refuses to duel until both fighters have clocked in properly.|Kirby",
    "funky-freight|Barrel Pilot|Support|Tide|wave|Surfboard Pallet|Radical Restock|focus|Delivers barrels by surfboard and insists on sunglasses indoors.|Donkey Kong",
    "ike-invoice|Radiant Mercenary|Tank|Flame|slam|Aether Estimate|I Fight For My Receipts|stun|He fights for his friends and itemizes every potion afterward.|Fire Emblem",
    "callie-caliper|Squid Idol|Support|Light|pulse|Inkwell Encore|Calamari Calibration|focus|Measures turf war margins down to the last neon droplet.|Splatoon",
    "nook-mortgage|Raccoon Shopkeeper|Tank|Grove|shield|Bell Lien|Zero-Interest Extension|slow|Hands you a tent and a lifetime repayment schedule with a warm smile.|Animal Crossing",
  ],
  Mario: [
    "waluigi-warrant|Purple Rival|Assassin|Void|chain|Tennis Subpoena|Wah-rld Tour Finale|slow|Still waiting for his invitation to the main tournament bracket.",
    "toadette-transit|Pink Mushroom Guide|Support|Grove|bloom|Express Shroomcar|Starlight Commute|focus|Her locomotive is powered entirely by cheerful whistle blasts.",
    "bowser-jr-paint|Magic Paintbrush|Mage|Flame|wave|Graffiti Splash|Clown Car Encore|burn|Insists the mustache on the castle mural is modern art.",
  ],
  Pokemon: [
    "snorlax-snooze|Mountain Sleeper|Tank|Grove|slam|Flute Delay|Heavy Sleeper Slam|stun|Blocks three highways until someone plays an approved lullaby.",
    "gengar-giggle|Grinning Phantom|Mage|Void|pulse|Shadow Prank|Nightmare Punchline|drain|Hides in your shadow just to laugh at your search history.",
    "lucario-ledger|Aura Fighter|Assassin|Light|beam|Aura Inspection|Bone Rush Balance|focus|Reads your aura and notices you skipped leg day.",
    "gyarados-gale|Raging Sea Serpent|Tank|Tide|wave|Splash Promotion|Hyper Cascade|slow|Started as an unpaid intern splashing in the lobby fountain.",
  ],
  "Cartoon Network": [
    "marceline-mixtape|Vampire Queen|Assassin|Void|pulse|Bassline Bite|Red-Ink Encore|drain|Drinks only the color red from overdue parking tickets.|Adventure Time",
    "skips-shortcut|Immortal Yeti|Tank|Light|slam|Immortal Fix|Seen This Before|stun|He has fixed this exact apocalypse twice since the seventies.|Regular Show",
    "kevin-carpool|Matter Absorber|Tank|Flame|shield|Alloy Bumper|Absorb the Deductible|stun|Touches a steel girder and immediately worries about his paint job.|Ben 10",
    "mojo-memo|Mutant Monkey|Mage|Void|beam|Redundant Ray|I Am The Villain Who...|slow|Every evil monologue repeats the same clause four times.|Powerpuff Girls",
    "aku-accountant|Shapeshifting Darkness|Mage|Void|starfall|Shapeshift Clause|Extra-Thick Darkness|burn|Orders extra-thick paperwork from across the centuries.|Samurai Jack",
    "courage-courier|Cowardly Pink Dog|Support|Light|bloom|Frantic Bark|The Things I Do For Mail|focus|Screams at every haunted porch yet never misses a delivery.|Courage",
  ],
  "AFK Arena": [
    "shemira-shift|Soul Drain Witch|Mage|Void|starfall|Soul Siphon|Tortured Overtime|drain|Her ghosts clear the entire floor while everyone else takes five.",
    "rowan-cart|Traveling Merchant|Support|Light|bloom|Duck Delivery|Coin-Op Refill|focus|His duck handles inventory while he tosses energy potions.",
    "brutus-brunch|Invincible Lion|Tank|Flame|slam|Last-Stand Skillet|Whirlwind Spin-Cycle|burn|Refuses to drop below one HP until the griddle is clean.",
  ],
  "League of Legends": [
    "jinx-jingle|Loose Cannon|Ranger|Flame|volley|Pow-Pow Confetti|Super Mega Parcel|burn|Her fireworks come with a disclaimer nobody has time to read.",
    "thresh-toll|Lantern Jailer|Tank|Void|chain|Lantern Pass|Box Office Lockdown|stun|Tosses a lantern to stranded commuters who still forget to click it.",
    "ahri-alibi|Foxfire Spirit|Mage|Light|projectile|Foxfire Charm|Spirit Rush Hour|drain|Nine tails and nine separate excuses for missing the teamfight.",
  ],
  Deadlock: [
    "abrams-almanac|Infernal Detective|Tank|Tide|slam|Tome Charge|Seismic Citation|stun|Carries a haunted encyclopedia and uses it primarily as a shield.",
    "wraith-wager|Card Trickster|Ranger|Void|volley|Card Trick|Telekinetic Jackpot|focus|Deals four aces from a hat that shouldn't hold a deck.",
    "ivy-intercom|Stoneform Gargoyle|Support|Grove|bloom|Gargoyle Lift|Kudzu Broadcast|poison|Drops a stone statue on the lane and apologizes politely.",
  ],
  Valorant: [
    "jett-jetlag|Updraft Duelist|Assassin|Tide|dash|Updraft Commute|Blade Storm Boarding|focus|Dashes through airport security before the scanner warms up.",
    "sage-schedule|Jade Barrier|Support|Grove|bloom|Barrier Booking|Resurrection Reschedule|slow|Puts up an ice wall whenever someone books a Friday meeting.",
    "sova-sonar|Recon Archer|Ranger|Light|beam|Recon Dart|Hunter's Ping|focus|Spent six hours memorizing a bounce angle for a coffee mug.",
  ],
  Overwatch: [
    "reinhardt-ramp|Rocket Charge|Tank|Flame|shield|Rocket Doorstep|Earthshatter Entrance|stun|Charges across the entire lobby shouting about honor and glory.",
    "mercy-memo|Resurrection Angel|Support|Light|bloom|Caduceus Coffee|Heroes Never Clock Out|focus|Revives the entire project ten seconds before the deadline.",
    "tracer-ticker|Chronal Skirmisher|Assassin|Tide|dash|Blink Receipt|Pulse Postmark|slow|Rewinds three seconds whenever she drops her keys.",
  ],
  "Dragon Ball": [
    "piccolo-podium|Green Martial Master|Mage|Grove|beam|Weighted Cape|Special Beam Lecture|stun|Dramatically removes his weighted turban before answering a question.",
    "vegeta-voucher|Royal Rival|Ranger|Flame|starfall|Pride Discount|Solar Flare|burn|Refuses to use a coupon unless it is over nine thousand percent off.",
  ],
  "One Piece": [
    "nami-navigator|Weather Staff|Mage|Tide|chain|Weather Surcharge|Thunderbolt Invoice|stun|Charges interest on every tailwind she forecasts for the crew.",
    "usopp-update|Slingshot Sniper|Ranger|Grove|volley|Pop Green Post|Eight-Thousand Followers|poison|Claims eight thousand snipers are already subscribed to his channel.",
  ],
  Naruto: [
    "rock-lee-laps|Weighted Kicks|Assassin|Grove|dash|Ankle Weight Drop|Eighth Gate Sprint|focus|If he misses one kick, he volunteers for five hundred push-ups.",
    "tsunade-tab|Slug Sage|Support|Light|slam|Slug Dispatch|Hundred-Seal Rebate|stun|Never bet against her unless you want the floor cracked in half.",
  ],
  "Jujutsu Kaisen": [
    "todo-tango|Clap Switch|Tank|Flame|slam|Clap Swap|Boogie Woogie Tag-In|stun|Claps once and suddenly you are standing where his best friend was.",
    "maki-manual|Cursed Tool Master|Assassin|Grove|dash|Cursed Toolbelt|Heavenly Hardware|focus|Needs zero cursed energy when a steel polearm settles the debate.",
  ],
  "Demon Slayer": [
    "rengoku-ramen|Flame Pillar|Tank|Flame|slam|Bento Blaze|Set Your Bowl Ablaze|burn|Shouts 'TASTY!' after every single noodle and every single parry.",
    "tengen-tinsel|Sound Pillar|Assassin|Light|volley|Flashy Fuse|Musical Score Finale|focus|Refuses to enter any room without at least three sparkles.",
  ],
  Bleach: [
    "kenpachi-kiosk|Eyepatch Captain|Tank|Flame|slam|Eyepatch Off|Two-Handed Swing|stun|Wears bells in his hair so rivals can find him in the food court.",
    "byakuya-bloom|Petal Sword|Mage|Light|starfall|Petal Memo|Scatter, Senbon-paper|slow|Turns a single formal notice into ten thousand razor-sharp petals.",
  ],
  JoJo: [
    "giorno-groove|Life-Giving Stand|Support|Light|bloom|Piano Cue|Gold Experience Encore|focus|As soon as the piano starts playing, the battle is already decided.",
    "polnareff-pomp|Silver Chariot|Assassin|Tide|dash|Silver Rapier|Chariot Haircut|focus|His hairstyle defies gravity and every doorway in the castle.",
  ],
  "Attack on Titan": [
    "erwin-encore|Scout Commander|Tank|Light|shield|Advance Speech|My Soldiers, Clock In|stun|Gives a speech so stirring the whole office charges the printer.",
    "sasha-snack|Potato Scout|Ranger|Grove|volley|Steamed Potato|Breadbasket Barrage|focus|Split the potato in half and still somehow kept the bigger half.",
  ],
  "Chainsaw Man": [
    "aki-agenda|Future Contractor|Assassin|Tide|dash|Fox Sign|Future Sight Planner|slow|Already knows how chaotic Tuesday will be and still makes breakfast.",
    "pochita-parcel|Chainsaw Dog|Support|Flame|bloom|Starter Cord|Chainsaw Cuddle|burn|Tiny orange mascot with a pull-cord and an unstoppable work ethic.",
  ],
  "Solo Leveling": [
    "igris-ink|Crimson Sword Knight|Assassin|Void|dash|Crimson Plume|Commander's Arise|drain|Stands silently in crimson armor until the boss says the magic word.",
    "beru-barista|Shadow Ant|Assassin|Void|chain|Ant King Pour|My Liege's Espresso|poison|Brews royal-grade coffee at supersonic speed while watching dramas.",
  ],
  "Hunter x Hunter": [
    "hisoka-hype|Elastic Aura|Mage|Void|chain|Bungee Gum|Both Rubber and Gum|slow|Reminds everyone at every turn that his gum has two distinct properties.",
    "leorio-lease|Aspiring Doctor|Support|Light|pulse|Briefcase Swing|Medical Tuition Punch|stun|Studying to be a doctor while settling disputes across the hallway.",
  ],
  FMA: [
    "armstrong-arch|Strong Arm Alchemist|Tank|Light|slam|Sparkle Flex|Passed Down For Generations|stun|Every masonry technique has been passed down his family line for centuries.",
    "hawkeye-hawk|Hawk-Eyed Marksman|Ranger|Flame|beam|Pinpoint Sight|Zero-Miss Calibration|focus|Keeps the entire alchemy office on schedule with one steady glare.",
  ],
  MHA: [
    "shoto-sherbet|Half-Cold Half-Hot|Mage|Tide|wave|Half-Cold Scoop|Flashfreeze Parfait|burn|Serves hot tea and shaved ice from opposite sides of the same tray.",
    "ochaco-orbit|Zero Gravity|Support|Light|bloom|Zero-G Float|Meteor Shower Budget|slow|Makes heavy crates weightless just to save on shipping costs.",
  ],
  "Cowboy Bebop": [
    "spike-spiegel-spin|Space Bounty Cowboy|Assassin|Tide|dash|Flowing Counter|See You, Space Bounty|focus|Flows like water until the fridge only has bell peppers and no beef.",
    "jet-bonsai|Black Dog|Tank|Grove|shield|Cybernetic Prune|Bebop Docklock|stun|Tends his miniature trees while repairing the ship's thrusters again.",
    "faye-fare|Cryosleep Bounty Hunter|Ranger|Flame|volley|Red Tail Gamble|High-Roller Casbah|burn|Always finds the bounty first and the casino second.",
  ],
  Evangelion: [
    "shinji-sync|Unit One Pilot|Support|Tide|pulse|Cassette Loop|Get In The Mech|slow|Replays track twenty-six until his synchronization ratio hits ninety.",
    "asuka-apex|Unit Two Pilot|Assassin|Flame|beam|Unit-02 Dive|Crimson Sync Burst|burn|Demands top billing on the roster and accepts nothing below first place.",
    "rei-relay|Unit Zero Pilot|Mage|Light|shield|A.T. Barrier|Third Impact Quiet|stun|Speaks three words per chapter and blocks an orbital beam without blinking.",
  ],
  Persona: [
    "joker-jargon|Phantom Thief|Assassin|Void|dash|All-Out Calling Card|Last Surprise Encore|drain|Sends a stylish calling card twenty-four hours before stealing the spotlight.",
    "morgana-midnight|Talking Thief Cat|Support|Light|bloom|Bus Transform|Go To Sleep Already|focus|Insists he is not a cat and enforces a strict bedtime curfew.",
    "makoto-moto|Motorcycle Queen|Tank|Flame|slam|Johanna Drift|Nuclear Verdict|stun|Rides a glowing motorcycle straight through the student council agenda.",
  ],
  "Marvel Cinema": [
    "wanda-wifi|Chaos Witch|Mage|Void|rune|Hex Router|No More Buffering|drain|Rewrote the whole neighborhood into a nineties sitcom with great signal.",
    "strange-stopwatch|Time Stone Keeper|Support|Light|rune|Time Loop Memo|Fourteen Million Drafts|slow|Reviewed fourteen million timelines and only one passed code review.",
    "groot-grocer|Living Tree|Tank|Grove|bloom|Branch Aisle|I Am Receipt|stun|Answers every price check with the same three heartfelt words.",
  ],
  DC: [
    "flash-furlough|Speed Force Runner|Assassin|Light|dash|Speed Force Errand|Infinite Mass Sprint|focus|Ran around the globe twice and still arrived five minutes late.",
    "aquaman-aqueduct|Sea Trident King|Tank|Tide|wave|Trident Valve|Tidal HOA Notice|slow|Talks to the koi pond and expects the whole block to respect high tide.",
    "zatanna-zip|Backward Spellcaster|Mage|Void|starfall|kcabSllipS|ecroF elbaT|drain|Casts every enchantment backwards and never trips over a syllable.",
  ],
  NBA: [
    "jokic-jockey|Triple-Double Center|Support|Tide|projectile|No-Look Parcel|Triple-Double Trot|focus|Wins the championship, accepts the trophy, and asks when his horse race starts.",
    "curry-courier|Long-Range Shooter|Ranger|Flame|starfall|Logo Launch|Night-Night Arc|burn|Starts jogging back on defense while the shot is still in orbit.",
    "wemby-wiper|Alien Shot Blocker|Tank|Grove|shield|Ceiling Block|Alien Alley-Oop|stun|Changes the arena lightbulbs without leaving the paint.",
  ],
  NFL: [
    "mahomes-mail|Sidearm Quarterback|Ranger|Flame|projectile|Sidearm Parcel|No-Look Two-Minute|focus|Throws across his body while dodging three pass rushers and a mascot.",
    "kelce-kiosk|Seam Route Target|Tank|Light|slam|Seam Route|Tight End Touchdown|stun|Always somehow open in the exact middle of the stadium.",
  ],
  Soccer: [
    "messi-metronome|Golden Left Foot|Assassin|Light|dash|Body Feint|Eighth Ballon Dribble|focus|Takes four tiny touches and leaves three defenders checking the map.",
    "ronaldo-rooftop|Aerial Finisher|Ranger|Flame|slam|Header Hangtime|Siuuu-pernova|burn|Hovers at second-story altitude waiting for the corner kick.",
  ],
  Tennis: [
    "serena-serve|Grand Slam Queen|Ranger|Flame|beam|Ace Delivery|Twenty-Three Slam|burn|Her second serve still registers on the stadium weather radar.",
    "federer-feather|Grass Court Maestro|Assassin|Light|dash|One-Hand Slice|Center Court Grace|focus|Never breaks a sweat even during a five-set tiebreak.",
  ],
  "Boxing/MMA": [
    "tyson-timer|Peekaboo Boxer|Tank|Flame|slam|Peek-a-Boo Bob|Round-One Bell|stun|Finishes the bout before the commentator finishes reading the sponsors.",
    "ali-alibi|Butterfly Footwork|Assassin|Light|dash|Rope-a-Dope|Butterfly Shuffle|focus|Dances out of reach and delivers a rhyming forecast mid-round.",
  ],
  F1: [
    "verstappen-valet|Orange Army Champion|Assassin|Flame|dash|Purple Sector|Twenty-Second Gap|focus|Sets the fastest lap on worn tires just to keep the radio lively.",
    "hamilton-halo|Seven-Time Champion|Support|Light|shield|Hammer Time|Seven-Crown Pitstop|slow|Calls his tires gone right before setting three consecutive track records.",
  ],
  Baseball: [
    "judge-gavel|Pinstripe Slugger|Tank|Flame|slam|Exit Velocity|All Rise Homer|burn|Hits baseballs so high the outfielders check flight trackers.",
    "pedro-pitch|Changeup Ace|Ranger|Tide|projectile|Circle Change|Corner Paint K|slow|Paints the outside corner with surgical precision and a grin.",
  ],
  Golf: [
    "tiger-tee|Sunday Red|Ranger|Grove|projectile|Stinger Iron|Sunday Red Fistpump|focus|Threads a low stinger under the trees and cues the gallery roar.",
    "rory-range|Northern Irish Driver|Mage|Tide|beam|330-Yard Drive|Fairway Eagle|slow|Carries the water hazard by forty yards and still checks the wind.",
    "scottie-shuffle|Shuffle Swing|Tank|Light|shield|Footwork Slide|Green Jacket Steady|stun|His shoes slide two feet sideways while the ball lands six inches from the pin.",
  ],
  Celebrities: [
    "taylor-tourbus|Stadium Songwriter|Support|Light|starfall|Bridge Breakdown|Three-Hour Encore|focus|Drops a surprise bonus track before the confetti finishes falling.|Music",
    "nic-cage-cipher|Unhinged Action Star|Mage|Void|rune|Declaration Grab|Not The Bees|burn|Gives two hundred percent commitment to stealing a map from a museum.|Film",
    "gordon-griddle|Kitchen Drillmaster|Tank|Flame|slam|Raw Critique|Idiot Sandwich|stun|Inspects the enemy squad and sends the whole formation back to the kitchen.|Icons",
  ],
};

const stats = {
  Tank: [1460, 105, "dash"],
  Assassin: [905, 171, "dash"],
  Ranger: [945, 159, "projectile"],
  Mage: [865, 167, "projectile"],
  Support: [1055, 120, "pulse"],
};
const weapons = {
  beam: "cannon",
  bloom: "mushroom",
  chain: "claw",
  dash: "blade",
  projectile: "orb",
  pulse: "mic",
  rune: "book",
  shield: "shield",
  slam: "hammer",
  starfall: "star",
  volley: "bow",
  wave: "trident",
};
const skin = ["#f4ccab", "#da9f76", "#b67858", "#976046", "#68443f"];
const status = {
  stun: "stuns for 1.5 seconds",
  slow: "delays the target's next attack",
  burn: "burns for 5 seconds",
  poison: "poisons for 5 seconds",
  drain: "heals the user for 35% of damage dealt",
  focus: "has 30% critical chance",
};

function profile(seed, role, effect, baseSeed = 600) {
  const [hp, atk, basic] = stats[role];
  return {
    hp: hp + seed * 3 + 1,
    atk: atk + ((seed * 3 + 2) % 19),
    color: `hsl(${(seed * 53 + 29) % 360} 80% 71%)`,
    hair: `hsl(${(seed * 67 + 41) % 360} 44% 28%)`,
    skin: skin[seed % skin.length],
    portraitSeed: baseSeed + seed,
    weapon: weapons[effect],
    fx: {
      basic,
      technique: effect,
      crit: 6 + (seed % 5),
      arc: ((seed * 41 + 7) % 143) / 14,
      spokes: 5 + (seed % 7),
      rotation: (seed * 37 + 11) % 360,
    },
  };
}

export const WAVE5_HEROES = Object.entries(casts)
  .flatMap(([universe, rows]) =>
    rows.map((row, i) => ({ fields: row.split("|"), universe, i })),
  )
  .map(({ fields, universe, i }, seed) => {
    const [
      id,
      name,
      role,
      element,
      effect,
      technique,
      skill,
      signature,
      lore,
      franchise,
    ] = fields;
    const cadence = 2 + (seed % 3);
    const techniquePower =
      (cadence === 2 ? 118 : cadence === 3 ? 131 : 147) + (seed % 11);
    const ultimatePower = (role === "Support" ? 380 : 242) + (seed % 43);
    const shieldPercent = 29 + (seed % 15);
    const recharge = 6 + (seed % 5);
    const attack = `Deals ${ultimatePower}% attack damage`;
    const desc = {
      Tank: `Shields self for ${shieldPercent}% max health. ${attack} to the front line and ${status[signature]}.`,
      Mage: `${attack} to every enemy and ${status[signature]}.`,
      Ranger: `${attack} to every enemy and ${status[signature]}.`,
      Assassin: `${attack} to the weakest enemy and ${status[signature]}.`,
      Support: `Heals all living allies for ${ultimatePower}% of attack and gives teammates ${recharge} energy.`,
    }[role];
    return {
      ...profile(seed, role, effect, 600),
      id,
      name,
      role,
      element,
      effect,
      technique,
      skill,
      signature,
      lore,
      universe,
      franchise,
      cadence,
      shieldPercent,
      recharge,
      title: technique,
      rarity: ["Rare", "Epic", "Legendary"][i % 3],
      basic: technique,
      techniquePower: techniquePower / 100,
      techniqueDesc: `Every ${["second", "third", "fourth"][cadence - 2]} basic attack deals ${techniquePower}% attack damage and ${status[signature]}.`,
      ultimatePower: ultimatePower / 100,
      desc,
    };
  });

const opposition = {
  "Anime Studio": [
    "storyboard-slime|Storyboard Slime|Tank|Tide|wave|Rough Draft Wall",
    "speedline-shade|Speedline Shade|Assassin|Void|dash|Dramatic Zoom",
    "beach-episode-crab|Beach Crab|Tank|Grove|shield|Sidequest Pinch",
    "dub-goblin|Subtitle Gremlin|Mage|Light|rune|Translation Note",
    "mecha-intern|Rookie Mech|Ranger|Flame|beam|Hydraulic Coffee",
    "chibi-chimera|Chibi Chimera|Support|Grove|bloom|Big-Head Cheer",
    "intro-skipper|Intro Skipper|Ranger|Tide|volley|Ninety-Second Cut",
    "budget-kaiju|Studio Kaiju|Tank|Flame|starfall|Recap Episode|rerun|Shields the squad and heals the weakest guard.",
  ],
  "Multiverse Court": [
    "canon-bailiff|Canon Bailiff|Tank|Light|shield|Continuity Check",
    "variant-clerk|Variant Clerk|Mage|Void|rune|Timeline Stamp",
    "cape-tailor|No Capes|Assassin|Flame|dash|Snagged Hem",
    "origin-owl|Flashback Owl|Support|Grove|bloom|Flashback Hoot",
    "postcredit-phantom|Post-Credit Phantom|Assassin|Void|chain|Wait For It",
    "reboot-rover|Reboot Hound|Ranger|Tide|projectile|Fresh Cast",
    "spoiler-sparrow|Spoiler Sparrow|Ranger|Light|volley|Leaked Script",
    "retcon-regent|Continuity Regent|Mage|Void|beam|Never Happened|lag|Drains charge and delays the opposing team.",
  ],
  "Championship Tunnel": [
    "whistle-wraith|Whistle Wraith|Mage|Light|pulse|Technical Foul",
    "turf-troll|Turf Troll|Tank|Grove|slam|False Start",
    "replay-raven|Replay Raven|Ranger|Tide|beam|Under Review",
    "bench-bandit|Sixth-Man Bandit|Assassin|Flame|dash|Fast Break",
    "waterboy-wisp|Hydration Wisp|Support|Tide|bloom|Electrolyte Splash",
    "caddy-construct|Fairway Construct|Tank|Grove|shield|Sand Trap Wall",
    "penalty-pigeon|Penalty Pigeon|Ranger|Flame|volley|Yellow Card",
    "overtime-buzzer|Sudden Death Buzzer|Assassin|Light|chain|Sudden Death|steal|Steals charge from the highest-energy fighter and strikes them.",
  ],
  "Red Carpet Vault": [
    "velvet-bouncer|Velvet Rope Golem|Tank|Void|shield|Not On The List",
    "flashbulb-fay|Flashbulb Sprite|Mage|Light|starfall|Blinding Candid",
    "autotune-automaton|Autotune Automaton|Support|Tide|pulse|Pitch Correct",
    "stunt-double|Rogue Stunt Double|Assassin|Flame|dash|Wire-Fu Drop",
    "boom-mic-beetle|Boom Mic Beetle|Ranger|Grove|chain|In-Frame Dip",
    "rider-gremlin|Backstage Gremlin|Mage|Flame|rune|Only Green M&Ms",
    "award-envelope|Award Envelope|Ranger|Void|projectile|Plot Twist",
    "paparazzi-prism|Paparazzi Prism|Ranger|Light|beam|Front-Page Flash|meteor|Pierces shields and hits the front line harder.",
  ],
};

export const WAVE5_TOWER_ENEMIES = Object.entries(opposition).flatMap(
  ([theme, rows], group) =>
    rows.map((row, i) => {
      const [id, name, role, element, effect, skill, mechanic, desc] =
        row.split("|");
      return {
        ...profile(group * 8 + i, role, effect, 800),
        hp: stats[role][0],
        atk: stats[role][1],
        id,
        name,
        role,
        element,
        effect,
        skill,
        mechanic,
        desc,
        theme,
        boss: Boolean(mechanic),
        title: theme,
      };
    }),
);

// 4 rotating Wrizz/Soren-style Guild Mega-Bosses for 90-second timed damage-race hunts.
const guildBossRows = [
  "wrizz-warden|Guild Vault Dragon|Tank|Flame|starfall|Molten Ledger|meteor|Vault dragon that rains molten coins and pierces shields.",
  "soren-siren|Guild Blade Wraith|Mage|Void|beam|Charming Invoice|lag|Shadow sovereign that delays ultimates and drains energy.",
  "bowser-bureaucrat|Spiked Shell King|Tank|Grove|slam|Shell Merger|rerun|Giant shelled executive that stacks shields and slams the front line.",
  "thanos-thermostat|Mad Titan|Mage|Light|pulse|Half-Degree Snap|steal|Cosmic titan that steals energy from your highest-charge hero.",
];

export const GUILD_BOSSES = guildBossRows.map((row, i) => {
  const [id, name, role, element, effect, skill, mechanic, desc] =
    row.split("|");
  return {
    ...profile(40 + i, role, effect, 860),
    hp: 10_000_000,
    atk: [108, 124, 132, 116][i],
    id,
    name,
    role,
    element,
    effect,
    skill,
    mechanic,
    desc,
    theme: "Guild Hunt",
    boss: true,
    guildBoss: true,
    title: "Guild Mega-Boss",
  };
});

export const WAVE5_ENEMIES = [...WAVE5_TOWER_ENEMIES, ...GUILD_BOSSES];
