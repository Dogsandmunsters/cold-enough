/* Things noticed. [title, up to thirty-odd words] */
const NOTES = {
  alone: ['Nothing else', 'There were hundreds of billions of galaxies. They are all still out there, going away faster than their light can come back. This one is the universe now.'],
  swarm: ['Bees round a hive', 'Speed the recording up enough and a galaxy has no shape, only traffic. The stars that keep still are being kept still.'],
  red: ['Small fires', 'The smaller the star, the longer it burns. A star a tenth the mass of the Sun lasts six hundred times as long.'],
  near: ['Nearly in tune', 'Planets drag each other into simple rhythms: 8 to 5, 5 to 3, 3 to 2. TRAPPIST-1 has seven that do it. Close, but never exact.'],
  blue: ['Rust-coloured, so blue', 'This is a negative. Teal dots are red stars, and the few rust ones are blue: old red dwarfs, brightening before the end.'],
  ember: ['Embers', 'White dwarfs only cool. In the first 13.8 billion years there was not time for a single one of them to go dark. There has been now.'],
  pair: ['Falling together', 'Two dead stars in orbit lose energy to ripples in space, circle faster, and sing a rising note. LISA was designed to hear them.'],
  pulsar: ['A stopped clock', 'In 1967 the first of these was logged as LGM-1, for Little Green Men. It was only a dead star, turning.'],
  hole: ['The warmest dark thing', 'Black holes used to be the coldest things there were. Then the sky cooled past them, about 580 billion years ago, and they began, very slowly, to evaporate.'],
  watch: ['Somebody was here', 'One probe, two copies, four copies. It takes a few million years to reach every star, and then there is nothing to do but watch.'],
  copy: ['Miscopied', 'Every copy of a copy picks up mistakes. That is how anyone can tell which manuscript, or which animal, came from which.'],
  view: ['Constellations', 'No two stars in the Plough are neighbours. It is only a plough from here. So a constellation tells you where somebody was standing.']
};
Object.assign(NOTES, {
  fog: ['The fog lifts', 'At 380,000 years everything was as hot and bright as a dull star. Then it cooled enough for atoms, and light could travel. We can still see that wall.'],
  warm: ['A warm day', 'Fifteen million years in, the whole sky was at room temperature. Anywhere there was a puddle, it was a mild puddle. Avi Loeb thinks life might have started then.'],
  first: ['Lights on', 'The first stars were enormous and lasted a few million years. Nearly everything heavier than lithium was cooked in them or in their descendants.'],
  you: ['About now', 'This is roughly when the sentence was written. One thin moment, with both the evidence of the beginning and somebody to look at it.'],
  crash: ['Andromeda arrives', 'Two spiral galaxies pass through each other and settle into one ball. Hardly any stars touch. There is too much room.'],
  last: ['The last neighbour', 'After about 150 billion years no other galaxy can be seen at all. An astronomer born then would conclude, quite reasonably, that the universe is one galaxy and stands still.'],
  dark: ['Lights out', 'A hundred trillion years: the last ordinary star goes out. The age of stars is the first instant of the story, seen from far enough off.'],
  platinum: ['Which clock?', 'Uranium stops being useful after some tens of billions of years; bismuth has barely started. Platinum-190 halves every 480 billion. You need a clock that is as slow as you are.']
});
Object.assign(NOTES, {
  demon: ['Maxwell and Landauer', 'Maxwell imagined the demon in 1867. It took until 1961 for Rolf Landauer to say what stops it: not the looking, not the door, but the forgetting.'],
  thermostat: ['Beliefs', 'In 1979 John McCarthy said a thermostat has three beliefs: it is too hot in here, it is too cold in here, and it is just right in here. People were quite cross.'],
  vesta: ['An asteroid with a name', '525 kilometres across, from between Mars and Jupiter. The Romans had a goddess called Vesta. She looked after the fire in the hearth.'],
  everyone: ['Cheap at the price', 'Paying in matter, at the temperature of your own sky, thinking every thought that 117 billion people ever had would cost about a tonne.'],
  dear: ['Out of reach', 'Seth Lloyd counted what the visible universe has room to remember: about 10^90 bits. In 2026 it would have cost 150 million galaxies to run it again.'],
  price: ['One asteroid', 'The two weights really do come out within a tenth of each other. Nobody arranged that. The universe is made of about 10^90 bits, and Vesta was just lying there.']
});
Object.assign(NOTES, {
  flat: ['Flatland is noisy', 'Drop a stone in a pond and the ripples never quite finish. In any even number of dimensions a sound leaves a tail behind it. In three, it passes and is gone.'],
  ehrenfest: ['No fourth-dimensional suns', 'Paul Ehrenfest noticed in 1917 that with four dimensions of space there are no stable orbits. No planets, and for the same reason, no atoms.']
});
Object.assign(NOTES, {
  float: ['Slow afternoon', 'With gravity a thousand times weaker still, falling off a washing line is a way of spending the morning. The bag still splits, eventually.'],
  insects: ['A pocket universe', 'With gravity this strong a sun is the size of a mountain range and burns out in ten thousand years or so. Martin Rees worked out that nothing much bigger than an insect could stand up.'],
  burnt: ['A strong grip', 'If two protons could hold on to each other by themselves, every hydrogen in the universe would have been used up in the first three minutes. No water, no slow suns.'],
  iron: ['The end of the line', 'Iron is the ash of everything. Nothing more can be got out of it, by joining or by splitting. A star that makes iron has about a day.']
});
Object.assign(NOTES, {
  smooth: ['Nothing happened', 'A perfectly smooth universe would have stayed that way: thin cold gas, evenly spread, for ever. Everything interesting is a flaw.'],
  web: ['The web', 'Gravity pulls ripples into sheets, sheets into threads and threads into knots. Real maps of the galaxies look just like this.'],
  rough: ['Down the drain', 'If the beginning had been ten or a hundred times rougher, whole clusters would have fallen into black holes before there was a star to orbit.'],
  inflate: ['Stretching', 'Alan Guth, 1979: if space blew up enormously in the first instant, any curve would be ironed flat, and nobody need have been careful.'],
  flatness: ['Steady hands', 'One second in, the speed of the expansion had to match its gravity to about one part in a million billion. Either somebody was very careful or something made it happen.'],
  edge: ['The edge', 'Nothing is ever seen to cross it. Things only get slower, redder and fainter, like somebody leaving a party who never quite gets to the door.'],
  hang: ['Exactly nowhere', 'About six million light years out, the pull of the galaxy and the push of space cancel. A star left there would hang. It would also be very lonely.'],
  loeb: ['Astronomy with stones', 'Avi Loeb suggested this in 2011. When every other galaxy has gone, stars flung out by the central black hole will be the only way left to find out that the universe is expanding.']
});
Object.assign(NOTES, {
  rhyme: ['A very old charm', 'John Aubrey wrote it down in 1687: children sang "Raine, raine, goe away, Come againe a Saterday" to charm the weather. It is one of the oldest rhymes there is.'],
  moved: ['Moving house', 'You can shift a planet. Send a big asteroid past it every few thousand years and each pass tugs it outward. Korycansky, Laughlin and Adams did the sums in 2001.'],
  blanket: ['Warm and comfortable', 'To drag a blanket into the sun you need to know about blankets, and the sun, and that later there will be a you, lying on it.'],
  dry: ['Mind the sea', 'The sea did not survive the third move. They apologised. There was no one awake to accept it.'],
  pets: ['Looked after', 'It could be argued that a well-cared-for cat enjoys the perfect existence.']
});
Object.assign(NOTES, {
  elsewhere: ['Other weathers', 'Ours is not the only setting that works. Fred Adams has found stars burning steadily in universes quite unlike this one. The target is smaller than the board, but it is not a bullseye.'],
  zoo: ['Factual and counterfactual', 'Martin Rees put it that way: the universe we have, and the ones we might have had. Perhaps they are all out there. Perhaps somebody just likes drawing.']
});
