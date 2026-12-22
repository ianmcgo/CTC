// Book 2, Starships (1981). Values are checked against the printed page, with the published errata applied.
import { chart } from './chart.js';

const LETTERS = [...'ABCDEFGHJKLMNPQRSTUVWXYZ'];
const DRIVES = LETTERS.map((l, i) =>
  [l, 10 + 5 * i, 10 + 10 * i, 1 + 2 * i, 4 + 4 * i, 4 + 3 * i, 8 + 8 * i].join('|')).join('\n');

const POTENTIAL = [
  ['100', '246', 0, 10], ['200', '123456', 0, 12], ['400', '112233445566', 1, 16],
  ['600', '111222333444555666', 2, 24], ['800', '111122223333444455666', 3, 28],
  ['1000', '11111222223333345666', 4, 30], ['2000', '1111111111122346', 8, 32],
  ['3000', '1111111224', 14, 34], ['4000', '11123', 19, 35], ['5000', '1112', 20, 36],
].map(([tons, digits, skip, build]) => {
  const cells = LETTERS.map((_, i) => digits[i - skip] ?? '–');
  return [tons, ...cells, build].join('|');
}).join('\n');

export default [
  chart('travel-times', 'Typical Travel Times', 2, 10, `
Kilometers|1-G|2-G|3-G|4-G|5-G|6-G
1,000|633 s|447 s|365 s|316 s|283 s|258 s
10,000|2000 s|1414 s|1155 s|1000 s|894 s|816 s
100,000|105 m|74 m|61 m|53 m|47 m|42 m
300,000|183 m|129 m|105 m|91 m|82 m|73 m
400,000|211 m|149 m|122 m|106 m|94 m|86 m
1,000,000|333 m|236 m|192 m|167 m|149 m|136 m
10,000,000|17.6 h|12.4 h|10.1 h|8.8 h|7.9 h|7.2 h
45,000,000|37.3 h|26.4 h|21.5 h|18.6 h|16.7 h|15.2 h
100,000,000|55.6 h|39.3 h|32.1 h|27.8 h|24.8 h|22.3 h
255,000,000|88.7 h|62.7 h|51.2 h|44.4 h|39.7 h|36.2 h
600,000,000|136.1 h|96.2 h|78.6 h|68.0 h|60.9 h|55.6 h
900,000,000|166.7 h|117.9 h|96.2 h|83.4 h|74.5 h|68.0 h
1,000,000,000|7.3 d|5.2 d|4.2 d|3.7 d|3.3 d|2.9 d`),
  chart('crew-salaries', 'Crew Salaries', 2, 11, `
Position|Skill needed|Monthly pay
Pilot|Pilot-1|Cr6,000
Navigator|Navigation-1|Cr5,000
Engineer|Engineering-1|Cr4,000
Steward|Steward-0|Cr3,000
Medic|Medical-1|Cr2,000
Gunner|Gunnery-1|Cr1,000`, { note: 'Add about 10% for each level above 1. The most senior engineer, steward, medic or gunner draws 10% more.' }),
  chart('ship-revenue', 'Ship Revenues', 2, 11, `
Item|Pays
High passage|Cr10,000
Middle passage|Cr8,000
Low passage|Cr1,000
Cargo, per ton|Cr1,000
Mail, if fitted|Cr25,000`),
  chart('ship-expenses', 'Ship Expenses', 2, 11, `
Item|Cost|When
Bank payment|1/240 of cash price|Monthly, 480 months
Fuel, refined|Cr500 per ton|As used
Fuel, unrefined|Cr100 per ton, or free by skimming|As used
Life support, stateroom|Cr2,000 (Cr4,000 if shared)|Per two-week trip
Life support, low berth|Cr100|Per use
Maintenance|1/1000 of cash price|Yearly
Salaries|See crew salaries|Monthly
Berthing|Cr100 for 6 days, then Cr100 a day|Per landing`),
  chart('drive-failure', 'Drive Failure DMs', 2, 11, `
Situation|DM
Using unrefined fuel|+1
Each required engineer missing|+1
Each month past annual maintenance|+1`, { note: 'Throw 13+ each week of operation for a failure.' }),
  chart('misjump', 'Misjump DMs', 2, 11, `
Situation|DM
Within 100 diameters of a world|+5
Within 10 diameters of a world|+10
Using unrefined fuel|+1
Naval ship|−1
Scout ship|−2`, { note: 'Throw at each jump. 13+ is a misjump, 16+ destroys the ship. The text on page 6 gives +15 within 10 diameters where this chart prints +10.' }),
  chart('typical-distances', 'Typical Distances', 2, 11, `
Trip|Kilometers
World surface to orbit|10,000
Satellite|400,000
Close neighbor world|45,000,000
Far neighbor world|255,000,000
Close gas giant|600,000,000
Far gas giant|900,000,000`),
  chart('passengers', 'Passengers', 2, 11, `
Origin population|High|Middle|Low
0|–|–|–
1|–|1D−2|2D−6
2|1D−1D|1D|2D
3|2D−2D|2D−1D|2D
4|2D−1D|2D−1D|3D−1D
5|2D−1D|3D−2D|3D−1D
6|3D−2D|3D−2D|3D
7|3D−2D|3D−1D|3D
8|3D−1D|3D−1D|4D
9|3D−1D|3D|5D
A|3D|4D|6D`, { note: 'DMs for the destination: population 4−, −3. Population 8+, +3. Red zone, −12 and no middle or low. Amber zone, −6. Add origin tech level less destination tech level.' }),
  chart('cargo', 'Cargo', 2, 11, `
Origin population|Major|Minor|Incidental
0|–|–|–
1|1D−4|1D−4|–
2|1D−2|1D−1|–
3|1D−1|1D|–
4|1D|1D+1|–
5|1D+1|1D+2|–
6|1D+2|1D+3|1D−3
7|1D+3|1D+4|1D−3
8|1D+4|1D+5|1D−2
9|1D+5|1D+6|1D−2
A|1D+6|1D+7|1D`, { note: 'Tons per lot: major 1D × 10, minor 1D × 5, incidental 1D. DMs for the destination: population 4−, −4. Population 8+, +1. Red zone, no cargo. Amber zone, no major cargo. Add origin tech level less destination tech level.' }),
  chart('hulls', 'Standard Hulls', 2, 22, `
Tons|Main|Drives|MCr|Months
100|85|15|2|9
200|185|15|8|11
400|350|50|16|14
600|515|85|48|22
800|635|165|80|25
1000|835|165|100|27`, { note: 'Any other hull is custom built at MCr0.1 per ton, minimum MCr20.' }),
  chart('drives', 'Drives and Power Plants', 2, 22, `
Type|Jump tons|Jump MCr|Maneuver tons|Maneuver MCr|Plant tons|Plant MCr
${DRIVES}`),
  chart('computers', 'Computers', 2, 22, `
Model|MCr|Tons|CPU|Storage|TL
1|2|1|2|4|5
1bis|4|1|4|0|6
2|9|2|3|6|7
2bis|18|2|6|0|8
3|18|3|5|9|9
4|30|4|8|15|A
5|45|5|12|25|B
6|55|7|15|35|C
7|80|9|20|50|D`),
  chart('drive-potential', 'Drive Potential', 2, 22, `
Hull tons|${LETTERS.join('|')}|Months
${POTENTIAL}`, { dense: true, note: 'Gives Gs for maneuver drives, jump number for jump drives and power number for power plants. For a tonnage between rows, use the next larger one.' }),
  chart('crew-required', 'Crew Requirements', 2, 23, `
Position|Needed
Pilot|1 per ship
Navigator|1 per ship over 200 tons
Engineer|1 per 35 tons of drives and power plant, on ships of 200 tons or more
Steward|1 per 8 high passengers
Medic|1 per ship of 200 tons or more, and 1 per 120 passengers
Gunner|1 per turret, as wanted`),
  chart('weapons-mounts', 'Weapons and Mounts', 2, 23, `
Item|Cost (Cr)
Hardpoint|100,000
Single turret|200,000
Double turret|500,000
Triple turret|1,000,000
Pulse laser|500,000
Beam laser|1,000,000
Missile rack|750,000
Sandcaster|250,000`),
  chart('fittings', 'Fittings', 2, 23, `
Fitting|Tons|Cost (Cr)
Stateroom|4|500,000
Low berth|0.5|50,000
Emergency low berth|1|100,000
Small craft cabin|2|50,000
Small craft couch|0.5|25,000
Cargo|as required|–
Fuel|as required|–`),
  chart('ship-vehicles', 'Ship’s Vehicles', 2, 23, `
Vehicle|Tons|MCr
ATV, wheeled|10|0.03
ATV, tracked|10|0.03
Air/raft|4|0.6
Speeder|6|1.0
GCarrier|8|1.0
Launch|20|14
Ship’s boat|30|16
Pinnace|40|20
Cutter|50|28
Fuel module|30|1.0
ATV module|30|1.8
Open module|30|2.0
Slow boat|30|15
Slow pinnace|40|18
Shuttle|95|33
Fighter|10|18`),
  chart('small-craft', 'Small Craft', 2, 18, `
Craft|Tons|Gs|Fuel|Crew|Excess tons|Lasers|MCr
Launch (lifeboat)|20|1|1|2|13|0|14
Ship’s boat|30|6|1.8|2|13.7|1|16
Slow boat|30|3|1|2|19.9|1|15
Pinnace|40|5|2|2|22.4|2|20
Slow pinnace|40|2|1|2|31.6|1|18
Cutter|50|4|2|2|2.5 + 30 module|2|28
Shuttle|95|3|2.85|2|71|2|33
Fighter|10|6|1|1|1|1|18`, { note: 'Up to three weapons for one ton. Any not lasers must be missile racks or sandcasters. The fighter carries one type only: 1 laser, or up to 3 racks, or up to 3 sandcasters. It includes a Model/1 computer.' }),
  chart('standard-ships', 'Standard Starships', 2, 19, `
Ship|Tons|Jump|Gs|Drives J/M/P|Fuel|Computer|Staterooms|Low berths|Hardpoints|Cargo|Crew|MCr|Months
Scout/Courier (S)|100|2|2|A/A/A|40|1bis|4|0|1|3|1|29.43|9
Free Trader (A)|200|1|1|A/A/A|30|1|10|20|2|82|4|37.08|11
Subsidized Merchant (R)|400|1|1|C/C/C|50|1|13|9|2|200|5|100.035|14
Subsidized Liner (M)|600|3|1|J/C/J|210|3|30|20|3|129|9|245.97|22
Yacht (Y)|200|1|1|A/A/A|50|1|14|0|1|13|4|51.057|11
Mercenary Cruiser (C)|800|3|3|M/M/M|318|5|25|0|8|80|8|429.804|28
Patrol Cruiser (T)|400|3|4|F/H/H|160|3|12|4|4|50|18|229.59|16`, { note: 'Prices include the 10% discount for standard designs.' }),
  chart('attacker-dms', 'Attacker’s DMs', 2, 30, `
Program|DM
Predict-1|+1
Predict-2|+2
Predict-3|+2
Predict-4|+3
Predict-5|+3
Gunner Interact|+ gunner skill
Select-1|−2
Select-2|−1`),
  chart('defender-dms', 'Defender’s DMs', 2, 30, `
Program or situation|DM
Maneuver/Evade-1|−¼ pilot skill
Maneuver/Evade-2|−½ pilot skill
Maneuver/Evade-3|−¾ pilot skill
Maneuver/Evade-4|− pilot skill
Maneuver/Evade-5|− pilot skill
Maneuver/Evade-6|−5
Auto/Evade|−2
Range over 2,500 mm|−2
Range over 5,000 mm|−5
Obscuring sand, per 25 mm|−3`, { note: 'Drop any fraction of pilot skill.' }),
  chart('hit-location', 'Hit Location', 2, 30, `
2D|Starship|Non-starship|Small craft
2|Power plant|Power plant|Drive
3|Maneuver|Maneuver|Drive
4|Jump|Maneuver|Drive
5|Fuel|Fuel|Drive
6|Hull|Hull|Cabin
7|Hull|Hull|Computer
8|Hold|Hold|Cabin
9|Computer|Computer|Cabin
10|Turret|Turret|Weapons
11|Turret|Turret|Weapons
12|Critical|Critical|Critical`, { note: 'A computer hit on a small craft without one counts as a drive hit.' }),
  chart('critical-hits', 'Critical Hits', 2, 30, `
1D|Starship|Non-starship|Small craft
1|Power plant|Power plant|Drive
2|Maneuver|Maneuver|Drive
3|Jump|Maneuver|Drive
4|Crew|Crew|Crew
5|Computer|Computer|Computer
6|Explode|Explode|Explode`, { note: 'The whole item is destroyed or put out of action.' }),
  chart('turn-sequence', 'Game Turn Sequence', 2, 31, `
Step|Intruder’s turn|Native’s turn
A|Intruder moves|Native moves
B|Intruder fires lasers|Native fires lasers
C|Native returns fire and shoots at missiles|Intruder returns fire and shoots at missiles
D|Intruder launches ordnance. Missiles in contact explode|Native launches ordnance. Missiles in contact explode
E|Intruder changes programs|Native changes programs`, { note: 'After both turns, move worlds and satellites and end the 1,000-second game turn.' }),
  chart('starship-encounters', 'Starship Encounters', 2, 35, `
2D|A|B|C|D|E|X
2 to 5|–|–|–|–|–|–
6|S|A|–|–|–|–
7|A|S|R|–|–|–
8|R|A|A|S|–|–
9|M*|R*|R*|SP|S|T
10|Y|M|TP|A|A|TP
11|T|R|T|R|TP|CP
12|R*|C*|Y|M|CP|C
13|M*|Y*|A|Y|–|–
14|C*|T*|–|–|–|–
15|T*|C*|–|–|–|–`, { note: 'Columns are starport types. DM +2 for a naval base, +1 for a scout base. P after a ship means pirate. * means a small craft is met too, before or after.' }),
  chart('small-craft-encounters', 'Small Craft Encountered', 2, 35, `
1D|Craft
0|20-ton Launch
1|30-ton Ship’s Boat
2|30-ton Slow Boat
3|40-ton Pinnace
4|40-ton Slow Pinnace
5|50-ton Cutter
6|95-ton Shuttle
7|10-ton Fighter`, { note: 'DM +1 for a naval base, −1 for a scout base.' }),
  chart('standard-worlds', 'Standard Worlds (template sizes)', 2, 37, `
Size|R|M|Gs|0.25 G|0.50 G|0.75 G|1.0 G|1.25 G
1|8|0.002|0.125|–|–|–|–|–
2|16|0.016|0.250|16|–|–|–|–
3|24|0.053|0.375|29|–|–|–|–
4|32|0.125|0.500|45|32|–|–|–
5|40|0.244|0.625|63|45|–|–|–
6|48|0.422|0.750|83|59|48|–|–
7|56|0.670|0.875|105|74|60|–|–
8|64|1.000|1.000|128|91|74|64|–
9|72|1.424|1.125|153|108|88|76|–
A|80|1.953|1.250|179|126|103|89|80
Jupiter|714|1318.7|2.643|4648|3287|2684|2324|2079
Saturn|600|743.6|1.159|3490|2468|2015|1745|–
Uranus|254|14.6|1.11|489|346|282|246|–
Neptune|243|17.2|1.21|531|375|306|265|–`, { note: 'Radius and gravity bands in millimeters at combat scale. Jupiter has further bands beyond 1.25 G.' }),
  chart('software', 'Computer Software', 2, 41, `
Program|Space|MCr|Effect|Computer skill|Other skill|Throw to write
Predict-1|1|2|+1 to hit|1|Navigation-1|10+
Predict-2|2|4|+2 to hit|1|Navigation-2|10+
Predict-3|1|6|+2 to hit|1|Navigation-3|10+
Predict-4|3|8|+3 to hit|1|Navigation-4|11+
Predict-5|2|10|+3 to hit|2|Navigation-5|10+
Gunner Interact|1|1|Adds gunner skill|2|Gunnery-2|11+
Target|1|1|Required to fire turrets|2|Navigation-2|10+
Select-1|1|0.5|Choose target area, −2 to hit|1|Gunnery-2|9+
Select-2|2|0.8|As select-1, −1 to hit|2|Gunnery-3|9+
Select-3|1|1|As select-1, no penalty|3|Gunnery-4|9+
Multi-target-2|1|1|Fire at 2 targets|2|Gunnery-2|9+
Multi-target-3|2|2|Fire at 3 targets|2|Gunnery-3|10+
Multi-target-4|4|3|Fire at 4 targets|3|Gunnery-4|8+
Launch|1|2|Launch missiles and sand|1|Gunnery-2|11+
Double Fire|4|4|Lasers fire twice|2|Engineering-3|11+
Maneuver/Evade-1|1|1|−¼ pilot skill|1|Pilot-2|10+
Maneuver/Evade-2|2|2|−½ pilot skill|1|Pilot-3|11+
Maneuver/Evade-3|3|3|−¾ pilot skill|2|Pilot-4|10+
Maneuver/Evade-4|4|4|− pilot skill|2|Pilot-5|11+
Maneuver/Evade-5|2|5|− pilot skill|3|Pilot-6|10+
Maneuver/Evade-6|3|6|−5|3|Pilot-7|11+
Auto/Evade|1|0.5|−2|2|Pilot-4|11+
Return Fire|1|0.5|Fire back when attacked|2|Gunnery-3|12+
Anti-Missile|2|1|Lasers may shoot at missiles|3|Gunnery-3|10+
ECM|3|4|May explode incoming missiles|4|Electronics-3|9+
Maneuver|1|0.1|Use the maneuver drive|1|Pilot-1|9+
Jump-1|1|0.1|Use jump-1|1|Pilot or Navigation-1|10+
Jump-2|2|0.3|Use jump-2|2|Pilot or Navigation-2|11+
Jump-3|3|0.4|Use jump-3|2|Pilot or Navigation-3|12+
Jump-4|4|0.5|Use jump-4|3|Pilot or Navigation-4|11+
Jump-5|5|0.6|Use jump-5|3|Pilot or Navigation-5|12+
Jump-6|6|0.7|Use jump-6|4|Pilot or Navigation-6|11+
Navigation|1|0.4|Controls the jump drive|3|Navigation-3|10+
Generate|1|0.8|Makes flight plans|3|Navigation-4|10+
Anti-Hijack|1|0.1|Helps prevent hijacking|1|Tactics-1|9+
Library|1|0.3|Local information|1|–|4+`, { note: 'The ship’s form on page 25 prints different spaces for jump programs above 2 and for generate. This list is the one to use.' }),
  chart('drugs', 'Drugs', 2, 45, `
Drug|Effect|Price (Cr)|TL|Available
Slow|Lives 2 times faster than normal|5,000|8|9+
Medical slow|Lives 30 times faster than normal|100|7|7+
Slow antidote|Cancels slow drug|600|10|10+
Fast|Lives 60 times slower than normal|2,000|9|8+
Fast antidote|Cancels fast drug|900|12|9+
Anagathic|No aging throws|200,000|15|10+
Truth|Two minutes of truth|5,000|8|7+
Combat|+2 Strength and Endurance|750|9|6+
Medical|Aids recovery|100|6|9+
Psi-booster|See Psionics|1,000|–|see Psionics
Psi-double|See Psionics|4,000|–|see Psionics
Psi-special|See Psionics|10,000|–|see Psionics`, { note: 'DM on availability: the world’s tech level less the drug’s tech level. Bribery, streetwise or medical skill may help.' }),
  chart('actual-value', 'Actual Value', 2, 46, `
2D|Percent of base price
2|40%
3|50%
4|70%
5|80%
6|90%
7|100%
8|110%
9|120%
10|130%
11|150%
12|170%
13|200%
14|300%
15|400%`),
  chart('trade-classes', 'Trade Classifications', 2, 46, `
Class|Code|Atmosphere|Hydrographics|Population|Government
Agricultural|A|4 to 9|4 to 8|5 to 7|–
Non-Agricultural|NA|3−|3−|6+|–
Industrial|I|0 to 2, 4, 7, 9|–|9+|–
Non-Industrial|NI|–|–|6−|–
Rich|R|6 or 8|–|6 to 8|4 to 9
Poor|P|2 to 5|3−|–|–`),
  chart('brokers', 'Brokers', 2, 46, `
DM|Commission
+1|5%
+2|10%
+3|15%
+4|20%`),
  chart('trade-goods', 'Trade and Speculation', 2, 47, `
Die|Goods|Base price (Cr)|Purchase DMs|Resale DMs|Quantity
11|Textiles|3,000|A−7, NA−5, NI−3|A−6, NA+1, R+3|3D×5
12|Polymers|7,000|I−2, R−3, P+2|I−2, R+3|4D×5
13|Liquor|10,000|A−4|A−3, I+1, R+2|1D×5
14|Wood|1,000|A−6|A−6, I+1, R+2|2D×10
15|Crystals|20,000|NA−3, I+4|NA−3, I+3, R+3|1D
16|Radioactives|1,000,000|I+7, NI−3, R+5|I+6, NI−3, R−4|1D
21|Steel|500|I−2, R−1, P+1|I−2, R−1, P+3|4D×10
22|Copper|2,000|I−3, R−2, P+1|I−3, R−1|2D×10
23|Aluminum|1,000|I−3, R−2, P+1|I−3, NI+4, R−1|5D×10
24|Tin|9,000|I−3, R−2, P+1|I−3, R−1|3D×10
25|Silver|70,000|I+5, R−1, P+2|I+5, R−1|1D×5
26|Special Alloys|200,000|I−3, NI+5, R−2|I−3, NI+4, R−1|1D
31|Petrochemicals|10,000|NA−4, I+1, NI−5|NA−4, I+3, NI−5|6D×5
32|Grain|300|A−2, NA+1, I+2|A−2|8D×5
33|Meat|1,500|A−2, NA+2, I+3|A−2, I+2, P+1|4D×5
34|Spices|6,000|A−2, NA+3, I+2|A−2, R+2, P+3|1D×5
35|Fruit|1,000|A−3, NA+1, I+2|A−2, I+3, P+2|2D×5
36|Pharmaceuticals|100,000|NA−3, I+4, P+3|NA−3, I+5, R+4|1D
41|Gems|1,000,000|I+4, NI−8, P−3|I+4, NI−2, R+8|1D
42|Firearms|30,000|I−3, R−2, P+3|I−2, R−1, P+3|2D
43|Ammunition|30,000|I−3, R−2, P+3|I−2, R−1, P+3|2D
44|Blades|10,000|I−3, R−2, P+3|I−2, R−1, P+3|2D
45|Tools|10,000|I−3, R−2, P+3|I−2, R−1, P+3|2D
46|Body Armor|50,000|I−1, R−3, P+3|I−2, R+1, P+4|2D
51|Aircraft|1,000,000|I−4, R−3|NI+2, P+1|1D
52|Air/Raft|600,000|I−3, R−2|NI+2, P+1|1D
53|Computers|10,000,000|I−2, R−2|NI+2, P+1, A−3|1D
54|All Terrain Vehicles|30,000|I−2, R−2|NI+2, P+1, A+1|1D
55|Armored Vehicles|70,000|I−5, R−2, P+4|NA−2, A+2, R+1|1D
56|Farm Machinery|150,000|I−5, R−2|A+5, NA−8, P+1|1D
61|Electronics Parts|100,000|I−4, R−3|NI+2, P+1|1D×5
62|Mechanical Parts|70,000|I−5, R−3|NI+3, A+2|1D×5
63|Cybernetic Parts|250,000|I−4, R−1|NI+4, A+1, NA+2|1D×5
64|Computer Parts|150,000|I−5, R−3|NI+3, A+1, NA+2|1D×5
65|Machine Tools|750,000|I−5, R−4|NI+3, A+1, NA+2|1D×5
66|Vacc Suits|400,000|NA−5, I−3, R−1|NA−1, NI+2, P+1|1D×5`, { note: 'Items 51 to 56 are single units. All others are tons.' }),
];
