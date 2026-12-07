// VIP Island: what it costs, and its rules.
export const VIP_PRICE = 3000, VIP_HOURS = 24, BAN_DAYS = 7, TREAT_PRICE = 400;
// id: which rule · t: the rule · w: what the guard says when it is broken
export const RULES = [
  { id: 'run', t: 'No running. Walk, please.', w: 'You ran.' },
  { id: 'lawn', t: 'Keep off the royal lawns. Stay on the marble paths.', w: 'You walked on the royal lawn.' },
  { id: 'power', t: 'No special powers.', w: 'You used a special power.' },
  { id: 'trick', t: 'No tricks. This is not a circus.', w: 'You did a trick.' },
  { id: 'dress', t: 'Dress well. Your leading pet must always wear something.', w: 'Your leading pet wore nothing at all.' },
  { id: 'pool', t: 'No swimming in the Diamond Pool.', w: 'You jumped into the Diamond Pool.' },
  { id: 'swan', t: 'Do not feed the royal swans. They have their own cook.', w: 'You fed the royal swans.' },
  { id: 'apple', t: 'Do not pick the golden apples.', w: 'You picked a golden apple.' },
  { id: 'statue', t: 'Do not touch the golden lion. Paws leave prints.', w: 'You touched the golden lion.' },
  { id: 'bell', t: 'Do not ring the Grand Bell. It wakes the whole palace.', w: 'You rang the Grand Bell.' },
  { id: 'throne', t: 'Do not sit on the throne.', w: 'You sat on the throne.' },
  { id: 'feast', t: 'Do not eat from the royal feast.', w: 'You ate from the royal feast.' },
  { id: 'gift', t: 'Do not open the royal presents.', w: 'You opened a royal present.' },
  { id: 'staff', t: 'Do not go through the staff door.', w: 'You went through the staff door.' },
  { id: 'guard', t: 'Do not wake the sleeping guard.', w: 'You woke the sleeping guard.' },
];
// things that are fun to do, and against the rules. They never say so: you have read the rules
export const TEMPT = {
  pool: ['The Diamond Pool', 'The water sparkles. It looks lovely and cool.', 'Jump in', 'Splash! The guards heard that.'],
  swan: ['The royal swans', 'They look at you. They look hungry.', 'Give them a snack', 'The swans honk with joy. Very loudly.'],
  apple: ['The golden apple tree', 'One of the golden apples hangs very low.', 'Pick it', 'Snap! The whole tree rings like a bell.'],
  statue: ['The golden lion', 'It is so shiny that you can see your own nose in it.', 'Touch it', 'There is a paw print on its nose now.'],
  bell: ['The Grand Bell', 'A long golden rope hangs right in front of you.', 'Pull the rope', 'BONG! Everyone on the island looks at you.'],
  throne: ['The throne', 'The softest seat in the world, and nobody is sitting in it.', 'Sit down', 'It is very comfortable. For about two seconds.'],
  feast: ['The royal feast', 'It smells wonderful. Nobody is looking.', 'Take a bite', 'Crunch. Somebody was looking.'],
  gift: ['The royal presents', 'A big pile of presents with golden bows.', 'Open one', 'An alarm was inside. It works.'],
  staff: ['A small door', 'A sign says STAFF ONLY. You can hear music behind it.', 'Go through', 'Behind it is the guards’ break room. It is full of guards.'],
  guard: ['The sleeping guard', 'Snore. Snore. Snore.', 'Say BOO', 'The guard is awake now, and not happy.'],
  power: ['Use a special power?', 'Your pet is full of energy.', 'Use it', 'The whole island saw that.'],
  trick: ['Do a trick?', 'Everybody here is watching.', 'Do it', 'Nobody claps.'],
};
