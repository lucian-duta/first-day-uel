// Everything students read in the tasks and questions, plus the scoring rules. Edit the words here.
// All people, files and attacks are made up. Run "npm test" after changing anything.

/* ========== 1. Password audit ========== */
export const ATTACKS = [
  { id: 'leaked', name: 'Leaked list', what: 'Passwords stolen in past hacks', miss: 'Not on the list. This exact password has not leaked before.' },
  { id: 'personal', name: 'Personal guesses', what: 'Pets, teams, names and years', miss: 'It tried everything public about this person. Nothing matched.' },
  { id: 'brute', name: 'Every combination', what: 'All passwords up to 6 characters', miss: 'It tried every password up to 6 characters. This one is longer.' },
  { id: 'strong', name: 'Sign off as strong', what: 'None of these would work', miss: "Don't sign this off yet. One of the attacks would get in." },
];
export const STAFF = [
  { name: 'Ruth Adeyemi', role: 'Reception', clue: 'Uses the same password on a shopping site that was hacked last year.', answer: 'leaked', pw: 'sunshine99', why: 'Ruth reused it, so one hacked shop gave away a university account.' },
  { name: 'Dan Reyes', role: 'Sports coach', clue: 'Posts publicly about Bella the dog, adopted in 2019.', answer: 'personal', pw: 'Bella2019!', why: 'A pet, a year and a symbol on the end. All of it was public.' },
  { name: 'Priya Nair', role: 'Finance', clue: 'Completely random, but only 6 characters long.', answer: 'brute', pw: 'x7$kQ2', why: 'Random is good, but 6 characters runs out of combinations in hours.' },
  { name: 'Tom Walsh', role: 'Library', clue: 'A very common word with swaps: @ for a, 0 for o.', answer: 'leaked', pw: 'P@ssw0rd1!', why: 'Thousands of people had the same idea, so it is on every leaked list.' },
  { name: 'Lin Chen', role: 'Research', clue: '20 random letters, numbers and symbols, kept in a password manager.', answer: 'strong', pw: '', why: 'Long, mixed, random and used once. None of the attacks would get in.' },
];
// What each attack tries, shown while it runs.
export const GUESSES = {
  leaked: ['123456', 'qwerty123', 'iloveyou', 'letmein', 'football1', 'Welcome1', 'abc123', 'princess', 'liverpool1', 'trustno1'],
  personal: ['Rocky2019', 'Hammers99', 'London2008!', 'Summer123', 'Docklands1', 'Arsenal2019#', 'Max2008', 'Coach123!'],
  brute: ['aB3$x9', 'k2#Lp0', 'Zz81!q', 'm4&Tr7', 'w9Q?e1', 'h5%Yu3', 'pP0*n6', 'c7@Vd2'],
};
export const RATE = 4e7, YEAR = 31557600, GOAL_YEARS = 1000, MAX_PARTS = 6; // RATE: guesses a second
// How many options an attacker has to try for each kind of part. Personal is tiny: they try those first.
const SIZE = { word: 7776, personal: 6, symbol: 30, number: 100 };
export const WORDS = ['Lantern', 'Harbour', 'Velvet', 'Cactus', 'Orbit', 'Trumpet', 'Walrus', 'Magnet', 'Puddle', 'Teapot'];
export const TILES = [...['Bella', '2019', 'Hammers', 'Dan', 'Reyes', 'Coach'].map(text => ({ text, kind: 'personal' })), { text: '47', kind: 'number' }, { text: '#', kind: 'symbol' }];
export const CHECKS = [
  ['Long', p => p.filter(x => x.kind === 'word').length >= 4], ['Number', p => p.some(x => x.kind === 'number')],
  ['Symbol', p => p.some(x => x.kind === 'symbol')], ['Not personal', p => p.length > 0 && !p.some(x => x.kind === 'personal')],
];
export const crackSeconds = parts => parts.length ? parts.reduce((n, p) => n * SIZE[p.kind], 1) / 2 / RATE : 0;
// The time on screen is the only thing that decides. The tiles are chosen so only a password that passes
// all four checks can reach the aim. The tests try every combination.
export const holds = parts => crackSeconds(parts) >= GOAL_YEARS * YEAR;
export function timeText(s) {
  if (s < 1) return 'under a second';
  for (const [max, div, name] of [[60, 1, 'second'], [3600, 60, 'minute'], [86400, 3600, 'hour'], [YEAR, 86400, 'day'], [Infinity, YEAR, 'year']]) {
    if (s < max) { let n = Math.max(1, Math.round(s / div)); if (n >= 1000) n = Number(n.toPrecision(2)); return `${n.toLocaleString('en-GB')} ${name}${n === 1 ? '' : 's'}`; }
  }
}
export function advice(parts) {
  const personal = parts.filter(p => p.kind === 'personal').map(p => p.text), has = k => parts.some(p => p.kind === k);
  if (personal.length) return `An attacker tries ${personal.join(' and ')} early on. Swap for something random.`;
  if (parts.filter(p => p.kind === 'word').length < 4) return 'Too short. More random words would slow the attacker down.';
  if (!has('number') && !has('symbol')) return 'Length helps, but letters alone are not enough. Mix in a number and a symbol.';
  return `So close. Add a ${has('number') ? 'symbol' : 'number'} to multiply the work again.`;
}

/* ========== 2. Account under attack ========== */
// Every password typed here is correct. fake: should it be blocked?
export const SIGNINS = [
  { name: 'Grace Kim', place: 'Glasgow', dev: 'Usual laptop', note: 'Told IT about a conference there this week', why: 'The place is unusual, but the laptop is right and the trip was expected.' },
  { name: 'Omar Haddad', place: 'London', dev: 'New phone', note: 'Set it up at the IT desk this morning', why: 'A new phone is worth checking, and IT can explain this one.' },
  { name: 'Ella Novak', place: 'London', dev: 'Usual phone', note: 'One wrong password, then the right one', why: 'One typo on your own phone is normal.' },
  { name: 'Jay Patel', place: 'Toronto', dev: 'New laptop', note: 'Signed in from London 20 minutes ago', fake: true, why: 'Nobody gets from London to Toronto in 20 minutes. This is called impossible travel.' },
  { name: 'Sam Okoro', place: 'London', dev: 'New phone', note: '61 wrong passwords, then the right one', fake: true, why: '61 wrong tries is a machine guessing, even though the city looks right.' },
  { name: 'Mia Evans', place: 'London', dev: 'New laptop', note: 'Clicked a "mailbox full" email an hour ago', fake: true, why: 'Mia probably typed that password into a fake page. Now somebody else is using it.' },
];
export const MFA_LOG = [
  { name: 'Grace Kim', dev: 'Usual laptop, Glasgow', note: 'Entered the number shown on the sign-in screen', why: 'Right number, usual laptop, and IT knew about the trip.' },
  { name: 'Tom Walsh', dev: 'New laptop, London', note: 'Tapped Approve after refusing 14 prompts', fake: true, why: 'Tom gave in to make the prompts stop. This is MFA fatigue.' },
  { name: 'Ella Novak', dev: 'Usual phone, London', note: 'Used a fingerprint', why: 'Usual phone and a fingerprint only Ella has.' },
  { name: 'Priya Nair', dev: 'New phone, London', note: 'Read the code out to a caller from "IT support"', fake: true, why: 'The caller was the attacker. Real IT never asks for a code.' },
];

/* ========== 3. Campus network ========== */
export const DEVICES = [
  { name: 'Library PC 14', short: 'Library PC', icon: 'laptop', bars: [2, 3, 2, 4, 3, 2, 3, 4, 2, 3, 3, 2], facts: [['Talking to', 'Moodle and the library catalogue'], ['Started by', 'A student, signed in at 12:20'], ['New programs', 'None']], wrong: 'Moodle and the catalogue are just what a library PC should be using.' },
  { name: 'Lecture theatre PC', short: 'Lecture PC', icon: 'laptop', bars: [1, 1, 9, 9, 10, 9, 10, 9, 10, 9, 9, 10], facts: [['Talking to', "UEL's own video server"], ['Started by', 'A lecturer, signed in at 12:30'], ['New programs', 'None']], wrong: "It's busy because a lecturer is streaming a video. Busy isn't the same as infected." },
  { name: 'Lab PC 7', short: 'Lab PC 7', icon: 'laptop', bars: [1, 1, 1, 5, 1, 5, 1, 5, 1, 5, 12, 12], facts: [['Talking to', 'An unknown address, every 60 seconds'], ['Also tried', '412 other UEL devices in 3 minutes'], ['New programs', 'invoice_viewer.exe, at 12:52']], infected: true },
  { name: 'Print server', short: 'Print server', icon: 'hard-drive', bars: [6, 7, 5, 8, 6, 7, 8, 6, 7, 5, 7, 6], facts: [['Talking to', '60 staff and library PCs'], ['Started by', 'Always on'], ['New programs', 'None']], wrong: 'Lots of PCs contact it because they are printing. Now nobody can print.' },
  { name: 'Student laptop on Wi-Fi', short: 'Student laptop', icon: 'wifi', bars: [1, 1, 1, 1, 8, 9, 9, 8, 2, 1, 1, 1], facts: [['Talking to', 'Microsoft, for a system update'], ['Started by', 'Its owner'], ['New programs', 'Windows update']], wrong: 'That was a normal system update. Updates are good news.' },
];
// good: should the firewall allow it? use: what happens if it is allowed. stop: what happens if it is blocked.
export const RULES = [
  { id: 'moodle', from: 'Student Wi-Fi', to: 'Moodle', good: true, use: 'A student opened their coursework.', stop: "Students can't reach their coursework." },
  { id: 'records', from: 'Student Wi-Fi', to: 'Student records', good: false, use: "An infected laptop reached every student's records.", stop: 'An infected laptop tried the records. Stopped.' },
  { id: 'registry', from: 'Registry staff', to: 'Student records', good: true, use: "Staff updated a student's address.", stop: "Registry staff can't do their jobs." },
  { id: 'finance', from: 'Student Wi-Fi', to: 'Finance', good: false, use: 'An infected laptop reached staff pay details.', stop: 'An infected laptop tried finance. Stopped.' },
  { id: 'research', from: 'Teaching labs', to: 'Research data', good: false, use: 'Malware on a lab PC copied unpublished research.', stop: 'Malware on a lab PC tried research. Stopped.' },
  { id: 'guest', from: 'Guest Wi-Fi', to: 'Staff systems', good: false, use: "A visitor's phone could see staff systems.", stop: "A visitor's phone tried staff systems. Stopped." },
];
export const allOpen = () => Object.fromEntries(RULES.map(r => [r.id, true]));
export const wrongRules = set => RULES.filter(r => set[r.id] !== r.good);

/* ========== 4. Data breach ========== */
// [square brackets] mark personal data. kinds: what each bracket is, in order. stamp: shown when the file is done.
export const DOCS = [
  { file: 'practice.txt', lines: ['Room is booked for:', '[Ana Silva]', 'Projector needed'], kinds: ['Name'], stamp: 'Personal data', end: 'A name points straight at a person, so it is personal data.' },
  { file: 'exam-results.csv', lines: ['Module: Networks', 'Pass mark: 40', '[Aisha Khan] got [72%]', 'ID number [u2600143]', 'Exam date: 12 May'], kinds: ['Name', 'Exam mark', 'ID number'], stamp: 'Personal data', end: "A name, an ID number and one person's mark. The pass mark and the date aren't about anybody in particular." },
  { file: 'cafe-menu.docx', lines: ['Jacket potato £4.20', 'Soup of the day £3', 'Open 8am to 4pm', 'Closed on Sundays'], kinds: [], stamp: 'No personal data', end: 'Nothing here is about a person. It was stolen, but nobody is at risk from it.' },
  { file: 'support-notes.docx', lines: ['Meeting room 3, 2pm', '[Leo Martins]', '[has epilepsy]', 'Call [07700 900123]', 'Bring exam timetable'], kinds: ['Name', 'Health', 'Phone number'], stamp: 'Special category', end: 'Health details are special category data. UK GDPR gives them extra protection, so this is the most serious file.' },
];
export const REPORT = [['what', 'What happened?'], ['who', 'Whose data is it?'], ['when', 'When did we find out?'], ['done', 'What have we done so far?']];
export const FACTS = [
  ['what', 'Files were copied from a staff account'], ['who', '2 students: exam mark, contact and health details'], ['when', 'Today at 15:00'], ['done', 'Locked the account and reset its password'],
  ['', 'It was probably Tom\'s fault', 'Stick to facts. Blame makes people hide mistakes next time.'], ['', "It's nothing to worry about", 'Health details were taken. Let the DPO judge the risk.'],
];

/* ========== Scored decisions: three for each incident ========== */
// [answer, why]. The right one ends in true. It should never be the longest, because that gives it away.
export const QUESTIONS = {
  passwords: [
    { q: "Tom's P@ssw0rd1! has a capital, a number and symbols. Why did it fall so fast?", a: [
      ['It is a common word with swaps attackers expect', 'Cracking tools try @ for a and 0 for o automatically. Symbols only help if they are unpredictable.', true],
      ['It has too many symbols, which makes it easier to spot', 'More symbols would not hurt. The problem is the pattern.'],
      ['It was typed on a library computer that other people use', 'Nothing here suggests that. It was on a leaked list.']] },
    { q: "Ruth's password was stolen from a shopping site. What would have kept the UEL account safe?", a: [
      ['Adding the shop name to the end of the same password', 'Attackers guess that pattern quickly once they have seen one.'],
      ['Using a different password for every account', 'Then a hacked shop only gives away the shop account. A password manager makes this easy.', true],
      ['Changing the shopping password as soon as it was hacked', 'That protects the shop account. The UEL one still has the stolen password.']] },
    { q: 'How should an organisation store passwords in case its database is stolen?', a: [
      ['Encrypted, with the key saved in the same database', 'Whoever steals the database gets the key too.'],
      ['As plain text in a file only the IT team can open', 'One stolen IT login would then reveal every password.'],
      ['As salted hashes made by a slow algorithm', "A hash can't be turned back into the password. The salt makes every account separate work, and slow means fewer guesses.", true]] },
  ],
  signins: [
    { q: "Your phone asks you to approve a sign-in you didn't start. What do you do?", a: [
      ['Approve it once so that the prompts stop coming', 'That lets the attacker straight in.'],
      ['Refuse it, change your password and tell IT', 'A prompt means somebody already has your password.', true],
      ['Refuse it and forget about it, since MFA did its job', 'MFA worked, but the attacker still has your password and will try again.']] },
    { q: 'Which of these is really two different factors?', a: [
      ['A password, then the name of your first school', 'Both are things you know, so one fake page can collect both.'],
      ['A PIN, then a longer password you have memorised', 'Both are things you know.'],
      ['A password, then a code from your phone', 'Something you know and something you have. Stealing one is not enough.', true]] },
    { q: 'Authenticator asks you to type the number shown on the sign-in screen. Why?', a: [
      ["You can't approve a sign-in you can't see", "If somebody else is signing in, you don't have the number. Never accept one from a caller.", true],
      ['It makes your password longer and harder to crack', "The number isn't part of your password."],
      ['It proves to Microsoft that you are not a robot', "That's a CAPTCHA. This checks you are at the screen that is signing in."]] },
  ],
  network: [
    { q: 'Lab PC 7 is quarantined, but a class starts in there in 10 minutes. What do you do?', a: [
      ['Wipe it and reinstall Windows before the class starts', 'Wiping it destroys the evidence of how the malware got in.'],
      ['Lend out a spare PC and leave this one alone', 'The class can go ahead, and the evidence is safe for the investigation.', true],
      ['Reconnect it for the class, then fix it tonight', 'One hour is plenty. It tried 412 devices in 3 minutes.']] },
    { q: 'Your firewall blocks student Wi-Fi from student records. What does that really protect against?', a: [
      ['Student laptops getting infected in the first place', "The firewall can't stop that. Updates and antivirus help there."],
      ['Staff choosing weak passwords', "Different problem. That's what the password audit was for."],
      ["One infected laptop reaching everyone's data", 'This is segmentation: trouble in one zone stays there.', true]] },
    { q: 'A Wi-Fi network called "eduroam-FREE" appears in the café. What is the biggest warning sign?', a: [
      ['It opens a web page asking for your UEL password', 'The page could belong to anyone, and they would get your login.', true],
      ['Its signal is much stronger than the normal network', 'A strong signal only means it is close. Real ones can be strong too.'],
      ['It is slower than the normal one', 'Busy networks are often slow. Speed tells you nothing about who runs it.']] },
  ],
  breach: [
    { q: 'You find a USB stick in the library labelled "Staff records". What do you do?', a: [
      ['Plug it into a library PC to find out whose it is', 'It could carry malware, and you would be opening private records. IT can check it safely.'],
      ['Hand it to IT and report it to the DPO', "Losing personal data is a breach, even by accident. The DPO needs to know straight away.", true],
      ['Leave it there in case its owner comes back for it', 'Anybody could pick it up and read the records.']] },
    { q: 'A breach puts people at risk. How long does the organisation have to tell the regulator (the ICO)?', a: [
      ['As long as it needs to finish the investigation', 'Investigations can take months. You report first and add details later.'],
      ['72 hours from finding out', "That's why staff must tell the DPO immediately. The clock is already running.", true],
      ['30 days from when the breach happened', 'It is much shorter, and it starts when you find out.']] },
    { q: 'Which habit would have left less for the attacker to steal?', a: [
      ['Giving files names that are harder to guess', 'The attacker copied the whole folder, whatever the names were.'],
      ['Keeping backup copies on several staff laptops', 'Backups matter, but extra copies on laptops are more places to steal from.'],
      ['Deleting records once they are not needed', "Nobody can steal what you don't keep. UK GDPR calls this storage limitation.", true]] },
  ],
};
export const EACH = 20; // points for each right decision
