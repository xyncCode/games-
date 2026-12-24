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
    tipT: 'Hold the screen to wade forward. When a great wave rises, LET GO and brace yourself!',
    tip: 'Hold → (or hold the mouse) to wade forward. When a great wave rises, LET GO and brace yourself!',
    intro: [
      P('prison', 'In Mathura, the cruel King Kansa had locked his sister Devaki and her husband Vasudeva in prison, for a prophecy said that Devaki\'s eighth son would end his tyranny.', [['vasudeva', 470, 'grieve', 1], ['devaki', 790, 'grieve', -1]]),
      P('prison', 'At midnight, the eighth child was born: Lord Vishnu himself, as baby Krishna. The chains fell open, the guards fell into a deep sleep, and the prison doors swung wide.', [['vasudeva', 430, 'namaste', 1], ['devaki', 830, 'bless', -1], ['sentry', 1110, 'sit', -1]], [['basket', 630, 628, 1.3]]),
      P('yamuna_storm', 'Vasudeva carried the baby in a basket on his head into a raging storm. The Yamuna was in flood, and the great serpent Sheshanaga rose to shelter the child.', [['vasudeva', 640, 'headcarry', 1]], [['carried', 640, 0, 1]]),
    ],
    win: 'The Yamuna parted to touch the Lord\'s feet. In Gokul, Vasudeva laid baby Krishna beside Mother Yashoda, and the whole village woke to celebrate his birth.' },
  L2: { hero: 'krishna', title: 'Makhan Chor', place: 'gokul', engine: 'butter', bg: 'home', music: 'court',
    tipT: 'Touch and hold under a pot to climb up and eat. When the anklets jingle, LET GO and duck down!',
    tip: 'Click a pot (or ← → and hold Space) to climb up and eat. When the anklets jingle, LET GO and duck down!',
    intro: [
      P('gokul', 'In Gokul, Nanda Baba and Mother Yashoda raised Krishna with all their love. And little Kanha grew up to be the most mischievous boy in all of Vraj.', [['nanda', 420, 'bless', 1], ['krishna', 640, 'idle', 1, KID], ['yashoda', 860, 'bless', -1]]),
      P('home', 'His favourite treasure? Fresh white butter! The gopis hung their pots high on rope slings, but Kanha and his friends always found a way up.', [['gopa', 420, 'cheer', 1, KID], ['krishna', 620, 'eat', 1, KID], ['gopa2', 820, 'cheer', -1, KID]], [['pot', 640, 330, 1.1]]),
    ],
    win: '"Maiya, I did not eat the butter!" said Kanha, with butter all over his face. Yashoda could only laugh and hug him.' },
  L3: { hero: 'krishna', title: 'Catch Me, Maiya!', place: 'gokul', engine: 'chase', bg: 'gokul', music: 'joy',
    tipT: 'Tap JUMP to leap over pots and calves. Tap SLIDE to slide under the washing lines!',
    tip: 'Space or click to jump over pots and calves. Press ↓ (or tap SLIDE) to slide under the washing lines!',
    intro: [
      P('home', 'One morning Yashoda caught Kanha breaking a pot of curd to feed the monkeys. Kanha took one look at her face... and ran!', [['krishna', 820, 'run', 1, KID], ['yashoda', 440, 'run', 1]], [['pot', 980, 600, .9, { broken: 1 }]]),
    ],
    win: 'Seeing his mother tired and out of breath, Kanha slowed down and let himself be caught. Even the Lord gives in to a mother\'s love.' },
  L4: { hero: 'krishna', title: 'Damodar and the Twin Trees', place: 'gokul', engine: 'mortar', bg: 'gokul', music: 'calm',
    tipT: 'Tap ◀ and ▶ one after the other to crawl. Between the trees, tap when the marker is in the gold!',
    tip: 'Press ← and → one after the other to crawl. Between the trees, click or press Space when the marker is in the gold!',
    intro: [
      P('gokul', 'Yashoda tried to tie Kanha to a heavy wooden mortar, but every rope came up two fingers short. Only when he saw her tired and sweating did he let himself be bound. From that day he was called Damodar: the one with a rope round his waist.', [['yashoda', 460, 'bless', 1], ['krishna', 720, 'idle', -1, KID]], [['mortar', 820, 630, 1]]),
      P('gokul', 'In the courtyard stood two great Arjuna trees. They were the sons of Kubera, cursed by Sage Narada to stand as trees until Krishna himself set them free.', [['krishna', 380, 'point', 1, KID]], [['twintrees', 860, 640, 1]]),
    ],
    win: 'CRASH! The twin trees fell, and two shining beings, Nalakuvara and Manigriva, rose from them and bowed to Krishna, free at last.' },
  L5: { hero: 'krishna', title: 'Call of the Flute', place: 'vrindavan', engine: 'herd', bg: 'vrindavan', music: 'calm',
    tipT: 'Drag your finger to walk. Cows near Krishna follow his flute. Lead every cow into the pen before sunset!',
    tip: 'Move with the mouse (or arrow keys). Cows near Krishna follow his flute. Lead every cow into the pen before sunset!',
    intro: [
      P('vrindavan', 'The family moved to Vrindavan, a land of forests, hills and the Yamuna. Krishna and his brother Balarama became cowherds, taking the cows out to graze every day.', [['balarama', 470, 'idle', 1, KID], ['krishna', 640, 'flute', 1, KID]], [['cow', 900, 640, 1], ['cow', 1100, 650, .9, { coat: 2 }]]),
      P('vrindavan', 'As the sun went down, Krishna would raise his flute, and every cow in the meadow would come running home to him.', [['krishna', 520, 'flute', 1, KID]], [['cow', 800, 640, 1, { coat: 3, dir: -1 }], ['cow', 1000, 650, 1, { coat: 1, dir: -1 }]]),
    ],
    win: 'Hearing the flute, every cow came home with bells ringing, as the sun set golden over Vrindavan.' },
  L6: { hero: 'krishna', title: 'Bakasura, the Crane', place: 'vrindavan', engine: 'crane', bg: 'yamuna', music: 'battle',
    tipT: 'Drag left and right to dodge the red shadow. When the beak sticks in the ground, tap to strike!',
    tip: '← → (or the mouse) to dodge the red shadow. When the beak sticks in the ground, click it or press Space to strike!',
    intro: [
      P('yamuna', 'By the Yamuna, the cowherd boys saw a crane as big as a hill. It was Bakasura, a demon sent by Kansa! It swooped down and swallowed Krishna whole...', [['gopa', 330, 'hurt', 1, KID], ['gopa2', 470, 'hurt', 1, KID]], [['crane', 880, 380, .9]]),
      P('yamuna', '...but Krishna became as hot as fire, and the crane had to spit him out at once. Now the demon was furious.', [['krishna', 480, 'victory', 1, KID]], [['crane', 900, 380, .9]]),
    ],
    win: 'Krishna seized the great beak and Bakasura was defeated. The cowherd boys showered their friend with flowers.' },
  L7: { hero: 'krishna', title: 'Kaliya Daman', place: 'vrindavan', engine: 'rhythm', bg: 'kaliya', music: 'battle',
    tipT: 'Tap a hood just as its golden ring closes. Dance in rhythm to humble Kaliya!',
    tip: 'Click a hood (or press 1 to 5) just as its golden ring closes. Dance in rhythm to humble Kaliya!',
    intro: [
      P('kaliya', 'The many-headed serpent Kaliya had poisoned a lake of the Yamuna. Trees withered, birds fell from the sky, and cows that drank the water fainted.', [['gopa', 380, 'grieve', 1, KID], ['balarama', 560, 'grieve', 1, KID]], [['kaliya', 980, 650, .9]]),
      P('kaliya', 'Krishna climbed a kadamba tree and leapt into the poisoned water. Rising onto the serpent\'s hoods, he began to dance!', [['krishna', 640, 'dance', 1, { s: .82, y: 296 }]], [['kaliya', 640, 650, 1.1]]),
    ],
    win: 'Kaliya bowed all his heads. Krishna forgave him and sent him away to the ocean, and the Yamuna flowed pure again.' },
  L8: { hero: 'krishna', title: 'Lifting Govardhan', place: 'vrindavan', engine: 'govardhan', bg: 'storm', music: 'battle',
    tipT: 'Drag left and right to move the hill. The wind slants the rain, so shift the hill to keep everyone dry, and block the lightning!',
    tip: 'Move with the mouse or ← →. The wind slants the rain, so shift the hill to keep everyone dry, and block the lightning!',
    intro: [
      P('vrindavan', 'Every year Vraj offered worship to Indra, king of the heavens. But Krishna said: let us honour Govardhan Hill, our cows and our forests, for they truly care for us.', [['nanda', 450, 'talk', 1], ['krishna', 700, 'point', -1, KID]]),
      P('storm', 'Furious, Indra sent a terrible storm. For seven days the rain poured down. So Krishna lifted the whole of Govardhan Hill on the little finger of his left hand!', [['krishna', 640, 'govardhan', 1, KID]], [['govardhan', 640, 0, .62]]),
    ],
    win: 'On the eighth day Indra bowed in shame. The sun broke through, and Vraj celebrated the first Govardhan Puja with a mountain of food.' },
  L9: { hero: 'krishna', title: 'Song of the Flute', place: 'vrindavan', engine: 'melody', bg: 'raas', music: 'night',
    tipT: 'Listen to Krishna\'s melody, then play it back by tapping the lotuses.',
    tip: 'Listen to Krishna\'s melody, then play it back on the lotuses: click them or press 1 to 5.',
    intro: [
      P('raas', 'On the full moon night of autumn, Krishna played his flute on the banks of the Yamuna. The music was so sweet that the gopis, the cows, the peacocks, even the river stopped to listen.', [['gopi', 400, 'namaste', 1], ['krishna', 640, 'flute', 1, KID], ['radha', 860, 'namaste', -1]], [['peacock', 1080, 640, 1.1, { fan: 1 }]]),
    ],
    win: 'Under the moon, all of Vraj joined the circle dance of the Raas, and it seemed that Krishna danced with every one of them.' },
  L10: { hero: 'krishna_teen', title: 'The Arena of Mathura', place: 'mathura', engine: 'arena', bg: 'mathura', music: 'battle',
    tipT: 'Tap just before the elephant reaches you to slip under it, then tap again to seize a tusk. Against Chanura: ▲ jump, ▼ duck, then tap to strike!',
    tip: 'Press Space just before the elephant reaches you to slip under it, then click it to seize a tusk. Against Chanura: ↑ jump, ↓ duck, then click to strike!',
    intro: [
      P('vrindavan', 'Kansa sent Akrura to bring Krishna and Balarama to Mathura for a wrestling festival. It was a trap. With tearful goodbyes, the brothers left Vraj.', [['akrura', 420, 'talk', 1], ['krishna_teen', 680, 'namaste', -1, { s: 1 }], ['yashoda', 900, 'grieve', -1]]),
      P('mathura', 'At the arena gate waited Kuvalayapida, Kansa\'s mighty war elephant. Inside stood the giant wrestlers Chanura and Mushtika.', [['krishna_teen', 360, 'hold', 1, { s: 1 }], ['balarama_teen', 500, 'hold', 1, { s: 1 }]], [['elephant', 940, 640, .75]]),
    ],
    win: 'Chanura fell, and Kansa\'s reign of fear came to its end. Krishna freed Devaki and Vasudeva, and gave the throne back to good King Ugrasena.' },
  L11: { hero: 'krishna', title: 'Govinda Aala Re!', place: 'gokul', engine: 'handi', bg: 'gokul', music: 'joy',
    tip: 'Stack your friends into a pyramid: tap when each climber is right on top. Then time Kanha\'s swing to smash the pot!',
    intro: [
      P('gokul', 'The gopis of Gokul grew tired of the little butter thief. So they hung their pots of curd and butter high up from the rafters, far out of reach!', [['gopi', 420, 'talk', 1], ['gopi2', 560, 'cheer', 1]], [['pot', 860, 330, .9]]),
      P('gokul', 'But Kanha only smiled. "Sridama! Subala! Madhumangal! Make a tower, and I will climb to the top!" Even today, on the day after Janmashtami, young govindas build human pyramids to break the Dahi Handi.', [['gopa', 360, 'cheer', 1, KID], ['gopa2', 480, 'cheer', 1, KID], ['krishna', 640, 'point', 1, KID]], [['pot', 940, 330, .9]]),
    ],
    win: 'CRASH! Curd and butter rained down on the laughing boys. "Govinda aala re!" cheered the whole of Gokul.' },
  L12: { hero: 'krishna', title: 'The Forest Fire', place: 'vrindavan', engine: 'fire', bg: 'vrindavan', music: 'battle',
    tip: 'Gather all the cows inside the safe circle before the ring of fire closes in. Then HOLD to swallow the flames!',
    intro: [
      P('vrindavan', 'One hot afternoon the cows wandered deep into the munja grass forest, and the cowherd boys ran after them.', [['gopa', 420, 'run', 1, KID], ['gopa3', 560, 'run', 1, KID]], [['cow', 900, 640, 1, { coat: 1 }], ['cow', 1080, 650, .9, { coat: 2 }]]),
      P('vrindavan', 'Suddenly a terrible forest fire sprang up all around them! Flames roared on every side. "Krishna! Krishna! Save us!" cried the boys.', [['gopa', 380, 'hurt', 1, KID], ['krishna', 640, 'hold', 1, KID], ['gopa2', 860, 'hurt', -1, KID]], [['flames', 160, 660, 1], ['flames', 1120, 660, 1.1]]),
    ],
    win: '"Close your eyes," Krishna said. When the boys opened them, the fire was gone: Krishna had swallowed it! They stood safe under the bhandira tree with every cow.' },
};
const ORDER = ['L1', 'L2', 'L11', 'L3', 'L4', 'L5', 'L6', 'L7', 'L12', 'L8', 'L9', 'L10'];

/* Each leela earns one of Krishna's names (shown on the result screen + map) */
const NAMES = {
  L1: ['Devaki-nandana', 'the joy of Devaki'], L2: ['Makhan Chor', 'the butter thief'], L11: ['Govinda', 'the one who delights the cows'],
  L3: ['Yashoda-nandana', 'the darling of Yashoda'], L4: ['Damodara', 'the one with a rope around his waist'], L5: ['Gopala', 'protector of the cows'],
  L6: ['Keshava', 'the one with beautiful hair, slayer of Keshi'], L7: ['Shyamasundara', 'the dark and beautiful one'], L12: ['Hari', 'the one who takes away suffering'],
  L8: ['Giridhari', 'the holder of the mountain'], L9: ['Murlidhar', 'the bearer of the flute'], L10: ['Jagadguru', 'teacher of the whole world'],
};
/* Did-you-know facts (Bhagavata Purana, 10th canto, and festival traditions) */
const FACTS = {
  L1: 'Krishna was born at midnight on the 8th day (ashtami) of the dark fortnight of Bhadrapada. That is why Janmashtami celebrations peak at midnight.',
  L2: 'Krishna never ate the stolen butter alone: he shared it with his friends and even fed the monkeys of Gokul.',
  L11: 'Dahi Handi is celebrated the day after Janmashtami. Teams called govinda pathaks build human pyramids, sometimes 9 tiers high!',
  L3: 'When Yashoda looked into little Krishna\'s mouth, she saw the whole universe inside it: stars, planets, oceans and even herself (SB 10.8).',
  L4: 'Every rope Yashoda tried was two fingers too short! The two trees Krishna uprooted were Nalakuvara and Manigriva, sons of Kubera, freed from a curse.',
  L5: 'Krishna knew every cow by name, like Dhavali, Ganga and Pingala. When he called "Dhavali!", the cows came running.',
  L6: 'Bakasura was the brother of Putana, the demoness who had tried to harm baby Krishna (SB 10.11).',
  L7: 'Krishna did not destroy Kaliya. He sent him to Ramanaka Island, and promised that Garuda would never harm him there.',
  L12: 'The Bhagavata tells of Krishna swallowing a forest fire twice, to save the people of Vraj and to save the cowherd boys (SB 10.17 and 10.19).',
  L8: 'Krishna held up Govardhan for seven days. Annakut, the "mountain of food", is still offered on Govardhan Puja, the day after Diwali.',
  L9: 'Krishna\'s bamboo flute is called the bansuri or murli. It is said that even the Yamuna stopped flowing to hear it.',
  L10: 'After defeating Kansa, Krishna went to study at the ashram of sage Sandipani in Avanti, and learned all 64 arts in 64 days.',
};
/* Shlokas shown when you win these chapters */
const SHLOKA = {
  L1: ['Yada yada hi dharmasya glanir bhavati bharata...', 'Whenever goodness fades, I come into the world. (Gita 4.7)'],
  L8: ['Patram pushpam phalam toyam yo me bhaktya prayacchati...', 'A leaf, a flower, a fruit or water, offered with love, I accept. (Gita 9.26)'],
  L10: ['Vasudeva sutam devam, Kamsa Chanura mardanam...', 'I bow to Krishna, son of Vasudeva, teacher of the world.'],
};

const ENDING = [
  P('prison', 'Krishna and Balarama ran to the prison and opened its doors. After so many long years, Devaki and Vasudeva held their sons in their arms again.', [['devaki', 420, 'bless', 1], ['krishna_teen', 620, 'namaste', -1, { s: 1 }], ['balarama_teen', 760, 'namaste', -1, { s: 1 }], ['vasudeva', 950, 'bless', -1]]),
  P('raas', 'But Vraj never forgot its Kanha. They say that even today, on moonlit nights in Vrindavan, you can still hear his flute.', [['krishna', 640, 'flute', 1, KID]], [['peacock', 900, 640, 1.1, { fan: 1 }], ['cow', 330, 650, .9, { coat: 3 }]]),
];
