// Book 3 rules, condensed to what is needed in play. See book1-rules.js for the markup.
export default [
{ id: 'worlds', book: 3, page: 4, title: 'Worlds', sections: [
  { id: 'subsectors', title: 'Mapping a Subsector', page: 4, text: `
A subsector is a grid 8 hexes wide and 10 tall. One hex is **one parsec** (3.26 light years). Sixteen subsectors, four by four, make a sector.
!fig subsector-grid
For each hex:
1. **World.** Throw 1D. On **4+** a world is there. The referee may use DM +1 for crowded space or −1 for thin space.
2. **Starport.** Throw 2D.
3. **Naval base, scout base, gas giant.** Throw 2D for each.
4. Name the system. Mark travel zones and communication routes.
!chart system-contents
!chart starport-types
A starport is outside local law, but the world controls who goes in and out.` },
  { id: 'map-symbols', title: 'Map Symbols', page: 12, text: `
!fig hex-format
Write a world on one line in the subsector list: name, hex, profile, bases, classes, then R for a red zone or A for amber, and G for a gas giant.` },
  { id: 'gas-giants', title: 'Gas Giants', page: 5, text: `
A streamlined ship can skim free unrefined fuel from a gas giant. It takes about a week with travel. The skimming itself is 8 hours.` },
  { id: 'travel-zones', title: 'Travel Zones and Routes', page: 5, text: `
- **Amber.** Take care. The locals may distrust strangers, or politics may be in chaos.
- **Red.** Major danger, such as quarantine or war, or the world is off limits.

**Communication routes** are lines between worlds showing regular traffic. Leave some areas off the routes as backwaters to explore.` },
  { id: 'world-creation', title: 'Creating a World', page: 6, text: `
Make the main world of each system. Work down the list, since later throws use earlier results. Treat anything below 0 as 0.
1. **Starport** from the system contents table.
2. **Size:** 2D−2.
3. **Atmosphere:** 2D−7 + size. If size is 0, atmosphere is 0.
4. **Hydrographics:** 2D−7 + atmosphere, DM −4 if atmosphere is 0, 1 or A+. If size is 0, hydrographics are 0.
5. **Population:** 2D−2.
6. **Government:** 2D−7 + population.
7. **Law level:** 2D−7 + government.
8. **Tech level:** 1D + the DMs below.
!chart tech-dms
Write the profile in that order, with a dash before the tech level. Regina is **A788899-A**. Digits from 10 up are letters: A is 10, B is 11, and so on, leaving out I and O.

The dice are a prompt. If a result looks odd, invent the reason for it, or change it.` },
  { id: 'world-tables', title: 'Reading a World Profile', page: 10, text: `
!chart world-size
!chart atmosphere
!chart hydrographics
!chart population
!chart government
!chart law-level
Law level is also a throw to avoid trouble. Local law officers stop or harass you if you throw **less than the law level** on 2D.` },
  { id: 'world-classes', title: 'World Classifications', page: 16, text: `
!chart trade-class-list
Unusual worlds are worth adding by hand, such as a rosette of planets sharing one orbit, a ringworld or a sphere built around a star.` },
  { id: 'tech-levels', title: 'Tech Levels', page: 14, text: `
Tech level shows what a world can make and repair for itself. Better goods may be imported. Locals are rarely armed beyond their own tech level, though police and soldiers may be.
!chart tech-weapons
!chart tech-transport` },
]},
{ id: 'equipment', book: 3, page: 17, title: 'Equipment', sections: [
  { id: 'personal-gear', title: 'Personal Equipment', page: 17, text: `
Numbers and letters in brackets are atmosphere digits.
!chart personal-equipment
!chart personal-devices` },
  { id: 'vision-tools', title: 'Vision Aids and Tools', page: 18, text: `
!chart vision-aids
!chart tools` },
  { id: 'shelter-food', title: 'Shelter and Food', page: 19, text: `
!chart shelters
!chart living-costs` },
  { id: 'vehicle-rules', title: 'Vehicles', page: 20, text: `
!art vehicles
!chart vehicles
- **Ground vehicles.** Each day, breakdown on **11+**. In rough country, trouble with terrain on **11+**. Off the road a ground car makes 10 kph and an ATV 20 kph.
- **Aircraft.** Malfunction on **11+**, DM +1 for each missed maintenance. Winged craft and hovercraft need atmosphere 4+.
- **Air/raft and GCarrier.** Can reach orbit in as many hours as the world’s size digit. Passengers need vacc suits. The GCarrier is armored and enclosed.
- **Speeder.** Reaches orbit within an hour.
- **ATV.** Pressurized. Seats 16, or living space for 8. May be tracked or wheeled, and has a turret mount.
- **Submersible.** 40 kph under water, 20 on the surface.
- **Animals.** One of up to 400 kg fits a low berth.
- **Traffic police.** Throw the law level or more to avoid a ticket or arrest.` },
]},
{ id: 'encounters', book: 3, page: 24, title: 'Meeting People', sections: [
  { id: 'random-people', title: 'Random Persons', page: 24, text: `
Throw 1D once a day. On **5+** there is an encounter. Throw two dice, reading the first as tens and the second as ones.
The whole group has the same Strength, Dexterity and Endurance, 2D each. Throw a [reaction](#/rules/encounters/reaction-rules), then see whether it comes to a fight. The losers may be looted.
!chart random-persons
!chart additional-weapons` },
  { id: 'patron-rules', title: 'Patrons', page: 25, text: `
A patron offers a job. Spend a week looking and throw **5+** on 1D to meet one. Throw two dice on the table: the first gives the row, the second the column.
!chart patrons
The patron throws a reaction. On **7+** they offer the job. Rumor means no patron, but a lead worth following.

The patron pays reasonable expenses and keeps the item they are after. Other goods found usually belong to the adventurers.` },
  { id: 'reaction-rules', title: 'Reactions', page: 27, text: `
When you meet someone new, throw 2D.
!chart reactions
One throw covers the whole group. In deals, admin or bribery skill is a DM. Hirelings throw again when treated badly or given dangerous work.

**Hiring.** Say who you need and where you look, by advertising, hiring halls or bars. The referee makes the people who turn up.` },
]},
{ id: 'animals', book: 3, page: 28, title: 'Animals', sections: [
  { id: 'animal-meet', title: 'Meeting Animals', page: 31, text: `
Throw 1D twice a day while travelling, once on the move and once in camp. On **5+** there is an encounter. Throw on the table for the terrain.
1. Check surprise and range as for [combat](#/rules/combat/surprise).
2. Look up what the animal does. It throws the number after **A** or more to attack, and the number after **F** or more to flee. Herbivores check F first, all others A first.
3. **A0** and **F0** are special cases. See the kinds of animal below.
4. **S** is speed, as a multiple of normal movement. S0 does not move.` },
  { id: 'animal-fights', title: 'Fighting Animals', page: 31, text: `
- **Hits** are two numbers. At the first the animal is unconscious. At the total of both it is dead. At twice the total nothing useful is left.
- **To hit** you, animals use the claws, teeth, horns, hooves, stinger and thrasher lines of the [weapons matrix](#/chart/weapons-matrix) and [range matrix](#/chart/range-matrix). “As pike” and the like use that weapon’s line.
- **Wounds.** Throw the weapon’s dice with the DM or multiple for the animal’s size, once, when you make the animal. It does that much on every hit, never less than 1.
- **DMs** after a weapon or armor, as in claws +1 or battle +4, apply to the throw to hit.
- **Meat.** On atmosphere 2 to 9, a non-poisonous animal is edible on **5+**, DM −3 on tainted worlds. 1D×5% of its weight is meat. A person eats 1 kg a day.
- **Guides** give DM +2 to encounter throws.` },
  { id: 'animal-kinds', title: 'Kinds of Animal', page: 36, text: `
**Herbivores** eat plants and mostly flee.
- **Filter.** Barely moves and sucks its surroundings through itself. If you are close it attacks on **6+**, and does 1D for each 50 kg it weighs. Escape on **7+**, losing 1 Endurance per try, DM +2 per helper. It can take in up to twice its weight.
- **Intermittent.** Eats now and then. Freezes or flees.
- **Grazer.** Eats all the time, often in herds. Flees by stampede.

**Omnivores** eat anything.
- **Gatherer.** Prefers plants. **Hunter.** Prefers meat. **Eater.** Eats all it finds, you included.

**Carnivores** eat meat.
- **Pouncer.** Attacks if it has surprise. Flees if you surprise it.
- **Chaser.** Runs prey down in packs. Attacks if it outnumbers you.
- **Trapper.** Waits in a trap. If you are surprised at close or short range you are caught on **5+**. Get free on **9+**, DM +1 per helper.
- **Siren.** As a trapper, with a lure. On **11+** the lure works on every kind of creature, people included.
- **Killer.** Attacks for the sake of it.

**Scavengers** take what others kill.
- **Hijacker.** Steals a kill by force. **Intimidator.** Scares others off a kill. **Carrion-eater.** Takes the dead. **Reducer.** Eats whatever is left, in tiny pieces.` },
  { id: 'animal-tables', title: 'Making an Animal Encounter Table', page: 28, text: `
Make one table for each terrain on a world. Use the 2D table for lands full of life, or the 1D table to work faster.
1. Take the kind for each line from the encounter columns. Line 10 is an event.
2. Throw 2D plus the terrain’s type DM for the type, and note the number met.
3. Throw 2D for an attribute: amphibian, flyer, swimmer or triphibian.
4. Throw 2D for size. DM the terrain’s size DM, the world’s size, and the attribute’s size DM. A flyer uses only its own size DM.
5. Throw 2D for weapons and 2D for armor, with their DMs.
6. Throw attack, flee and speed.
!chart encounter-columns
!chart animal-terrain
!chart animal-types
!chart animal-attributes
!chart animal-sizes
!chart animal-characteristics
!chart animal-example` },
  { id: 'animal-events', title: 'Events', page: 37, text: `
Line 10 of a table is an event you make up to suit the place. Samples:
- **Ravine.** A day’s delay to get round. If met at close range, the leader on foot falls on a throw of Dexterity or more, for 1D to 6D hits. A ground vehicle at close or short range topples on **8+**, DMs for vehicle skill and −1 per 10 kph of speed, for 0D to 5D hits to each person inside.
- **Quake.** Each person throws Strength or less, or is thrown down for 2D hits. A second throw of Dexterity or less avoids the hits.
- **Meteor shower.** Airless worlds and asteroid belts only. Throw 2D. That many people are hit, and each throws that number or less to keep the vacc suit whole. If the number is 7 or more, it also punctures a vehicle on a throw of that number or more, and those inside throw for injuries.
- **Chameleon.** A camouflaged animal. Make its type and data as usual, but it is met at close range.
- **Psionic assaulters.** 1D animals that always have surprise. Anyone unshielded falls unconscious and takes 2D+6 hits. Shielded people fight as for telepathic assault.
- **Storm.** Stop and find shelter, or go on in greater danger.` },
]},
{ id: 'psionics', book: 3, page: 38, title: 'Psionics', sections: [
  { id: 'psi-institute', title: 'The Psionics Institute', page: 38, text: `
Psionics are widely hated, so the Institute hides. A branch may exist on a world of population 9+. It is there on **11+**, DM +1 for each point of population above 9.

Finding it takes a week and **9+**, DM + streetwise and + admin. If you fail there, give up on that world. Once found, throw **7+** or the branch is a long journey away on the same world.` },
  { id: 'psi-strength', title: 'Psionic Strength', page: 38, text: `
Testing takes two weeks and Cr5,000. On **10+** the Institute tests you for nothing. You can be tested only once.

**Rating:** 2D, DM −1 for each full or part term of four years since age 18. It cannot pass 11 naturally after age 18. The highest possible is 15, with drugs. It can never be more than Strength, Dexterity, Endurance and Intelligence added together.

Someone untrained loses 1 point every four years. Training stops the loss.

Points are spent to use a talent. They start to come back **3 hours after last use, 1 point an hour**.` },
  { id: 'psi-training', title: 'Training', page: 39, text: `
Four months and Cr100,000. With a rating of 9+ the Institute may take 95% of all you own instead.

At the end throw for each talent, in any order you like. The DMs pile up with each try.
!chart psionic-talents
You leave with each talent you gained at level 1, or level 5 for teleportation. Then throw once a month for each talent to go up one level.
- Telepathy, clairvoyance, telekinesis: **8+**
- Awareness: **10+**
- Teleportation: **12+**

A level cannot be higher than your psionic strength rating. Drugs add points, not levels.

**Special** is a talent the referee invents. It should depend on some charm or object the character must keep.` },
  { id: 'psi-range', title: 'Range and Cost', page: 40, text: `
Using an ability costs its own points plus the points for range.
!chart psionic-ranges
!chart psionic-skills` },
  { id: 'telepathy', title: 'Telepathy', page: 40, text: `
- **Shield.** Always on. Stops telepathy against you.
- **Life detection.** Senses minds nearby, their number and kind.
- **Telempathy.** Read or send basic feelings.
- **Read surface thoughts.** Works on anyone unshielded, without being noticed.
- **Send thoughts.** To anyone unshielded, or to a telepath who allows it.
- **Probe.** Search a mind for anything it knows. The subject knows it is happening.
- **Assault.** An unshielded target falls unconscious and takes 2D+6 hits. Against a shield throw **7+**, DM the attacker’s rating minus the defender’s.` },
  { id: 'clairvoyance', title: 'Clairvoyance', page: 42, text: `
- **Sense.** What sort of thing is there, without detail.
- **Direction.** Aim your ability at an exact place out of sight, if you know something of it.
- **Clairvoyance.** See a distant place. **Clairaudience.** Hear one.
- **Combined.** See and hear at once.

It cannot be noticed or shielded against.` },
  { id: 'telekinesis', title: 'Telekinesis', page: 42, text: `
Move an object as if by hand. The level sets the weight, up to 100 kg at level 10, enough to lift yourself. Throwing a thing hard enough to hurt costs double.` },
  { id: 'awareness', title: 'Awareness', page: 43, text: `
- **Suspended animation.** Seven days without food or water and with little air. You can travel in a low berth without its risk. Something must wake you to end it early.
- **Enhanced strength and endurance.** Turn psionic points into Strength or Endurance, one for one, up to your level and never past 15. It lasts an hour, then fades 1 point a minute.
- **Regeneration.** Heal wounds, one point each, at once. It can regrow lost limbs. It does not undo aging.` },
  { id: 'teleportation', title: 'Teleportation', page: 43, text: `
You need a mental picture of the place, from having been there or from a mind or clairvoyant view.
- After a jump of distant range you stumble on **8+**. Very distant or more leaves you dazed for 20 to 120 seconds.
- On a world, jumps must be shorter than regional range.
- The most change in height is 400 m in one jump, or 600 m in an hour. More brings harm from heat or cold.
- Level 5 moves you alone. Level 7 adds clothes and a holstered weapon of up to 1 kg. Level 9 adds a load of up to your Strength in kilograms.` },
  { id: 'psi-drug-rules', title: 'Psi-Drugs', page: 45, text: `
Illegal on most worlds. Look for a dealer for two days, then throw **8+**, DM + streetwise.
!chart psi-drugs
Points gained are spent first, and any left are lost when the drug ends. After the special drug, throw **11+**: if you make it, your rating drops by 1 for good.

Three doses in three days: on **9+** you overdose, take 3D hits, and must throw **10+** or lose 1 point of rating for good.` },
  { id: 'psi-prejudice', title: 'Prejudice', page: 45, text: `
A person met by chance has psionic ability on a throw of 12. Anyone caught using psionics in public may suffer:
- **12+** lobotomy
- **10+** lynching
- **8+** tar and feathers
- **6+** prison
- **4+** deportation` },
]},
{ id: 'referee', book: 3, page: 48, title: 'Running the Game', sections: [
  { id: 'referee-notes', title: 'For the Referee', page: 48, text: `
- The rules are a frame. Fill the gaps yourself, and change what does not suit.
- Keep the players’ needs in view. Food, fuel, payments and a decent job push the story along.
- Be fair and consistent. Work with the players, not against them.
- Use patrons, rumors and odd worlds to start adventures.` },
]},
];
