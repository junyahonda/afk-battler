// id | name | role | element | FX | technique | ultimate | signature | lore | franchise (optional)
const casts = {
  Nintendo: [
    "zelda-quill|Zeldagram|Mage|Light|rune|Royal Footnote|Triangular Citation|slow|Her royal decrees are filed in sets of three.|Zelda",
    "ganon-tax|Ganon Tax|Tank|Void|slam|Castle Audit|Threefold Foreclosure|stun|He forecloses on every castle except his own.|Zelda",
    "ridley-mail|Ridley Express|Assassin|Flame|dash|Same-Day Swoop|Signature Required|burn|The space pirate will raid anything except a mailbox marked fragile.|Metroid",
    "dee-canteen|Waddle Tea|Support|Grove|bloom|Snack Break|All You Can Waddle|focus|Carries emergency tea for the entire kingdom.|Kirby",
    "diddy-desk|Diddy Deadline|Ranger|Grove|volley|Peanut Reminder|Barrel of Memos|poison|Every barrel arrives one banana ahead of schedule.|Donkey Kong",
    "marth-mark|Marthmallow|Tank|Light|shield|Foam Falchion|The Soft Emblem|stun|He sharpened a marshmallow until it could cut pudding.|Fire Emblem",
    "inkling-invoice|Inkling Invoice|Ranger|Tide|wave|Turf Receipt|Total Ink Due|slow|Bills by the square meter, plus an ink surcharge.|Splatoon",
    "falco-freight|Falco Freight|Ranger|Flame|projectile|Cargo Roll|Special Delivery Squadron|focus|His wingmen keep turning in signed delivery slips.|Star Fox",
    "master-mitten|Master Mitten|Mage|Void|pulse|Four-Finger Feint|Final Laundry|drain|A missing sock has been the final boss all along.|Smash",
  ],
  Mario: [
    "wario-wallet|Wario Wallet|Tank|Flame|slam|Pocket Change|Compound Disinterest|stun|He saves every coin except the ones he sits on.",
    "daisy-dash|Daisy Chainlink|Ranger|Grove|chain|Petal Serve|Baseline Bouquet|focus|The flower court rules every shrub in bounds.",
    "rosalina-rota|Rota Lina|Mage|Light|starfall|Orbit Shift|Celestial Scheduler|slow|She fits every moon into the Friday rota.",
  ],
  Pokemon: [
    "ditto-ditto|Ditto Copy|Support|Tide|bloom|Carbon Copy|Duplicate Department|focus|Every ID photo has a different face and the same grin.",
    "psyduck-desk|Psyduck Desk|Mage|Void|pulse|Headache Clause|Mind Your Migraine|stun|His headache is louder than his alarm clock.",
    "eevee-evening|Eevee Evening|Assassin|Flame|dash|Foxfire Flick|After-Hours Evolution|burn|It has eight plans for tonight and refuses to pick one.",
  ],
  "Cartoon Network": [
    "ice-king-hr|Ice King HR|Mage|Tide|wave|Frozen Application|Hiring Freeze|slow|The position comes with a crown and no paid leave.|Adventure Time",
    "mordecoupon|Mordecoupon|Ranger|Tide|projectile|Snack Voucher|Double Coupon Chaos|focus|A two-for-one deal somehow ended the world again.|Regular Show",
    "gwen-decimal|Gwendecimal|Mage|Light|rune|Hexadecimal|Alien Aid Hotline|stun|She corrects the watch's math before saving the day.|Ben 10",
    "buttercup-bell|Buttercup Bell|Tank|Grove|slam|Playground Shove|Recess Detention|stun|The principal asked her to use her inside punch.|Powerpuff Girls",
    "samurai-jacket|Samurai Jacket|Assassin|Light|dash|Hem Slice|Back to the Tailor|focus|Five centuries later, his sleeves still aren't ready.|Samurai Jack",
    "raven-receipt|Raven Receipt|Mage|Void|starfall|Azarath Adjustment|Expense Report Eclipse|drain|She can summon darkness but can't find last month's receipts.|Teen Titans",
    "darwin-dawdle|Darwin Dawdle|Support|Tide|bloom|Goldfish Gumshoe|After-School Aquarium|focus|His first clue was that none of the footprints had fins.|Gumball",
    "garnet-gavel|Garnet Gavel|Tank|Flame|shield|Future Objection|Fusion Verdict|burn|She knew the verdict before the court clerk was born.|Steven Universe",
  ],
  "AFK Arena": [
    "lucius-lumen|Luci-Lumen|Tank|Light|shield|Parking Halo|Reserved Radiance|stun|The shield doubles as an expired parking permit.",
    "tasi-tattle|Tasi Tattle|Support|Grove|bloom|Bedtime Brief|Union-Mandated Nap|focus|The sleep fairy won't work through lunch.",
    "nemora-notary|Nemora Notary|Mage|Grove|rune|Hoofstamp|Signed in Clover|poison|She notarizes every leaf of the contract.",
  ],
  "League of Legends": [
    "braum-brunch|Braum Brunch|Tank|Tide|shield|Door Service|Breakfast Barrier|slow|His shield is the door to a very friendly diner.",
    "lux-lamps|Lux Lamps|Mage|Light|beam|Dimmer Switch|High-Beam Invoice|focus|She shows up late but never in the dark.",
    "vi-vise|Vi Vise|Assassin|Flame|slam|Socket Punch|Warranty Void|burn|She insisted the gauntlets needed a bigger wrench.",
  ],
  Deadlock: [
    "haze-hush|Haze Hush|Assassin|Void|dash|Library Smoke|Quiet Hours|drain|She shushes her own footsteps.",
    "lash-latch|Latch Lash|Tank|Tide|chain|Porch Hook|Trolley Transfer|stun|He hooks onto the tram to avoid paying the fare.",
    "pocket-pocketbook|Pocket Ledger|Mage|Grove|wave|Coat Check|Briefcase Liquidation|poison|The briefcase contains three rainstorms and a lunch receipt.",
  ],
  Valorant: [
    "cypher-cipher|Cipher Stapler|Ranger|Void|chain|Tripwire Form|Office Surveillance|slow|The camera caught him stealing his own stapler.",
    "omen-open|Omen Open|Assassin|Void|dash|Door Ajar|Unscheduled Entrance|drain|The doorman can never tell which lobby he's in.",
    "chamber-chime|Chamber Chime|Ranger|Light|beam|Gold-Plated Bell|Closing Time|focus|His bespoke rifle is also a doorbell.",
  ],
  Overwatch: [
    "lucio-loop|Lucio Loop|Support|Grove|pulse|Sound Check|B-Side Revival|focus|His healing album has seven consecutive outros.",
    "mei-minute|Mei Minute|Tank|Tide|wave|Snow Delay|Icebox Commute|slow|She froze the bus stop instead of waiting for the bus.",
    "hanzo-handoff|Hanzo Handoff|Ranger|Flame|volley|Arrow Handoff|Two Dragon Transfer|burn|The dragons demand separate train tickets.",
  ],
  "Dragon Ball": [
    "krillin-griddle|Krillin Griddle|Ranger|Light|projectile|Disc Pancake|Griddle Destructo|focus|The breakfast special cuts its own plate in half.",
    "bulma-bulk|Bulma Bulk|Support|Tide|rune|Capsule Clip|Warehouse in a Pocket|focus|Her storage company fits behind the glovebox.",
  ],
  "One Piece": [
    "sanji-sandwich|Sanji Sandwich|Assassin|Flame|dash|Heel Toast|Flambé Service|burn|He never kicks below the breadline.",
    "chopper-chopshop|Chopper Chopshop|Support|Grove|bloom|Antler Remedy|Physician, Heal Thy Herd|focus|The doctor's scale has a reindeer setting.",
  ],
  Naruto: [
    "kakashi-kiosk|Kakashi Kiosk|Mage|Light|chain|Copy Ticket|The Thousandth Copy|stun|He copied a photocopier and made it redundant.",
    "gaara-garage|Gaara Garage|Tank|Grove|shield|Sandbag Stall|The Last Sandcastle|slow|His garage stores several deserts and no car.",
  ],
  "Jujutsu Kaisen": [
    "nanami-nine|Nanami Nine-to-Five|Assassin|Light|dash|Ratio Raise|Mandatory Overtime|focus|He exorcises curses, but never after clock-out.",
    "megumi-memo|Megumi Memo|Mage|Void|rune|Shadow Note|Ten Shadows, One Desk|drain|His shadows have started booking their own meeting rooms.",
  ],
  "Demon Slayer": [
    "inosuke-inn|Inosuke Inn|Tank|Grove|slam|Boar Check-In|Boar and Breakfast|stun|Every room comes with complimentary headbutts.",
    "shinobu-shin|Shinobu Shin|Assassin|Void|dash|Butterfly Whisk|Venom Tea Party|poison|She sweetens every cup except the one with your name.",
  ],
  Bleach: [
    "renji-rebar|Renji Rebar|Ranger|Flame|chain|Coil Strike|Rebar Rebellion|burn|His sword has failed several building inspections.",
    "yoruichi-yard|Yoruichi Yard|Assassin|Light|dash|Catwalk Bolt|Nine Lives Flash|stun|Her final lap was recorded before the stopwatch started.",
  ],
  JoJo: [
    "dio-dial|Dio Dial|Mage|Void|rune|Clockwork Glare|The World on Hold|slow|The clockmaker only ever sends him stopped watches.",
    "joseph-jukebox|Joseph Jukebox|Ranger|Tide|chain|Vine Request|Your Next Track Is|focus|The jukebox knows what you'll ask for next.",
  ],
  "Attack on Titan": [
    "armin-armchair|Armin Armchair|Mage|Flame|starfall|Strategic Cushion|Colossal Brainstorm|burn|He outgrew the chair, the room, and most of the street.",
    "hange-hinges|Hange Hinges|Ranger|Grove|volley|Specimen Tag|Titan Field Study|poison|The specimens asked for a less enthusiastic researcher.",
  ],
  "Chainsaw Man": [
    "makima-micro|Makima Micromanager|Mage|Void|beam|Performance Stare|Chain of Command|drain|Every leash is connected to an organizational chart.",
    "kobeni-cab|Kobeni Cab|Assassin|Light|dash|Emergency U-Turn|Five-Star Getaway|focus|Her driving test ended in a different prefecture.",
  ],
  "Solo Leveling": [
    "cha-chime|Cha Chime|Assassin|Light|dash|Blade Tuning|Sword Recital|focus|She hears a wrong note in every dungeon.",
    "woo-jacket|Woo Windbreaker|Tank|Tide|shield|Gate ID|Association Lockdown|stun|No one clears the gate without getting a badge.",
  ],
  "Hunter x Hunter": [
    "gon-gone|Gon Fishing|Ranger|Grove|projectile|Hook Line|Rock Paper Sinker|stun|He will fish in a puddle if the next clue is there.",
    "kilowatt-kid|Kilowatt Kid|Assassin|Light|chain|Static Skate|Off-the-Grid Sprint|slow|His skateboard has jump-started a city block.",
    "kurapic-lock|Kurapick Lock|Mage|Void|rune|Scarlet Lockpick|Chain of Custody|drain|Every chain comes with a signed evidence bag.",
  ],
  FMA: [
    "ed-elric-receipt|Ed Elreceipt|Mage|Flame|rune|Equivalent Return|Fullmetal Refund|stun|He does not accept short change. Do not call it short.",
    "al-alarm|Al Alarm|Tank|Grove|shield|Tin Hug|Suit of Second Chances|stun|His armor is half rescue kittens by weight.",
    "roy-roastery|Roy Roastery|Ranger|Flame|beam|Snap Roast|Flame Roast Special|burn|His gloves have a setting for medium-dark.",
  ],
  MHA: [
    "deku-desk|Deku Desktop|Assassin|Grove|dash|Notebook Blitz|One for All-Nighter|focus|His study notes have a recommended power limit.",
    "bakugo-bakes|Bakugo Bakes|Ranger|Flame|volley|Oven Pop|Great Bake-Off Blast|burn|He insists blowing up the oven is part of the recipe.",
    "all-micro|All Mightily|Tank|Light|slam|Pep Talk Punch|United States of Pep|stun|His smile alone has a training montage.",
  ],
  "Marvel Cinema": [
    "hulk-hull|Hulk Hull|Tank|Grove|slam|Angry Docking|Shipyard Smash|stun|He fixes hull dents by adding larger dents around them.",
    "loki-lowkey|Low-Key Loki|Mage|Void|rune|Duplicate Badge|Glorious Impostor|drain|His guest list contains twenty-seven versions of himself.",
    "panther-parking|Panther Parking|Assassin|Light|dash|Silent Cla(w)mp|Vibranium Valet|focus|Leaves no tracks, except on the valet ticket.",
  ],
  DC: [
    "green-lantern-lint|Green Linttern|Support|Grove|bloom|Ring Cycle|Brightest Laundry Day|focus|In brightest wash, no stray sock escapes his sight.",
    "cyborg-cycle|Cycleborg|Ranger|Light|beam|Pedal Charge|Bicycle Boom Tube|stun|The bike lane now connects to three dimensions.",
    "harley-hardware|Harley Hardware|Assassin|Flame|slam|Hammer Demo|Aisle Nine Mayhem|burn|The store stopped offering hands-on demonstrations.",
  ],
  NBA: [
    "giannis-gyro|Giannis Gyro Step|Tank|Grove|slam|Pivot Pita|Eurostep Special|stun|His wingspan reaches both ends of the gyro counter.",
    "luka-luggage|Luka Luggage|Ranger|Tide|projectile|Stepback Carry-On|Departure Gate Dagger|focus|The ball counts as his personal item.",
    "shaq-shack|Shaq Shack|Tank|Flame|shield|Backboard Reinforcement|Code Violation Dunk|stun|His contractor has stopped buying regulation glass.",
  ],
  NFL: [
    "lamar-lap|Lamar Lapson|Assassin|Light|dash|Pocket Detour|Twenty-Yard Shortcut|focus|He made three wrong turns and still scored.",
    "rice-route|Jerry Route Rice|Ranger|Grove|volley|Sideline Scoop|The Perfect Route|slow|His route map extends past the stadium and into lunch.",
  ],
  Soccer: [
    "haaland-haul|Erling Hauland|Tank|Flame|slam|Crossbar Freight|Hat-Trick Shipment|burn|The freight bill lists all three goals separately.",
    "mbappe-moped|Kylian Moped|Assassin|Light|dash|Touchline Shift|Ninety-Minute Motor|focus|The assistant referee carries a speed camera.",
  ],
  Tennis: [
    "novak-novice|Novak Novice|Tank|Tide|shield|Return Clinic|Tiebreak Lockdown|slow|He volunteers for beginner clinics just to return the serves.",
    "naomi-nominal|Naomi Nominal|Ranger|Light|projectile|Baseline Bill|Grand Slam Statement|focus|Her invoice closes at forty-love.",
  ],
  "Boxing/MMA": [
    "manny-multitap|Manny Multitap|Assassin|Flame|volley|Rapid Rounds|Eight-Division Dash|focus|The bell is still ringing when his second round begins.",
    "khabib-cabin|Khabib Cabin|Tank|Grove|chain|Cabin Clinch|Mountain Mat Lock|stun|He treats every hiking trail as a wrestling mat.",
  ],
  F1: [
    "lando-laundry|Lando Laundry|Ranger|Tide|wave|Spin Cycle|Full Wet Wash|slow|His pit crew replaces the tires and folds the towels.",
    "fernando-fork|Fernando Forklift|Tank|Grove|shield|Pallet Defense|Mission Double Stack|stun|His forklift is still in the race, somehow.",
  ],
  Baseball: [
    "shohei-showtime|Shohei Showtime|Ranger|Light|volley|Split-Finger Spotlight|Double-Duty Derby|focus|He pitches to himself to save the crew a rehearsal.",
    "babe-ruthless|Babe Ruthless|Tank|Flame|slam|Called Shot|Pinstripe Moonshot|burn|He points where the ball is going and where lunch is.",
    "ichiro-itch|Ichiro Itch|Assassin|Tide|dash|Infield Scratch|The Ten-Base Shuffle|slow|He'd steal first if the rulebook had a loose page.",
  ],
  Celebrities: [
    "bey-bouquet|Bey Bouquet|Support|Light|bloom|Hive Harmony|A Thousand Encores|focus|Every encore ends with a standing ovation from the bees.|Music",
    "keanu-keys|Keanu Keyring|Assassin|Void|dash|Spare Key|The Lock Matrix|drain|He learned every key in the building during a single download.|Film",
    "dolly-dollar|Dolly Dollar|Support|Grove|pulse|Paperback Chorus|Nine-to-Five Book Drive|focus|The entire library fits inside her tour bus if the wigs ride up front.|Icons",
  ],
};

const stats = {
  Tank: [1440, 103, "dash"],
  Assassin: [890, 168, "dash"],
  Ranger: [930, 156, "projectile"],
  Mage: [850, 164, "projectile"],
  Support: [1040, 117, "pulse"],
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
function profile(seed, role, effect) {
  const [hp, atk, basic] = stats[role];
  return {
    hp: hp + seed * 3,
    atk: atk + (seed % 17),
    color: `hsl(${(seed * 47 + 16) % 360} 82% 72%)`,
    hair: `hsl(${(seed * 61 + 19) % 360} 42% 27%)`,
    skin: skin[seed % skin.length],
    portraitSeed: 400 + seed,
    weapon: weapons[effect],
    fx: {
      basic,
      technique: effect,
      crit: 5 + (seed % 5),
      arc: ((seed * 37) % 139) / 14,
      spokes: 4 + (seed % 7),
      rotation: (seed * 31) % 360,
    },
  };
}

export const WAVE4_HEROES = Object.entries(casts)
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
      (cadence === 2 ? 116 : cadence === 3 ? 128 : 145) + (seed % 11);
    const ultimatePower = (role === "Support" ? 375 : 238) + (seed % 43);
    const shieldPercent = 28 + (seed % 15);
    const recharge = 5 + (seed % 5);
    const attack = `Deals ${ultimatePower}% attack damage`;
    const desc = {
      Tank: `Shields self for ${shieldPercent}% max health. ${attack} to the front line and ${status[signature]}.`,
      Mage: `${attack} to every enemy and ${status[signature]}.`,
      Ranger: `${attack} to every enemy and ${status[signature]}.`,
      Assassin: `${attack} to the weakest enemy and ${status[signature]}.`,
      Support: `Heals all living allies for ${ultimatePower}% of attack and gives teammates ${recharge} energy.`,
    }[role];
    return {
      ...profile(seed, role, effect),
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
  "Cartridge Keep": [
    "rubber-koopa|Rubber Shell Bailiff|Tank|Grove|shield|Jury Shell",
    "pixel-coffin|Pixel Tombkeeper|Assassin|Void|dash|Insert Coffin",
    "vacuum-bat|Vacuum Bat|Ranger|Tide|wave|Low Suction",
    "ink-warrant|Ink Warrant|Mage|Tide|rune|Signed in Ink",
    "goomba-valet|Goomba Valet|Tank|Flame|slam|No Free Parking",
    "star-foxglove|Star Foxglove|Support|Light|bloom|Wingman Watering",
    "pokebook|Pocket Field Guide|Ranger|Grove|volley|Dex Citation",
    "crown-cartridge|The Cartridge Crown|Tank|Light|shield|Blow on the Cartridge|rerun|Shields the squad and heals the weakest guard.",
  ],
  "Rerun Gallery": [
    "marshmallow-golem|Marshmallow Golem|Tank|Grove|shield|Sugar Wall",
    "clock-raccoon|Clock-Out Raccoon|Assassin|Void|dash|End of Shift",
    "bubble-prop|Bubble Stunt Prop|Ranger|Tide|projectile|Prop Bounce",
    "gumball-tax|Gumball Revenue Agent|Mage|Light|pulse|Jawbreaker Levy",
    "gem-collector|Gem Award Collector|Support|Light|bloom|Acceptance Speech",
    "alien-redial|Alien Redial|Ranger|Flame|beam|Wrong Number",
    "robot-robe|Robot in a Bathrobe|Tank|Tide|slam|Morning Annoyance",
    "cliffhanger-clerk|The Cliffhanger Clerk|Mage|Void|chain|To Be Continued|lag|Drains charge and delays the opposing team.",
  ],
  "Overtime Arcade": [
    "payload-porter|Payload Porter|Tank|Flame|shield|Curb Appeal",
    "ward-wizard|Ward Wizard|Mage|Grove|rune|Foggy Certificate",
    "trap-tripod|Trap Tripod|Ranger|Tide|chain|Wide Angle",
    "gank-gander|Gank Gander|Assassin|Void|dash|Lane Ambush",
    "arcade-auditor|Arcade Auditor|Support|Light|pulse|Refund Check",
    "minion-maitre|Minion Maître D’|Tank|Grove|slam|Table for Five",
    "rank-diver|Rank Diver|Ranger|Flame|volley|Promotion Dive",
    "elo-eel|The Elo Eel|Assassin|Tide|dash|Borrowed Rating|steal|Steals charge from the highest-energy fighter and strikes them.",
  ],
  "Mascot Coliseum": [
    "foam-finger|Sentient Foam Finger|Tank|Grove|slam|Number One",
    "racket-racket|Racket Racket|Ranger|Tide|volley|Two Faults",
    "pit-stopwatch|Pit Stopwatch|Mage|Light|rune|Time Penalty",
    "dugout-doppel|Dugout Doppelgänger|Assassin|Void|dash|Steal Home",
    "hot-dog-spot|Halftime Hot Dog|Support|Flame|bloom|Stadium Mustard",
    "hype-mic|Hype Mic|Mage|Light|pulse|Unwelcome Feedback",
    "gridiron-ghost|Gridiron Ghost|Ranger|Void|projectile|Hail Haunt",
    "scoreboard-sun|Scoreboard Supernova|Ranger|Flame|starfall|Final Score|meteor|Pierces shields and hits the front line harder.",
  ],
};

export const WAVE4_ENEMIES = Object.entries(opposition).flatMap(
  ([theme, rows], group) =>
    rows.map((row, i) => {
      const [id, name, role, element, effect, skill, mechanic, desc] =
        row.split("|");
      return {
        ...profile(100 + group * 8 + i, role, effect),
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
