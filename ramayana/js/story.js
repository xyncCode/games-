'use strict';
/* =========================================================
   story.js - heroes, chapters (Valmiki Ramayana order),
   cinematic panels, dialogue trees and epilogue
   ========================================================= */
const HEROES = [
  { id: 'rama', name: _t('Shri Rama'), title: _t('Maryada Purushottama'), col: '#5b8cff', bg: 'ayodhya', pose: 'hold', desc: _t('Prince of Ayodhya, the archer of perfect dharma. Walk the path from Sage Vishwamitra\'s ashram to the final battle in Lanka.'), ch: ['R1', 'R2', 'R3', 'R4', 'R8', 'R9', 'R10', 'R5', 'R6', 'R7'] },
  { id: 'sita', name: _t('Mata Sita'), title: _t('Daughter of the Earth'), col: '#ff5d8f', bg: 'forest', pose: 'namaste', desc: _t('Princess of Mithila, whose courage never bent. Live her swayamvara, the forest years and her steadfast resolve in Lanka.'), ch: ['S1', 'S2', 'S3', 'S4', 'S5', 'S6'] },
  { id: 'lakshmana', name: _t('Lakshmana'), title: _t('The Ever-Loyal Brother'), col: '#ff8a1f', bg: 'dusk', pose: 'hold', desc: _t('Rama\'s shadow for fourteen years. Guard the yagna, protect the forest home and duel the sorcerer prince Indrajit.'), ch: ['L1', 'L2', 'L3', 'L4', 'L7', 'L5', 'L6'] },
  { id: 'hanuman', name: _t('Hanuman'), title: _t('Messenger of Rama'), col: '#ff6a2a', bg: 'kishkindha', pose: 'hold', desc: _t('Son of the Wind. Leap the ocean, search golden Lanka, set it ablaze and carry a mountain to save a life.'), ch: ['H1', 'H2', 'H3', 'H4', 'H5', 'H6', 'H7'] },
];
const SAGA = ['R1', 'L1', 'R2', 'S1', 'R3', 'L2', 'S2', 'S3', 'R4', 'L3', 'S4', 'L4', 'R8', 'H1', 'R9', 'L7', 'H2', 'H3', 'S5', 'H4', 'H5', 'R10', 'R5', 'H6', 'L5', 'R6', 'R7'];
const KANDAS = { bala: _t('Bala Kanda'), ayodhya: _t('Ayodhya Kanda'), aranya: _t('Aranya Kanda'), kishkindha: _t('Kishkindha Kanda'), sundara: _t('Sundara Kanda'), yuddha: _t('Yuddha Kanda') };

/* cast entry: [id, x, pose, dir, {s, y, weapon, mood}] ; props: [type, x, y, s] */
const P = (bg, text, cast = [], props = [], o = {}) => Object.assign({ bg, text, cast, props }, o);

/* ---------- dialogue trees ---------- */
const DLG = {
  exile: [
    { who: 'kaikeyi', other: 'rama', bg: 'court', text: _t('Rama, your father once granted me two boons. Today I claim them: Bharata shall be crowned, and you must live in the forest for fourteen years.'), ch: [
      { t: _t('If it is my father\'s word, I will go gladly, today.'), good: 1, r: _t('Rama\'s face did not change. The crown and the forest were the same to him when dharma asked.') },
      { t: _t('I am the eldest. The throne is mine by right!'), good: 0, r: _t('Rama never placed his own claim above his father\'s promise. Truth came before the throne.') },
      { t: _t('Let the people of Ayodhya decide.'), good: 0, r: _t('Rama would not divide the kingdom against his own father.') }] },
    { who: 'dasharatha', other: 'rama', mood: 'sad', bg: 'court', text: _t('Rama... my son... I am bound by my own word. Forgive an old king.'), ch: [
      { t: _t('Father, keep your promise. A king\'s truth is his true crown.'), good: 1, r: _t('Rama touched his father\'s feet so that the king\'s word would not be broken.') },
      { t: _t('Then break the promise, Father. Nobody will blame you.'), good: 0, r: _t('For Rama, a broken promise was a wound to the whole kingdom.') }] },
    { who: 'kausalya', other: 'rama', mood: 'sad', bg: 'ayodhya_eve', text: _t('My child, take me with you. How will I live in this palace without you?'), ch: [
      { t: _t('Mother, stay and care for Father in his grief. I will return.'), good: 1, r: _t('Kausalya blessed her son, and her blessing travelled with him every step.') },
      { t: _t('Then let us all abandon Ayodhya together.'), good: 0, r: _t('Rama knew the grieving king needed the queen beside him.') }] },
    { who: 'lakshmana', other: 'rama', bg: 'ayodhya_eve', text: _t('Brother, give me the word and I will take the throne for you with my bow!'), ch: [
      { t: _t('Calm, Lakshmana. Anger is no friend of dharma.'), good: 1, r: _t('Lakshmana lowered his bow, and decided to follow Rama into the forest instead.') },
      { t: _t('Yes. Gather the army.'), good: 0, r: _t('Rama would never raise a weapon against his own family for a throne.') }] },
    { who: 'sita', other: 'rama', bg: 'ayodhya_eve', text: _t('Where you walk, I walk. The forest with you is my Ayodhya.'), ch: [
      { t: _t('Then come, Sita. We will walk this path together.'), good: 1, r: _t('Rama, Sita and Lakshmana set out barefoot, in simple bark clothes.') },
      { t: _t('The forest is harsh, Sita. Think again.'), good: 1, r: _t('Sita answered him with fire: a wife\'s place is beside her husband. Rama agreed, and they left together.') }] },
  ],
  together: [
    { who: 'rama', other: 'sita', bg: 'ayodhya_eve', text: _t('Sita, the forest has wild beasts, thorns and hunger. Stay safe in the palace.'), ch: [
      { t: _t('Your path is my path. Without you, even a palace is a wilderness.'), good: 1, r: _t('Rama could not argue with such love and resolve.') },
      { t: _t('Very well, I will wait here for fourteen years.'), good: 0, r: _t('Sita never chose comfort over the man she loved. She insisted on going.') }] },
    { who: 'kausalya', other: 'sita', bg: 'ayodhya_eve', text: _t('Daughter, take your silks and jewels at least. The forest is so plain.'), ch: [
      { t: _t('I will dress as my husband does. Simplicity is enough.'), good: 1, r: _t('Sita wrapped bark cloth over her silk, and the queens wept at her courage.') },
      { t: _t('Yes, pack every jewel I own.'), good: 0, r: _t('Sita went as a forest-dweller, sharing every hardship equally with Rama.') }] },
    { who: 'lakshmana', other: 'sita', bg: 'forest', text: _t('Sister, an army approaches Chitrakoot, carrying Ayodhya\'s banners! Is it Bharata, coming to kill us?'), ch: [
      { t: _t('Bharata comes with love, not war. Wait and see.'), good: 1, r: _t('Bharata had come barefoot to beg Rama to return. He carried Rama\'s sandals back to rule in his name.') },
      { t: _t('Prepare to fight!'), good: 0, r: _t('Bharata\'s heart was pure. He came to give the kingdom back, not to take it.') }] },
    { who: 'rama', other: 'sita', bg: 'forest', text: _t('The sages of Dandaka ask us to protect them from the rakshasas. What do you counsel?'), ch: [
      { t: _t('Protect the sages, but never harm those who harm no one.'), good: 1, r: _t('Rama praised her wisdom: strength must always be guided by compassion.') },
      { t: _t('Destroy every creature of the forest, to be safe.'), good: 0, r: _t('Sita believed weapons must serve protection, never cruelty.') }] },
  ],
  shadow: [
    { who: 'rama', other: 'lakshmana', bg: 'ayodhya_eve', text: _t('Lakshmana, stay here and look after our mothers. The forest is my burden alone.'), ch: [
      { t: _t('Without you, I would not want even heaven. I will walk ahead with my bow.'), good: 1, r: _t('Rama embraced his brother. From that day Lakshmana was his shadow.') },
      { t: _t('As you wish, brother. I will stay.'), good: 0, r: _t('Lakshmana could never be parted from Rama. He went.') }] },
    { who: 'sumitra', other: 'lakshmana', bg: 'ayodhya_eve', text: _t('Go, my son. Think of Rama as your father, of Sita as your mother, and of the forest as Ayodhya.'), ch: [
      { t: _t('I will serve them as I would serve you, Mother.'), good: 1, r: _t('Sumitra\'s words became Lakshmana\'s vow for fourteen years.') },
      { t: _t('I will go, but only until I get bored.'), good: 0, r: _t('Lakshmana served without rest and without complaint, every single day.') }] },
    { who: 'guha', other: 'lakshmana', bg: 'dusk', text: _t('(Night by the Ganga.) Rest, prince. I will keep watch over Rama and Sita tonight.'), ch: [
      { t: _t('How can I sleep while my brother sleeps on grass? I will keep watch.'), good: 1, r: _t('Lakshmana stood guard all night with his bow, as he did for fourteen years.') },
      { t: _t('Thank you, I am very tired.'), good: 0, r: _t('Lakshmana never let his own comfort come before his brother\'s safety.') }] },
    { who: 'rama', other: 'lakshmana', bg: 'forest', text: _t('You were ready to fight Bharata, Lakshmana. But he came only to beg me to return.'), ch: [
      { t: _t('You are right, brother. I misjudged him. Forgive me.'), good: 1, r: _t('Lakshmana\'s fierce love for Rama was matched by the humility to admit a mistake.') },
      { t: _t('I still do not trust him.'), good: 0, r: _t('Bharata ruled from outside the city, with Rama\'s sandals on the throne. He was worthy of trust.') }] },
  ],
  meeting: [
    { who: 'sugriva', other: 'hanuman', bg: 'kishkindha', text: _t('Hanuman! Two warriors with mighty bows climb toward Rishyamukha. Has Vali sent them to kill me?'), ch: [
      { t: _t('I will go in disguise and learn what is in their hearts.'), good: 1, r: _t('Hanuman took the form of a humble wandering scholar and went down the mountain.') },
      { t: _t('Let us flee to another mountain.'), good: 0, r: _t('Hanuman was wise as well as strong. He chose to understand before acting.') },
      { t: _t('I will attack them first!'), good: 0, r: _t('Hanuman never struck without knowing the truth.') }] },
    { who: 'rama', other: 'hanuman', bg: 'kishkindha', text: _t('(Two princes in bark cloth look up at the stranger.)'), ch: [
      { t: _t('Noble ones, you shine like gods in this forest. May I know who you are?'), good: 1, r: _t('Rama said to Lakshmana: "Hear how he speaks, without one wrong word. Only one who knows all the Vedas speaks like this."') },
      { t: _t('State your business, strangers!'), good: 0, r: _t('Hanuman\'s gift was his gentle, perfect speech. He greeted them with respect.') }] },
    { who: 'lakshmana', other: 'hanuman', bg: 'kishkindha', text: _t('This is Shri Rama of Ayodhya. A rakshasa has carried away his wife Sita, and we search for her.'), ch: [
      { t: _t('My king Sugriva will help you find her. I will carry you both to him.'), good: 1, r: _t('Hanuman lifted both princes onto his shoulders and bounded up the mountain.') },
      { t: _t('That is sad, but not our problem.'), good: 0, r: _t('Hanuman\'s heart was moved the moment he saw Rama. Their bond began here.') }] },
    { who: 'rama', other: 'hanuman', bg: 'kishkindha', text: _t('Who are you truly, friend?'), ch: [
      { t: _t('(Revealing his true form) I am Hanuman. My life is yours, Lord. Rama\'s work is my work.'), good: 1, r: _t('And so began the greatest devotion the world has known.') },
      { t: _t('First tell me, what will you give me?'), good: 0, r: _t('Hanuman never asked for anything. Service itself was his reward.') }] },
  ],
  vatika: [
    { who: 'ravana', other: 'sita', bg: 'vatika', text: _t('Sita, forget the exile. Accept me, and all of golden Lanka is yours.'), ch: [
      { t: _t('(Placing a blade of grass between them) Return me to Rama and seek his mercy. That alone can save you.'), good: 1, r: _t('Sita would not even speak to Ravana directly. A blade of grass was all he deserved to face.') },
      { t: _t('(Stays silent, unsure.)'), good: 0, r: _t('Sita never wavered, not for a single moment, in ten months of captivity.') }] },
    { who: 'trijata', other: 'sita', bg: 'vatika', text: _t('Listen, all of you! I dreamt of Rama in white garlands, victorious, and Lanka sinking into the sea.'), ch: [
      { t: _t('Then I will keep my hope burning, every day.'), good: 1, r: _t('Trijata, a rakshasi with a kind heart, became Sita\'s friend and comfort.') },
      { t: _t('Dreams mean nothing. Hope is gone.'), good: 0, r: _t('Sita\'s strength was her unbroken faith that dharma would win.') }] },
    { who: 'hanuman', other: 'sita', bg: 'vatika', text: _t('(A small vanara drops from the tree.) Mother, I am Hanuman, Rama\'s messenger. Here is his ring.'), ch: [
      { t: _t('Tell me of Rama. How does he look? How does he fare?'), good: 1, r: _t('Hanuman described Rama so perfectly that Sita knew he spoke the truth, and wept with joy.') },
      { t: _t('Go away, this is another of Ravana\'s tricks!'), good: 0, r: _t('Sita was cautious, but she tested Hanuman with questions and he answered every one.') }] },
    { who: 'hanuman', other: 'sita', bg: 'vatika', text: _t('Mother, sit on my back and I will carry you across the ocean to Rama right now!'), ch: [
      { t: _t('No, son. Rama himself must come and win this battle with honour.'), good: 1, r: _t('Sita\'s choice upheld Rama\'s honour as a warrior and her own dignity.') },
      { t: _t('Yes! Let us go at once!'), good: 0, r: _t('Sita declined. Rama himself had to defeat the wrong that was done.') }] },
    { who: 'hanuman', other: 'sita', bg: 'vatika', text: _t('Give me a sign for Rama, Mother, so he knows I truly found you.'), ch: [
      { t: _t('Give him this chudamani, my hair jewel, and remind him of the crow at Chitrakoot.'), good: 1, r: _t('Hanuman bowed, placed the jewel in his heart\'s keeping, and leapt to the top of the tree.') },
      { t: _t('I have nothing to give.'), good: 0, r: _t('Sita sent her precious chudamani, the jewel her mother had given her.') }] },
  ],
};

DLG.sugriva = [
  { who: 'sugriva', other: 'rama', bg: 'kishkindha', text: _t('Hanuman says you are Rama of Ayodhya. I too have lost everything: my brother Vali drove me from my kingdom. Will you be my friend?'), ch: [
    { t: _t('Let Agni, the sacred fire, be our witness. Your sorrow is my sorrow.'), good: 1, r: _t('Hanuman lit a fire, and Rama and Sugriva walked around it together. A friendship sealed by fire.') },
    { t: _t('First prove that you are worth my help.'), good: 0, r: _t('Rama never bargained over friendship. He offered it freely to one who was suffering.') }] },
  { who: 'sugriva', other: 'rama', bg: 'kishkindha', text: _t('Some days ago we saw a lady carried through the sky, crying "Rama! Rama!" She dropped these jewels, wrapped in her shawl.'), ch: [
    { t: _t('Lakshmana, look closely. Are these Sita\'s?'), good: 1, r: _t('Lakshmana said: "I do not know her bracelets or earrings. But these anklets I know, for I bowed at her feet every day."') },
    { t: _t('Jewels are only jewels. They prove nothing.'), good: 0, r: _t('Rama held the jewels to his heart. Sita\'s own trail had led him to new friends.') }] },
  { who: 'sugriva', other: 'rama', bg: 'kishkindha', text: _t('Forgive me, Rama, but Vali is mighty beyond measure. How can I know your arrows are strong enough?'), ch: [
    { t: _t('(Drawing the bow) Watch those seven sala trees.'), good: 1, r: _t('One arrow pierced all seven great sala trees and the hill behind them. Sugriva bowed in wonder.') },
    { t: _t('You doubt me? Then find another friend.'), good: 0, r: _t('Rama was patient with a frightened friend, and let his deed answer the doubt.') },
    { t: _t('Let us skip the test and attack at once.'), good: 0, r: _t('Rama understood fear. He gave Sugriva the proof he needed first.') }] },
  { who: 'lakshmana', other: 'rama', bg: 'kishkindha', text: _t('Brother, Sugriva is king again, but four months of rain have passed and he feasts in his palace. Has he forgotten Sita?'), ch: [
    { t: _t('Go and remind him firmly, Lakshmana. But speak kindly first; he is our friend.'), good: 1, r: _t('Lakshmana went to Kishkindha, and soon vanara armies gathered from every land.') },
    { t: _t('Forget him. We will search alone.'), good: 0, r: _t('Rama never gave up on a friend. A reminder, not abandonment, was the way of dharma.') }] },
];
DLG.refuge = [
  { who: 'sugriva', other: 'rama', bg: 'ocean', text: _t('Rama! A rakshasa and four companions hover in the sky above our camp. He says he is Vibhishana, Ravana\'s own brother. Surely he is a spy!'), ch: [
    { t: _t('Let us listen to him before we judge.'), good: 1, r: _t('Rama asked each leader for counsel. Hanuman said: "I see no deceit in his face or his words."') },
    { t: _t('Shoot him down at once!'), good: 0, r: _t('Rama never struck one who came with folded hands.') }] },
  { who: 'vibhishana', other: 'rama', bg: 'ocean', text: _t('Rama, I begged my brother to return Sita and make peace. He insulted me before his court. I have left Lanka and everything I own to come to you.'), ch: [
    { t: _t('Whoever comes to me even once, saying "I am yours", I protect from all fear. That is my vow.'), good: 1, r: _t('These words became one of the most loved verses of the Ramayana: Rama\'s vow of refuge.') },
    { t: _t('Prove your loyalty first. Tell me all of Ravana\'s secrets.'), good: 0, r: _t('Rama gave shelter first. Trust, freely given, made Vibhishana a true friend.') }] },
  { who: 'sugriva', other: 'rama', bg: 'ocean', text: _t('But Rama... what if Ravana himself came to you, begging for refuge?'), ch: [
    { t: _t('Then I would protect him too. Refuge is never refused.'), good: 1, r: _t('Sugriva was stunned. Even an enemy who surrendered would be safe with Rama.') },
    { t: _t('Then I would trap him and end the war.'), good: 0, r: _t('For Rama, a promise of shelter was sacred, even toward an enemy.') }] },
  { who: 'vibhishana', other: 'rama', bg: 'ocean', text: _t('How can I ever thank you, Lord? I have nothing left to offer.'), ch: [
    { t: _t('(Taking sea water) I crown you king of Lanka, here, today.'), good: 1, r: _t('Lakshmana sprinkled the ocean water, and Vibhishana was crowned king of Lanka before the war even began.') },
    { t: _t('Then serve as a soldier, nothing more.'), good: 0, r: _t('Rama honoured those who came to him. He crowned Vibhishana at the seashore.') }] },
];
DLG.promise = [
  { who: 'rama', other: 'lakshmana', bg: 'kishkindha', mood: 'sad', text: _t('The rains are over, Lakshmana, yet Sugriva has not come. Has he forgotten his promise to find Sita?'), ch: [
    { t: _t('Let me go to Kishkindha and remind him of his word.'), good: 1, r: _t('Rama agreed: "Remind him firmly, but speak gently first. He is our friend."') },
    { t: _t('He is a traitor! Let me punish him.'), good: 0, r: _t('Lakshmana\'s anger was fierce, but Rama asked him to remind, not to punish.') }] },
  { who: 'hanuman', other: 'lakshmana', bg: 'kishkindha', text: _t('(At the gates) Prince Lakshmana! All Kishkindha trembles at the sound of your bowstring. Will you hear my king?'), ch: [
    { t: _t('Take me to Sugriva. I have come with words, not war.'), good: 1, r: _t('Lakshmana twanged his bowstring once, and the city shook. But his hand stayed away from his arrows.') },
    { t: _t('Out of my way, or I break down these gates!'), good: 0, r: _t('Lakshmana never harmed friends who had done no real wrong.') }] },
  { who: 'tara', other: 'lakshmana', bg: 'kishkindha', text: _t('Noble Lakshmana, forgive my king. He suffered for years, and the rains made him careless. Even now he has called vanara armies from every land.'), ch: [
    { t: _t('Gentle queen, your words have calmed me. Let Sugriva keep his promise.'), good: 1, r: _t('Queen Tara\'s wisdom cooled Lakshmana\'s fury, and he entered the palace in peace.') },
    { t: _t('Words are cheap. I want action now!'), good: 0, r: _t('Tara spoke the truth. Lakshmana listened, and his anger melted away.') }] },
  { who: 'sugriva', other: 'lakshmana', bg: 'kishkindha', text: _t('Forgive me, Lakshmana! I swear it: vanaras by the million now march to search every corner of the earth for Mata Sita.'), ch: [
    { t: _t('Then come, friend. Let us go to Rama together.'), good: 1, r: _t('Sugriva rode with Lakshmana to Rama, and the great search for Sita began.') },
    { t: _t('I will tell Rama that you cannot be trusted.'), good: 0, r: _t('Lakshmana forgave as quickly as he flared. Friendship was restored.') }] },
];

/* ---------- wisdom: one shloka or fact per chapter (V = Valmiki; later tellings labelled) ---------- */
const SHLOKA = {
  R1: [_t('Kausalya supraja Rama purva sandhya pravartate'), _t('"Kausalya\'s blessed son Rama, dawn has come - arise!"  (Bala Kanda 23.2)')],
  L1: [_t('Kausalya supraja Rama purva sandhya pravartate'), _t('"Kausalya\'s blessed son Rama, dawn has come - arise!"  (Bala Kanda 23.2)')],
  R3: [_t('Ramo dvir nabhibhashate'), _t('"Rama never speaks twice." His word, once given, is final.  (Ayodhya Kanda 18)')],
  R4: [_t('Ramo vigrahavan dharmah'), _t('"Rama is dharma in human form" - said even by the rakshasa Maricha.  (Aranya Kanda 37.13)')],
  S4: [_t('Nupure tv abhijanami nityam padabhivandanat'), _t('"I know only her anklets, for I bowed at her feet every day." - Lakshmana  (Kishkindha 6.22)')],
  R9: [_t('Nupure tv abhijanami nityam padabhivandanat'), _t('"I know only her anklets, for I bowed at her feet every day." - Lakshmana  (Kishkindha 6.22)')],
  H3: [_t('Anirvedah shriyo mulam'), _t('"Never losing heart is the root of success." - Hanuman, searching Lanka  (Sundara 12.10)')],
  R10: [_t('Sakrd eva prapannaya... abhayam dadamy etad vratam mama'), _t('"To anyone who comes to me even once, I give freedom from fear. This is my vow."  (Yuddha 18.33)')],
  R7: [_t('Janani janmabhumishcha svargadapi gariyasi'), _t('"Mother and motherland are greater even than heaven."  (a traditional verse)')],
};
const FACTS = {
  R1: _t('After Tataka fell, Vishwamitra gave Rama and Lakshmana the divine astras - celestial weapons.'),
  R2: _t('Shiva\'s bow was so heavy that it was wheeled into Janaka\'s court on a great iron cart.'),
  R3: _t('Bharata refused the throne. He placed Rama\'s sandals on it and ruled from Nandigrama for 14 years.'),
  R4: _t('The golden deer was the rakshasa Maricha in disguise - the same Maricha Rama had blown into the sea years before.'),
  R5: _t('In Valmiki, Nala, son of the divine architect Vishwakarma, built the bridge in five days. The helpful squirrel comes from later tellings.'),
  R6: _t('For the final battle, Indra sent Rama his own chariot, driven by the charioteer Matali.'),
  R7: _t('Diwali remembers the night Ayodhya lit rows of lamps to welcome Rama home.'),
  R8: _t('In Valmiki, Shabari offers Rama forest fruits. The famous "tasted berries" story comes from later devotional tellings.'),
  R9: _t('Rama\'s single arrow pierced seven sala trees in a row - the feat that convinced Sugriva.'),
  R10: _t('Vibhishana was crowned king of Lanka at the seashore, before the war even began.'),
  S1: _t('The varmala garland comes from later tellings like the Ramcharitmanas. In Valmiki, King Janaka gives Sita\'s hand to Rama.'),
  S2: _t('Sita, Rama and Lakshmana left Ayodhya wearing simple bark cloth, like forest hermits.'),
  S3: _t('Panchavati means "five banyan trees". It lies on the Godavari river, near today\'s Nashik.'),
  S4: _t('In Valmiki, Ravana uses his own flying chariot to carry Sita away. The Pushpaka Vimana carries them home at the end.'),
  S5: _t('Sita waited beneath a shimshapa tree in the Ashoka grove. Hanuman watched from its branches.'),
  S6: _t('Every Diwali, millions of diyas are lit to remember Rama, Sita and Lakshmana coming home.'),
  L1: _t('Rama\'s Manava astra blew the demon Maricha a hundred yojanas into the sea. He survived... and returned as the golden deer!'),
  L2: _t('Guha, king of the Nishada people, was Rama\'s dear friend. He ferried them across the Ganga.'),
  L3: _t('The Lakshmana Rekha comes from later tellings. Valmiki\'s Ramayana does not describe a drawn line.'),
  L4: _t('Kabandha was a cursed celestial with no head and giant arms. Once freed, he told Rama to seek out Sugriva.'),
  L5: _t('Lakshmana defeated Indrajit - "conqueror of Indra" - with the Aindrastra, the weapon of Indra himself.'),
  L6: _t('Lakshmana\'s wife Urmila waited 14 years in Ayodhya. Folk tradition says she slept so he could stay awake guarding Rama.'),
  L7: _t('Queen Tara of Kishkindha was famed for her wisdom. Her gentle words calmed Lakshmana\'s anger.'),
  H1: _t('Hanuman is the son of Anjana and Kesari, and the spiritual son of Vayu, the Wind god.'),
  H2: _t('During the leap, the mountain Mainaka rose from the sea to offer Hanuman a rest. He touched it politely and flew on.'),
  H3: _t('Hanuman shrank to the size of a cat to search Lanka by moonlight.'),
  H4: _t('In the Ashoka grove, Hanuman defeated Ravana\'s young son, Prince Akshaya Kumara.'),
  H5: _t('Hanuman let Indrajit\'s weapon bind him on purpose - so he could face Ravana in his own court.'),
  H6: _t('In Valmiki, Hanuman fetches the herb mountain twice. The "before sunrise" deadline comes from later tellings.'),
  H7: _t('At the coronation, Sita gave Hanuman her own pearl necklace.'),
};

/* ---------- chapters ---------- */
const CH = {
  /* ===== RAMA ===== */
  R1: { hero: 'rama', title: _t('The Forest of Tataka'), kanda: 'bala', engine: 'archery', cfg: { mode: 'tataka' }, bg: 'darkwood', music: 'battle',
    tip: _t('Tataka hurls boulders at the ashram. Shoot down her boulders and strike her until she falls. Headshots count double!'),
    intro: [
      P('court', _t('Ayodhya. King Dasharatha has four sons: Rama, Lakshmana, Bharata and Shatrughna. One day the fierce Sage Vishwamitra arrives at court.'), [['dasharatha', 420, 'talk', 1], ['vishwamitra', 860, 'bless', -1]]),
      P('court', _t('"Give me Rama, O King. Rakshasas defile my yagna, and only he can protect it." With a heavy heart, the king agrees.'), [['vishwamitra', 380, 'talk', 1], ['rama', 760, 'namaste', -1], ['lakshmana', 900, 'namaste', -1]]),
      P('darkwood', _t('On the way, the path leads through a dark forest ruled by Tataka, a giant who has turned the land into a wasteland. "Strike, Rama," says the sage.'), [['vishwamitra', 260, 'point', 1], ['rama', 470, 'hold', 1], ['tataka', 1000, 'idle', -1, { s: 1.05 }]]),
    ],
    win: _t('Tataka falls, and the forest breathes again. Pleased, Vishwamitra teaches Rama the celestial weapons, the divine astras.') },
  R2: { hero: 'rama', title: _t('The Bow of Shiva'), kanda: 'bala', engine: 'trial', cfg: {}, bg: 'court', music: 'court',
    tip: _t('Lift the mighty bow, bend it in rhythm, then draw it until it breaks.'),
    intro: [
      P('court', _t('Mithila. King Janaka found baby Sita in a furrow of the earth. He has vowed: whoever can string the great bow of Lord Shiva shall marry her.'), [['dasharatha', 380, 'talk', 1, { look: 'janaka' }], ['sita', 820, 'namaste', -1]], [['shivabow', 640, 640, .7]]),
      P('court', _t('Kings and princes have tried. None could even lift it. Now Sage Vishwamitra nods to the young prince of Ayodhya.'), [['vishwamitra', 300, 'point', 1], ['rama', 560, 'namaste', 1], ['sita', 980, 'namaste', -1]], [['shivabow', 760, 650, .55]]),
    ],
    win: _t('CRACK! The bow snaps like thunder. Sita steps forward and places the garland of victory around Rama\'s neck.') },
  R3: { hero: 'rama', title: _t('The Promise of a King'), kanda: 'ayodhya', engine: 'dialogue', cfg: { tree: 'exile' }, bg: 'court', music: 'sad',
    tip: _t('Choose as Rama would. Each choice of dharma earns a lotus.'),
    intro: [
      P('ayodhya', _t('Years later, Ayodhya rejoices: Rama will be crowned crown prince tomorrow. But Queen Kaikeyi\'s maid Manthara poisons her mind with fear.'), [['kaikeyi', 520, 'idle', 1], ['trijata', 760, 'talk', -1, { look: 'manthara' }]]),
      P('court', _t('Kaikeyi reminds the king of two boons he once promised her after she saved his life in battle.'), [['kaikeyi', 440, 'point', 1], ['dasharatha', 820, 'grieve', -1, { mood: 'sad' }]]),
    ],
    win: _t('Rama leaves Ayodhya with Sita and Lakshmana. Soon after, King Dasharatha dies of grief. Bharata refuses the throne and rules with Rama\'s sandals upon it.') },
  R4: { hero: 'rama', title: _t('The Golden Deer'), kanda: 'aranya', engine: 'archery', cfg: { mode: 'deer' }, bg: 'forest', music: 'quest',
    tip: _t('The magical deer vanishes and reappears. Hit it 3 times before your 12 arrows run out.'),
    intro: [
      P('forest', _t('Thirteen years pass in the forest. At Panchavati, Ravana\'s sister Shurpanakha is rebuffed, and swears revenge. Ravana, king of Lanka, makes a plan.'), [['shurpanakha', 480, 'point', 1], ['rama', 760, 'hold', -1], ['sita', 900, 'idle', -1]]),
      P('forest', _t('The rakshasa Maricha takes the form of a dazzling golden deer. "Rama, please catch it for me," Sita asks. Rama leaves Lakshmana on guard.'), [['sita', 420, 'point', 1], ['rama', 600, 'hold', 1]], [['deer', 980, 600, 1.1]]),
    ],
    win: _t('The deer falls and becomes Maricha, who cries out in Rama\'s voice: "Ha Sita! Ha Lakshmana!" Rama runs back... and finds the hut empty.') },
  R5: { hero: 'rama', title: _t('Ram Setu'), kanda: 'yuddha', engine: 'bridge', cfg: { stones: 14 }, bg: 'ocean', music: 'quest',
    tip: _t('Stones marked with Rama\'s name float. Drop each swinging stone so it lands on the end of the bridge.'),
    intro: [
      P('ocean', _t('Hanuman returns with Sita\'s jewel. The vanara army marches south to the ocean. Ravana\'s brother Vibhishana leaves Lanka and takes refuge with Rama.'), [['rama', 420, 'hold', 1], ['vibhishana', 720, 'namaste', -1], ['hanuman', 880, 'idle', -1]]),
      P('ocean', _t('The Ocean God rises: "The vanara Nala can build a bridge, and I will hold every stone afloat." Stones carved with Rama\'s name begin to float.'), [['rama', 480, 'bless', 1], ['vanara', 760, 'carry', -1, { s: .9 }]], [['stone', 900, 560, 1]]),
    ],
    win: _t('In five days the bridge reaches Lanka. The army of vanaras crosses the ocean, roaring "Jai Shri Ram!"') },
  R6: { hero: 'rama', title: _t('Rama and Ravana'), kanda: 'yuddha', engine: 'archery', cfg: { mode: 'ravana' }, bg: 'battle', music: 'battle',
    tip: _t('Strike the heads. They regrow! When the Brahmastra is ready, draw fully and aim for the heart.'),
    intro: [
      P('battle', _t('The war rages. Kumbhakarna and Indrajit have fallen. At last Ravana himself rides out on his chariot, ten heads blazing with fury.'), [['rama', 360, 'hold', 1], ['ravana', 920, 'hold', -1]]),
      P('battle', _t('Indra sends his charioteer Matali to Rama. Sage Agastya teaches him the Aditya Hridayam hymn to the Sun. The final battle begins.'), [['rama', 420, 'namaste', 1], ['lakshmana', 260, 'hold', 1], ['ravana', 940, 'hold', -1]]),
    ],
    win: _t('The Brahmastra strikes true. Ravana falls, and the gods shower flowers from the sky. Dharma has won.') },
  R7: { hero: 'rama', title: _t('Return to Ayodhya'), kanda: 'yuddha', engine: 'diya', cfg: {}, bg: 'ayodhya_night', music: 'joy',
    tip: _t('Light every diya before the night wind blows them out. Ayodhya welcomes its king!'),
    intro: [
      P('lanka', _t('Vibhishana is crowned king of Lanka. Sita is reunited with Rama, and the flying chariot Pushpaka carries them home.'), [['rama', 520, 'namaste', 1], ['sita', 700, 'namaste', -1]], [['pushpaka', 640, 300, .9]]),
      P('ayodhya_night', _t('Fourteen years are complete. Bharata waits at the city gate. The people of Ayodhya light rows of lamps to welcome Rama home.'), [['bharata', 640, 'namaste', 1]], [['diyas', 640, 640, 1]]),
    ],
    win: _t('Ayodhya glows like the stars. Rama is crowned, and Rama Rajya, an age of justice and peace, begins.') },

  R8: { hero: 'rama', title: _t('Shabari\'s Welcome'), kanda: 'aranya', engine: 'catch', cfg: { mode: 'berries' }, bg: 'forest', music: 'calm',
    tip: _t('Help old Shabari gather sweet forest fruits for her guests. Avoid stones and thorns!'),
    intro: [
      P('forest', _t('By Pampa lake lives Shabari, an old disciple of Sage Matanga. For years she has swept the path and gathered fruit every day, waiting for Rama.'), [['shabari', 640, 'namaste', 1]]),
      P('forest', _t('At last Rama and Lakshmana arrive. Shabari\'s eyes fill with tears. "Today my life is complete." Help her gather the sweetest fruits.'), [['shabari', 420, 'bless', 1], ['rama', 760, 'namaste', -1], ['lakshmana', 900, 'namaste', -1]]),
    ],
    win: _t('Rama ate Shabari\'s fruits with joy, honouring her devotion above all riches. Then she showed him the way to Sugriva at Rishyamukha.') },
  R9: { hero: 'rama', title: _t('Friendship at Kishkindha'), kanda: 'kishkindha', engine: 'dialogue', cfg: { tree: 'sugriva' }, bg: 'kishkindha', music: 'calm',
    tip: _t('Choose as Rama would. Friendship, patience and dharma each earn a lotus.'),
    intro: [P('kishkindha', _t('Hanuman carries the two princes up Rishyamukha hill to meet Sugriva, the exiled vanara prince.'), [['hanuman', 420, 'hold', 1], ['rama', 720, 'namaste', -1], ['lakshmana', 860, 'hold', -1]])],
    win: _t('Rama helped Sugriva win back Kishkindha, and the vanara king promised his armies to find Sita.') },
  R10: { hero: 'rama', title: _t('Vibhishana\'s Refuge'), kanda: 'yuddha', engine: 'dialogue', cfg: { tree: 'refuge' }, bg: 'ocean', music: 'calm',
    tip: _t('An enemy\'s brother asks for shelter. Choose as Rama would.'),
    intro: [
      P('ocean', _t('The vanara army camps on the southern shore. Across the endless ocean lies golden Lanka.'), [['rama', 480, 'idle', 1], ['sugriva', 760, 'idle', -1]]),
      P('ocean', _t('In Lanka, Vibhishana begs Ravana to return Sita. Ravana throws him out. Vibhishana flies across the sea to Rama\'s camp.'), [['vibhishana', 640, 'namaste', 1]]),
    ],
    win: _t('With Vibhishana\'s counsel, Rama learned the secrets of Lanka. Now the ocean itself must be crossed...') },

  /* ===== SITA ===== */
  S1: { hero: 'sita', title: _t('The Varmala'), kanda: 'bala', engine: 'catch', cfg: { mode: 'garland' }, bg: 'court', music: 'court',
    tip: _t('Catch flowers to weave the wedding garland. Avoid the thorns!'),
    intro: [
      P('court', _t('Mithila. King Janaka found a baby girl in the earth while ploughing, and named her Sita. Now she has grown, wise and graceful.'), [['janaka', 470, 'bless', 1], ['sita', 780, 'namaste', -1]]),
      P('court', _t('The prince from Ayodhya has broken Shiva\'s mighty bow. It is time for Sita to weave the varmala, the garland of her choice.'), [['rama', 420, 'victory', 1], ['sita', 820, 'idle', -1]], [['brokenbow', 620, 660, .75]]),
    ],
    win: _t('Sita garlands Rama. All four brothers of Ayodhya marry the princesses of Mithila in a grand celebration.') },
  S2: { hero: 'sita', title: _t('With Rama, Always'), kanda: 'ayodhya', engine: 'dialogue', cfg: { tree: 'together' }, bg: 'ayodhya_eve', music: 'sad',
    tip: _t('Choose as Sita would. Each choice of courage and dharma earns a lotus.'),
    intro: [P('ayodhya_eve', _t('The coronation becomes an exile. Rama comes to tell Sita he must leave for fourteen years.'), [['rama', 480, 'talk', 1], ['sita', 780, 'idle', -1, { mood: 'sad' }]])],
    win: _t('Sita lived the forest years as a queen of the forest, beside Rama, loved by sages, deer and birds alike.') },
  S3: { hero: 'sita', title: _t('Panchavati Garden'), kanda: 'aranya', engine: 'catch', cfg: { mode: 'forest' }, bg: 'forest', music: 'calm',
    tip: _t('Gather fruits and flowers for the ashram. Avoid snakes and stones.'),
    intro: [P('forest', _t('By the Godavari river, Lakshmana builds a leaf hut at Panchavati. These are peaceful days, among blossoms and birdsong.'), [['rama', 380, 'idle', 1], ['sita', 560, 'idle', 1], ['lakshmana', 880, 'hold', -1]])],
    win: _t('A golden glimmer flashes between the trees. "Rama, look! A deer made of gold!"') },
  S4: { hero: 'sita', title: _t('Trail of Jewels'), kanda: 'aranya', engine: 'drop', cfg: {}, bg: 'sky', music: 'quest',
    tip: _t('Drop your jewels to the vanaras on the hills below, so Rama can follow the trail.'),
    intro: [
      P('forest', _t('Disguised as a holy man, Ravana comes to the hut while the brothers are away, and carries Sita off in his flying chariot.'), [['ravana', 640, 'hold', -1, { look: 'disguise' }]], [['hut', 900, 600, 1]]),
      P('sky', _t('Old Jatayu, king of vultures and friend of Dasharatha, battles Ravana bravely but falls. Sita does not despair; she makes a plan.'), [], [['pushpaka', 860, 250, .75], ['jatayu', 470, 300, 1.3]]),
    ],
    win: _t('On Rishyamukha hill, five vanaras gather the bundle of jewels. One of them is named Hanuman.') },
  S5: { hero: 'sita', title: _t('Ashoka Vatika'), kanda: 'sundara', engine: 'dialogue', cfg: { tree: 'vatika' }, bg: 'vatika', music: 'night',
    tip: _t('Even in captivity, Sita\'s spirit is unbreakable. Choose as Sita would.'),
    intro: [P('vatika', _t('In Lanka, Sita is kept in the Ashoka grove, guarded by rakshasis. She refuses to enter Ravana\'s palace, and waits for Rama.'), [['sita', 640, 'sit', 1, { mood: 'sad' }], ['trijata', 900, 'idle', -1]])],
    win: _t('Hanuman flies back across the ocean with the chudamani. Sita\'s hope is now a flame that cannot die.') },
  S6: { hero: 'sita', title: _t('The Festival of Lights'), kanda: 'yuddha', engine: 'diya', cfg: {}, bg: 'ayodhya_night', music: 'joy',
    tip: _t('Light every diya before the night wind blows them out.'),
    intro: [P('ayodhya_night', _t('The war is won. Sita, Rama and Lakshmana fly home in the Pushpaka. All of Ayodhya waits with lamps in hand.'), [['sita', 560, 'namaste', 1], ['rama', 720, 'namaste', -1]], [['pushpaka', 640, 250, .7]])],
    win: _t('Ayodhya glows with a million diyas. Sita is crowned queen beside Rama.') },

  /* ===== LAKSHMANA ===== */
  L7: { hero: 'lakshmana', title: _t('The Forgotten Promise'), kanda: 'kishkindha', engine: 'dialogue', cfg: { tree: 'promise' }, bg: 'kishkindha', music: 'quest',
    tip: _t('Lakshmana\'s anger is mighty. Choose as he would: firm, but fair.'),
    intro: [P('kishkindha', _t('Sugriva is king again in Kishkindha. But the rainy season has come and gone, and no search party has left.'), [['rama', 460, 'idle', 1, { mood: 'sad' }], ['lakshmana', 760, 'hold', -1]])],
    win: _t('Vanaras set out in all four directions. To the south went Angada, Jambavan and Hanuman, carrying Rama\'s ring.') },
  L1: { hero: 'lakshmana', title: _t('Guardian of the Yagna'), kanda: 'bala', engine: 'archery', cfg: { mode: 'yagna' }, bg: 'ashram', music: 'battle',
    tip: _t('Rakshasas fly over the sacred fire. Shoot them and their falling filth before the yagna is defiled.'),
    intro: [
      P('ashram', _t('Siddhashrama. Sage Vishwamitra begins a six-day yagna in silence. Rama and young Lakshmana guard it day and night.'), [['vishwamitra', 640, 'sit', 1], ['lakshmana', 340, 'hold', 1], ['rama', 940, 'hold', -1]], [['yagna', 800, 640, 1]]),
      P('ashram', _t('On the sixth day the sky darkens. The rakshasas Maricha and Subahu swoop down to throw filth into the sacred fire!'), [['lakshmana', 360, 'hold', 1], ['rakshasa', 860, 'fly', -1, { y: 320 }]], [['yagna', 720, 640, 1]]),
    ],
    win: _t('The yagna is complete. Vishwamitra blesses both brothers and leads them on to Mithila.') },
  L2: { hero: 'lakshmana', title: _t('The Brother\'s Shadow'), kanda: 'ayodhya', engine: 'dialogue', cfg: { tree: 'shadow' }, bg: 'ayodhya_eve', music: 'sad',
    tip: _t('Lakshmana\'s devotion is legendary. Choose as he would.'),
    intro: [P('ayodhya_eve', _t('Rama must go into exile. Lakshmana has already made up his mind.'), [['lakshmana', 480, 'hold', 1], ['rama', 760, 'talk', -1]])],
    win: _t('For fourteen years, Lakshmana guarded Rama and Sita, and the old tellings say he did not sleep at all.') },
  L3: { hero: 'lakshmana', title: _t('The Protective Line'), kanda: 'aranya', engine: 'trace', cfg: {}, bg: 'dusk', music: 'night',
    tip: _t('Trace the glowing circle around the hut. Stay on the path!'),
    intro: [
      P('dusk', _t('A cry echoes from the forest: "Ha Lakshmana!" It sounds like Rama. Lakshmana knows it is a trick, but Sita, terrified for Rama, begs him to go.'), [['sita', 480, 'point', 1, { mood: 'sad' }], ['lakshmana', 760, 'talk', -1]], [['hut', 260, 600, 1]]),
      P('dusk', _t('Before leaving, Lakshmana draws a protective line around the hut. (This line, the Lakshmana Rekha, comes from later retellings of the epic.)'), [['lakshmana', 640, 'point', 1]], [['hut', 900, 600, 1]]),
    ],
    win: _t('The line glows with power. Lakshmana runs into the dark forest to find his brother.') },
  L4: { hero: 'lakshmana', title: _t('Arms of Kabandha'), kanda: 'aranya', engine: 'brawl', cfg: { mode: 'kabandha' }, bg: 'darkwood', music: 'battle',
    tip: _t('Kabandha\'s giant arms reach out to grab you. Dodge, then slash the arms!'),
    intro: [
      P('forest', _t('Sita is gone. The brothers find the dying Jatayu, who tells them a rakshasa flew south with her. They search in grief.'), [['rama', 480, 'grieve', 1], ['lakshmana', 640, 'grieve', 1]], [['jatayu', 860, 590, .9, { down: 1 }]]),
      P('darkwood', _t('Deep in the forest, a headless giant with a mouth in his belly and arms miles long seizes them both!'), [['lakshmana', 380, 'hurt', 1], ['rama', 220, 'hold', 1]], [['kabandha', 900, 610, .8]]),
    ],
    win: _t('Freed from his curse, Kabandha becomes a celestial being. "Go to Shabari, then to Sugriva on Rishyamukha. He will help you find Sita."') },
  L5: { hero: 'lakshmana', title: _t('Duel with Indrajit'), kanda: 'yuddha', engine: 'archery', cfg: { mode: 'indrajit' }, bg: 'battle', music: 'battle',
    tip: _t('Indrajit hides in the clouds and appears for a moment. Shoot him 6 times and destroy his serpent arrows.'),
    intro: [
      P('battle', _t('Healed by the Sanjeevani herb, Lakshmana rises. Vibhishana reveals that Indrajit is performing a secret yagna at Nikumbhila to become invincible.'), [['vibhishana', 460, 'talk', 1], ['lakshmana', 720, 'hold', -1]]),
      P('battle', _t('Lakshmana stops the yagna. The sorcerer prince vanishes into the clouds, and the deadliest duel of the war begins.'), [['lakshmana', 360, 'bow', 1], ['indrajit', 940, 'hold', -1, { y: 380 }]]),
    ],
    win: _t('Lakshmana\'s arrow, empowered in Rama\'s name, strikes true. Indrajit, the conqueror of Indra, falls.') },
  L6: { hero: 'lakshmana', title: _t('The Festival of Lights'), kanda: 'yuddha', engine: 'diya', cfg: {}, bg: 'ayodhya_night', music: 'joy',
    tip: _t('Light every diya before the night wind blows them out.'),
    intro: [P('ayodhya_night', _t('Home at last. Lakshmana sees his wife Urmila again, who waited fourteen years for him.'), [['lakshmana', 560, 'namaste', 1], ['kausalya', 760, 'bless', -1, { look: 'urmila' }]])],
    win: _t('The brothers are together again in Ayodhya, and the city shines with diyas.') },

  /* ===== HANUMAN ===== */
  H1: { hero: 'hanuman', title: _t('Meeting Shri Rama'), kanda: 'kishkindha', engine: 'dialogue', cfg: { tree: 'meeting' }, bg: 'kishkindha', music: 'quest',
    tip: _t('Hanuman is wise, humble and gentle of speech. Choose as he would.'),
    intro: [
      P('kishkindha', _t('Hanuman, son of Vayu the Wind God, is minister to Sugriva, the vanara prince who has been driven out by his brother Vali.'), [['hanuman', 520, 'hold', 1], ['sugriva', 760, 'talk', -1]]),
      P('kishkindha', _t('From the top of Rishyamukha mountain, they see two armed princes walking through the forest below.'), [['sugriva', 420, 'point', 1], ['hanuman', 600, 'idle', 1]]),
    ],
    win: _t('Rama and Sugriva become friends before a sacred fire. Rama defeats Vali, and Sugriva sends search parties in every direction.') },
  H2: { hero: 'hanuman', title: _t('The Great Leap'), kanda: 'sundara', engine: 'flight', cfg: { mode: 'leap', len: 9000 }, bg: 'ocean', music: 'quest',
    tip: _t('Fly to Lanka! Move up and down. Hold to SHRINK and slip through Surasa\'s mouth. Avoid Simhika\'s pull.'),
    intro: [
      P('ocean', _t('The search party reaches the southern ocean. Jambavan reminds Hanuman of the powers he had forgotten since childhood. Hanuman grows to the size of a mountain!'), [['hanuman', 520, 'victory', 1, { s: 1.6 }], ['vanara', 860, 'point', -1, { look: 'jambavan' }]]),
      P('ocean', _t('With a roar of "Jai Shri Ram", he leaps from Mount Mahendra, toward Lanka, a hundred yojanas across the sea.'), [['hanuman', 640, 'fly', 1, { y: 360 }]]),
    ],
    win: _t('Hanuman lands softly on Mount Lamba. Before him gleams Lanka, a city of gold.') },
  H3: { hero: 'hanuman', title: _t('Searching Lanka'), kanda: 'sundara', engine: 'stealth', cfg: {}, bg: 'lanka', music: 'night',
    tip: _t('Shrink to the size of a cat and sneak across Lanka. Hide in the shadows when the guards\' lanterns turn.'),
    intro: [P('lanka', _t('Night. Hanuman becomes as small as a cat to search the palaces of Lanka. He must find Sita without being seen.'), [['hanuman', 640, 'idle', 1, { s: .6 }]])],
    win: _t('In a grove of Ashoka trees, under a shimshapa tree, he sees a lady in a faded yellow garment, repeating Rama\'s name. Sita!') },
  H4: { hero: 'hanuman', title: _t('Ashoka Vatika Battle'), kanda: 'sundara', engine: 'brawl', cfg: { mode: 'vatika' }, bg: 'vatika', music: 'battle',
    tip: _t('Ravana\'s guards attack! Swing your gada, defeat the waves and Prince Akshaya.'),
    intro: [P('vatika', _t('Hanuman has found Sita and given her Rama\'s ring. Now he wants Ravana to know the power of Rama\'s messenger.'), [['hanuman', 640, 'hold', 1]])],
    win: _t('Prince Akshaya falls. Indrajit binds Hanuman with the Brahmastra, and Hanuman lets himself be taken to Ravana\'s court.') },
  H5: { hero: 'hanuman', title: _t('Lanka Dahan'), kanda: 'sundara', engine: 'runner', cfg: { len: 7000 }, bg: 'lanka', music: 'battle',
    tip: _t('They set your tail on fire! Leap across the rooftops of Lanka. Jump over gaps and guards.'),
    intro: [P('lanka', _t('In court, Hanuman warns Ravana to return Sita. Ravana orders his tail set on fire. That was his mistake.'), [['hanuman', 520, 'hold', 1], ['ravana', 820, 'point', -1]], [['fire', 450, 590, .8]])],
    win: _t('Golden Lanka burns, but not Ashoka Vatika. Hanuman cools his tail in the ocean, and flies back with Sita\'s jewel.') },
  H6: { hero: 'hanuman', title: _t('The Sanjeevani Mountain'), kanda: 'yuddha', engine: 'flight', cfg: { mode: 'sanjeevani', len: 8000 }, bg: 'himalaya', music: 'quest',
    tip: _t('Carry the mountain to Lanka before sunrise. Fly through the stars, avoid the storm clouds.'),
    intro: [
      P('battle', _t('In the battle, Lakshmana is struck down and lies unconscious. The healer Sushena says: "Only the Sanjeevani herb from the Himalayas can save him, before sunrise."'), [['lakshmana', 640, 'sit', 1, { mood: 'sad' }], ['rama', 820, 'grieve', -1]]),
      P('himalaya', _t('Hanuman flies north. Unable to tell which herb is the one, he lifts the whole mountain on his palm!'), [['hanuman', 640, 'victory', 1, { weapon: null }]], [['mountain', 648, 262, .9]]),
    ],
    win: _t('The herbs work. Lakshmana opens his eyes. Rama embraces Hanuman: "You are as dear to me as my brother Bharata."') },
  H7: { hero: 'hanuman', title: _t('The Festival of Lights'), kanda: 'yuddha', engine: 'diya', cfg: {}, bg: 'ayodhya_night', music: 'joy',
    tip: _t('Light every diya before the night wind blows them out.'),
    intro: [P('ayodhya_night', _t('Hanuman flies ahead to Ayodhya to tell Bharata that Rama is coming home.'), [['hanuman', 520, 'namaste', 1], ['bharata', 760, 'namaste', -1]])],
    win: _t('At the coronation, Sita gives Hanuman a pearl necklace. He asks only one gift: to live as long as Rama\'s story is told.') },
};

/* ---------- ending ---------- */
const ENDING = [
  P('ayodhya_night', _t('Rama is crowned King of Ayodhya, with Sita beside him. Lakshmana, Bharata and Shatrughna stand close, and Hanuman kneels at their feet.'), [['lakshmana', 300, 'hold', 1], ['rama', 560, 'bless', 1], ['sita', 720, 'namaste', -1], ['hanuman', 950, 'kneel', -1]], [['diyas', 640, 650, 1]]),
  P('ayodhya', _t('Under Rama Rajya, it is said, no one went hungry, no one lived in fear, and the rains came on time.'), [['rama', 560, 'bless', 1], ['sita', 720, 'namaste', -1]]),
  P('ashram', _t('Years later, the poet-sage Valmiki composed this story in 24,000 verses: the Adi Kavya, the very first poem, sung by Rama\'s sons Lava and Kusha.'), [['valmiki', 640, 'sit', 1]]),
];
const SPECIAL_LOOKS = {
  janaka: { name: _t('King Janaka'), skin: '#e8b48a', dhoti: '#f3e7c6', sash: '#1f7a46', crown: 'tall', hair: '#b8b0a8', beard: '#d8d0c8', mustache: '#d8d0c8', long: 1 },
  manthara: { name: _t('Manthara'), skin: '#c99a7a', female: 1, saree: '#6a5a3a', blouse: '#4a3a2a', border: '#a8904a', hair: '#8a8078' },
  disguise: { name: _t('Ravana (disguised)'), skin: '#a07a5a', dhoti: '#e8781e', sash: '#f2a040', sage: 1, hair: '#2a1a0a', beard: '#2a1a0a', mustache: '#2a1a0a', long: 1 },
  urmila: { name: _t('Urmila'), skin: '#f2c6a0', female: 1, saree: '#e8701e', blouse: '#f6c12e', border: '#ffd76a', hair: '#140a06', crown: 'small' },
  guha: { name: _t('Guha, King of the Boatmen'), skin: '#8a5a3a', dhoti: '#3a6a8a', sash: '#e8c070', hair: '#120a06', mustache: '#120a06', crown: 'small' },
  jambavan: { name: _t('Jambavan'), skin: '#3a2a22', face: '#8a6a5a', dhoti: '#5a3a1a', monkey: 1, beard: '#e8e2da' },
};
Object.assign(LOOK, SPECIAL_LOOKS);
