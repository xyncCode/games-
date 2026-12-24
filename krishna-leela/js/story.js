'use strict';
/* =========================================================
   story.js - the Leelas of Krishna, in the order of the
   Bhagavata Purana (10th canto): Mathura, Gokul, Vrindavan
   ========================================================= */
const PLACES = { mathura: _t('Mathura'), gokul: _t('Gokul'), vrindavan: _t('Vrindavan') };
const P = (bg, text, cast = [], props = [], o = {}) => Object.assign({ bg, text, cast, props }, o);
const KID = { s: .82 };

const CH = {
  L1: { hero: 'vasudeva', title: _t('The Stormy Night'), place: 'mathura', engine: 'crossing', bg: 'yamuna_storm', music: 'night',
    tipT: _t('Hold the screen to wade forward. When a great wave rises, LET GO and brace yourself!'),
    tip: _t('Hold → (or hold the mouse) to wade forward. When a great wave rises, LET GO and brace yourself!'),
    intro: [
      P('prison', _t('In Mathura, the cruel King Kansa had locked his sister Devaki and her husband Vasudeva in prison, for a prophecy said that Devaki\'s eighth son would end his tyranny.'), [['vasudeva', 470, 'grieve', 1], ['devaki', 790, 'grieve', -1]]),
      P('prison', _t('At midnight, the eighth child was born: Lord Vishnu himself, as baby Krishna. The chains fell open, the guards fell into a deep sleep, and the prison doors swung wide.'), [['vasudeva', 430, 'namaste', 1], ['devaki', 830, 'bless', -1], ['sentry', 1110, 'sit', -1]], [['basket', 630, 628, 1.3]]),
      P('yamuna_storm', _t('Vasudeva carried the baby in a basket on his head into a raging storm. The Yamuna was in flood, and the great serpent Sheshanaga rose to shelter the child.'), [['vasudeva', 640, 'headcarry', 1]], [['carried', 640, 0, 1]]),
    ],
    win: _t('The Yamuna parted to touch the Lord\'s feet. In Gokul, Vasudeva laid baby Krishna beside Mother Yashoda, and the whole village woke to celebrate his birth.') },
  L2: { hero: 'krishna', title: _t('Makhan Chor'), place: 'gokul', engine: 'butter', bg: 'home', music: 'court',
    tipT: _t('Touch and hold under a pot to climb up and eat. When the anklets jingle, LET GO and duck down!'),
    tip: _t('Click a pot (or ← → and hold Space) to climb up and eat. When the anklets jingle, LET GO and duck down!'),
    intro: [
      P('gokul', _t('In Gokul, Nanda Baba and Mother Yashoda raised Krishna with all their love. And little Kanha grew up to be the most mischievous boy in all of Vraj.'), [['nanda', 420, 'bless', 1], ['krishna', 640, 'idle', 1, KID], ['yashoda', 860, 'bless', -1]]),
      P('home', _t('His favourite treasure? Fresh white butter! The gopis hung their pots high on rope slings, but Kanha and his friends always found a way up.'), [['gopa', 420, 'cheer', 1, KID], ['krishna', 620, 'eat', 1, KID], ['gopa2', 820, 'cheer', -1, KID]], [['pot', 640, 330, 1.1]]),
    ],
    win: _t('"Maiya, I did not eat the butter!" said Kanha, with butter all over his face. Yashoda could only laugh and hug him.') },
  L3: { hero: 'krishna', title: _t('Catch Me, Maiya!'), place: 'gokul', engine: 'chase', bg: 'gokul', music: 'joy',
    tipT: _t('Tap JUMP to leap over pots and calves. Tap SLIDE to slide under the washing lines!'),
    tip: _t('Space or click to jump over pots and calves. Press ↓ (or tap SLIDE) to slide under the washing lines!'),
    intro: [
      P('home', _t('One morning Yashoda caught Kanha breaking a pot of curd to feed the monkeys. Kanha took one look at her face... and ran!'), [['krishna', 820, 'run', 1, KID], ['yashoda', 440, 'run', 1]], [['pot', 980, 600, .9, { broken: 1 }]]),
    ],
    win: _t('Seeing his mother tired and out of breath, Kanha slowed down and let himself be caught. Even the Lord gives in to a mother\'s love.') },
  L4: { hero: 'krishna', title: _t('Damodar and the Twin Trees'), place: 'gokul', engine: 'mortar', bg: 'gokul', music: 'calm',
    tipT: _t('Tap ◀ and ▶ one after the other to crawl. Between the trees, tap when the marker is in the gold!'),
    tip: _t('Press ← and → one after the other to crawl. Between the trees, click or press Space when the marker is in the gold!'),
    intro: [
      P('gokul', _t('Yashoda tried to tie Kanha to a heavy wooden mortar, but every rope came up two fingers short. Only when he saw her tired and sweating did he let himself be bound. From that day he was called Damodar: the one with a rope round his waist.'), [['yashoda', 460, 'bless', 1], ['krishna', 720, 'idle', -1, KID]], [['mortar', 820, 630, 1]]),
      P('gokul', _t('In the courtyard stood two great Arjuna trees. They were the sons of Kubera, cursed by Sage Narada to stand as trees until Krishna himself set them free.'), [['krishna', 380, 'point', 1, KID]], [['twintrees', 860, 640, 1]]),
    ],
    win: _t('CRASH! The twin trees fell, and two shining beings, Nalakuvara and Manigriva, rose from them and bowed to Krishna, free at last.') },
  L5: { hero: 'krishna', title: _t('Call of the Flute'), place: 'vrindavan', engine: 'herd', bg: 'vrindavan', music: 'calm',
    tipT: _t('Drag your finger to walk. Cows near Krishna follow his flute. Lead every cow into the pen before sunset!'),
    tip: _t('Move with the mouse (or arrow keys). Cows near Krishna follow his flute. Lead every cow into the pen before sunset!'),
    intro: [
      P('vrindavan', _t('The family moved to Vrindavan, a land of forests, hills and the Yamuna. Krishna and his brother Balarama became cowherds, taking the cows out to graze every day.'), [['balarama', 470, 'idle', 1, KID], ['krishna', 640, 'flute', 1, KID]], [['cow', 900, 640, 1], ['cow', 1100, 650, .9, { coat: 2 }]]),
      P('vrindavan', _t('As the sun went down, Krishna would raise his flute, and every cow in the meadow would come running home to him.'), [['krishna', 520, 'flute', 1, KID]], [['cow', 800, 640, 1, { coat: 3, dir: -1 }], ['cow', 1000, 650, 1, { coat: 1, dir: -1 }]]),
    ],
    win: _t('Hearing the flute, every cow came home with bells ringing, as the sun set golden over Vrindavan.') },
  L6: { hero: 'krishna', title: _t('Bakasura, the Crane'), place: 'vrindavan', engine: 'crane', bg: 'yamuna', music: 'battle',
    tipT: _t('Drag left and right to dodge the red shadow. When the beak sticks in the ground, tap to strike!'),
    tip: _t('← → (or the mouse) to dodge the red shadow. When the beak sticks in the ground, click it or press Space to strike!'),
    intro: [
      P('yamuna', _t('By the Yamuna, the cowherd boys saw a crane as big as a hill. It was Bakasura, a demon sent by Kansa! It swooped down and swallowed Krishna whole...'), [['gopa', 330, 'hurt', 1, KID], ['gopa2', 470, 'hurt', 1, KID]], [['crane', 880, 380, .9]]),
      P('yamuna', _t('...but Krishna became as hot as fire, and the crane had to spit him out at once. Now the demon was furious.'), [['krishna', 480, 'victory', 1, KID]], [['crane', 900, 380, .9]]),
    ],
    win: _t('Krishna seized the great beak and Bakasura was defeated. The cowherd boys showered their friend with flowers.') },
  L7: { hero: 'krishna', title: _t('Kaliya Daman'), place: 'vrindavan', engine: 'rhythm', bg: 'kaliya', music: 'battle',
    tipT: _t('Tap a hood just as its golden ring closes. Dance in rhythm to humble Kaliya!'),
    tip: _t('Click a hood (or press 1 to 5) just as its golden ring closes. Dance in rhythm to humble Kaliya!'),
    intro: [
      P('kaliya', _t('The many-headed serpent Kaliya had poisoned a lake of the Yamuna. Trees withered, birds fell from the sky, and cows that drank the water fainted.'), [['gopa', 380, 'grieve', 1, KID], ['balarama', 560, 'grieve', 1, KID]], [['kaliya', 980, 650, .9]]),
      P('kaliya', _t('Krishna climbed a kadamba tree and leapt into the poisoned water. Rising onto the serpent\'s hoods, he began to dance!'), [['krishna', 640, 'dance', 1, { s: .82, y: 296 }]], [['kaliya', 640, 650, 1.1]]),
    ],
    win: _t('Kaliya bowed all his heads. Krishna forgave him and sent him away to the ocean, and the Yamuna flowed pure again.') },
  L8: { hero: 'krishna', title: _t('Lifting Govardhan'), place: 'vrindavan', engine: 'govardhan', bg: 'storm', music: 'battle',
    tipT: _t('Drag left and right to move the hill. The wind slants the rain, so shift the hill to keep everyone dry, and block the lightning!'),
    tip: _t('Move with the mouse or ← →. The wind slants the rain, so shift the hill to keep everyone dry, and block the lightning!'),
    intro: [
      P('vrindavan', _t('Every year Vraj offered worship to Indra, king of the heavens. But Krishna said: let us honour Govardhan Hill, our cows and our forests, for they truly care for us.'), [['nanda', 450, 'talk', 1], ['krishna', 700, 'point', -1, KID]]),
      P('storm', _t('Furious, Indra sent a terrible storm. For seven days the rain poured down. So Krishna lifted the whole of Govardhan Hill on the little finger of his left hand!'), [['krishna', 640, 'govardhan', 1, KID]], [['govardhan', 640, 0, .62]]),
    ],
    win: _t('On the eighth day Indra bowed in shame. The sun broke through, and Vraj celebrated the first Govardhan Puja with a mountain of food.') },
  L9: { hero: 'krishna', title: _t('Song of the Flute'), place: 'vrindavan', engine: 'melody', bg: 'raas', music: 'night',
    tipT: _t('Listen to Krishna\'s melody, then play it back by tapping the lotuses.'),
    tip: _t('Listen to Krishna\'s melody, then play it back on the lotuses: click them or press 1 to 5.'),
    intro: [
      P('raas', _t('On the full moon night of autumn, Krishna played his flute on the banks of the Yamuna. The music was so sweet that the gopis, the cows, the peacocks, even the river stopped to listen.'), [['gopi', 400, 'namaste', 1], ['krishna', 640, 'flute', 1, KID], ['radha', 860, 'namaste', -1]], [['peacock', 1080, 640, 1.1, { fan: 1 }]]),
    ],
    win: _t('Under the moon, all of Vraj joined the circle dance of the Raas, and it seemed that Krishna danced with every one of them.') },
  L10: { hero: 'krishna_teen', title: _t('The Arena of Mathura'), place: 'mathura', engine: 'arena', bg: 'mathura', music: 'battle',
    tipT: _t('Tap just before the elephant reaches you to slip under it, then tap to grab a tusk. Vs Chanura: ▲ jump, ▼ duck, tap to strike!'),
    tip: _t('Press Space as the elephant charges to slip under it, then click to grab a tusk. Vs Chanura: ↑ jump, ↓ duck, click to strike!'),
    intro: [
      P('vrindavan', _t('Kansa sent Akrura to bring Krishna and Balarama to Mathura for a wrestling festival. It was a trap. With tearful goodbyes, the brothers left Vraj.'), [['akrura', 420, 'talk', 1], ['krishna_teen', 680, 'namaste', -1, { s: 1 }], ['yashoda', 900, 'grieve', -1]]),
      P('mathura', _t('At the arena gate waited Kuvalayapida, Kansa\'s mighty war elephant. Inside stood the giant wrestlers Chanura and Mushtika.'), [['krishna_teen', 360, 'hold', 1, { s: 1 }], ['balarama_teen', 500, 'hold', 1, { s: 1 }]], [['elephant', 940, 640, .75]]),
    ],
    win: _t('Chanura fell, and Kansa\'s reign of fear came to its end. Krishna freed Devaki and Vasudeva, and gave the throne back to good King Ugrasena.') },
  L11: { hero: 'krishna', title: _t('Govinda Aala Re!'), place: 'gokul', engine: 'handi', bg: 'gokul', music: 'joy',
    tip: _t('Stack your friends into a pyramid: tap when each climber is right on top. Then time Kanha\'s swing to smash the pot!'),
    intro: [
      P('gokul', _t('The gopis of Gokul grew tired of the little butter thief. So they hung their pots of curd and butter high up from the rafters, far out of reach!'), [['gopi', 420, 'talk', 1], ['gopi2', 560, 'cheer', 1]], [['pot', 860, 330, .9]]),
      P('gokul', _t('But Kanha only smiled. "Sridama! Subala! Madhumangal! Make a tower, and I will climb to the top!" Even today, on the day after Janmashtami, young govindas build human pyramids to break the Dahi Handi.'), [['gopa', 360, 'cheer', 1, KID], ['gopa2', 480, 'cheer', 1, KID], ['krishna', 640, 'point', 1, KID]], [['pot', 940, 330, .9]]),
    ],
    win: _t('CRASH! Curd and butter rained down on the laughing boys. "Govinda aala re!" cheered the whole of Gokul.') },
  L12: { hero: 'krishna', title: _t('The Forest Fire'), place: 'vrindavan', engine: 'fire', bg: 'vrindavan', music: 'battle',
    tip: _t('Gather all the cows inside the safe circle before the ring of fire closes in. Then HOLD to swallow the flames!'),
    intro: [
      P('vrindavan', _t('One hot afternoon the cows wandered deep into the munja grass forest, and the cowherd boys ran after them.'), [['gopa', 420, 'run', 1, KID], ['gopa3', 560, 'run', 1, KID]], [['cow', 900, 640, 1, { coat: 1 }], ['cow', 1080, 650, .9, { coat: 2 }]]),
      P('vrindavan', _t('Suddenly a terrible forest fire sprang up all around them! Flames roared on every side. "Krishna! Krishna! Save us!" cried the boys.'), [['gopa', 380, 'hurt', 1, KID], ['krishna', 640, 'hold', 1, KID], ['gopa2', 860, 'hurt', -1, KID]], [['flames', 160, 660, 1], ['flames', 1120, 660, 1.1]]),
    ],
    win: _t('"Close your eyes," Krishna said. When the boys opened them, the fire was gone: Krishna had swallowed it! They stood safe under the bhandira tree with every cow.') },
};
const ORDER = ['L1', 'L2', 'L11', 'L3', 'L4', 'L5', 'L6', 'L7', 'L12', 'L8', 'L9', 'L10'];

/* Each leela earns one of Krishna's names (shown on the result screen + map) */
const NAMES = {
  L1: [_t('Devaki-nandana'), _t('the joy of Devaki')], L2: [_t('Makhan Chor'), _t('the butter thief')], L11: [_t('Govinda'), _t('the one who delights the cows')],
  L3: [_t('Yashoda-nandana'), _t('the darling of Yashoda')], L4: [_t('Damodara'), _t('the one with a rope around his waist')], L5: [_t('Gopala'), _t('protector of the cows')],
  L6: [_t('Keshava'), _t('the one with beautiful hair, slayer of Keshi')], L7: [_t('Shyamasundara'), _t('the dark and beautiful one')], L12: [_t('Hari'), _t('the one who takes away suffering')],
  L8: [_t('Giridhari'), _t('the holder of the mountain')], L9: [_t('Murlidhar'), _t('the bearer of the flute')], L10: [_t('Jagadguru'), _t('teacher of the whole world')],
};
/* Did-you-know facts (Bhagavata Purana, 10th canto, and festival traditions) */
const FACTS = {
  L1: _t('Krishna was born at midnight on the 8th day (ashtami) of the dark fortnight of Bhadrapada. That is why Janmashtami celebrations peak at midnight.'),
  L2: _t('Krishna never ate the stolen butter alone: he shared it with his friends and even fed the monkeys of Gokul.'),
  L11: _t('Dahi Handi is celebrated the day after Janmashtami. Teams called govinda pathaks build human pyramids, sometimes 9 tiers high!'),
  L3: _t('When Yashoda looked into little Krishna\'s mouth, she saw the whole universe inside it: stars, planets, oceans and even herself (SB 10.8).'),
  L4: _t('Every rope Yashoda tried was two fingers too short! The two trees Krishna uprooted were Nalakuvara and Manigriva, sons of Kubera, freed from a curse.'),
  L5: _t('Krishna knew every cow by name, like Dhavali, Ganga and Pingala. When he called "Dhavali!", the cows came running.'),
  L6: _t('Bakasura was the brother of Putana, the demoness who had tried to harm baby Krishna (SB 10.11).'),
  L7: _t('Krishna did not destroy Kaliya. He sent him to Ramanaka Island, and promised that Garuda would never harm him there.'),
  L12: _t('The Bhagavata tells of Krishna swallowing a forest fire twice, to save the people of Vraj and to save the cowherd boys (SB 10.17 and 10.19).'),
  L8: _t('Krishna held up Govardhan for seven days. Annakut, the "mountain of food", is still offered on Govardhan Puja, the day after Diwali.'),
  L9: _t('Krishna\'s bamboo flute is called the bansuri or murli. It is said that even the Yamuna stopped flowing to hear it.'),
  L10: _t('After defeating Kansa, Krishna went to study at the ashram of sage Sandipani in Avanti, and learned all 64 arts in 64 days.'),
};
/* Shlokas shown when you win these chapters */
const SHLOKA = {
  L1: [_t('Yada yada hi dharmasya glanir bhavati bharata...'), _t('Whenever goodness fades, I come into the world. (Gita 4.7)')],
  L8: [_t('Patram pushpam phalam toyam yo me bhaktya prayacchati...'), _t('A leaf, a flower, a fruit or water, offered with love, I accept. (Gita 9.26)')],
  L10: [_t('Vasudeva sutam devam, Kamsa Chanura mardanam...'), _t('I bow to Krishna, son of Vasudeva, teacher of the world.')],
};

const ENDING = [
  P('prison', _t('Krishna and Balarama ran to the prison and opened its doors. After so many long years, Devaki and Vasudeva held their sons in their arms again.'), [['devaki', 420, 'bless', 1], ['krishna_teen', 620, 'namaste', -1, { s: 1 }], ['balarama_teen', 760, 'namaste', -1, { s: 1 }], ['vasudeva', 950, 'bless', -1]]),
  P('raas', _t('But Vraj never forgot its Kanha. They say that even today, on moonlit nights in Vrindavan, you can still hear his flute.'), [['krishna', 640, 'flute', 1, KID]], [['peacock', 900, 640, 1.1, { fan: 1 }], ['cow', 330, 650, .9, { coat: 3 }]]),
];
