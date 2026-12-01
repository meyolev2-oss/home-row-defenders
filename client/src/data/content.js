export var WORDS = (
  'a ad add ads aha alas all ash ask asks dad dads dash fad fads fall falls flag flags flash flask flasks gad gag gas gash glad glass had hall halls hag hags half has hash jag jags kasha lad lads lag lags lash lass sad sag sags salad sash shad shall slag slags slash ' +
  'the of and to in is it you that he was for on are with as his they be at one have this from or had by hot but some what there we can out other were all your when up use word how said an each she which do their time if will way about many then them would write like so these her long make thing see him two has look more day could go come did my sound no most number who over know water than call first people may down side been now find any new work part take get place made live where after back little only round man year came show every good me give our under name very through just form much great think say help low line before turn cause same mean move right boy old too does tell sentence set three want air well also play small end put home read hand port large spell add even land here must big high such follow act why ask men change went light kind off need house picture try us again animal point mother world near build self earth father head stand own page should country found answer school grow study still learn plant cover food sun four between state keep eye never last let thought city tree cross farm hard start might story saw far sea draw left late run while press close night real life few north open seem together next white children begin got walk example ease paper group always music those both mark often letter until mile river car feet care second book carry took science eat room friend began idea fish mountain stop once base hear horse cut sure watch color face wood main enough plain girl usual young ready above ever red list though feel talk bird soon body dog family direct leave song measure door product black short class wind question happen complete ship area half rock order fire south problem piece told knew pass since top whole king space heard best hour better true during hundred five remember step early hold west ground interest reach fast sing listen six table travel less morning ten simple several toward war lay against pattern slow center love person money serve appear road map rain rule pull cold notice voice unit power town fine certain fly fall lead cry dark machine note wait plan figure star box field rest correct able pound done beauty drive stood contain front teach week final gave green oh quick develop ocean warm free minute strong special mind behind clear tail produce fact street inch nothing course stay wheel full force blue object decide surface deep moon island foot system busy test record boat common gold possible plane dry wonder laugh thousand ago ran check game shape hot miss brought heat snow tire bring yes distant fill east paint language among quiet pretty purple report project quite pipe wrote write right fight sight thirty forty jump quick lazy brown zebra fix mix six vex wax box zoo zero zone puzzle maybe buzz quiz joke judge jacket kitchen yellow window garden market monkey bridge'
)
  .split(' ')
  .filter(function (w, i, a) {
    return w && a.indexOf(w) === i;
  });

export var SENT = {
  low: [
    'the quick brown fox jumps over the lazy dog.',
    'we like to practice typing every day, and it gets easier.',
    'a small bird sat on the old wooden fence.',
    'please keep your fingers on the home row, and do not look down.',
    'the morning sun came up over the quiet hills.',
    'she bought bread, milk, and some sweet grapes.',
    'good habits take time, but they are worth it.',
    'slow and steady, then faster, then smooth.',
    'my brother likes to walk by the river after lunch.',
    'every long journey begins with a single step.',
    'the cat jumped up on the table and knocked over a cup.',
    'strong hands, calm mind, and patience will help you.',
    'rain fell softly on the roof all night long.',
    'we found a quiet cafe near the market, and sat there for hours.',
  ],
  num: [
    'there are 24 hours in a day and 7 days in a week.',
    'the train leaves at 6 45 and arrives at 9 30.',
    'she walked 12 miles in 3 days, and slept 8 hours each night.',
    'we need 4 chairs, 2 tables, and 10 plates.',
    'the year has 365 days, and a leap year has 366.',
    'room 507 is on the 5th floor, next to room 508.',
    'he scored 98 points in 14 games.',
    'call 555 0192 before 5 and ask for agent 47.',
    'a marathon is 26 miles, or about 42 km.',
    'i read 30 pages every day, so 210 pages a week.',
    'the box holds 150 cards, and each card has 9 lines.',
    'in 2026 there are 52 weeks and 12 months.',
  ],
  punct: [
    'Hello, World! How are you today?',
    "It's 7 o'clock, and the show starts at 8.",
    'She said, "Let\'s go to the lake."',
    "Wait: is Tom coming, or isn't he?",
    'Paris, Rome, and Berlin are big cities.',
    "I can't believe it's already Friday!",
    '"Why?" he asked. "Because I can," she said.',
    'On Monday, Anna bought 3 apples, 2 pears, and 1 melon.',
    "Don't forget: bring water, snacks, and a hat.",
    "What a great day! Let's celebrate.",
    'My name is Sam; I live in Tel Aviv.',
    'The answer is simple: practice every day.',
    "Is it 5 o'clock yet? Not quite!",
    'Kate, Omar, and Lina arrived at 9:30.',
  ],
};
export var CODE = {
  t1: [
    'x = [1, 2, 3];',
    'name = "Sam";',
    'def add(a, b): return a + b',
    'print("hello, world")',
    'total = price - discount + tax;',
    'my_list = ["a", "b", "c"]',
    'if (n == 0) { stop(); }',
    'user = {"id": 7, "ok": true}',
    'const max_size = 100 - 1;',
    'get_data(url, "json");',
    'else { count = count + 1; }',
    'items[0] = items[1] - 5;',
    'while (!done) { wait(); }',
    'dict["key"] = "value"',
  ],
  t2: [
    'for (let i = 0; i < n; i++) {',
    'if (a >= b && c <= d || !e) {',
    'const f = (x) => x * 2 + 1;',
    '#include <stdio.h>',
    'email = "user@example.com";',
    'price = qty * 9.99 + tax / 100;',
    'x = a ^ b & c | ~d;',
    'str = "line\\n";',
    'grep -i "todo" src/*.js | sort',
    '$total = $a % $b;',
    'color: #ff8800;',
    'git commit -m "fix: typo #42"',
    'echo "$HOME/projects" > ~/notes.txt',
    'const s = `${a} and ${b}`;',
    '@media (max-width: 600px) {',
    'arr.filter(v => v > 0).map(v => v * 2)',
  ],
};
