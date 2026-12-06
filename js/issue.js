// Content of Navon's English News, Hanukkah Edition (Issue 1),
// written by the students of Yitzhak Navon School.
// Original newspaper: https://harel-k.github.io/Navons-English-News/
//
// window.ISSUES is the list of issues, newest first. The front page shows the issue whose
// from..to period contains today's date (otherwise the newest one). To add a new issue,
// put a new object at the top of the list with its own id, dates, photos and articles.
window.ISSUES = [{
  id: 'hanukkah-01',
  name: "Navon's English News",
  school: 'Yitzhak Navon School',
  issue: 'Issue 1',
  edition: 'Hanukkah Edition',
  month: 'December 2026',
  from: '2026-11-15',
  to: '2027-01-15',
  holiday: { name: 'Hanukkah', firstNight: '2026-12-04', nights: 8 },
  lead: 'history',
  coverLine: 'Candlelight for the Festival of Lights',
  tagline: 'A little light. A lot to discover.',
  original: 'https://harel-k.github.io/Navons-English-News/?edition=hanukkah-01',
  pdf: 'https://harel-k.github.io/Navons-English-News/issues/hanukkah-01/Navons_English_News_Hanukkah.pdf',

  photos: {
    hanukkah:   { src: 'img/hanukkah.jpg',   alt: 'A lit hanukkiah with eight candles and the shamash, two sufganiyot and two dreidels', credit: 'YB13D / Wikimedia Commons / CC BY-SA 4.0', link: 'https://commons.wikimedia.org/wiki/File:Hanukkah_%D7%97%D7%92_%D7%97%D7%A0%D7%95%D7%9B%D7%94.jpg' },
    sufganiyah: { src: 'img/sufganiyah.jpg', alt: 'Sufganiyot: jelly doughnuts covered in powdered sugar', credit: 'Noam Furer / Wikimedia Commons / CC0', link: 'https://commons.wikimedia.org/wiki/File:Classic_Hanukkah_sufganiyot.JPG' },
    latke:      { src: 'img/latke.jpg',      alt: 'Latkes frying in a pan', credit: 'Jonathunder / Wikimedia Commons / CC BY-SA 3.0', link: 'https://commons.wikimedia.org/wiki/File:LatkeFry.JPG' },
    dreidel:    { src: 'img/dreidel.jpg',    alt: 'Colourful dreidels', credit: 'Adiel lo / Wikimedia Commons / CC BY-SA 3.0', link: 'https://commons.wikimedia.org/wiki/File:Colorful_dreidels2.JPG' },
    gorilla:    { src: 'img/gorilla.jpg',    alt: 'A big silverback gorilla standing on the grass', credit: 'Brocken Inaglory / Wikimedia Commons / CC BY-SA 3.0', link: 'https://commons.wikimedia.org/wiki/File:Male_gorilla_in_SF_zoo.jpg' },
    anfield:    { src: 'img/anfield.jpg',    alt: 'Anfield, the football stadium of Liverpool', credit: 'Arne Müseler / Wikimedia Commons / CC BY-SA 3.0 DE', link: 'https://commons.wikimedia.org/wiki/File:Liverpool_anfield_road_stadium.jpg' },
    piggybank:  { src: 'img/piggybank.jpg',  alt: 'A piggy bank for saving money', credit: 'GeorgHH / Wikimedia Commons / Public domain', link: 'https://commons.wikimedia.org/wiki/File:Sparschwein_Haspa02.jpg' },
    football:   { src: 'img/football.jpg',   alt: 'A football', credit: 'OhanaUnited / Wikimedia Commons / CC BY-SA 4.0', link: 'https://commons.wikimedia.org/wiki/File:Adidas_Trionda_ball.jpg' }
  },

  team: {
    leads: [
      { name: 'Harel Katz', role: 'Editor' },
      { name: 'Ella Ben-Baruch', role: 'Project Lead' }
    ],
    group: ['Daniel Fyne', 'Harel Blandi', 'Noa Batomiashvili', 'Daniel Meirovich', 'Meshi Rachamim', 'Liad Raichman',
      'Ben Malchi', 'Dorkas Divo', 'Ilay Dahan', 'Yahav Peretz', 'Amit Kochero', 'Tamar Ugalev', 'Roy Sabag', 'Adi Shubish']
  },

  articles: [
    {
      id: 'editors-note', page: 3, emoji: '✉️', color: 'gold', kicker: "Editor's Note",
      title: 'Dear Readers,', subtitle: 'Welcome to the new edition of our school newspaper!',
      author: 'The School Newspaper Editor', image: 'dreidel',
      blocks: [
        { p: 'In this edition, we have prepared a wide variety of interesting articles, exciting topics, and fun activities for you to enjoy. You can read about the world of music, money and finance, the new computers that have arrived at our school, and many other fascinating topics!' },
        { p: 'You will also discover why we decided to create a school newspaper in the first place, read about the power of friendship, and learn how important it is to support and help one another.' },
        { p: "But that's not all! We have also prepared challenging quizzes, word searches, and fun games to test your knowledge and put your thinking skills to the test." },
        { h: 'Our goal' },
        { p: 'Our goal is to create a newspaper that brings students together, inspires curiosity, shares ideas, and gives everyone something interesting to read and enjoy.' },
        { q: 'So, sit back, explore the newspaper, and enjoy every moment!' },
        { p: 'And of course, Hanukkah is just around the corner! We would like to wish you all a wonderful holiday filled with light, happiness, and special moments.' },
        { p: 'Happy Reading and Happy Hanukkah! Yours, The School Newspaper Editor' },
        { widget: 'contents' }
      ],
      desk: [],
      quiz: [
        { q: 'What is the goal of the newspaper?', a: ['To bring students together and share ideas', 'To sell sufganiyot', 'To give homework'], ok: 0 },
        { q: 'What else did the team prepare for you?', a: ['A football match', 'Quizzes, word searches and fun games', 'A school trip'], ok: 1 }
      ]
    },
    {
      id: 'team', page: 2, emoji: '👥', color: 'blue', kicker: 'The People Behind the Newspaper',
      title: 'Meet the Team', subtitle: 'Created together by our school newspaper group',
      author: 'Harel Katz | Ella Ben-Baruch', image: null,
      blocks: [
        { widget: 'team' },
        { q: 'Every member is part of the story.' }
      ],
      desk: [], quiz: []
    },
    {
      id: 'noa', page: 4, emoji: '📰', color: 'teal', kicker: 'Our School, Our Voices',
      title: 'Why We Wanted to Start a Newspaper', author: 'Noa Batomiashvili', image: null, hero: 'newsroom',
      blocks: [
        { p: 'I want to tell you about an amazing idea I have: to start our own school newspaper!' },
        { p: "You might be asking yourself: why do we even need a newspaper? After all, we have WhatsApp, and we have teachers who tell us everything. So a newspaper is something completely different, something special, something that is just ours, the children's. Listen to why it's so worthwhile:" },
        { card: { icon: '📢', h: "So that everyone knows what's going on", p: [
          "Have you ever missed a party? Or didn't know there was a competition? Or did a child from the second grade win a prize and no one knew?",
          "This won't happen in a newspaper! Everything that happens at school will be written in the newspaper: trips, parties, competitions, birthdays, plays, and anything interesting. That way, no one will miss anything, and everyone will feel part of what's happening. Not just those who happened to hear in the hallway, but everyone!" ] } },
        { card: { icon: '🗣️', h: 'To give everyone a voice', p: [
          'Not all children like to speak in front of the whole class. Some children are shy, some children are ashamed to raise their hand, and some children simply find it easier to write than to speak.',
          "The newspaper is their place! Every child can write whatever they want: a story, a poem, a joke, a recommendation for a book they liked, a recommendation for a funny movie, or even a letter to someone. In the newspaper, everyone's voice is heard, even the quietest children." ] } },
        { card: { icon: '🌟', h: 'To discover talents', p: [
          'Do you know how many talents there are in our school? A lot!',
          'Some children can write amazingly, some children can draw like real artists, some children can take beautiful pictures, some children can interview people and ask smart questions, and some children can design and arrange things that will look beautiful.',
          'In the newspaper, everyone finds their role. No one is left out. Everyone can be part of something big!' ] } },
        { widget: 'talents' },
        { q: 'A newspaper is the heart of the school.' },
        { card: { icon: '🤝', h: 'To connect everyone', p: [
          "There are many classes in our school. First grade doesn't know sixth grade, and third grade doesn't know who's in fourth grade.",
          'The newspaper connects everyone! Kids from different grades will work together, get to know each other, help each other, and become friends. The newspaper makes the school feel not like a building with many classrooms, but like one big, warm family.' ] } },
        { card: { icon: '🎉', h: 'To have fun', p: [
          "Let's face it: writing a newspaper is just fun! Making up jokes, drawing comics, thinking up riddles, interviewing the principal and asking her funny questions. It's like a game, only in the end it turns into something real that everyone reads." ] } },
        { card: { icon: '📚', h: 'To learn new things', p: [
          "When you write a newspaper, you learn a lot without even noticing. You learn to write better, you learn to look for information, you learn to ask questions, you learn to work in a team, and you learn to be responsible, because you have to submit on time. It's like a lesson, only much more fun!" ] } },
        { card: { icon: '💝', h: 'So that we have a souvenir', p: [
          'Think about how much fun it will be in a few years to open the old newspaper and remember: "Wow, look what I wrote in third grade! What a funny picture I drew!" The newspaper stays with us; it is a souvenir for life.' ] } },
        { h: 'In conclusion' },
        { p: 'A newspaper is not just pages with words. A newspaper is the heart of the school. It is the place where everyone is heard, everyone is seen, and everyone feels like they belong.' },
        { p: "So what do you say? Let's start a newspaper together! Let's write, draw, take pictures, be interviewed, and laugh, and make our school the happiest, most connected, and most special place in the world!" }
      ],
      desk: ['competition', 'recommendation', 'talents', 'interview', 'design', 'connect', 'responsible', 'submit', 'souvenir', 'belong', 'community', 'teamwork'],
      quiz: [
        { q: 'Why do some children like writing more than speaking in class?', a: ['They are shy and find it easier to write', 'They do not like school', 'They have no pencils'], ok: 0 },
        { q: 'What does Noa call the newspaper?', a: ['A boring lesson', 'The heart of the school', 'A WhatsApp group'], ok: 1 },
        { q: 'Why do you learn to be responsible?', a: ['Because you draw comics', 'Because you interview the principal', 'Because you have to submit on time'], ok: 2 }
      ]
    },
    {
      id: 'history', page: 6, emoji: '🕎', color: 'purple', kicker: 'History & Traditions',
      title: 'Hanukkah History', author: 'Liad Raichman and Amit Kochero', image: 'hanukkah',
      caption: 'A hanukkiah during the eight-night Festival of Lights.',
      blocks: [
        { p: 'Hanukkah is a Jewish holiday celebrated for eight nights. It is also known as the Festival of Lights. The holiday celebrates faith, freedom, hope, and an important miracle in Jewish history.' },
        { h: 'The Story of the Miracle' },
        { p: 'More than 2,000 years ago, a group of Jewish fighters called the Maccabees fought for their religious freedom. After winning, they returned to the Holy Temple in Jerusalem. They found only enough oil to light the menorah for one day, but miraculously, the oil lasted for eight days!' },
        { h: 'Celebrating Hanukkah' },
        { p: 'One of the main traditions is lighting the Hanukkiah, a special candle holder with nine branches. Each night, another candle is lit. Families also sing songs, exchange gifts, and play with a spinning top called a dreidel.' },
        { widget: 'hanukkiah' },
        { p: 'Two popular Hanukkah foods are sufganiyot (jelly doughnuts) and latkes (potato pancakes). Both are fried in oil to remember the miracle.' },
        { gallery: [['sufganiyah', 'Sufganiyot', 'סופגניות'], ['latke', 'Latkes', 'לביבות'], ['dreidel', 'Dreidels', 'סביבונים']] },
        { widget: 'dreidel' },
        { h: 'A Little Light' },
        { p: 'Hanukkah is a holiday about courage, miracles, and hope. It brings families together and reminds everyone that even a little light can brighten the darkness.' },
        { q: 'Even a little light can brighten the darkness.' }
      ],
      desk: ['celebrated', 'faith', 'freedom', 'miracle', 'religious', 'traditions', 'branches', 'exchange', 'spinning top', 'courage', 'brighten', 'darkness'],
      quiz: [
        { q: 'For how many nights do we celebrate Hanukkah?', a: ['Seven', 'Eight', 'Nine'], ok: 1 },
        { q: 'How many branches does the Hanukkiah have?', a: ['Nine', 'Eight', 'Two'], ok: 0 },
        { q: 'Who were the Maccabees?', a: ['A football team', 'A group of Jewish fighters', 'A family of bakers'], ok: 1 },
        { q: 'What are sufganiyot?', a: ['Potato pancakes', 'Spinning tops', 'Jelly doughnuts'], ok: 2 }
      ]
    },
    {
      id: 'money', page: 7, emoji: '💰', color: 'green', kicker: 'Ideas & Opinions',
      title: 'Can Money Buy Happiness?', author: 'Ilay Dahan', image: 'piggybank',
      caption: 'Money can provide comfort and security. What else makes a happy life?',
      blocks: [
        { q: 'Money can make life easier, but can it make us happy?' },
        { h: 'What Money Can Do' },
        { p: "On the one hand, money can reduce stress and provide security. It helps people pay for food, housing, education, and healthcare. When people don't have to worry about basic needs, they often feel happier and more relaxed." },
        { h: 'What Money Cannot Buy' },
        { p: 'On the other hand, money cannot buy everything. It cannot buy true friendship, love, good health, or meaningful relationships. Some rich people may still feel lonely or unhappy, even if they have everything they want.' },
        { widget: 'moneysort' },
        { h: 'My Opinion' },
        { p: 'In my opinion, money can make life easier, but it cannot guarantee happiness. True happiness comes from the people we love, the experiences we share, and the little things that make us smile. At the end of the day, money is important, but it is not the key to a happy life.' },
        { widget: 'poll-money' }
      ],
      desk: ['reduce', 'stress', 'security', 'housing', 'education', 'healthcare', 'friendship', 'meaningful', 'relationships', 'lonely', 'guarantee', 'experiences'],
      quiz: [
        { q: 'What CAN money do, says the writer?', a: ['Reduce stress and provide security', 'Buy true friendship', 'Buy good health'], ok: 0 },
        { q: 'Which of these can money NOT buy?', a: ['Food', 'Housing', 'Love'], ok: 2 },
        { q: 'Where does true happiness come from?', a: ['From a big bank account', 'From the people we love and the experiences we share', 'From expensive toys'], ok: 1 }
      ]
    },
    {
      id: 'gaming', page: 8, emoji: '⚽', color: 'orange', kicker: 'Sports & Gaming',
      title: 'EA SPORTS FC 27', author: 'Yahav Peretz', image: 'anfield',
      caption: 'Anfield, Liverpool: a real football stadium.',
      blocks: [
        { p: 'EA SPORTS FC 27 is a football video game for football fans around the world. Released on 25 September 2026, the game brings a football experience with gameplay updates and a range of features.' },
        { p: 'EA SPORTS FC games allow players to control their favourite football teams and players. You can compete against friends, play online against people from different countries, and build your own dream team.' },
        { h: 'Gameplay and Graphics' },
        { p: 'One of the most exciting things about football games is their gameplay and graphics. Players look for realistic movements, better animations, smarter goalkeepers, and more exciting matches.' },
        { p: 'EA highlights changes to corners, attacking awareness, and defending in FC 27. Players can decide for themselves how these updates affect their matches.' },
        { p: 'The stadiums, football players, and crowds help create a realistic atmosphere, making players feel like they are watching a real football match.' },
        { h: 'Game Modes' },
        { p: 'FC 27 includes several popular game modes. Tap a card to read about it:' },
        { modes: [
          ['🌟', 'Ultimate Team', 'Build your dream team with football players from around the world.'],
          ['👔', 'Career Mode', 'Become a football manager or control a player and develop their career.'],
          ['🌍', 'Online Seasons', 'Play against other players from around the world.'],
          ['⚡', 'Kick-Off', 'Play quick matches with your favourite teams.'],
          ['🤝', 'Clubs', 'Create a player and play together with friends online. This mode is available on selected platforms.*']
        ] },
        { h: 'Football Teams and Players' },
        { p: 'Fans enjoy playing with some of the biggest football clubs in the world, such as Real Madrid, Barcelona, Manchester City, and Liverpool.' },
        { p: 'They also want to play with famous football stars and discover young talents who could become the next big names in football.' },
        { widget: 'penalty' },
        { h: 'Why Are Fans Excited?' },
        { p: 'EA SPORTS FC 27 combines football, competition, and entertainment. Players can enjoy exciting matches, score amazing goals, win trophies, and compete with friends.' },
        { h: 'Conclusion' },
        { p: 'In conclusion, EA SPORTS FC 27 offers a football video game experience for both new players and experienced fans. With gameplay updates, realistic football experiences, and different game modes, it gives football fans several ways to enjoy the sport on screen.' },
        { note: '*Clubs availability varies by platform. Source: EA SPORTS FC 27 launch announcement, 25 September 2026.' }
      ],
      desk: ['competition', 'experience', 'gameplay', 'compete', 'awareness', 'realistic', 'animations', 'entertainment', 'develop', 'talents', 'trophies', 'experienced'],
      quiz: [
        { q: 'When was EA SPORTS FC 27 released?', a: ['25 September 2026', '1 January 2020', 'On Hanukkah'], ok: 0 },
        { q: 'In which game mode can you become a football manager?', a: ['Kick-Off', 'Career Mode', 'Clubs'], ok: 1 },
        { q: 'What helps create a realistic atmosphere?', a: ['The stadiums, players and crowds', 'The loading screen', 'The music menu'], ok: 0 }
      ]
    },
    {
      id: 'gorilla', page: 9, emoji: '🦍', color: 'red', kicker: 'The Big Debate',
      title: '100 Men vs. 1 Gorilla', subtitle: 'Who Would Win?', author: 'Roy Sabag and Harel Blandi', image: 'gorilla',
      caption: "A silverback gorilla. The debate below is hypothetical and expresses the writer's opinion.",
      blocks: [
        { q: 'Strength versus numbers: which side would you choose?' },
        { widget: 'vote-gorilla' },
        { p: 'The debate about 100 men fighting one silverback gorilla has become a popular internet argument. Although it sounds ridiculous, it raises an interesting question: can numbers overcome incredible strength?' },
        { h: 'Strength vs. Numbers' },
        { p: 'An adult male silverback gorilla can weigh around 140-200 kg and has enormous muscles, powerful jaws, and incredible upper-body strength. In a one-on-one fight, an average man would have almost no chance against a gorilla.' },
        { p: "However, 100 men would have a massive numerical advantage. Even though none could match the gorilla's strength individually, their combined size and weight would make a huge difference. Humans can also communicate and cooperate, giving them another advantage." },
        { widget: 'scale' },
        { h: 'The Challenge of Cooperation' },
        { p: 'Of course, the gorilla would be extremely dangerous, and many people could be seriously injured. Fear and panic would also make cooperation difficult.' },
        { h: 'So, Who Wins?' },
        { p: 'In a hypothetical fight with no weapons and nowhere to escape, I would bet on the 100 men. The gorilla is much stronger than any individual human, but even its incredible strength has limits.' },
        { q: 'Final verdict: 100 men win!' }
      ],
      desk: ['debate', 'ridiculous', 'overcome', 'strength', 'enormous', 'advantage', 'individually', 'cooperate', 'injured', 'hypothetical', 'escape', 'verdict'],
      quiz: [
        { q: 'How much can an adult male silverback gorilla weigh?', a: ['About 20-40 kg', 'About 140-200 kg', 'About 2,000 kg'], ok: 1 },
        { q: 'What would make cooperation difficult?', a: ['Fear and panic', 'Good teamwork', 'Sunny weather'], ok: 0 },
        { q: "What is the writers' final verdict?", a: ['The gorilla wins', "It's a tie", '100 men win'], ok: 2 }
      ]
    },
    {
      id: 'word-search', page: 10, emoji: '🔎', color: 'pink', kicker: 'Fun & Games',
      title: 'Word Search', subtitle: 'Can you find all six words?', author: 'Meshi Rachamim and Tamar Ugalev', image: null,
      blocks: [
        { p: 'Find the six words from the word bank. Drag your finger across the letters, or tap the first letter and then the last letter.' },
        { widget: 'wordsearch' }
      ],
      desk: ['special', 'excellent', 'evening', 'yizhak', 'about', 'girl'],
      quiz: []
    },
    {
      id: 'questionnaire', page: 11, emoji: '🍩', color: 'sky', kicker: 'Your Turn',
      title: 'Hanukkah Questionnaire', subtitle: 'Tell us what you think!', author: 'Harel Katz and Daniel Fyne', image: 'sufganiyah',
      blocks: [
        { p: 'Hanukkah is the Festival of Lights. For eight nights, families and friends light the menorah, sing songs, play dreidel, and enjoy delicious treats like sufganiyot. It is a time for bright lights, happy memories, and being together. Now it is your turn: share your favorites and let the fun begin!' },
        { widget: 'questionnaire' }
      ],
      desk: ['tradition', 'discover', 'celebration', 'invent', 'delicious', 'exciting', 'favorite', 'receive', 'memory', 'prefer', 'candle', 'unlimited', 'festival', 'describe', 'gathering', 'celebrate'],
      quiz: []
    }
  ],

  questionnaire: [
    { id: 'q1', q: 'Which flavor of sufganiyah (donut) do you love the most?', type: 'chips', options: ['🍓 Strawberry jam', '🍫 Chocolate', '🍮 Dulce de leche', '🍦 Vanilla cream', '💚 Pistachio', '🍯 Something else'] },
    { id: 'q2', q: 'What is your favorite Hanukkah tradition?', type: 'chips', options: ['🕯️ Lighting candles', '🎵 Singing songs', '🎁 Gifts', '🎲 Playing dreidel', '🍩 Eating sufganiyot'] },
    { id: 'q3', q: 'What is your favorite Hanukkah food?', type: 'chips', options: ['🍩 Sufganiyot', '🥔 Latkes', '🍫 Chocolate coins', '🍕 Something else'] },
    { id: 'q4', q: 'Do you prefer playing Dreidel or eating sufganiyot?', type: 'versus', options: ['🎲 Playing Dreidel', '🍩 Eating sufganiyot'] },
    { id: 'q5', q: 'What is your favorite Hanukkah song?', type: 'text', hint: 'Write the name of the song' },
    { id: 'q6', q: 'If you could invent a new sufganiyah flavor, what would it be?', type: 'flavor' },
    { id: 'q7', q: 'Where do you prefer celebrating Hanukkah: at home, with friends, or somewhere else?', type: 'chips', options: ['🏠 At home', '🧑‍🤝‍🧑 With friends', '🌍 Somewhere else'] },
    { id: 'q8', q: 'What is the best Hanukkah gift you have ever received?', type: 'text', hint: 'My best gift was...' },
    { id: 'q9', q: 'If you could add a new tradition to Hanukkah, what would it be?', type: 'text', hint: 'My new tradition...' },
    { id: 'q10', q: 'What is your favorite thing about celebrating Hanukkah?', type: 'text', hint: 'I love...' },
    { bonus: true, id: 'b1', q: 'Which night of Hanukkah is the most exciting for you? Why?', type: 'night' },
    { bonus: true, id: 'b2', q: 'If you could receive ANY gift for Hanukkah, what would it be?', type: 'text', hint: 'I would get...' },
    { bonus: true, id: 'b3', q: 'What would you do if you found a giant box full of sufganiyot?', type: 'text', hint: 'I would...' },
    { bonus: true, id: 'b4', q: 'Would you rather have eight days of presents or eight days of unlimited donuts?', type: 'versus', options: ['🎁 Eight days of presents', '🍩 Eight days of unlimited donuts'] },
    { bonus: true, id: 'b5', q: 'Describe Hanukkah in THREE words.', type: 'three' }
  ]
}];
