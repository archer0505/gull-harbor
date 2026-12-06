// story.js — the tale of Gull Harbor: items, scenes, hotspots, dialogue and the puzzle chain.
// The engine (engine.js) owns walking, cursor and rendering; this file owns what things say
// and do. Every hotspot has a plain use and an optional use-with-item reaction, and the old
// fisher Bram remembers what Mira has done, so his lines change as the night goes on.

export const ITEMS = {
  matches: { name: 'Dry Matches', blurb: 'Wrapped in oilcloth, still dry.' },
  oilcan_empty: { name: 'Oil Can', blurb: 'Empty. It wants lamp oil.' },
  oilcan_full: { name: 'Oil Can (full)', blurb: 'Heavy with good lamp oil.' },
  key: { name: 'Brass Key', blurb: 'Small, green with age, still turns.' },
  gear: { name: 'Spare Gear', blurb: 'The lamp rotator\'s missing tooth.' },
  cloth: { name: 'Lens Cloth', blurb: 'Soft cotton for the great lens.' },
};

function lampHint(g) {
  if (!g.flag('gearFixed')) return 'The rotator gear is sheared off. Nothing turns without it.';
  if (!g.flag('oiled')) return 'The gear sits true, but the lamp is dry as bone.';
  if (!g.flag('lit')) return 'Gear true, oil in. One spark is all that is missing.';
  return 'The Last Light of Gull Harbor burns again.';
}

// Scene 0 — the harbor quay at dusk, storm coming in off the water.
function harborHotspots(g) {
  return [
    {
      id: 'crate', label: 'Supply Crate', x: 400, y: 500, w: 170, h: 120, standX: 470,
      use() {
        if (!g.has('matches') && !g.flag('crateOpened')) {
          g.setFlag('crateOpened', true);
          g.give('matches');
          g.say('MIRA', 'Dry matches, wrapped in oilcloth. Someone stocked this crate for a night exactly like this one.');
        } else {
          g.say('MIRA', 'Rope, salt and a coil of tarred twine. The matches were the treasure here.');
        }
      },
    },
    {
      id: 'bench', label: 'Fishing Boat Bench', x: 590, y: 470, w: 180, h: 100, standX: 660,
      use() {
        if (!g.has('oilcan_empty') && !g.has('oilcan_full') && !g.flag('canTaken')) {
          g.setFlag('canTaken', true);
          g.give('oilcan_empty');
          g.say('MIRA', 'An oil can on the bench, empty as a promise. The workshop barrel should fill it.');
        } else {
          g.say('MIRA', 'Just coiled nets and a thermos now. Bram never does wash up, the old pirate.');
        }
      },
    },
    {
      id: 'bram', label: 'Old Fisher Bram', x: 790, y: 380, w: 150, h: 270, standX: 850,
      use() {
        if (g.flag('lit')) {
          g.say('BRAM', 'There she is. Light\'s back on the point, and the boats are coming in steady. You did that, keeper.');
        } else if (g.flag('gearTaken')) {
          g.say('BRAM', 'That\'s my spare gear in your pocket, is it? Then the lamp\'s half mended already. Oil from the barrel, lass — and mind the lens cloth up top.');
        } else if (g.flag('bramTalked')) {
          g.say('BRAM', 'Barrel\'s in the workshop, key\'s under the mat by the door — as always. Drawer\'s stiff; put your shoulder into it.');
        } else {
          g.setFlag('bramTalked', true);
          g.say('BRAM', 'Keeper Mira, is it? Beacon\'s gone dark and the fleet\'s out in this. My spare gear\'s in the workshop drawer — key lives under the mat by the door. Barrel\'s inside too. Mind you hurry.');
        }
      },
    },
    {
      id: 'mat', label: 'Door Mat', x: 210, y: 590, w: 150, h: 46, standX: 280,
      use() {
        if (!g.flag('bramTalked')) {
          g.say('MIRA', 'A mat. Bram would have something to say about lifting it without asking.');
        } else if (!g.flag('keyTaken')) {
          g.setFlag('keyTaken', true);
          g.give('key');
          g.say('MIRA', 'Under the mat, as always. The little brass key to the workshop drawer.');
        } else {
          g.say('MIRA', 'Nothing but grit and fish scales now.');
        }
      },
    },
    {
      id: 'workshopDoor', label: 'Workshop Door', x: 170, y: 360, w: 140, h: 250, standX: 240,
      use() { g.gotoScene(1); g.say('MIRA', 'The workshop smells of oil and old iron. Good. Everything I need should be in here.'); },
    },
    {
      id: 'towerDoor', label: 'Beacon Tower Door', x: 1000, y: 420, w: 140, h: 220, standX: 1050,
      use() { g.gotoScene(2); g.say('MIRA', 'Up the iron stairs to the lamp room. Mind the dark — and the gulls nesting on the rail.'); },
    },
  ];
}

// Scene 1 — the workshop: oil barrel, Bram's drawer, the workbench.
function workshopHotspots(g) {
  return [
    {
      id: 'barrel', label: 'Oil Barrel', x: 190, y: 410, w: 150, h: 200, standX: 300,
      use() {
        if (g.has('oilcan_empty')) {
          g.take('oilcan_empty');
          g.give('oilcan_full');
          g.say('MIRA', 'Lamp oil, dark and sweet-smelling. One full can, straight from Bram\'s barrel.');
        } else if (g.has('oilcan_full')) {
          g.say('MIRA', 'The can is already full. Heavy, sloshing, perfect.');
        } else {
          g.say('MIRA', 'Bram\'s oil barrel. I need something to carry it in — his bench by the boat, maybe.');
        }
      },
    },
    {
      id: 'drawer', label: 'Locked Drawer', x: 510, y: 420, w: 240, h: 180, standX: 620,
      use() {
        if (g.flag('gearTaken')) {
          g.say('MIRA', 'Empty now, save for a pencil stub and a photograph of a younger Bram holding a very smug fish.');
        } else {
          g.say('MIRA', 'Locked tight. Bram\'s spare gear should be in here — I need his little brass key.');
        }
      },
      useItem(item) {
        if (item === 'key' && !g.flag('gearTaken')) {
          g.setFlag('gearTaken', true);
          g.give('gear');
          g.say('MIRA', 'Click — and there it is. The spare rotator gear, oiled and wrapped in a rag. Bram\'s a sentimental old smuggler of spare parts.');
          return true;
        }
        return false;
      },
    },
    {
      id: 'bench2', label: 'Workbench', x: 810, y: 460, w: 270, h: 130, standX: 900,
      use() {
        if (!g.flag('gearTaken')) {
          g.say('MIRA', 'Tools laid out by size, as Bram insists. He\'d skin me if I moved them — but the drawer first, keeper\'s honour.');
        } else {
          g.say('MIRA', 'Bench\'s tidy as a chapel. Everything in its place except the one thing the lamp needs — which is now in my pocket.');
        }
      },
    },
    {
      id: 'exit1', label: 'Door to the Quay', x: 60, y: 290, w: 120, h: 300, standX: 150,
      use() { g.gotoScene(0); },
    },
  ];
}

// Scene 2 — the lamp room at the top of the beacon.
function lampRoomHotspots(g) {
  return [
    {
      id: 'lamp', label: 'The Great Lamp', x: 470, y: 220, w: 340, h: 330, standX: 640,
      use() { g.say('MIRA', lampHint(g)); },
      useItem(item) {
        if (item === 'gear' && !g.flag('gearFixed')) {
          g.setFlag('gearFixed', true);
          g.take('gear');
          g.say('MIRA', 'The spare gear seats with a deep, satisfying clunk. The rotator can turn again — once it has oil and fire.');
          return true;
        }
        if (item === 'oilcan_full' && g.flag('gearFixed') && !g.flag('oiled')) {
          g.setFlag('oiled', true);
          g.take('oilcan_full');
          g.give('oilcan_empty');
          g.say('MIRA', 'Oil flows where the gear bites. Now the lamp only lacks a spark.');
          return true;
        }
        if (item === 'matches' && g.flag('gearFixed') && g.flag('oiled') && !g.flag('lit')) {
          g.setFlag('lit', true);
          g.say('MIRA', 'There. Gull Harbor can find its way home.');
          return true;
        }
        if (item === 'cloth' && g.flag('lit')) {
          g.say('MIRA', 'Polished and shining. Ships thirty miles out will see that light and steer true.');
          return true;
        }
        return false;
      },
    },
    {
      id: 'shelf', label: 'Lens Cloth Shelf', x: 170, y: 360, w: 180, h: 110, standX: 250,
      use() {
        if (!g.flag('clothTaken')) {
          g.setFlag('clothTaken', true);
          g.give('cloth');
          g.say('MIRA', 'The keeper\'s lens cloth, folded neat. A clean lens throws the light twice as far.');
        } else {
          g.say('MIRA', 'Spare wicks and a logbook full of other people\'s storms.');
        }
      },
    },
    {
      id: 'window', label: 'Lamp Room Window', x: 940, y: 180, w: 200, h: 240, standX: 1020,
      use() {
        if (g.flag('lit')) {
          g.say('MIRA', 'Boats on the black water, turning for home. Every one of them saw the light.');
        } else {
          g.say('MIRA', 'Dark water, dark sky, and somewhere out there, the whole fleet feeling its way home blind.');
        }
      },
    },
    {
      id: 'stairs', label: 'Stairs Down', x: 50, y: 410, w: 140, h: 250, standX: 130,
      use() { g.gotoScene(0); g.say('MIRA', 'Down to the quay. Bram will want the good news — or the bad, quickly.'); },
    },
  ];
}

export function defineScenes(g) {
  return [
    { name: 'Gull Harbor Quay', groundY: 650, hotspots: harborHotspots(g) },
    { name: 'Bram\'s Workshop', groundY: 640, hotspots: workshopHotspots(g) },
    { name: 'The Lamp Room', groundY: 640, hotspots: lampRoomHotspots(g) },
  ];
}

export function hintFor(g) {
  if (g.flag('lit')) return 'The light is lit. Go tell Bram — and polish that lens while you\'re up here.';
  if (!g.has('matches')) return 'Start at the supply crate on the quay — dry matches, wrapped in oilcloth.';
  if (!g.flag('bramTalked')) return 'Talk to old Bram by the boat. He knows where everything lives.';
  if (!g.has('oilcan_full') && !g.flag('oiled')) return 'Fill the oil can at the barrel inside the workshop.';
  if (!g.flag('gearTaken')) return 'Bram\'s key is under the mat by the workshop door; the gear is in his drawer.';
  if (!g.flag('gearFixed')) return 'Climb the tower and fit the spare gear into the lamp.';
  if (!g.flag('oiled')) return 'Use the full oil can on the lamp.';
  return 'Strike a match on the lamp — gear true, oil in, one spark to go.';
}
