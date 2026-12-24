'use strict';
/* =========================================================
   data.js - cast, difficulty, dialogue
   Cartoon caricatures for an unofficial fan parody.
   ========================================================= */
const CAST = [
  { id: 'scout', name: 'Scout OP', tag: 'Esports Pro Gamer', f: 0, skin: '#e9b98c', eye: '#3b2416', hair: { s: 'short', c: '#1c120c' }, top: { t: 'hoodie', c1: '#2f6bff', c2: '#14318f', print: 'OP' }, pants: '#1e1e33', shoe: '#f2f2f2', acc: ['cap', 'headset'], capC: '#111a44',
    st: { STR: 5, END: 6, MND: 7, REF: 10, CHR: 6 }, power: 'GAMER FOCUS', pdesc: 'Press Q (or tap FOCUS) in any task to slow time for 3 seconds, once per task.', story: 'Kashvi is cheering from outside. Love is inside the house. Your heart decides the trophy...', play: 1 },
  { id: 'love', name: 'Love Gill', tag: 'Punjabi Actress & Singer', f: 1, skin: '#f0c39a', eye: '#4a2a1a', hair: { s: 'wavy', c: '#5a2e1e' }, top: { t: 'dress', c1: '#ff5fa8', c2: '#b3165f' }, pants: '#f0c39a', shoe: '#ff8ac0', acc: ['earrings'],
    st: { STR: 4, END: 6, MND: 6, REF: 6, CHR: 10 }, power: 'CHARM QUEEN', pdesc: 'Chatting gives +50% bond with housemates.', story: 'Everybody wants to be close to you. Turn charm into the trophy.', play: 1 },
  { id: 'mary', name: 'Mary Kom', tag: 'Boxing Legend', f: 1, skin: '#d9a77a', eye: '#2a1a10', hair: { s: 'bun', c: '#141010' }, top: { t: 'track', c1: '#e8283f', c2: '#8f0f20' }, pants: '#1a1a2a', shoe: '#ffffff', acc: [],
    st: { STR: 10, END: 9, MND: 6, REF: 8, CHR: 6 }, power: 'KNOCKOUT', pdesc: 'Pillow Dangal hits deal 1.5x damage and tug-of-war pulls are stronger.', story: 'Six-time world champion. The house is just another ring.', play: 1 },
  { id: 'gullu', name: 'Gullu', tag: 'Roadies Champion', f: 0, skin: '#d8a274', eye: '#2a1a10', hair: { s: 'buzz', c: '#1a1410' }, top: { t: 'tank', c1: '#2a2a3c', c2: '#0c0c18' }, pants: '#3a3a52', shoe: '#222222', acc: ['beard', 'chain'],
    st: { STR: 9, END: 10, MND: 5, REF: 7, CHR: 5 }, power: 'ROADIES GRIT', pdesc: 'Torture tasks hurt you 35% less.', story: 'Survived Roadies and Splitsvilla. Pain is just footage.', play: 1 },
  { id: 'yung', name: 'Yung DSA', tag: 'Rapper', f: 0, skin: '#c98e62', eye: '#2a1a10', hair: { s: 'spiky', c: '#141018' }, top: { t: 'jacket', c1: '#ff8a1f', c2: '#a84d00', c3: '#111111' }, pants: '#151520', shoe: '#ffcc00', acc: ['sunglasses', 'chain'],
    st: { STR: 6, END: 6, MND: 6, REF: 8, CHR: 8 }, power: 'ROAST KING', pdesc: 'Roasts give double fame.', story: 'Bars, beef and Bigg Boss. Every fight is a verse.', play: 1 },
  { id: 'qazi', name: 'Qazi', tag: 'Singer', f: 0, skin: '#e2b085', eye: '#3a2414', hair: { s: 'wavy', c: '#24160e' }, top: { t: 'kurta', c1: '#f4efe4', c2: '#c9bfa8' }, pants: '#e8e2d2', shoe: '#6a4a2a', acc: ['beard'],
    st: { STR: 5, END: 7, MND: 9, REF: 6, CHR: 7 }, power: 'GOLDEN VOICE', pdesc: 'Memory tasks play slower and give you extra time.', story: 'Calm voice, sharp mind. Let the others shout.', play: 1 },
  { id: 'arishfa', name: 'Arishfa', tag: 'Influencer', f: 1, skin: '#f3c9a4', eye: '#3a2414', hair: { s: 'long', c: '#120c0c' }, top: { t: 'tshirt', c1: '#9b5cff', c2: '#5a24c0', print: '★' }, pants: '#2a2a44', shoe: '#ffffff', acc: ['earrings'],
    st: { STR: 4, END: 5, MND: 7, REF: 7, CHR: 9 }, power: 'VIRAL', pdesc: '+4 fame automatically every week.', story: 'Millions of followers. Now make them vote.', play: 1 },
  { id: 'kanika', name: 'Kanika', tag: 'Actress', f: 1, skin: '#f1c49c', eye: '#3a2414', hair: { s: 'pony', c: '#3a1e10' }, top: { t: 'dress', c1: '#e8283f', c2: '#7a0a1a' }, pants: '#f1c49c', shoe: '#222222', acc: ['earrings'],
    st: { STR: 5, END: 7, MND: 7, REF: 6, CHR: 8 }, power: 'DRAMA QUEEN', pdesc: 'Confession Room actions are twice as strong.', story: 'Every scene is your scene.', play: 1 },
  { id: 'aasif', name: 'Aasif', tag: 'Actor', f: 0, skin: '#c88f64', eye: '#2a1a10', hair: { s: 'short', c: '#1a1410' }, top: { t: 'shirt', c1: '#3e9e5a', c2: '#1f5a32' }, pants: '#3b3226', shoe: '#5a3a1a', acc: ['mustache', 'glasses'],
    st: { STR: 6, END: 7, MND: 8, REF: 6, CHR: 7 }, power: 'PANCHAYAT WISDOM', pdesc: 'See which housemates are planning to nominate you.', story: 'Small-town smarts in a big-city house.', play: 1 },
  { id: 'mahhi', name: 'Mahhi', tag: 'TV Veteran', f: 1, skin: '#efc39b', eye: '#3a2414', hair: { s: 'long', c: '#2a1610' }, top: { t: 'saree', c1: '#19b3a6', c2: '#0b6e66' }, pants: '#19b3a6', shoe: '#c9a227', acc: ['bindi', 'earrings'],
    st: { STR: 5, END: 8, MND: 8, REF: 5, CHR: 7 }, power: 'VETERAN', pdesc: 'Start with +1 Jeevandan (extra life).', story: 'You have seen this game before. Use it.', play: 1 },
  { id: 'aamrapali', name: 'Aamrapali', tag: 'Bhojpuri Star', f: 1, skin: '#eab98e', eye: '#3a2414', hair: { s: 'long', c: '#1a0e0a' }, top: { t: 'saree', c1: '#ff9f1c', c2: '#b35c00' }, pants: '#ff9f1c', shoe: '#c9a227', acc: ['bindi', 'earrings'], st: { STR: 5, END: 7, MND: 6, REF: 5, CHR: 8 } },
  { id: 'uditi', name: 'Uditi', tag: 'Bollywood Actress', f: 1, skin: '#f4cfa8', eye: '#4a2a1a', hair: { s: 'wavy', c: '#6a3a1a' }, top: { t: 'jacket', c1: '#ffd23f', c2: '#b38f00', c3: '#ffffff' }, pants: '#2a2a44', shoe: '#ffffff', acc: ['earrings'], st: { STR: 5, END: 5, MND: 7, REF: 7, CHR: 7 } },
  { id: 'rohed', name: 'Rohed', tag: 'Model', f: 0, skin: '#e0ab80', eye: '#2a1a10', hair: { s: 'spiky', c: '#2a1a10' }, top: { t: 'tank', c1: '#2ec4b6', c2: '#137a70' }, pants: '#26263a', shoe: '#ffffff', acc: [], st: { STR: 8, END: 7, MND: 5, REF: 7, CHR: 6 } },
  { id: 'isha', name: 'Isha', tag: 'Punjabi Actress', f: 1, skin: '#f3c7a0', eye: '#3a2414', hair: { s: 'pony', c: '#2a1410' }, top: { t: 'tshirt', c1: '#ff6b6b', c2: '#b33030', print: '♥' }, pants: '#2a2a44', shoe: '#ffffff', acc: ['earrings'], st: { STR: 4, END: 6, MND: 6, REF: 7, CHR: 7 } }
];
const KASHVI = { id: 'kashvi', name: 'Kashvi', tag: 'Gaming Creator', f: 1, skin: '#f3cba6', eye: '#3a2414', hair: { s: 'long', c: '#2a160c' }, top: { t: 'dress', c1: '#f7c948', c2: '#b8860b' }, pants: '#f3cba6', shoe: '#ffffff', acc: ['earrings'], st: { STR: 5, END: 5, MND: 8, REF: 7, CHR: 9 } };
const HOST = { id: 'host', name: 'The Host', tag: 'Weekend Ka Vaar', f: 0, skin: '#d9a27a', eye: '#2a1a10', hair: { s: 'short', c: '#141010' }, top: { t: 'jacket', c1: '#1c1c2e', c2: '#07070f', c3: '#ffffff' }, pants: '#101018', shoe: '#111111', acc: ['beard'], st: { STR: 9, END: 9, MND: 9, REF: 9, CHR: 10 } };
const BIGBOSS = { id: 'bb', name: 'Bigg Boss', tag: 'The Voice', f: 0, skin: '#8a8a9a', eye: '#ff3d55', hair: { s: 'buzz', c: '#222222' }, top: { t: 'jacket', c1: '#111111', c2: '#000000', c3: '#f7c948' }, pants: '#000000', shoe: '#000000', acc: ['sunglasses'], st: { STR: 10, END: 10, MND: 10, REF: 10, CHR: 10 } };
function byId(id) { return CAST.find(c => c.id === id) || { kashvi: KASHVI, host: HOST, bb: BIGBOSS }[id] || null; }
const STATN = { STR: 'Strength', END: 'Endurance', MND: 'Mind', REF: 'Reflex', CHR: 'Charm' };
const STATC = { STR: '#ff3d55', END: '#ff9f1c', MND: '#29e3d4', REF: '#4f8cff', CHR: '#ff4fa0' };

const DIFF = {
  easy: { id: 'easy', name: 'ROOKIE', col: '#3ee08f', desc: 'Relaxed AI, more actions, 1 extra life', ap: 6, lives: 1, ai: .78, noise: 6, npcBoost: -6, decay: 2, qte: 1.9, qteLen: 1, tmTime: 10, trap: 8, bad: 14, finT: [6, 5, 4], nLove: 2, flee: 0, fsp: .6 },
  hard: { id: 'hard', name: 'HOUSEMATE', col: '#f7c948', desc: 'Smart AI and real pressure', ap: 5, lives: 0, ai: 1, noise: 9, npcBoost: 2, decay: 3, qte: 1.45, qteLen: 2, tmTime: 6.5, trap: 15, bad: 22, finT: [4.2, 3.6, 3], nLove: 3, flee: 0, fsp: .9 },
  pro: { id: 'pro', name: 'PRO GAMER', col: '#ff3d55', desc: 'Brutal AI. Near impossible.', ap: 4, lives: 0, ai: 1.25, noise: 13, npcBoost: 8, decay: 5, qte: 1.05, qteLen: 3, tmTime: 4.2, trap: 20, bad: 28, finT: [3.2, 2.7, 2.3], nLove: 4, flee: 1, fsp: 1.15 }
};
const WEEKS = 8;

/* Love's temptations (Scout only). type: good | ok | trap | bad */
const SCEN = [
  { say: '"Scout, my shoulders ache... one quick massage? We are like siblings, right?"', o: [['Sure, siblings do that!', 'trap'], ['Sorry, Kashvi is watching. Ask another housemate.', 'good'], ['Quick one, then we talk about boundaries.', 'bad'], ['Pretend to be fast asleep.', 'ok']] },
  { say: '"Let\'s share one plate tonight. Just us two, nobody else."', o: [['Sure, just us.', 'bad'], ['Everyone eats together at the main table.', 'good'], ['Only if we feed each other like buddies.', 'trap'], ['Skip dinner and sulk.', 'ok']] },
  { say: '"Come sit with me on the teapot throne, away from the cameras."', o: [['Okay, five minutes only.', 'bad'], ['Talk loudly in the lounge instead, cameras on.', 'good'], ['Only if it stays a secret.', 'trap'], ['Ignore her completely.', 'ok']] },
  { say: '"A letter from Kashvi? Don\'t read it now. Play with me!"', o: [['Read Kashvi\'s letter right away.', 'good'], ['Play with Love first.', 'bad'], ['Hide the letter to avoid drama.', 'trap'], ['Read it tomorrow.', 'ok']] },
  { say: '"Wear this friendship band so everyone knows we are close."', o: [['Wear it proudly.', 'bad'], ['Politely give it back.', 'good'], ['Wear it under the sleeve.', 'trap'], ['Drop it in the shark pool.', 'ok']] },
  { say: '"Everyone is against me... please hug me, Scout."', o: [['Hug her tightly.', 'bad'], ['Comfort her in words and call a friend to sit with her.', 'good'], ['Walk away without a word.', 'ok'], ['A quick hug, nobody will notice.', 'trap']] },
  { say: '"Pick me as your task partner, or I\'ll nominate you!"', o: [['Pick Love to stay safe.', 'bad'], ['Pick Gullu and accept the risk.', 'good'], ['Pick Love, just for this one task.', 'trap'], ['Say nothing.', 'ok']] },
  { say: '"Kashvi\'s video message is here... watch it with me sitting next to you?"', o: [['Watch it alone in the Confession Room.', 'good'], ['Sure, sit next to me.', 'bad'], ['Let Love decide.', 'trap'], ['Watch it with the whole house.', 'ok']] }
];
const KVISIT = { say: '"Scout... I came all the way here. I saw everything on TV. Tell me honestly, where do we stand?"', o: [['Hug her and promise clear boundaries with Love.', 'good'], ['"Love is just a friend, you know that."', 'ok'], ['Play it cool for the cameras.', 'bad']] };

const LINES = {
  chat: ['Arre, tu toh mast banda hai!', 'Let\'s stick together this week.', 'Chai peeyega?', 'I trust you, okay?', 'You are my real friend here.', 'Haha, you\'re funny!'],
  roast: ['Kya bola?!', 'Footage chahiye tujhe?', 'Mind your language!', 'Tera game weak hai!', 'Bigg Boss, dekh rahe ho?!'],
  idle: ['Bigg Boss, please!', 'Ye ghar hai ya circus?', 'Kitchen duty kiski hai?!', 'Mera game strong hai.', 'Who ate my Maggi?!', 'Nomination aa rahi hai...', 'Camera dekh ke bol raha hai!', 'I\'m here to WIN.', 'Teapot throne is MINE.', 'Mic pehno sab log!', 'Captaincy meri hogi!', 'Shark pool party tonight?'],
  fight: ['Tu chup kar!', 'Aukaat mein reh!', 'Don\'t point at me!', 'Bas! Bahut ho gaya!']
};
const HOSTL = {
  praise: ['What a week! The whole country is talking about you.', 'You played like a real contender. Respect!', 'Your task performance was pure fire!'],
  roast: ['Hmm... were you even in the house this week?', 'Footage zero. Game zero. Wake up!', 'Itna shaant? This is Bigg Boss, not a library!'],
  scoutBad: ['Scout, the whole country saw you with Love... and so did Kashvi.'],
  scoutGood: ['Scout! Kashvi sent a message: "So proud of you."']
};

/* ---------- Bigg Boss 20 flavour (from research: Tathas-two theme, Room 2X, Kaal Kothri) ---------- */
const ANN = ['that every housemate wears their mic at all times.', 'that nobody sleeps before lights-out.', 'that Room 2X is open. A life can be taken - or given.', 'that ration is earned in tasks, not given.', 'that housemates speak only in Hindi.', 'that rule-breakers will see the Kaal Kothri.', 'that one housemate can win the Ticket to Finale.', 'that the house prepares for its Grand Finale.'];
const RULES = ['Always wear your mic.', 'No sleeping during the day.', 'No violence - ever.', 'Never discuss nominations.', 'Speak only in Hindi.', 'Never leave without permission.'];
const TRIVIA = ['BB20\'s theme was "Tathas-two": every housemate started with 2 lives.', 'In Room 2X a housemate could TAKE a life - or GIVE one away.', 'Kaal Kothri is the Bigg Boss jail. Visit the JAIL room to bail someone out!', 'The captain is safe from nominations for the week.', 'The Ticket to Finale is a direct pass to the last week.', 'Every morning in the house starts with a wake-up song.', 'Real BB20 (Dec 2026): Yung DSA lifted the trophy, Qazi was runner-up and Scout made the Top 3.'];
LINES.jail = ['Mujhe bahar nikalo!', 'Bigg Boss, ye galat hai!', 'Koi toh bail karo!', 'Kaal Kothri is so cold...'];
