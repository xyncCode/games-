'use strict';
/* =========================================================
   story.js - the Leelas of Krishna, in the order of the
   Bhagavata Purana (10th canto): Mathura, Gokul, Vrindavan
   ========================================================= */
const PLACES = { mathura: 'Mathura', gokul: 'Gokul', vrindavan: 'Vrindavan' };
const P = (bg, text, cast = [], props = [], o = {}) => Object.assign({ bg, text, cast, props }, o);
const KID = { s: .82 };

const CH = {
  L1: { hero: 'vasudeva', title: 'The Stormy Night', place: 'mathura', engine: 'crossing', bg: 'yamuna_storm', music: 'night',
    tip: 'Hold → (or hold the mouse) to wade forward. When a great wave rises, LET GO and brace yourself!',
    intro: [
      P('prison', 'In Mathura, the cruel King Kansa had locked his sister Devaki and her husband Vasudeva in prison, for a prophecy said that Devaki\'s eighth son would end his tyranny.', [['vasudeva', 470, 'grieve', 1], ['devaki', 790, 'grieve', -1]]),
      P('prison', 'At midnight, the eighth child was born: Lord Vishnu himself, as baby Krishna. The chains fell open, the guards fell into a deep sleep, and the prison doors swung wide.', [['vasudeva', 430, 'namaste', 1], ['devaki', 830, 'bless', -1], ['sentry', 1110, 'sit', -1]], [['basket', 630, 628, 1.3]]),
      P('yamuna_storm', 'Vasudeva carried the baby in a basket on his head into a raging storm. The Yamuna was in flood, and the great serpent Sheshanaga rose to shelter the child.', [['vasudeva', 640, 'headcarry', 1]], [['carried', 640, 0, 1]]),
    ],
    win: 'The Yamuna parted to touch the Lord\'s feet. In Gokul, Vasudeva laid baby Krishna beside Mother Yashoda, and the whole village woke to celebrate his birth.' },
  L2: { hero: 'krishna', title: 'Makhan Chor', place: 'gokul', engine: 'butter', bg: 'home', music: 'court',
    tip: 'Click a pot (or ← → and hold Space) to climb up and eat. When the anklets jingle, LET GO and duck down!',
    intro: [
      P('gokul', 'In Gokul, Nanda Baba and Mother Yashoda raised Krishna with all their love. And little Kanha grew up to be the most mischievous boy in all of Vraj.', [['nanda', 420, 'bless', 1], ['krishna', 640, 'idle', 1, KID], ['yashoda', 860, 'bless', -1]]),
      P('home', 'His favourite treasure? Fresh white butter! The gopis hung their pots high on rope slings, but Kanha and his friends always found a way up.', [['gopa', 420, 'cheer', 1, KID], ['krishna', 620, 'eat', 1, KID], ['gopa2', 820, 'cheer', -1, KID]], [['pot', 640, 330, 1.1]]),
    ],
    win: '"Maiya, I did not eat the butter!" said Kanha, with butter all over his face. Yashoda could only laugh and hug him.' },
  L3: { hero: 'krishna', title: 'Catch Me, Maiya!', place: 'gokul', engine: 'chase', bg: 'gokul', music: 'joy',
    tip: 'Space or click to jump over pots and calves. Press ↓ (or tap SLIDE) to slide under the washing lines!',
    intro: [
      P('home', 'One morning Yashoda caught Kanha breaking a pot of curd to feed the monkeys. Kanha took one look at her face... and ran!', [['krishna', 820, 'run', 1, KID], ['yashoda', 440, 'run', 1]], [['pot', 980, 600, .9, { broken: 1 }]]),
    ],
    win: 'Seeing his mother tired and out of breath, Kanha slowed down and let himself be caught. Even the Lord gives in to a mother\'s love.' },
  L4: { hero: 'krishna', title: 'Damodar and the Twin Trees', place: 'gokul', engine: 'mortar', bg: 'gokul', music: 'calm',
    tip: 'Press ← and → one after the other to crawl. Between the trees, click or press Space when the marker is in the gold!',
    intro: [
      P('gokul', 'Yashoda tried to tie Kanha to a heavy wooden mortar, but every rope came up two fingers short. Only when he saw her tired and sweating did he let himself be bound. From that day he was called Damodar: the one with a rope round his waist.', [['yashoda', 460, 'bless', 1], ['krishna', 720, 'idle', -1, KID]], [['mortar', 820, 630, 1]]),
      P('gokul', 'In the courtyard stood two great Arjuna trees. They were the sons of Kubera, cursed by Sage Narada to stand as trees until Krishna himself set them free.', [['krishna', 380, 'point', 1, KID]], [['twintrees', 860, 640, 1]]),
    ],
    win: 'CRASH! The twin trees fell, and two shining beings, Nalakuvara and Manigriva, rose from them and bowed to Krishna, free at last.' },
  L5: { hero: 'krishna', title: 'Call of the Flute', place: 'vrindavan', engine: 'herd', bg: 'vrindavan', music: 'calm',
    tip: 'Move with the mouse (or arrow keys). Cows near Krishna follow his flute. Lead every cow into the pen before sunset!',
    intro: [
      P('vrindavan', 'The family moved to Vrindavan, a land of forests, hills and the Yamuna. Krishna and his brother Balarama became cowherds, taking the cows out to graze every day.', [['balarama', 470, 'idle', 1, KID], ['krishna', 640, 'flute', 1, KID]], [['cow', 900, 640, 1], ['cow', 1100, 650, .9, { coat: 2 }]]),
      P('vrindavan', 'As the sun went down, Krishna would raise his flute, and every cow in the meadow would come running home to him.', [['krishna', 520, 'flute', 1, KID]], [['cow', 800, 640, 1, { coat: 3, dir: -1 }], ['cow', 1000, 650, 1, { coat: 1, dir: -1 }]]),
    ],
    win: 'Hearing the flute, every cow came home with bells ringing, as the sun set golden over Vrindavan.' },
  L6: { hero: 'krishna', title: 'Bakasura, the Crane', place: 'vrindavan', engine: 'crane', bg: 'yamuna', music: 'battle',
    tip: '← → (or the mouse) to dodge the red shadow. When the beak sticks in the ground, click it or press Space to strike!',
    intro: [
      P('yamuna', 'By the Yamuna, the cowherd boys saw a crane as big as a hill. It was Bakasura, a demon sent by Kansa! It swooped down and swallowed Krishna whole...', [['gopa', 330, 'hurt', 1, KID], ['gopa2', 470, 'hurt', 1, KID]], [['crane', 880, 380, .9]]),
      P('yamuna', '...but Krishna became as hot as fire, and the crane had to spit him out at once. Now the demon was furious.', [['krishna', 480, 'victory', 1, KID]], [['crane', 900, 380, .9]]),
    ],
    win: 'Krishna seized the great beak and Bakasura was defeated. The cowherd boys showered their friend with flowers.' },
  L7: { hero: 'krishna', title: 'Kaliya Daman', place: 'vrindavan', engine: 'rhythm', bg: 'kaliya', music: 'battle',
    tip: 'Click a hood (or press 1 to 5) just as its golden ring closes. Dance in rhythm to humble Kaliya!',
    intro: [
      P('kaliya', 'The many-headed serpent Kaliya had poisoned a lake of the Yamuna. Trees withered, birds fell from the sky, and cows that drank the water fainted.', [['gopa', 380, 'grieve', 1, KID], ['balarama', 560, 'grieve', 1, KID]], [['kaliya', 980, 650, .9]]),
      P('kaliya', 'Krishna climbed a kadamba tree and leapt into the poisoned water. Rising onto the serpent\'s hoods, he began to dance!', [['krishna', 640, 'dance', 1, { s: .82, y: 296 }]], [['kaliya', 640, 650, 1.1]]),
    ],
    win: 'Kaliya bowed all his heads. Krishna forgave him and sent him away to the ocean, and the Yamuna flowed pure again.' },
  L8: { hero: 'krishna', title: 'Lifting Govardhan', place: 'vrindavan', engine: 'govardhan', bg: 'storm', music: 'battle',
    tip: 'Move with the mouse or ← →. The wind slants the rain, so shift the hill to keep everyone dry, and block the lightning!',
    intro: [
      P('vrindavan', 'Every year Vraj offered worship to Indra, king of the heavens. But Krishna said: let us honour Govardhan Hill, our cows and our forests, for they truly care for us.', [['nanda', 450, 'talk', 1], ['krishna', 700, 'point', -1, KID]]),
      P('storm', 'Furious, Indra sent a terrible storm. For seven days the rain poured down. So Krishna lifted the whole of Govardhan Hill on the little finger of his left hand!', [['krishna', 640, 'govardhan', 1, KID]], [['govardhan', 640, 0, .62]]),
    ],
    win: 'On the eighth day Indra bowed in shame. The sun broke through, and Vraj celebrated the first Govardhan Puja with a mountain of food.' },
  L9: { hero: 'krishna', title: 'Song of the Flute', place: 'vrindavan', engine: 'melody', bg: 'raas', music: 'night',
    tip: 'Listen to Krishna\'s melody, then play it back on the lotuses: click them or press 1 to 5.',
    intro: [
      P('raas', 'On the full moon night of autumn, Krishna played his flute on the banks of the Yamuna. The music was so sweet that the gopis, the cows, the peacocks, even the river stopped to listen.', [['gopi', 400, 'namaste', 1], ['krishna', 640, 'flute', 1, KID], ['radha', 860, 'namaste', -1]], [['peacock', 1080, 640, 1.1, { fan: 1 }]]),
    ],
    win: 'Under the moon, all of Vraj joined the circle dance of the Raas, and it seemed that Krishna danced with every one of them.' },
  L10: { hero: 'krishna_teen', title: 'The Arena of Mathura', place: 'mathura', engine: 'arena', bg: 'mathura', music: 'battle',
    tip: 'Press Space just before the elephant reaches you to slip under it, then click it to seize a tusk. Against Chanura: ↑ jump, ↓ duck, then click to strike!',
    intro: [
      P('vrindavan', 'Kansa sent Akrura to bring Krishna and Balarama to Mathura for a wrestling festival. It was a trap. With tearful goodbyes, the brothers left Vraj.', [['akrura', 420, 'talk', 1], ['krishna_teen', 680, 'namaste', -1, { s: 1 }], ['yashoda', 900, 'grieve', -1]]),
      P('mathura', 'At the arena gate waited Kuvalayapida, Kansa\'s mighty war elephant. Inside stood the giant wrestlers Chanura and Mushtika.', [['krishna_teen', 360, 'hold', 1, { s: 1 }], ['balarama_teen', 500, 'hold', 1, { s: 1 }]], [['elephant', 940, 640, .75]]),
    ],
    win: 'Chanura fell, and Kansa\'s reign of fear came to its end. Krishna freed Devaki and Vasudeva, and gave the throne back to good King Ugrasena.' },
};
const ORDER = ['L1', 'L2', 'L3', 'L4', 'L5', 'L6', 'L7', 'L8', 'L9', 'L10'];

const ENDING = [
  P('prison', 'Krishna and Balarama ran to the prison and opened its doors. After so many long years, Devaki and Vasudeva held their sons in their arms again.', [['devaki', 420, 'bless', 1], ['krishna_teen', 620, 'namaste', -1, { s: 1 }], ['balarama_teen', 760, 'namaste', -1, { s: 1 }], ['vasudeva', 950, 'bless', -1]]),
  P('raas', 'But Vraj never forgot its Kanha. They say that even today, on moonlit nights in Vrindavan, you can still hear his flute.', [['krishna', 640, 'flute', 1, KID]], [['peacock', 900, 640, 1.1, { fan: 1 }], ['cow', 330, 650, .9, { coat: 3 }]]),
];
