// Book 3, Worlds and Adventures (1981). Values are checked against the printed page, with the published errata applied.
import { chart } from './chart.js';

export default [
  chart('system-contents', 'System Contents', 3, 10, `
2D|Starport|Naval base|Scout base|Gas giant
2|A|no|no|yes
3|A|no|no|yes
4|A|no|no|yes
5|B|no|no|yes
6|B|no|no|yes
7|C|no|yes|yes
8|C|yes|yes|yes
9|D|yes|yes|yes
10|E|yes|yes|no
11|E|yes|yes|no
12|X|yes|yes|no`, { note: 'Roll once for each column. Scout base: DM −1 at starport C, −2 at B, −3 at A, none at E or X. Naval base: only at A or B.' }),
  chart('starport-types', 'Starport Types', 3, 10, `
Type|Quality|Fuel|Yard and repairs|Bases
A|Excellent|Refined|Builds starships. Annual overhaul|Naval, scout
B|Good|Refined|Builds non-starships. Annual overhaul|Naval, scout
C|Routine|Unrefined|Reasonable repairs|Scout
D|Poor|Unrefined|None|Scout
E|Frontier. A marked spot of bedrock|None|None|None
X|No starport|None|None|None`),
  chart('world-size', 'Planetary Size', 3, 10, `
Digit|Miles across|Kilometers across
0|Asteroid belt|Asteroid belt
1|1,000|1,600
2|2,000|3,200
3|3,000|4,800
4|4,000|6,400
5|5,000|8,000
6|6,000|9,600
7|7,000|11,200
8|8,000|12,800
9|9,000|14,400
A|10,000|16,000`),
  chart('atmosphere', 'Atmosphere', 3, 10, `
Digit|Atmosphere|Needed to breathe
0|None|Vacc suit
1|Trace|Vacc suit
2|Very thin, tainted|Combination respirator and filter mask
3|Very thin|Respirator
4|Thin, tainted|Filter mask
5|Thin|Nothing
6|Standard|Nothing
7|Standard, tainted|Filter mask
8|Dense|Nothing
9|Dense, tainted|Filter mask
A|Exotic|Oxygen tanks
B|Corrosive|Protective suit or vacc suit
C|Insidious|Protective suit or vacc suit, which fails in 2 to 12 hours`),
  chart('hydrographics', 'Hydrographics', 3, 10, `
Digit|Surface water
0|None. Desert
1|10%
2|20%
3|30%
4|40%
5|50%
6|60%
7|70%
8|80%
9|90%
A|No land. Water world`),
  chart('population', 'Population', 3, 11, `
Digit|People
0|None
1|Tens
2|Hundreds
3|Thousands
4|Tens of thousands
5|Hundreds of thousands
6|Millions
7|Tens of millions
8|Hundreds of millions
9|Billions
A|Tens of billions`),
  chart('government', 'Government', 3, 11, `
Digit|Government|Rule
0|No structure|Family bonds often lead
1|Company or corporation|Company managers. Citizens are employees
2|Participating democracy|Citizens decide directly
3|Self-perpetuating oligarchy|A small closed group, with little say for the masses
4|Representative democracy|Elected representatives
5|Feudal technocracy|People who provide technical services, over those who agree
6|Captive government|Leaders imposed from outside. A colony or conquest
7|Balkanization|No world government. Rivals compete
8|Civil service bureaucracy|Agencies staffed by experts
9|Impersonal bureaucracy|Agencies cut off from the people
A|Charismatic dictator|One leader the people trust
B|Non-charismatic leader|A successor to a charismatic dictator
C|Charismatic oligarchy|A group or class the people trust
D|Religious dictatorship|A religious body, without regard to citizens’ needs`),
  chart('law-level', 'Law Level', 3, 11, `
Digit|Prohibited
0|Nothing
1|Undetectable body pistols, explosives, poison gas
2|Portable energy weapons (ship’s weapons allowed)
3|Strictly military weapons, such as machine guns and automatic rifles
4|Light assault weapons, such as submachineguns
5|Concealable firearms, such as pistols and revolvers
6|All firearms but shotguns. Open carrying of any weapon discouraged
7|Shotguns
8|Long blades controlled. No open carrying
9|Any weapon outside the home`, { note: 'Each level includes those above it. Throw the law level or more to avoid trouble when you meet the authorities.' }),
  chart('tech-dms', 'Tech Level DMs', 3, 12, `
Digit|Starport|Size|Atmosphere|Hydrographics|Population|Government
0|–|+2|+1|–|–|+1
1|–|+2|+1|–|+1|–
2|–|+1|+1|–|+1|–
3|–|+1|+1|–|+1|–
4|–|+1|–|–|+1|–
5|–|–|–|–|+1|+1
6|–|–|–|–|–|–
7|–|–|–|–|–|–
8|–|–|–|–|–|–
9|–|–|–|+1|+2|–
A|+6|–|+1|+2|+4|–
B|+4|–|+1|–|–|–
C|+2|–|+1|–|–|–
D|–|–|+1|–|–|−2
E|–|–|+1|–|–|–
X|−4|–|–|–|–|–`, { note: 'Add all that apply to 1D.' }),
  chart('tech-weapons', 'Tech Levels: Weapons, Computers, Communications', 3, 14, `
TL|Personal|Armor|Heavy|Computers|Communications
0|Club, cudgel, spear|–|–|–|Runners
1|Dagger, pike, sword|Jack|Catapult|Abacus|Heliograph
2|Halberd, matchlock, broadsword|–|Cannon|–|–
3|Foil, cutlass, flintlock, blade, bayonet|–|–|–|–
4|Revolver, shotgun|–|Artillery|Adding machine|Telephones
5|Carbine, rifle, pistol, SMG|Steel plate|Sandcasters, mortars|Model/1|Radio
6|Auto rifle, light machine gun|Cloth|Missiles, missile launchers|Model/1bis|Television
7|Body pistol|Mesh, flak jacket|Pulse laser, grenade launcher|Model/2, hand calculator|–
8|Laser carbine, snub pistol|Vacc suit|Auto-cannon|Model/2bis, artillery computer|–
9|Laser rifle|Ablat|Beam laser|Model/3, battle computer|–
10|–|Reflec|–|Model/4|–
11|–|Combat armor|–|Model/5, hand computer|–
12|–|–|–|Model/6|–
13|–|Battle dress|–|Model/7|–
14|–|–|–|–|–
15|–|–|–|–|–
16|–|–|Disintegrators|–|–
17|–|–|–|Artificial intelligence|–`, { note: 'Gaps are for the referee to fill. Levels 16 to 21 are beyond common levels.' }),
  chart('tech-transport', 'Tech Levels: Transport and Energy', 3, 15, `
TL|Water|Land|Air|Space|Energy
0|Canoes, rafts|Carts|–|–|Muscle
1|Galleys|Wagons|–|–|–
2|–|–|–|–|Wind
3|Sailing ships|–|Hot air balloons|–|Water wheel
4|Steamships|Trains|Dirigibles|–|Coal
5|–|Ground cars|Fixed wing aircraft|–|Oil
6|Submersibles|ATV, AFV|Rotary wing aircraft|–|Fission
7|Hovercraft|Hovercraft|–|Non-starships|Solar
8|–|–|Air/rafts|–|Fusion
9|–|–|–|Drives A to D, jump drive|–
10|Grav vehicles|Grav vehicles, grav tanks|Grav vehicles|Drives E to H|–
11|–|–|–|Drives J to K|–
12|–|–|Grav belts|Drives L to N|–
13|–|–|–|Drives P to Q|–
14|–|–|–|Drives R to U|–
15|–|–|–|All drives|–
16|Matter transport|Matter transport|Matter transport|–|–
17|–|–|–|–|Anti-matter`),
  chart('trade-class-list', 'World Classifications', 3, 16, `
Class|Needs
Agricultural|Atmosphere 4 to 9, hydrographics 4 to 8, population 5 to 7
Non-agricultural|Atmosphere 3−, hydrographics 3−, population 6+
Industrial|Atmosphere 0, 1, 2, 4, 7 or 9, population 9+
Non-industrial|Population 6−
Rich|Atmosphere 6 or 8, population 6 to 8, government 4 to 9
Poor|Atmosphere 2 to 5, hydrographics 3−
Water world|Hydrographics A
Desert world|Hydrographics 0
Vacuum world|Atmosphere 0
Asteroid belt|Size 0
Ice-capped|Atmosphere 0 or 1, hydrographics 1+
Subsector capital|Referee’s choice
Capital|Referee’s choice`),
  chart('personal-equipment', 'Personal Equipment', 3, 17, `
Item|TL|Price (Cr)|Weight|Use
Respirator|5|100|–|Breathe very thin air (3)
Filter mask|3|10|–|Breathe tainted air (4, 7, 9)
Combination mask|5|150|–|Breathe very thin tainted air (2)
Oxygen tanks|5|500|5 kg|Breathe in smoke, gas or exotic air (A) for 6 hours. Refill Cr20
Underwater air tanks|5|800|5 kg|6 hours under water. Refill Cr20
Artificial gill|8|4,000|4 kg|Unlimited time under water, on worlds with atmosphere 4 to 9
Swimming equipment|3|200|–|Fins, wet suit, mask
Protective suit|5|700|5 kg|Corrosive air (B). Counts as jack
Heavy protective suit|5|1,400|7 kg|As above. Counts as cloth
Vacc suit|8|10,000|10 kg|Vacuum, trace, exotic or corrosive air. See Armor
Cold weather clothing|1|200|–|Counts as jack`),
  chart('personal-devices', 'Personal Devices', 3, 18, `
Item|TL|Price (Cr)|Weight|Use
Short range communicator|5|100|5 kg, 300 g at TL 7|10 km. Three channels
Medium range communicator|5|200|10 kg, 500 g at TL 7|30 km and official channels. Five channels
Long range communicator|6|500|15 kg, 1.5 kg at TL 7|500 km and ships in orbit. Ten channels
Magnetic compass|3|10|–|Magnetic north, if there is one
Inertial locator|9|1,200|1.5 kg|Direction and distance from start
Metal detector|6|300|1 kg|Presence of metal
Radiation counter|5|250|1 kg|Presence and strength of radiation
Bull-horn|5|120|0.5 kg|Voice to very long range
Hand calculator|7|10|0.1 kg|Arithmetic
Hand computer|11|1,000|0.5 kg|Small computer and radio terminal
Psionic shield helmet|8|4,000|1 kg|Blocks psionics
Handcuffs|2|25|0.3 kg|–
Wrist watch|4|25 to 1,000|–|–`),
  chart('vision-aids', 'Vision Aids', 3, 18, `
Item|TL|Price (Cr)|Weight|Use
Binoculars|3|75|1 kg|–
IR goggles|6|500|–|See heat in the dark
Light intensifier goggles|7|500|–|See in anything but total dark
Torch|1|1|0.25 kg|20 minutes
Electric torch|5|10|0.5 kg|6 hours
Gas or oil lamp|2|10|0.5 kg|6 hours
Cold light lantern|6|20|0.25 kg|3 days`),
  chart('tools', 'Tools', 3, 18, `
Item|TL|Price (Cr)|Weight|Use
Carpentry tools|2|300|25 kg|Work wood
Metalwork tools|4|1,500|50 kg|Work and weld metal
Chain saw|6|500|8 kg|Cut trees
Mechanical tools|5|1,000|20 kg|Repair and alter machines
Medical kit|7|1,000|10 kg|Drugs, surgery and diagnosis
Electronic tools|7|2,000|5 kg|Build and repair electronics
Lock pick set|4|10|–|Open a lock on 8+, one try every 15 seconds. Illegal at law level 8+, where it costs Cr100 or more
Disguise kit|7|1,000|5 kg|Change appearance for a time`),
  chart('shelters', 'Shelters', 3, 19, `
Item|TL|Price (Cr)|Weight|Use
Tarpaulin|1|10|2 kg|2 by 4 m sheet
Tent|2|200|3 kg|2 people
Pressure tent|7|2,000|25 kg|2 people, no airlock
Pre-fabricated cabin|6|10,000|4 tons|6 people, not pressurized
Advanced base|8|50,000|6 tons|6 people, pressurized with airlock`),
  chart('living-costs', 'Food and Living Costs', 3, 19, `
Item|Price (Cr)|Weight
Ordinary restaurant meals, per day|10|–
Excellent meals, per day|20 to 50|–
Travellers’ Aid Society meals, per day|20|–
Groceries, per day|5|1 kg
Preserved rations, per day|20|0.5 kg
Dehydrated rations, per day|25|0.2 kg
Starvation level, per month|60 food, 60 lodging|–
Subsistence level, per month|120 food, 180 lodging|–
Ordinary level, per month|200 food, 200 lodging|–
High living, per month|600 food, 300 lodging|–`),
  chart('vehicles', 'Vehicles', 3, 21, `
Vehicle|TL|Price (Cr)|Tons|Skill|Cruise (kph)|Top (kph)|Range|Carries
Ground car|5|4,000|2|Ground car|100|150|1,000 km|Driver + 5
All terrain vehicle|6|30,000|10|ATV|60|100|5,000 km|Driver + 16
Armored fighting vehicle|6|70,000|10|ATV, gunnery|60|100|5,000 km|Crew 3
Hovercraft|7|200,000|8|Hovercraft|60|150|2,000 km|Operator + 15, 3 t
Biplane|5|20,000|1|Winged craft|150|200|3 hours|Pilot + 1, 100 kg
Fixed wing aircraft|6|1,000,000|5|Winged craft|600|700|3,600 km|Crew 2 + 6, 5 t
Helicopter|6|100,000|1|Winged craft|200|250|600 km|Pilot + 7, 500 kg
Air/raft|8|600,000|4|Air/raft|100|120|10 weeks|4 people, 4 t
GCarrier|8|1,000,000|8|Air/raft|100|120|10 weeks|14 people, 2 t
Speeder|8|1,000,000|6|Air/raft −1|1,000|1,200|10 weeks|Driver + 1, 100 kg
Grav belt|12|100,000|10 kg|Grav belt|100|120|10 weeks|Wearer
Small steamship|4|60,000|100|Watercraft|30|–|–|Crew 5 + 10, 50 t
Motor boat|5|60,000|60|Watercraft|60|100|–|Crew 3 + 8, 10 t
Submersible|6|2,000,000|500|Watercraft|40|–|Unlimited|Crew 5 + 10, 30 t`),
  chart('random-persons', 'Random Person Encounters', 3, 26, `
Die|Type|Number|Vehicle|Weapons|Armor
11|Peasants|1D|–|Clubs and cudgels|–
12|Peasants|2D|–|Clubs and cudgels|–
13|Workers|2D|–|Clubs|–
14|Rowdies|3D|–|Clubs|–
15|Thugs|2D|–|Daggers|–
16|Riotous mob|4D|–|Clubs and daggers|–
21|Soldiers|2D|–|Rifles and bayonets|Cloth
22|Soldiers|2D|yes|Carbines|Mesh
23|Police patrol|1D|yes|Automatic pistols|Cloth
24|Marines|2D|yes|Revolvers and cutlasses|Mesh
25|Naval security troops|3D|yes|Carbines|–
26|Soldiers on patrol|2D|yes|Submachineguns|Jack
31|Adventurers|1D|–|Swords|–
32|Noble with retinue|2D|–|Foils|–
33|Hunters and guides|2D|–|Rifles and spears|Jack
34|Tourists|2D|yes|Cameras|–
35|Researchers|2D|yes|–|–
36|Police patrol|1D|yes|Revolvers|–
41|Fugitives|1D|–|Clubs|–
42|Fugitives|2D|yes|Blades|Jack
43|Fugitives|3D|–|Revolvers|–
44|Vigilantes|2D|yes|Rifles and carbines|Jack
45|Bandits|3D|–|Swords and pistols|–
46|Ambushing brigands|3D|–|Broadswords and pistols|Cloth
51|Merchant and employees|1D|–|Daggers|–
52|Traders|2D|yes|Blades|–
53|Religious group|2D|–|–|–
54|Beggars|1D|–|–|–
55|Pilgrims|5D|–|–|Jack
56|Guards|3D|–|Halberds and daggers|Jack
61 to 66|Left for the referee|–|–|–|–`, { note: 'Adjust numbers and weapons for law level and tech level. Characteristics: 2D each for Strength, Dexterity and Endurance, the same for the whole group. Weapon skill 1.' }),
  chart('additional-weapons', 'Additional Weapons', 3, 26, `
1D|Column 1|Column 2|Column 3
1|Laser rifle|Shotgun|Broadsword
2|Auto rifle|Carbine|Sword
3|–|Revolver|Halberd
4|–|–|Cutlass
5|–|–|Foil
6|–|–|–`, { note: 'One member of the group carries this as well. Roll column 1. On a dash, roll column 2, then column 3.' }),
  chart('patrons', 'Patron Encounters', 3, 27, `
First die|1|2|3|4|5|6
1|Arsonist|Cutthroat|Assassin|Hijacker|Smuggler|Terrorist
2|Crewperson|Peasant|Rumor|Clerk|Soldier|Shopkeeper
3|Shipowner|Tourist|Merchant|Police|Scout|Rumor
4|Diplomat|Courier|Spy|Scholar|Governor|Administrator
5|Mercenary|Naval|Marine|Scout|Army|Mercenary
6|Noble|Playboy|Avenger|Emigre|Speculator|Rumor`),
  chart('reactions', 'Reactions', 3, 27, `
2D|Reaction
2|Violent. Immediate attack
3|Hostile. Attacks on 5+
4|Hostile. Attacks on 8+
5|Hostile. May attack
6|Unreceptive
7|Non-committal
8|Interested
9|Intrigued
10|Responsive
11|Enthusiastic
12|Genuinely friendly`, { note: 'DM +1 if a character served five or more terms in the Army, Navy, Marines or Scouts. DM −1 if the world’s population is 9+. A natural 2 or 12 is not modified. Otherwise keep results from 3 to 12.' }),
  chart('animal-terrain', 'Animal Terrain Types', 3, 32, `
Terrain|Equivalent|Type DM|Size DM
Clear|Road, open|+3|–
Prairie|Plain, steppe|+4|–
Rough|Hills, foothills|–|–
Broken|Badlands|−3|−3
Mountain|Alpine|–|–
Forest|Woods|−4|−4
Jungle|Rainforest|−3|−2
River|Stream, creek|+1|+1
Swamp|Bog|−2|+4
Marsh|Wetland|–|−1
Desert|Dunes|+3|−3
Beach|Shore, sea edge|+3|+2
Surface|Ocean, sea|+2|+3
Shallows|Ocean, sea|+2|+2
Depths|Ocean, sea|+2|+4
Bottom|Ocean, sea|−4|–
Sea Cave|Sea cavern|−2|–
Sargasso|Seaweed|−4|−2
Ruins|Old city|−3|–
Cave|Cavern|−4|+1
Chasm|Crevasse, abyss|−1|−3
Crater|Hollow|–|−1`),
  chart('encounter-columns', 'Encounter Columns', 3, 32, `
Die|Two-dice table|One-die table
1|–|Scavenger
2|Scavenger|Herbivore
3|Omnivore|Herbivore
4|Scavenger|Herbivore
5|Omnivore|Omnivore
6|Herbivore|Carnivore
7|Herbivore|–
8|Herbivore|–
9|Carnivore|–
10|Event|–
11|Carnivore|–
12|Carnivore|–`),
  chart('animal-types', 'Animal Types', 3, 32, `
Die|Herbivore|Omnivore|Carnivore|Scavenger
0|Filter (1D)|Gatherer|Siren|Carrion-eater (1D)
1|Filter|Gatherer|Pouncer|Carrion-eater (2D)
2|Filter|Eater|Siren|Reducer (1D)
3|Intermittent|Gatherer|Pouncer|Hijacker (1D)
4|Intermittent|Eater (2D)|Killer (1D)|Carrion-eater (2D)
5|Intermittent (1D)|Gatherer|Trapper|Intimidator (1D)
6|Intermittent|Hunter|Pouncer|Reducer
7|Grazer|Hunter (1D)|Chaser|Carrion-eater (1D)
8|Grazer (1D)|Hunter|Chaser (3D)|Reducer (3D)
9|Grazer (2D)|Gatherer|Chaser|Hijacker
10|Grazer (3D)|Eater (1D)|Killer|Intimidator (2D)
11|Grazer (2D)|Hunter (1D)|Chaser (2D)|Reducer (1D)
12|Grazer (4D)|Gatherer|Siren|Hijacker
13|Grazer (5D)|Gatherer|Chaser (1D)|Intimidator (1D)`, { note: 'Throw 2D plus the terrain type DM. Dice in brackets give the number met. With none, one animal.' }),
  chart('animal-attributes', 'Animal Attributes', 3, 33, `
2D|Beach|Marsh|River|Sea|Swamp|Other
2|S +1|S −6|S +1|S +2|S −3|–
3|A +2|A +2|A +1|S +2|A +1|–
4|A +2|A +1|–|S +2|A +1|–
5|–|–|–|A +2|–|–
6|–|–|–|A|–|–
7|–|–|–|S +1|–|–
8|–|–|–|S −1|–|–
9|–|–|–|T −7|–|–
10|–|–|–|T −6|–|F −6
11|F −6|F −6|F −6|F −6|F −6|F −5
12|F −5|F −5|F −5|F −5|F −5|F −3`, { note: 'A amphibian, F flyer, S swimmer, T triphibian. The number is a size DM, added to the terrain’s. For flyers use this number alone. DMs to this roll: world size 9+, −1. Size 4 or 5, +1. Size 3−, +2. Atmosphere 8+, +2. Atmosphere 5−, −1.' }),
  chart('animal-sizes', 'Animal Sizes and Weaponry', 3, 33, `
Die|Weight (kg)|Hits|Wounds|Weapons|Armor
1|1|1D/0|−2D|Hooves and horns|(+6)
2|3|1D/1D|−2D|Horns|–
3|6|1D/2D|−1D|Hooves and teeth|–
4|12|2D/2D|–|Hooves|Jack
5|25|3D/2D|–|Horns and teeth|–
6|50|4D/2D|–|Thrasher|–
7|100|5D/2D|–|Claws and teeth|–
8|200|5D/3D|+1D|Teeth|–
9|400|6D/3D|+2D|Claws|–
10|800|7D/3D|+3D|Claws|Jack
11|1600|8D/3D|+4D|Thrasher|–
12|3200|8D/4D|+5D|Claws and teeth|(+6)
13|(+6)|(+6)|(+6)|Claws +1|Mesh +1
14|6000|9D/4D|×2|Stinger|Cloth +1
15|12000|10D/5D|×2|Claws +1 and teeth +1|Mesh
16|24000|12D/6D|×3|Teeth +1|Cloth
17|30000|14D/7D|×4|As blade|Battle +4
18|36000|15D/7D|×4|As pike|Reflec
19|40000|16D/8D|×5|As broadsword|Ablat
20|44000|17D/9D|×6|As body pistol|Battle`, { note: 'Roll once for weight, hits and wounds together, once for weapons, once for armor. On (+6), roll again and add 6. If it comes up again, just reroll. Size DM: world size 8+, −1. Size 4−, +1. Weapon DM: carnivore +8, omnivore +4, herbivore −3. Armor DM: carnivore −1, scavenger +1, herbivore +2. Flyers and triphibians have no armor.' }),
  chart('animal-characteristics', 'Animal Characteristics', 3, 34, `
Type|Category|Attacks|Flees|Speed
Filter|Herbivore|If possible|1D+2|1D−5, minimum 0
Intermittent|Herbivore|1D+3|1D+3|1D−4, minimum 1
Grazer|Herbivore|1D+2|1D|1D−2, minimum 2
Gatherer|Omnivore|1D+3|1D+2|1D−3, minimum 1
Hunter|Omnivore|1D|1D+2|1D−4, minimum 1
Eater|Omnivore|1D|1D+3|1D−3, minimum 1
Pouncer|Carnivore|If surprise|If surprised|1D−4, minimum 1
Chaser|Carnivore|If more|1D+3|1D−2, minimum 2
Trapper|Carnivore|If surprise|1D+2|1D−5, minimum 0
Siren|Carnivore|If surprise|1D+3|1D−4, minimum 0
Killer|Carnivore|1D|1D+3|1D−3, minimum 1
Hijacker|Scavenger|1D+1|1D+2|1D−4, minimum 1
Intimidator|Scavenger|1D+2|1D+1|1D−4, minimum 1
Carrion-eater|Scavenger|1D+3|1D+2|1D−3, minimum 1
Reducer|Scavenger|1D+3|1D+2|1D−4, minimum 1`, { note: 'Roll once for each column when making the table. The result is the 2D throw that animal needs to attack or to flee, and its speed as a multiple of normal.' }),
  chart('animal-example', 'Example: Clear Terrain, Regina (A788899-A)', 3, 35, `
2D|Animal|Weight|Hits|Armor|Wounds and weapons|Behavior
2|1 Hijacker|200 kg|18/11|Jack|11 teeth|A5 F7 S2
3|2 Hunters|12 kg|3/7|None|4 claws|A5 F4 S1
4|1 Reducer|12 kg|7/8|None|6 horns|A8 F4 S2
5|1 Flying Gatherer|3 kg|1/3|None|1 claws|A4 F4 S1
6|8 Grazers|400 kg|25/15|None|14 hooves|F1 A7 S4
7|7 Flying Grazers|6 kg|5/7|None|1 teeth|F4 A8 S2
8|1 Grazer|1600 kg|33/11|Battle +4|21 thrasher|F5 A5 S2
9|1 Chaser|50 kg|11/9|None|6 claws +1|A0 F7 S2
10|Event: howling carnivores|–|–|–|–|–
11|6 Chasers|25 kg|6/11|Jack|9 teeth +1|A0 F5 S2
12|1 Killer|200 kg|21/12|None|17 as pike|A1 F9 S1`, { note: 'Event: the chasers of line 11 are heard howling out of sight. A party that camps nearby may be attacked on 7+.' }),
  chart('psionic-talents', 'Psionic Talents', 3, 46, `
Talent|Throw
Telepathy|5+
Clairvoyance|6+
Telekinesis|6+
Awareness|7+
Teleportation|9+
Special|9+`, { note: 'Try them in any order. DM −1 on the first try, −2 on the second, and so on to −6.' }),
  chart('psionic-ranges', 'Psionic Range Costs', 3, 46, `
Range|Distance|Telepathy|Clairvoyance|Telekinesis|Teleport
Close|Touching|0|0|0|1
Short|1 to 5 m|1|1|1|2
Medium|6 to 50 m|2|1|2|3
Long|51 to 250 m|3|2|4|3
Very Long|251 to 500 m|3|2|9|3
Distant|500 m to 5 km|4|3|–|4
Very Distant|5 to 50 km|4|3|–|4
Regional|50 to 500 km|5|4|–|5
Continental|500 to 5,000 km|5|4|–|5
Planetary|5,000 to 50,000 km|6|4|–|5
Far Orbit|50,000 to 500,000 km|7|5|–|6`),
  chart('psionic-skills', 'Psionic Skills', 3, 47, `
Talent|Level|Ability|Time|Cost
Telepathy|1|Shield|Constant|0
Telepathy|1|Life detection|60 s|1 + range
Telepathy|2|Telempathy|60 s|1 + range
Telepathy|4|Read surface thoughts|60 s|2 + range
Telepathy|5|Send thoughts|120 s|2 + range
Telepathy|9|Probe|600 s|8 + range
Telepathy|10|Assault|2 s|10 + range
Clairvoyance|2|Sense|15 s|1 + range
Clairvoyance|3|Direction|Constant|0 + range
Clairvoyance|5|Clairvoyance|15 s|2 + range
Clairvoyance|5|Clairaudience|15 s|2 + range
Clairvoyance|9|Combined|15 s|2 + range
Telekinesis|1|Move 1 gram|60 s|1 + range
Telekinesis|2|Move 10 grams|60 s|2 + range
Telekinesis|3|Move 100 grams|60 s|3 + range
Telekinesis|5|Move 1 kilogram|60 s|5 + range
Telekinesis|8|Move 10 kilograms|60 s|8 + range
Telekinesis|10|Move 100 kilograms|60 s|10 + range
Awareness|2|Suspended animation|7 days|3
Awareness|4|Enhanced strength|60 min|1 per point
Awareness|5|Enhanced endurance|60 min|1 per point
Awareness|9|Regeneration|60 s|1 per point
Teleportation|5|Self, unclothed|–|0 + range
Teleportation|7|Self, clothed|–|0 + range
Teleportation|9|Self, with equipment|–|0 + range`),
  chart('psi-drugs', 'Psi-Drugs', 3, 45, `
Drug|Effect|A dealer has it on|Doses|Price each
Booster|+3 points if taken at full strength, +2 if not. One hour|Always|1D|Cr1,000
Double|+6 points if taken at full strength, +4 if not. One hour|10+|1D−2|Cr4,000
Special|Rises to 15 at 1 point an hour, holds 4 hours, then falls to 0|12+|1D−4|Cr10,000`),
];
