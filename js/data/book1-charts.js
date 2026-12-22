// Book 1, Characters and Combat (1981). Values are checked against the printed page, with the published errata applied.
import { chart } from './chart.js';

const SERVICES = 'Navy|Marines|Army|Scouts|Merchants|Other';

export default [
  chart('characteristics', 'Characteristics', 1, 8, `
Place|Characteristic|Measures
1|Strength|Physical power and the force a character can apply
2|Dexterity|Physical coordination
3|Endurance|Determination and stamina
4|Intelligence|IQ
5|Education|Highest level of schooling
6|Social Standing|Class and level of society`, {
    note: 'Roll 2D for each, in this order. Written as six hexadecimal digits, for example 777B77.' }),
  chart('noble-titles', 'Noble Titles', 1, 9, `
Soc|Number|Title
B|11|Knight, Knightess, Dame
C|12|Baron, Baronet, Baroness
D|13|Marquis, Marquesa, Marchioness
E|14|Count, Countess
F|15|Duke, Duchess`),
  chart('skill-eligibility', 'Basic Skill Eligibility', 1, 10, `
Event|Skills
First term of service|2
Each later term of service|1
On receiving a commission|1
On receiving a promotion|1
Scouts: every term|2`),
  chart('mustering-rolls', 'Mustering Out Rolls', 1, 11, `
Reason|Rolls
Per term of service|1
Final rank 1 or 2|+1
Final rank 3 or 4|+2
Final rank 5 or 6|+3`, {
    note: 'Rank 5 or 6: DM +1 on the benefits table. Gambling skill: DM +1 on the cash table. No more than three rolls may be taken on the cash table.' }),
  chart('aging', 'Aging Table', 1, 12, `
Characteristic|Terms 4 to 7 (age 34, 38, 42, 46)|Terms 8 to 11 (age 50, 54, 58, 62)|Terms 12 and up (age 66, 70, 74+)
Strength|−1 (8+)|−1 (9+)|−2 (9+)
Dexterity|−1 (7+)|−1 (8+)|−2 (9+)
Endurance|−1 (8+)|−1 (9+)|−2 (9+)
Intelligence|no effect|no effect|−1 (9+)
Education|no effect|no effect|no effect
Social Standing|no effect|no effect|no effect`, {
    note: 'Make the throw in brackets on 2D at the end of each term from the fourth on, or lose the points shown.' }),
  chart('prior-service', 'Prior Service Table', 1, 14, `
|${SERVICES}
Enlistment|8+|9+|5+|7+|7+|3+
DM +1 if|Intel 8+|Intel 8+|Dext 6+|Intel 6+|Stren 7+|–
DM +2 if|Educ 9+|Stren 8+|Endur 5+|Stren 8+|Intel 6+|–
Draft (1D)|1|2|3|4|5|6
Survival|5+|6+|5+|7+|5+|5+
DM +2 if|Intel 7+|Endur 8+|Educ 6+|Endur 9+|Intel 7+|Intel 9+
Commission|10+|9+|5+|–|4+|–
DM +1 if|Social 9+|Educ 7+|Endur 7+|–|Intel 6+|–
Promotion|8+|9+|6+|–|10+|–
DM +1 if|Educ 8+|Social 8+|Educ 7+|–|Intel 9+|–
Reenlistment|6+|6+|7+|3+|4+|5+`),
  chart('ranks', 'Table of Ranks', 1, 14, `
Rank|${SERVICES}
1|Ensign|Lieutenant|Lieutenant|–|4th Officer|–
2|Lieutenant|Captain|Captain|–|3rd Officer|–
3|Lt Cmdr|Force Cmdr|Major|–|2nd Officer|–
4|Commander|Lt Colonel|Lt Colonel|–|1st Officer|–
5|Captain|Colonel|Colonel|–|Captain|–
6|Admiral|Brigadier|General|–|–|–`),
  chart('benefits', 'Mustering Out: Benefits', 1, 14, `
1D|${SERVICES}
1|Low Psg|Low Psg|Low Psg|Low Psg|Low Psg|Low Psg
2|+1 Intel|+2 Intel|+1 Intel|+2 Intel|+1 Intel|+1 Intel
3|+2 Educ|+1 Educ|+2 Educ|+2 Educ|+1 Educ|+1 Educ
4|Blade|Blade|Gun|Blade|Gun|Gun
5|Travellers’|Travellers’|High Psg|Gun|Blade|High Psg
6|High Psg|High Psg|Mid Psg|Scout Ship|Low Psg|–
7|+2 Social|+2 Social|+1 Social|–|Free Trader|–`, {
    note: 'DM +1 for rank 5 or 6. Name the gun or blade when you receive it. Rolling the same weapon benefit again may be taken as skill in it.' }),
  chart('cash', 'Mustering Out: Cash', 1, 14, `
1D|${SERVICES}
1|1000|2000|2000|20000|1000|1000
2|5000|5000|5000|20000|5000|5000
3|5000|5000|10000|30000|10000|10000
4|10000|10000|10000|30000|20000|10000
5|20000|20000|10000|50000|20000|10000
6|50000|30000|20000|50000|40000|50000
7|50000|40000|30000|50000|40000|100000`, { note: 'DM +1 with gambling skill. No more than three rolls on this table.' }),
  chart('skills-personal', 'Personal Development', 1, 15, `
1D|${SERVICES}
1|+1 Stren|+1 Stren|+1 Stren|+1 Stren|+1 Stren|+1 Stren
2|+1 Dext|+1 Dext|+1 Dext|+1 Dext|+1 Dext|+1 Dext
3|+1 Endur|+1 Endur|+1 Endur|+1 Endur|+1 Endur|+1 Endur
4|+1 Intel|Gambling|Gambling|+1 Intel|+1 Stren|Blade Cbt
5|+1 Educ|Brawling|+1 Educ|+1 Educ|Blade Cbt|Brawling
6|+1 Social|Blade Cbt|Brawling|Gun Cbt|Bribery|−1 Social`),
  chart('skills-service', 'Service Skills', 1, 15, `
1D|${SERVICES}
1|Ship’s Boat|Vehicle|Vehicle|Vehicle|Vehicle|Vehicle
2|Vacc Suit|Vacc Suit|Air/Raft|Vacc Suit|Vacc Suit|Gambling
3|Fwd Obsvr|Blade Cbt|Gun Cbt|Mechanical|Jack-o-T|Brawling
4|Gunnery|Gun Cbt|Fwd Obsvr|Navigation|Steward|Bribery
5|Blade Cbt|Blade Cbt|Blade Cbt|Electronics|Electronics|Blade Cbt
6|Gun Cbt|Gun Cbt|Gun Cbt|Jack-o-T|Gun Cbt|Gun Cbt`),
  chart('skills-advanced', 'Advanced Education', 1, 15, `
1D|${SERVICES}
1|Vacc Suit|Vehicle|Vehicle|Vehicle|Streetwise|Streetwise
2|Mechanical|Mechanical|Mechanical|Mechanical|Mechanical|Mechanical
3|Electronic|Electronic|Electronic|Electronic|Electronic|Electronic
4|Engineering|Tactics|Tactics|Jack-o-T|Navigation|Gambling
5|Gunnery|Blade Cbt|Blade Cbt|Gunnery|Gunnery|Brawling
6|Jack-o-T|Gun Cbt|Gun Cbt|Medical|Medical|Forgery`),
  chart('skills-advanced-8', 'Advanced Education (Education 8+ only)', 1, 15, `
1D|${SERVICES}
1|Medical|Medical|Medical|Medical|Medical|Medical
2|Navigation|Tactics|Tactics|Navigation|Navigation|Forgery
3|Engineering|Tactics|Tactics|Engineering|Engineering|Electronics
4|Computer|Computer|Computer|Computer|Computer|Computer
5|Pilot|Leader|Leader|Pilot|Pilot|Streetwise
6|Admin|Admin|Admin|Jack-o-T|Admin|Jack-o-T`),
  chart('rank-skills', 'Rank and Service Skills', 1, 15, `
Rank or service|Receives
Navy Captain|+1 Social
Navy Admiral|+1 Social
Marine|Cutlass-1
Marine Lieutenant|Revolver-1
Army|Rifle-1
Army Lieutenant|SMG-1
Merchant First Officer|Pilot-1
Scout|Pilot-1`, { note: 'Automatic, once each. They do not use up skill eligibility.' }),
  chart('blades-guns', 'Blades, Polearms and Guns', 1, 17, `
Weapon|+DM|−DM|Wounds|Uses
Dagger|8+|3−|2D|Strength
Blade|9+|4−|2D|Strength
Foil|10+|4−|1D|Strength
Sword|10+|5−|2D|Strength
Cutlass|11+|6−|3D|Strength
Broadsword|12+|7−|4D|Strength
Bayonet|9+|4−|3D|Strength
Spear|9+|4−|2D|Strength
Halberd|10+|5−|3D|Strength
Pike|10+|6−|3D|Strength
Cudgel|8+|4−|2D|Strength
Body Pistol|11+|7−|2D|Dexterity
Auto Pistol|10+|6−|3D|Dexterity
Revolver|9+|6−|3D|Dexterity
Carbine|9+|4−|3D|Dexterity
Rifle|8+|5−|3D|Dexterity
Auto Rifle|10+|6−|3D|Dexterity
Shotgun|9+|3−|4D|Dexterity
SMG|9+|5−|3D|Dexterity
Laser Carbine|10+|5−|4D|Dexterity
Laser Rifle|11+|6−|5D|Dexterity`, {
    note: 'Use this to choose a weapon when you receive blade or gun combat. A characteristic in the +DM range helps your throws. One in the −DM range hurts them.' }),
  chart('retirement', 'Retirement Pay', 1, 23, `
Terms served|Yearly pay
5|Cr4,000
6|Cr6,000
7|Cr8,000
8|Cr10,000
Each term past 8|+Cr2,000`, { note: 'Not paid to characters who served in the Scouts or Other. Collected at any class A or B starport.' }),
  chart('passage-prices', 'Passages', 1, 23, `
Passage|Price|Baggage|Comes with
High|Cr10,000|1 ton|First class cabin, steward service
Middle|Cr8,000|100 kg|Second class cabin. Can be bumped by a high passenger
Low|Cr1,000|10 kg|Cold sleep. Throw 5+ to survive revival`, {
    note: 'A passage covers one trip from one world to the next. Unused tickets cash in at 90% of face value.' }),
  chart('surprise-dms', 'Surprise DMs', 1, 31, `
Situation|DM
Leader skill in party|+1
Tactical skill in party|+1
Military experience|+1
In a vehicle|−1
8 or more adventurers|−1
10 or more animals|−1
Pouncer animals|+1
Battle dress|+2`, { note: 'Each side throws one die and adds its DMs. A lead of 3 or more gives surprise.' }),
  chart('terrain-dms', 'Terrain DMs', 1, 31, `
Terrain|DM
Clear, Road, Open|+3
Prairie, Plain, Steppes|+3
Rough, Hills, Foothills|+2
Broken, Highlands|+2
Mountain, Alpine|+3
Forest, Woods|+1
Jungle, Rainforest|–
River, Stream, Creek|+1
Swamp, Bog, Marsh|−4
Desert, Dunes, Sand Sea|+4
Maritime Surface|+2
Maritime Subsurface|−1
Arctic|+2
City|−4
Building Interior, Cave|−5`, { note: 'Apply to the encounter range throw.' }),
  chart('encounter-range', 'Encounter Range', 1, 31, `
2D|Range
1 or less|Short
2|Close
3|Short
4|Medium
5|Short
6|Medium
7|Medium
8|Long
9|Medium
10|Very Long
11|Long
12|Very Long
13 or more|Very Long`, { note: 'DM from the terrain table.' }),
  chart('ranges', 'Ranges and Range Bands', 1, 32, `
Range|Distance|Bands|Escape DM
Close|In physical contact|0|−1
Short|Sword or polearm point, 1 to 5 m|0|−1
Medium|Pistol range, 6 to 50 m|1 to 2|+1
Long|Rifle range, 51 to 250 m|3 to 10|+2
Very Long|Extreme range, 251 to 500 m|11 to 20|+3`, { note: 'One range band is about 25 meters. More than 20 bands from the nearest enemy is out of range and escaped.' }),
  chart('weapon-prices', 'Weapons and Equipment', 1, 44, `
Weapon|Weight (g)|Ammo weight (g)|Rounds|Length (mm)|Price (Cr)|Ammo price (Cr)
Dagger|(250)|–|–|200|10|–
Blade|350|–|–|300|50|–
Foil|500|–|–|800|100|–
Cutlass|1250|–|–|800|100|–
Sword|1000|–|–|800|150|–
Broadsword|2500|–|–|1200|300|–
Bayonet|250|–|–|(+)200|10|–
Spear|2000|–|–|3000|10|–
Halberd|2500|–|–|2500|75|–
Pike|3000|–|–|4000|40|–
Cudgel|1000|–|–|1500|10|–
Body Pistol|250|50|6|100|500|20
Automatic Pistol|750|250|15|175|200|10
Revolver|900|100|6|200|150|5
Carbine|3000|125|10|750|200|10
Rifle|4000|500|20|1000|200|20
Automatic Rifle|5000|500|20|1000|1000|20
Shotgun|3750|750|10|1000|150|10
Submachinegun|2500|500|30|450|500|20
Laser Carbine|5000|–|–|800|2500|–
LC Power Pack|3000|–|50|–|1000|200
Laser Rifle|6000|–|–|1000|3500|–
LR Power Pack|4000|–|100|–|1500|300
Telescopic Sights|800|–|–|–|200|–
Electronic Sights|1500|–|–|–|2000|–
Silencer|600|–|–|(+)200|200|–
Shoulder Stock|1000|–|–|(+)350|75|–
Folding Stock|500|–|–|(−)300|100|–`, { note: 'A dagger worn on the body does not count against load.' }),
  chart('weapon-tech', 'Weapon Tech Levels', 1, 37, `
Weapon|TL
Spear, Cudgel|0
Dagger, Sword, Pike|1
Broadsword, Halberd|2
Blade, Foil, Cutlass, Bayonet|3
Revolver, Shotgun|4
Automatic Pistol, Carbine, Rifle, Submachinegun, Shoulder Stock|5
Automatic Rifle, Telescopic Sights, Silencer, Folding Stock|6
Body Pistol|7
Laser Carbine|8
Laser Rifle, Electronic Sights|9`),
  chart('armor', 'Body Armor', 1, 44, `
Armor|TL|Price (Cr)|What it is
Jack|1|50|Leather or synthetic jacket or body suit
Mesh|7|150|Leather or synthetic jacket reinforced with metal mesh
Cloth|6|250|Ballistic cloth suit
Reflec|10|1500|Reflective body suit, worn under other clothing or armor
Ablat|9|75|Anti-laser jacket that vaporizes when hit
Vacc Suit|8|10000|Vacuum suit and helmet. Counts as cloth when attacked
Combat Armor|11|20000|Sealed personal armor. Needs vacc suit-1. Military only
Battle Dress|13|200000|Powered armor. Needs vacc suit-1. Military only`),
  chart('weapons-table', 'Weapons Table', 1, 45, `
Weapon|Uses|Required|DM if below|Advantage at|DM if at or above|Weakened DM
Hands|Str|6|−2|9|+1|−2
Claws, Teeth, Horns, Hooves, Stinger, Thrasher|–|–|–|–|–|–
Club|Str|5|−4|8|+2|−1
Dagger|Str|4|−2|8|+2|−2
Blade|Str|5|−2|9|+1|−2
Foil|Str|5|−1|10|+1|−2
Cutlass|Str|7|−2|11|+2|−4
Sword|Str|6|−2|10|+1|−3
Broadsword|Str|8|−4|12|+2|−4
Bayonet|Str|5|−2|9|+2|−2
Spear|Str|5|−1|9|+2|−3
Halberd|Str|6|−2|10|+2|−3
Pike|Str|7|−3|10|+2|−3
Cudgel|Str|5|−1|8|+2|−1
Body Pistol|Dex|8|−3|11|+1|–
Automatic Pistol|Dex|7|−2|10|+1|–
Revolver|Dex|7|−2|9|+1|–
Carbine|Dex|5|−1|9|+1|–
Rifle|Dex|6|−2|8|+1|–
Automatic Rifle|Dex|7|−2|10|+2|–
Shotgun|Dex|4|−1|9|+1|–
Submachinegun|Dex|6|−2|9|+2|–
Laser Carbine|Dex|6|−3|10|+2|–
Laser Rifle|Dex|7|−3|11|+2|–`),
  chart('weapons-matrix', 'Weapons Matrix (DM by armor)', 1, 46, `
Weapon|Nothing|Jack|Mesh|Cloth|Reflec|Ablat|Combat
Hands|+1|−1|−4|−4|0|−1|−6
Claws|+3|0|0|+1|−1|−3|−7
Teeth|+2|+1|−1|0|−2|−4|−7
Horns|+2|+1|0|−1|+2|−2|−5
Hooves|+3|+3|+2|+2|+3|+2|−6
Stinger|+4|+3|0|+1|+2|0|−6
Thrasher|+7|+7|+4|+4|+7|+4|0
Club|0|0|−2|−3|0|−2|−7
Dagger|0|−1|−4|−4|0|−2|−7
Blade|+1|0|−4|−4|+1|−3|−5
Foil|+2|0|−4|−3|+2|−2|−6
Cutlass|+4|+3|−2|−3|+4|−2|−6
Sword|+3|+3|−3|−3|+3|−2|−6
Broadsword|+5|+5|+1|0|+5|+1|−4
Bayonet|+2|+1|0|−1|+2|−2|−6
Spear|+1|0|−2|−2|−1|−3|−6
Halberd|+4|+3|−2|−3|+4|−2|−5
Pike|+1|0|−2|−2|−1|−3|−6
Cudgel|0|0|−2|−3|0|−2|−7
Body Pistol|0|0|−2|−4|−4|−2|−7
Automatic Pistol|+1|+1|−1|−3|+1|−1|−5
Revolver|+1|+1|−1|−3|+1|−1|−5
Carbine|+2|+2|0|−3|+2|−1|−5
Rifle|+3|+3|0|−3|+2|+1|−5
Automatic Rifle|+6|+6|+2|−1|+6|+3|−3
Shotgun|+5|+5|−1|−3|+5|+2|−5
Submachinegun|+5|+5|0|−3|+5|+2|−4
Laser Carbine|+2|+2|+1|+1|−8|−7|−6
Laser Rifle|+3|+3|+2|+2|−8|−7|−6`, { note: 'Ablat: each laser hit lowers its DM by 1.' }),
  chart('range-matrix', 'Range Matrix (DM by range)', 1, 47, `
Weapon|Close|Short|Medium|Long|Very Long|Wound
Hands|+2|+1|no|no|no|1D
Claws|+1|+2|no|no|no|2D
Teeth|+1|+2|no|no|no|2D
Horns|−1|+1|no|no|no|2D
Hooves|−1|+2|no|no|no|2D
Stinger|+4|+2|no|no|no|3D
Thrasher|+5|+1|no|no|no|2D
Club|+1|+2|no|no|no|2D
Dagger|+1|−1|no|no|no|2D
Blade|+1|+1|no|no|no|2D
Foil|−1|0|no|no|no|1D
Cutlass|−4|+2|no|no|no|3D
Sword|−2|+1|no|no|no|2D
Broadsword|−8|+3|no|no|no|4D
Bayonet|−1|+2|no|no|no|3D
Spear|−2|+1|no|no|no|2D
Halberd|0|+1|no|no|no|3D
Pike|−4|+4|no|no|no|3D
Cudgel|0|0|no|no|no|2D
Body Pistol|+2|+1|−6|no|no|2D
Automatic Pistol|+1|+2|−4|−6|no|3D
Revolver|+1|+2|−3|−5|no|3D
Carbine|−4|+1|−2|−4|−5|3D
Rifle|−4|+1|0|−1|−3|3D
Automatic Rifle|−8|0|+2|+1|−2|3D
Shotgun|−8|+1|+3|−6|no|4D
Submachinegun|−4|+3|+3|−3|−9|3D
Laser Carbine|−2|+1|+1|+1|0|4D
Laser Rifle|−4|+2|+2|+2|+1|5D
Telescopic Sights|–|–|–|+4|+4|–
Electronic Sights|–|–|–|+4|+4|–
Shoulder Stock|−1|−1|+1|+1|–|–
Folding Stock|–|–|−1|−1|−1|–`, {
    note: 'The printed page lists Claws twice and has no Teeth row. The second row is shown here as Teeth, and Claws use the 2D wound given in the errata.' }),
  chart('gravity-load', 'Load by World Size', 1, 48, `
World size|Normal load|Double load|Triple load
0|200%|400%|600%
1|187.5%|375%|562.5%
2|175%|350%|525%
3|162.5%|325%|487.5%
4|150%|300%|450%
5|137.5%|275%|412.5%
6|125%|250%|375%
7|112.5%|225%|337.5%
8|100%|200%|300%
9|87.5%|175%|262.5%
A|75%|150%|225%`, { note: 'Percentage of the character’s Strength, in kilograms.' }),
  chart('zero-g', 'Zero Gravity DMs', 1, 157, `
Situation|DM
Firing a weapon|−4
Using a handhold|+5
Making a swing or blow|−6
Dexterity 9+|+2
Dexterity 11+|+2 more`, { errata: true, note: 'Throw 10+ each combat round to keep control in zero gravity. Laser carbines and laser rifles have no recoil.' }),
  chart('archaic-firearms', 'Archaic Firearms', 1, 43, `
Weapon|TL|Weight (g)|Fires as|Loading and limits
Hand Cannon|2|5000|Body pistol|2 rounds to load. Not at close range
Flintlock Musket|3|4000|Carbine|1 round to load, may not evade. Throw 4+ to avoid a misfire. Not at very long range
Percussion Rifle|4|4000|Rifle|1 round to load, may not evade. No misfire
Muzzle-loading Pistol|3 or 4|1500|Body pistol|Loads like the musket or percussion rifle
Percussion Revolver|4|1000|Revolver|8 rounds to load, or 2 rounds to swap a loaded cylinder (300 g)`),
];
