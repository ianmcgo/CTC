// Book 2 rules, condensed to what is needed in play. See book1-rules.js for the markup.
export default [
{ id: 'travelling', book: 2, page: 4, title: 'Travelling', sections: [
  { id: 'interplanetary', title: 'Interplanetary Travel', page: 4, text: `
Ships accelerate to the midpoint, turn around, and slow down for the second half. Distance in meters, time in seconds, acceleration in meters per second squared (1 G = 10).
!fig journey
!chart travel-times
!chart typical-distances
There is rarely a scheduled service between worlds of one system. Use your own craft or charter one.` },
  { id: 'interstellar', title: 'Jump Travel', page: 4, text: `
Jump drives are rated 1 to 6, the number of parsecs (hexes) covered in one jump. **Every jump takes about one week**, whatever the distance. Go out to 100 diameters first: about 5 hours at 1 G from a size 8 world.

A trading ship makes two jumps a month: a week in jump, then a week in the system for fuel, cargo and passengers. In a hurry, a ship can refuel at a gas giant and jump again at once, one jump per week.` },
  { id: 'passage-types', title: 'Passage', page: 4, text: `
Tickets cover one jump from starport to starport, whatever its length.
!chart passage-prices
A middle passenger bumped by a high passenger gets the ticket back and nothing more.

**Working passage.** Fill a vacant crew job for passage and board but no pay. You need some skill in the job, or jack of all trades. Baggage 1 ton. After three jumps you are due normal pay.` },
  { id: 'space-hazards', title: 'Hazards and Customs', page: 5, text: `
- **Low lottery.** The captain puts in Cr10 per low passenger. Each guesses how many will survive. If the winner dies, the captain keeps the pot.
- **Hijacking.** Throw 3D for **18** each voyage with non-player passengers. Weapons other than blades and daggers are normally locked away. With the anti-hijack program running, hijackers reach the bridge only on **5−**.
- **Skipping.** A commercial ship is running from its payments on **12+**. Such a ship must throw **12+** at each landing to avoid a repossession attempt, DM +1 per 5 parsecs from home (up to +9), −2 if it called at the same world twice in two months.
- **Piracy.** See [Starship encounters](#/rules/ship-encounters/ship-encounter).` },
  { id: 'malfunctions', title: 'Malfunctions', page: 6, text: `
**Refined fuel** is safe. **Unrefined fuel** is cheap or free, from starports, gas giants, lakes and oceans, but raises the risk in ships not built for it.

**Drive failure.** Throw each week.
!chart drive-failure
On a failure, throw **7+** for each drive in use to see which have stopped. Without a power plant, batteries give life support for 1D days. Temporary repair: **10+** per day, DM + engineering skill. Proper repairs need a starport.

**Misjump.** Throw at each jump.
!chart misjump
A misjumped ship goes 1D dice of hexes (roll 1D for how many dice, then roll them) in a random direction (1D), and spends 1D weeks in jump.` },
]},
{ id: 'ship-economics', book: 2, page: 7, title: 'Starship Economics', sections: [
  { id: 'financing', title: 'Buying a Ship', page: 7, text: `
Pay **20%** down. When the ship is finished, pay **1/240 of the cash price each month for 480 months**. The total comes to 220% of the price over 40 years. Banks expect a plan that shows the payments can be met.

**Subsidized merchants** (600 tons and up in the text) run a set route of 2 to 12 worlds. You pay the 20%, the government pays the rest and takes half the gross receipts. The ship may be called up in an emergency.` },
  { id: 'expenses', title: 'Running Costs', page: 7, text: `
!chart ship-expenses
!chart crew-salaries
Annual maintenance takes two weeks at a class A or B starport.` },
  { id: 'revenue', title: 'Cargo, Passengers and Mail', page: 8, text: `
!chart ship-revenue
1. Name the worlds in jump range and roll cargo for each.
2. Choose a destination and load whole lots. A lot cannot be split.
3. Roll passengers for that destination.
!chart cargo
!chart passengers
Passage and cargo rates are the same whatever the jump number.

**Mail.** Subsidized merchants may take a contract: 5 tons set aside, ship armed, gunner carried, Cr25,000 a trip. **Private messages:** on **9+** someone asks a random crew member to carry one for Cr20 to Cr120.` },
  { id: 'trade-customs', title: 'Trade Customs and Charters', page: 9, text: `
- Goods loaded in orbit are delivered in orbit. Goods loaded on the surface are delivered to the surface.
- Shuttles at class A, B and C starports cost Cr10 per ton and Cr20 to Cr120 per passenger.
- **Charter, non-starship:** Cr1 per ton per hour, 12 hours minimum.
- **Charter, starship:** two-week blocks at Cr900 per cargo ton, Cr9,000 per high berth and Cr900 per low berth. The owner supplies crew and overhead.` },
]},
{ id: 'ship-design', book: 2, page: 12, title: 'Ship Design', sections: [
  { id: 'design-basics', title: 'Yards, Plans and Time', page: 12, text: `
- Class A starports build anything. Class B build small craft and ships without jump drives.
- **Custom design:** 1% of the ship's cost, four weeks. 1.5% for two weeks.
- **Standard design:** plans Cr100, and the ship costs 10% less.
- Used standard ships, 10 to 40 years old, may sell for 10% to 40% less.
- Under 100 tons is a small craft and cannot jump.` },
  { id: 'design-checklist', title: 'Design Checklist', page: 23, text: `
1. Hull.
2. Jump drive, maneuver drive, power plant.
3. Fuel: 10 × power plant number, plus 0.1 × tonnage × jump number.
4. Bridge: 2% of tonnage, minimum 20 tons, MCr0.5 per 100 tons.
5. Computer.
6. Staterooms and low berths.
7. Hardpoints, turrets, fire control, weapons.
8. Vehicles and small craft.
9. Cargo.
10. Streamlining: MCr1 per 100 tons.
11. Crew.
12. Add up tonnage and cost.
13. Architect's fee, 1%.
14. Final price and building time.` },
  { id: 'hull-drives', title: 'Hull and Drives', page: 13, text: `
!chart hulls
Drives and power plant go in the drive section and nothing else may. All other items go in the main compartment.
!chart drives
!chart drive-potential
The power plant letter must be at least as high as both drive letters. A starship needs a jump drive and power plant. A non-starship needs a maneuver drive and power plant. The largest hull is 5,000 tons.` },
  { id: 'main-compartment', title: 'Main Compartment', page: 13, text: `
!chart computers
The computer's model number limits jump: jump-4 needs a Model/4. The bis models support one jump number higher. Each comes with programs worth MCr1 per model number.
!chart fittings
- **Staterooms** hold one person, or two on military, exploratory and private ships. Commercial ships need one per crew member.
- **Emergency low berths** hold four, who share one revival throw.
- **Fuel** for the power plant lasts four weeks. A shorter jump uses less fuel.
- **Hardpoints:** one per 100 tons, each with one turret and one ton of fire control.
!chart weapons-mounts
!chart ship-vehicles
**Streamlining** lets a ship enter atmosphere and skim fuel. It cannot be added later.

**Ship's locker.** Protective clothing, vacc suits, shotguns or carbines, pistols, ammunition, compasses, survival aids and shelters, as the referee decides.
> Refitting: old computers and turrets trade in at 25% of cost. Turrets count as streamlined.` },
  { id: 'crew', title: 'Crew', page: 16, text: `
!chart crew-required
One person may do two jobs at one skill level lower in each, for 75% of each salary. Ships over 1,000 tons add a captain, an executive officer and three administrators.` },
  { id: 'weapons', title: 'Ship’s Weapons', page: 16, text: `
- **Beam laser.** Hits more easily.
- **Pulse laser.** Does more damage.
- **Missile rack.** Homing missiles, 50 kg each.
- **Sandcaster.** Spreads sand that weakens lasers. 50 kg a canister.
> Pulse lasers fire at −1, but a hit rolls damage twice. Missiles cost Cr5,600 (Cr5,000 on page 17) and sand Cr400.` },
  { id: 'small-craft-rules', title: 'Small Craft', page: 17, text: `
!chart small-craft
All are streamlined, use unrefined fuel, and build in about 12 months. Excess space can hold any fittings, cargo or fuel at no extra price. Two couches are built in (one in the fighter).

**Cutter modules,** 30 tons each: ATV MCr1.8, fuel MCr1, open MCr2.` },
  { id: 'standard-designs', title: 'Standard Ships', page: 19, text: `
!chart standard-ships
- **Scout/Courier.** Exploration and messages. Double turret (empty), air/raft, streamlined. One crew member can run it.
- **Free Trader.** Small independent merchant. Streamlined.
- **Subsidized Merchant.** The "fat trader". Carries a 20-ton launch. Streamlined.
- **Subsidized Liner.** Long routes, passengers and freight. Carries a launch.
- **Yacht.** A noble's private ship. Air/raft, ship's boat and ATV. Fuel for two jumps.
- **Mercenary Cruiser.** Carries troops. Eight triple turrets (empty), two cutters with ATV modules, air/raft.
- **Patrol Cruiser.** Customs and anti-piracy. Two triple turrets of pulse lasers, two of missiles, GCarrier, ship's boat. Streamlined.
> The yacht's text prints MCr51.097. The errata give MCr51.057, used here.` },
  { id: 'deck-plans', title: 'Deck Plans', page: 21, text: `
Use 1.5 meters to a square and about 3 meters between decks. One ton is 14 cubic meters, or two squares. Set part of the stateroom tonnage aside for common areas. A plan within 20% of the ship's tonnage is close enough.` },
  { id: 'ship-form', title: 'Ship’s Papers (TAS Form 3)', page: 24, text: `
!fig tas-form-3` },
]},
{ id: 'ship-combat', book: 2, page: 26, title: 'Space Combat', sections: [
  { id: 'space-scale', title: 'Scale and Turns', page: 26, text: `
- One turn is 1,000 seconds.
- 1 mm is 100 km. Three meters is one light-second.
- 1 G for one turn changes your vector by 100 mm.
!chart turn-sequence` },
  { id: 'data-card', title: 'Data Card', page: 27, text: `
Record drives, power plant, fuel, hold, pilot skill, turrets with weapons and gunner skill, missiles, computer, and programs. This example is the book's armed scout.
!fig data-card` },
  { id: 'space-movement', title: 'Movement', page: 27, text: `
Each ship keeps its vector from turn to turn. Each turn, add thrust of up to 100 mm per G of maneuver drive, plus any gravity. Lay arrows head to tail. The new vector runs from the first tail to the last head. Unused thrust is lost.
!fig vectors
**Gravity.** If the midpoint of a vector lies in a world's gravity band, add an arrow toward the world's center, 100 mm per G of that band.

**Atmospheric braking.** Passing within 10 mm of a world with a standard or dense atmosphere cuts 10 mm off the vector.` },
  { id: 'laser-fire', title: 'Laser Fire', page: 29, text: `
The target program must be running. Throw **8+** on 2D for each laser.
!chart attacker-dms
!chart defender-dms
All lasers in one turret fire at one target. Changing target after a target is destroyed is −6. **Return fire** needs the target and return fire programs, and only at ships that fired on you.
> Pulse lasers: −1 to hit, two damage rolls per hit.` },
  { id: 'ordnance', title: 'Missiles and Sand', page: 29, text: `
- Launching needs the launch and target programs. One per rack each turn.
- A launched missile starts with the ship's vector and moves in your next movement phase.
- A missile that reaches its target and survives anti-missile fire and ECM does **1D hits**.
- Each launcher holds three. A gunner reloads one launcher a turn and cannot fire other weapons in that turret meanwhile.` },
  { id: 'space-detection', title: 'Detection', page: 32, text: `
- **Commercial ships:** 1,500 mm (half a light-second).
- **Military and scout ships:** 6,000 mm (two light-seconds).
- **Silent ships:** half that range. Silent and in orbit: one eighth.
- Once detected, a ship can be tracked to 9,000 mm.
- Worlds and stars hide ships completely.` },
  { id: 'space-damage', title: 'Damage', page: 32, text: `
!chart hit-location
!chart critical-hits
- **Drives and power plant:** down one letter per hit. The power plant must still be at least as high as a drive for it to work. Below A it is destroyed.
- **Turret:** out of action. Choose at random.
- **Hull:** decompressed.
- **Hold:** 10 tons of cargo, one vehicle or one small craft lost.
- **Fuel:** 10 tons lost. With none left, no maneuver and no lasers.
- **Computer:** throw 1+ to work each phase, DM −1 per hit, + computer skill. Dead after 12 hits.
- **Small craft:** a drive or weapon hit destroys it. A cabin hit decompresses.

With a **select** program, roll 1D for each hit. On 1 or 2 you choose the location.` },
  { id: 'space-special', title: 'Special Situations', page: 33, text: `
- **Decompression.** Crews normally suit up and empty the ship of air before battle. It takes one turn each way. In a sudden decompression, throw **Dexterity or less** to get a vacc suit on, with twice vacc suit skill in your favor.
- **Damage control.** One try per turn: **9+** repairs one hit, DM + skill. Destroyed items cannot be repaired.
- **Repair cost.** 2D × 10% of the item's price, DM −2 if the crew fit it.
- **Abandon ship.** Military crews board all vehicles in one turn, others in 1D turns. In a vacc suit, throw 6+ to board in the first turn.
- **Adrift in a vacc suit.** 21 turns of air, 100 mm of thrust in total. With the reentry shield from its kit and a vector of 75 mm or less, you can land on a world: **7+** to survive, DM + vacc suit skill.` },
]},
{ id: 'ship-encounters', book: 2, page: 35, title: 'Encounters and Worlds in Space', sections: [
  { id: 'ship-encounter', title: 'Starship Encounters', page: 35, text: `
Throw when a ship enters a system. Traders may want gossip, scouts information, patrol cruisers an inspection. Use the [reaction table](#/chart/reactions) if unsure.
!chart starship-encounters
!chart small-craft-encounters` },
  { id: 'templates', title: 'Planetary Templates', page: 36, text: `
A disk for the world with a ring for each gravity band. D is world size, K density (normally 1), R radius in mm, M mass, G gravity, and L the distance at which gravity is G.
!fig template
!chart standard-worlds` },
]},
{ id: 'computers', book: 2, page: 38, title: 'Ship’s Computers', sections: [
  { id: 'running-programs', title: 'Running Programs', page: 38, text: `
Programs in the **CPU** run. Programs in **storage** wait, and are swapped in during the reprogramming phase. The total space used may not exceed each capacity.
!chart computers` },
  { id: 'program-list', title: 'Programs', page: 41, text: `
!chart software
- **Jump** needs both the jump program for the distance and navigation running, and a flight plan. Make the plan with **generate**, or buy a single-use one at a starport for Cr10,000 per jump number.
- **Maneuver/evade** also works as the maneuver program.
- **ECM** destroys each missile in contact on **7+** during return fire.
- **Double fire** needs a power plant at least one letter above the maneuver drive. Lasers throw to hit twice. Throw 1+ the first time to avoid an overload, 2+ the second, and so on, DM −1 for each turn without firing. Failure is a hit on the power plant.` },
  { id: 'writing-programs', title: 'Writing Programs', page: 40, text: `
You need the computer skill shown, someone with the other skill, and a computer that can run the program. Make the throw once a week. Computer skill above the minimum is a DM. A home-written program may hide a fatal flaw, on **11+** as suggested here, or on exactly 7 as in [Computer skill](#/rules/skills/computer).` },
  { id: 'small-craft-computers', title: 'Small Craft Without Computers', page: 40, text: `
Weapons fire at −1 and gunner skill does not count. With a computer fitted, the normal rules apply.` },
]},
{ id: 'experience', book: 2, page: 42, title: 'Experience and Drugs', sections: [
  { id: 'self-improvement', title: 'Self-Improvement', page: 42, text: `
Pick one four-year program and throw **8+** for dedication. If it fails, wait a year.

- **Education.** Only while Education is below Intelligence. Lessons cost Cr50 a week, one or two a week. Every 50 lessons gives +1, up to +6 in four years. Permanent.
- **Sabbatical.** Once in a lifetime. Four years and Cr70,000 for one non-weapon skill at level-2.
- **Weapons.** One gun and one blade, +1 each while the program lasts. Going from level-0 to level-1 is permanent. Otherwise a second four-year program makes it permanent.
- **Other skills.** Two skills already at level-1 or more, on the same terms.
- **Physical fitness.** +1 Strength, Dexterity and Endurance while it lasts. Dedication DM +2 if Intelligence is 8 or less, +4 if 5 or less.` },
  { id: 'drugs-rules', title: 'Drugs', page: 44, text: `
!chart drugs
- **Slow.** Starts after 3 rounds and lasts 40. Two actions a round. Then 1D wounds, and all combat blows used up.
- **Medical slow.** 30 days of healing in one day, unconscious.
- **Fast.** Works at once. 60 days pass as one, saving air and food.
- **Combat.** Starts after 2 rounds, lasts 30. Then 1D wounds.
- **Anagathic.** One dose a month skips aging throws.
- **Truth.** Two minutes of honest answers, then an hour unconscious and 2D wounds.
- **Synergy.** With more than one drug (not counting medical), roll 1D for each and multiply. Take that many hits when they wear off.
- **Legality.** Throw law level or more for a drug to be legal.` },
]},
{ id: 'trade', book: 2, page: 46, title: 'Trade and Speculation', sections: [
  { id: 'speculation', title: 'Buying and Selling', page: 46, text: `
Once a week, look for a cargo to buy.

1. Roll two dice, read as tens and units. DM on the first die: +1 if population is 9+, −1 if 5 or less. Keep it between 1 and 6.
2. Roll the quantity. Taking only part of a lot costs a 1% fee.
3. Roll on Actual Value with the purchase DMs of this world. Pay that percent of base price.
4. At the destination, roll again with the resale DMs there. You are paid that percent of **base** price.
!chart trade-goods
!chart actual-value` },
  { id: 'trade-dms', title: 'Trade DMs', page: 46, text: `
- **World type.** All that apply count.
- **Skill.** Admin or bribery level, one person per deal.
- **Broker.** For selling only, one per sale. Paid even if you decide not to sell.
!chart trade-classes
!chart brokers` },
]},
];
