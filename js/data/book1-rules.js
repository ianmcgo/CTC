// Book 1 rules, condensed to what is needed in play.
// Markup: "!chart id", "!fig id", "!art id", "> errata note", "- list", "1. list", **bold**, _italic_, [text](#/route).
export default [
{ id: 'basics', book: 1, page: 6, title: 'Dice and Conventions', sections: [
  { id: 'throws', title: 'Throws', page: 6, text: `
Everything is rolled on six-sided dice. **2D** means two dice added together, **1D** one die, and **2D−7** two dice less seven.

- **8+** means throw 8 or higher to succeed. **5−** means 5 or lower. A bare number must be thrown exactly.
- Throws are on two dice unless the rule says otherwise.
- A **DM** (die modifier) is added to or taken from the roll. DMs that apply together are cumulative.` },
  { id: 'ways-to-play', title: 'Ways to Play', page: 5, text: `
- **Solitaire.** One player handles everything the rules cover: generate a character, a ship or a subsector, or trade from world to world and react to what the encounter tables bring.
- **Scenario.** A single adventure with a set situation and goal.
- **Campaign.** A continuing game in one universe, with characters carried from adventure to adventure.` },
]},
{ id: 'characters', book: 1, page: 8, title: 'Creating a Character', sections: [
  { id: 'creation-steps', title: 'Checklist', page: 29, text: `
1. Roll the six characteristics, 2D each.
2. Choose a service and try to enlist. If rejected, submit to the draft.
3. Throw for survival.
4. Throw for a commission, or for promotion if already commissioned.
5. Take this term's skills: for service, commission, promotion, and automatic skills.
6. After the fourth and every later term, throw for aging.
7. Throw for reenlistment. If staying (or if the throw is exactly 12), go back to step 3.
8. Muster out: roll for benefits and cash.` },
  { id: 'characteristics', title: 'Characteristics', page: 8, text: `
!chart characteristics
Starting values run from 2 to 12. Later changes can take them from 1 to 15, but a player character never exceeds 15. The string of six digits is the **Universal Personality Profile** (UPP). Digits above 9 are written A to F.
!chart noble-titles
Social Standing of B or more carries a hereditary title. A Baron may use _von_, _haut_ or _hault_ before the surname instead.` },
  { id: 'character-sheet', title: 'Character Sheet', page: 28, text: `
Write a character in three short lines: rank and name, UPP, age, terms and money. Then skills. Then belongings.

**Merchant Captain Alexander Jamison** 779C99, Age 38, 5 terms, Cr31,200
Dagger-1, Cutlass-1, Vacc Suit-1, Pilot-2, Body Pistol-1, SMG-1, Electronic-3
_Owns a type A free trader, with ten years of payments remaining._

The full form is for your more important characters.
!fig tas-form-2` },
  { id: 'enlistment', title: 'Enlistment and the Draft', page: 9, text: `
All characters start at age 18. You get **one** enlistment attempt: throw the service's number on 2D, adding both DMs if you qualify for both. If it fails, roll 1D for the draft and serve where it sends you, even if that is the service that just refused you.

A draftee cannot throw for a commission in the first term.
!chart prior-service` },
  { id: 'terms', title: 'Terms of Service', page: 10, text: `
Each term is four years.

- **Survival.** Throw the number or die in service.
- **Commission.** One attempt each term until it succeeds. It makes you rank 1.
- **Promotion.** Once commissioned, one attempt each term, including the term you were commissioned.
- Scouts and Other have no commissions or promotions.
- **Optional survival rule.** Agree before you start: a failed survival throw means injury instead of death. The character leaves the service having served only two years of that term.
!chart ranks` },
  { id: 'skills-gained', title: 'Skills Gained', page: 10, text: `
!chart skill-eligibility
For each skill, pick one of the four tables **before** rolling 1D. The fourth table is only for Education 8+.

Blade combat, gun combat and vehicle must be turned into one named weapon or vehicle as soon as they are received.
!chart skills-personal
!chart skills-service
!chart skills-advanced
!chart skills-advanced-8
!chart rank-skills
> Skill limit: a character may not have more total skill levels than Intelligence plus Education. Level-0 skills do not count.` },
  { id: 'reenlistment', title: 'Reenlistment and Retirement', page: 11, text: `
Throw the reenlistment number every term, with no DMs. Miss it and you must leave. Throw exactly **12** and you must serve another term whether you want to or not.

You may leave after any term, and may serve up to seven terms by choice. More than seven happens only through a throw of 12. Leaving after the fifth term or later is retirement.
!chart retirement` },
  { id: 'mustering-out', title: 'Mustering Out', page: 11, text: `
!chart mustering-rolls
Say which table you are using before each roll.
!chart benefits
!chart cash
- **Gun or blade.** Choose the type at once.
- **Travellers'.** Membership in the [Travellers' Aid Society](#/rules/benefits/travellers-aid). Rolling it again has no effect.
- **Scout ship.** A type S scout/courier on loan. See [Ships as benefits](#/rules/benefits/ship-benefits).
- **Free Trader.** A type A merchant ship with its mortgage.` },
  { id: 'aging', title: 'Aging', page: 12, text: `
Aging starts at 34, the end of the fourth term, and repeats every four years.
!chart aging
**Aging crisis.** If aging takes a characteristic to 0, throw 8+ to survive, with a DM for the medical skill of whoever is attending. A survivor recovers at once under slow drug, ages 1D months, and the characteristic becomes 1. Without slow drug the character is laid up for those months instead. Repeat for each characteristic that reaches 0.

Physical age is what counts. Low passage and drugs can make it differ from the calendar.` },
  { id: 'npcs', title: 'Non-player Characters', page: 13, text: `
Generate them the same way as player characters. When hiring for a job, generate people until one has the skill needed, or assign the skill and a few others. Most hirelings are loyal while they are treated well. Use the [reaction table](#/chart/reactions) to judge doubtful ones. Keep unused characters for later.` },
  { id: 'services', title: 'The Six Services', page: 13, text: `
- **Navy.** The interstellar fleet that patrols between the stars.
- **Marines.** Fighting troops carried on starships. They board, repel boarders, and guard starports and naval bases.
- **Army.** Planetary armed forces and mercenaries.
- **Scouts.** Explore and survey, and carry messages between worlds.
- **Merchants.** Crews of the big trading lines and of independent free traders.
- **Other.** Everything else, from ordinary trades to the underworld. Read the career from the skills it produced.` },
]},
{ id: 'skills', book: 1, page: 16, title: 'Skills', sections: [
  { id: 'skill-levels', title: 'Skill Levels', page: 16, text: `
Receiving a skill gives level-1. Receiving it again adds one level. All player characters have level-0 in every weapon.

**Level-0** means enough familiarity for ordinary use, but not for risky or fancy work. The referee may grant it in air/raft, ATV, forward observer, steward, vacc suit and weapons.` },
  { id: 'weapon-skills', title: 'Weapon Skills', page: 16, text: `
- **Brawling.** Hands, clubs and bottles.
- **Blade Combat.** Choose one blade or polearm each time.
- **Gun Combat.** Choose one gun each time.
- **Gunnery.** Ship's weapons: lasers, sandcasters and missiles. Qualifies the character as a gunner.
!chart blades-guns` },
  { id: 'admin', title: 'Administration', page: 17, text: `
Deal with officials and paperwork without trouble: **7+**. DM +2 per level, −3 if unskilled. When working inside a bureaucracy, DM +1 per level.` },
  { id: 'air-raft', title: 'Air/Raft', page: 17, text: `
Covers air/rafts, floaters, fliers and all grav vehicles. Avoid a mishap in bad weather, chases or high speed: **5+**. DM +1 per level, −1 for extreme weather, an old craft or gunfire. Roll once for a short chase, two or three times for a long flight.` },
  { id: 'atv', title: 'ATV', page: 18, text: `
Covers all terrain and armored fighting vehicles. Mechanical breakdown: **11+** per day. DM +1 per level to avoid bogging down or being trapped. Also allows better speed, diagnosis and repairs.` },
  { id: 'bribery', title: 'Bribery', page: 18, text: `
First roll on the [reaction table](#/chart/reactions), and do not offer to someone who reacts badly. The official accepts on the world's **law level or less**. DM +5 if unskilled, −1 per level, −2 if the reaction was 12. If refused, you may double the money and try once more. If it fails, a throw of **3−** means the offer is reported.` },
  { id: 'computer', title: 'Computer', page: 18, text: `
Operate and program computers on ground or ship. Can write programs. See [Writing programs](#/rules/computers/writing-programs). A new program has a hidden fatal flaw on a throw of exactly **7**. If not, on **5−** it carries a hidden DM of −1 or −2 (even chance).` },
  { id: 'electronics', title: 'Electronics', page: 18, text: `
Use, repair and build electronic devices, including energy weapons. The skill is a DM on a throw the referee sets for the job.
> To set a throw, allow the skill level, +1 for high Intelligence (such as 10+), +1 for high Education (such as 9+), about −5 with no tools and −3 in poor conditions. Allow one try per hour, four hours, day or week, as suits the job.` },
  { id: 'engineering', title: 'Engineering', page: 19, text: `
Run and maintain maneuver drives, jump drives and power plants. Required for ship's engineers. DM +1 per level on engineering problems, or +2 per level if the referee prefers.` },
  { id: 'forgery', title: 'Forgery', page: 19, text: `
Forged papers are detected on **6+**, DM −2 per level. Papers are checked when the world's law level or less is thrown, about once or twice a day.` },
  { id: 'forward-observer', title: 'Forward Observer', page: 19, text: `
Call in and adjust artillery or orbital fire. The first shots always miss. After that, throw **11+** to hit each two-minute turn. DM +4 per level, +1 per turn of adjustment, −4 if unskilled.` },
  { id: 'gambling', title: 'Gambling', page: 19, text: `
- **Casino:** bets up to Cr5,000, win on **9+**.
- **Private game:** bets of Cr50 to Cr5,000, win on **8+**.
- DM +1 per level. The house always wins on an exact 2.
- A game is crooked on **10+**. Gambling-3 or better spots it on **7+**.
- Gambling-4 or better may be suspected of cheating on **9+**, DM −1 per level over 4. You may play below your true skill to avoid this.` },
  { id: 'gunnery', title: 'Gunnery', page: 19, text: `
Fire the turret weapons of starships and small craft, and similar weapons on vehicles. DM as given in [ship combat](#/rules/ship-combat/laser-fire).` },
  { id: 'jack-of-all-trades', title: 'Jack of All Trades', page: 20, text: `
Attempt things you have no skill in, as if you had level-0. It never counts as level-1 and never qualifies you for a job such as pilot or medic. Consider the character's Intelligence, Education and tools.` },
  { id: 'leader', title: 'Leader', page: 20, text: `
Needed to control more than six hirelings or soldiers. DM +1 per level on the [reaction table](#/chart/reactions) at first meeting. Leader-3 gets orders obeyed without hesitation. Leader-4 gives a positive DM when recruiting.` },
  { id: 'mechanical', title: 'Mechanical', page: 20, text: `
Use and repair mechanical devices and non-energy weapons. Does not cover ship engineering. The skill is a DM on a throw the referee sets, taking account of tools, Strength, Dexterity and Education.` },
  { id: 'medical', title: 'Medical', page: 20, text: `
- **Medical-1:** may serve as a starship medic.
- **Medical-2:** DM +1 when reviving low passengers.
- **Medical-3:** a licensed doctor. With Dexterity 8+, also a surgeon.
- **Aliens:** treat your level as 2 lower.` },
  { id: 'navigation', title: 'Navigation', page: 21, text: `
Plot courses in space. Required for ship's navigators. DM +1 per level to find position or direction, including on a planet if the night sky is visible.` },
  { id: 'pilot', title: 'Pilot', page: 21, text: `
Fly starships and interplanetary ships of 100 tons or more. Also counts as ship's boat at one level lower. The reverse is not true.` },
  { id: 'ships-boat', title: 'Ship’s Boat', page: 21, text: `
Fly small craft under 100 tons. Examples of its use:

- Escape an attack on contact: **10+**, DM + skill. If not, avoid being hit: **8+**, DM + skill. Alternate until you escape or are hit. When hit, **5+** cripples the craft, 4− destroys it.
- Land in bad weather: **9+**, DM +2 per level above 1.` },
  { id: 'steward', title: 'Steward', page: 22, text: `
Care for passengers, including cooking. Anyone may be hired as a steward, but the skill helps in getting the job. High passengers require one.` },
  { id: 'streetwise', title: 'Streetwise', page: 22, text: `
Deal with local subcultures: find information, hire people, buy or sell contraband. The referee sets the throw, for example 5+ for the name of a helpful official or 9+ for good guns at a low price. DM + level, or −5 if unskilled.` },
  { id: 'tactics', title: 'Tactics', page: 22, text: `
Small unit fighting, up to 1,000 troops or single ships. Gives DM +1 for surprise and helps morale. The referee may use it as a DM at a critical moment.` },
  { id: 'vehicle', title: 'Vehicle', page: 22, text: `
Choose one type at once: ground car, watercraft, winged craft (including helicopters), hovercraft or grav belt. With ground car, winged craft and watercraft you may use similar vehicles at one level lower. Used for driving, avoiding accidents, and repairs.
> The errata replace the groups with: Aircraft (helicopter, propeller or jet), Grav Vehicle, Tracked Vehicle, Wheeled Vehicle, and Watercraft (small, large, hovercraft or submersible). In aircraft and watercraft, use similar vehicles at one level lower.` },
  { id: 'vacc-suit', title: 'Vacc Suit', page: 22, text: `
Avoid a dangerous situation when running, jumping, hiding or doing anything unusual in a suit: **10+**, DM +4 per level. To fix it when it happens: **7+**, DM +2 per level, −4 if unskilled. Combat armor and battle dress need vacc suit-1.` },
]},
{ id: 'benefits', book: 1, page: 23, title: 'Passages, Aid and Ships', sections: [
  { id: 'passages', title: 'Passages', page: 23, text: `
!chart passage-prices
**Low passage** is cold sleep. On arrival throw **5+** to be revived or die. DM +1 if a medic-2 or better attends, −1 if Endurance is 6 or less. You do not age in cold sleep.` },
  { id: 'travellers-aid', title: 'Travellers’ Aid Society', page: 24, text: `
Runs hostels at class A and B starports for members and guests. Membership is for life and cannot be transferred. It pays a dividend of **one high passage every two months**, which may be used, sold or kept.

To buy in: throw **4+** to avoid a blackball, then pay Cr1,000,000. One application per person.` },
  { id: 'ship-benefits', title: 'Ships as Benefits', page: 24, text: `
- **Scout ship.** A 100-ton type S on indefinite loan. Fuel is free at scout bases and maintenance free at scout bases in class A or B starports. The holder pays all other costs, may not sell the ship, and may be called back to duty. Only one per character.
- **Free Trader.** A 200-ton type A with forty years of payments owing. Each further receipt of the benefit counts as ten years already paid, and makes the ship ten years older. Payments are due monthly. See [Ship finance](#/rules/ship-economics/financing).` },
]},
{ id: 'combat', book: 1, page: 30, title: 'Personal Combat', sections: [
  { id: 'combat-procedure', title: 'Procedure', page: 30, text: `
1. Set up. Which side has surprise? What is the range? Does anyone avoid or escape?
2. Fight a round of 15 seconds. Everyone states movement, then everyone states targets and attacks. Total the DMs and throw. Apply all wounds together at the end of the round. Throw morale for any side with 25% casualties. Repeat.
3. Afterwards, treat the wounded and regroup.
!fig combat-throw` },
  { id: 'surprise', title: 'Surprise', page: 30, text: `
Each side rolls 1D. A side that rolls 3 or more above the other has surprise.
!chart surprise-dms
The side with surprise may avoid the encounter, or attack without reply until surprise is lost. It is lost when anyone gives the alarm:

- Any unsilenced shot does so. Silenced pistols, lasers, and guns in vacuum make no noise.
- Someone hit but still conscious will cry out.
- If someone falls silently, a comrade not under attack notices on **9+**.` },
  { id: 'encounter-range', title: 'Range, Escape and Avoidance', page: 31, text: `
Throw 2D, DM for terrain, for the starting range.
!chart terrain-dms
!chart encounter-range
- A side with surprise can always avoid contact.
- Outnumbered non-player characters with surprise avoid on **7+**.
- With no surprise, either side may try to escape before contact on **9+**, with the DM below. After fighting starts, the only way out is to move away.
!chart ranges` },
  { id: 'movement', title: 'Movement', page: 32, text: `
Use a line grid, with one line for each range band. Characters whose markers touch are at close range. Others in the same band are at short range.
!fig line-grid
Every round each character chooses one:

- **Evade.** No attack and no parry. Attackers take a DM of −1 at close or short range, −2 at medium, −4 at long or very long.
- **Close range.** Walk 1 band or run 2. Running counts as a combat blow against Endurance and prevents attacking.
- **Open range.** The same, moving away. You can go from close range to one band away in one walking move.
- **Stand.**` },
  { id: 'to-hit', title: 'Hitting', page: 33, text: `
Throw **8+** on 2D to hit. Add up:

- Skill level in the weapon. With no skill at all, −5 (player characters always have at least 0).
- Strength or Dexterity DM: [Weapons Table](#/chart/weapons-table)
- Target's armor: [Weapons Matrix](#/chart/weapons-matrix)
- Range: [Range Matrix](#/chart/range-matrix)
- Target evading, parrying, or behind cover
- Drawing the weapon this round, −3

**Parry.** Against brawling and blade attacks, a defender with a brawling or blade weapon takes their own skill off the attacker's throw. A rifle or carbine parries as a cudgel. The same weapon can attack and parry in one round. An untrained defender gives the attacker +3.
!chart weapons-table
!chart weapons-matrix
!chart range-matrix` },
  { id: 'wounds', title: 'Wounds and Death', page: 33, text: `
A hit does the dice shown in the Range Matrix. Each die is one wound and must come off a single characteristic: Strength, Dexterity or Endurance. The wounded player chooses which.

**First blood.** The first wound a character takes in a fight is different: the **whole** wound comes off one of the three, chosen at random. It can knock out or kill at once.

- **One characteristic at 0:** unconscious for 10 minutes.
- **Two at 0:** seriously wounded, unconscious for 3 hours.
- **All three at 0:** dead.

Points left over once a characteristic reaches 0 go to another one.
> First blood applies once per fight, even to someone already wounded. Wounds do not change a character's DMs until the fight is over.` },
  { id: 'recovery', title: 'Recovery', page: 34, text: `
- **Never unconscious, or one at 0:** after the fight or on waking, characteristics return halfway to full, rounded down. Full recovery takes 30 minutes with a medical kit and medical-1, or three days of rest.
- **Two at 0:** on waking, characteristics stay at the wounded level, or 1 if at 0. Recovery needs a medical facility and medical-3, and takes 5D days. Rest alone will not do it.
> Keep wounds from separate fights apart, since they heal at different times.` },
  { id: 'endurance', title: 'Endurance: Blows and Swings', page: 35, text: `
- **Surprise blows.** Unlimited while you have surprise.
- **Combat blows.** As many as your Endurance at the start of the fight. After that, rest 30 minutes.
- **Weakened blows.** Unlimited, at the weakened DM in the Weapons Table. You may choose these to save your allowance.
- **Special blows.** Against the helpless. Free, with no penalty.

One blow per round. Guns are not limited by Endurance.` },
  { id: 'morale', title: 'Morale', page: 36, text: `
Once 25% of a party is unconscious or dead, throw **7+** each round to stand and fight. DM +1 if a military unit, +1 if a leader is present, +1 if the leader has tactics, −2 if the leader has been killed (two rounds, or until replaced), −2 if casualties are over 50%.` },
  { id: 'load', title: 'Weight and Load', page: 36, text: `
A character carries Strength in kilograms without penalty. Clothing, personal armor, holsters and belts are free.

- **Double load:** Strength, Dexterity and Endurance −1 each.
- **Triple load:** −2 each, and only for members of a military unit.
!chart gravity-load` },
  { id: 'special-combat', title: 'Special Situations', page: 42, text: `
- **Drawing.** A holstered or slung weapon fired the round it is drawn has DM −3. In a straight draw, each rolls 2D + Dexterity. The highest shoots first.
- **Automatic fire.** Submachineguns and auto rifles fire four-round bursts and roll to hit twice. Up to two people next to the target who are not evading are also attacked at −3. An auto rifle on single shots uses the rifle row.
- **Shotguns.** One shot attacks up to three others next to the target in a group, human-sized or smaller. DM +2 against flying targets.
- **Thrown blades.** Dagger, blade or bayonet at short range: throw **18+**, DM + Dexterity + skill. Does 2D.
- **Coup de grace.** Kill a helpless target at close range in one round with any gun or blade.
> **Thrown polearms.** As thrown blades, but the thrower's Strength must be at least three times the weapon's weight in kilograms. Any throw counts as a combat blow.
> **Long weapons.** Spears, halberds and pikes use the Short column only for the first round at short range. After that use the Close column.
> **Reloading.** One round, during which you are treated as evading. A revolver takes two, or one if you do not evade. A shotgun takes two.
> **Darkness.** Total darkness limits fighting to close and short range, and guns beyond that take −9. In partial darkness, sight reaches medium range and guns take −6. Electronic sights cancel both.
> **Cover and concealment.** Firing from behind cover gives your attackers −4, from concealment −1. Someone fully in cover cannot be attacked.
> **Zero gravity.** See the table.
!chart zero-g` },
]},
{ id: 'equipment-combat', book: 1, page: 37, title: 'Weapons and Armor', sections: [
  { id: 'weapon-list', title: 'Weapons', page: 37, text: `
!chart weapon-prices
!chart weapon-tech
- **Clubs** are found on the spot and cost nothing (1D × 500 g). A pistol can be a club. A bottle is a club once, then a dagger at −1.
- **Bayonet.** Fits a rifle only. Off the rifle it is a dagger or blade.
- **Body pistol.** Non-metallic, hard for weapon detectors to find.
- **Auto pistol and SMG** share ammunition but not magazines. **Rifle and auto rifle** share both.
- **Auto rifle belt.** 100 rounds, Cr120, 2.5 kg, three rounds to reload.
- **Lasers** run from a backpack power pack: 50 shots for the carbine, 100 for the rifle. Commercial recharge costs Cr200 or Cr300. A ship's power plant does it free.` },
  { id: 'accessories', title: 'Accessories', page: 40, text: `
- **Telescopic sights.** Rifles and carbines. DM +4 at long and very long range. Rough handling knocks them out of line on **7+**, and they then always miss until fixed.
- **Electronic sights.** The same, and they work in the dark.
- **Silencer.** Body pistol, automatic pistol and revolver. It cannot be holstered.
- **Shoulder stock.** Pistols. Five rounds to fit or remove.
- **Folding stock.** Carbine, rifle and shotgun. DM −1 at all ranges when folded.
- **Holsters, slings and scabbards** cost 10% to 20% of the weapon.
> The revolver's description says it takes no silencer, while the accessory list and the errata say it does. This app allows it.` },
  { id: 'armor-list', title: 'Armor', page: 41, text: `
!chart armor
- Only one type of armor at a time, except reflec, which goes under anything. Use the better DM of the two.
- **Vacc suit.** Six hours of air. Weighs 10 kg at TL 8, less 2 kg per level above, nothing at TL 13. Needs vacc suit-0.
- **Battle dress.** Doubles Strength, gives unlimited Endurance for lifting and fighting, and DM +2 for surprise.` },
  { id: 'archaic', title: 'Archaic Firearms', page: 42, text: `
Found on low technology worlds. The owner must also carry powder and balls, and caps for percussion weapons.
!chart archaic-firearms` },
]},
];
