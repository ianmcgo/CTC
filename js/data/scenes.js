// Scenes for solo play. These are the app's own, not from the books.
// A scene has a place (town, wild or site), a text, and choices. A choice either throws 2D for `target`+ with a skill
// or characteristic, or just happens. Outcomes: next, stay, fail, fight, hurt, days, cost, gain, law.
const skill = (text, skills, target, win, lose) => ({ text, skills: [].concat(skills), target, win, lose });
const stat = (text, name, target, win, lose) => ({ text, stat: name, skills: [], target, win, lose });
const sure = (text, result) => ({ text, win: result });
const next = (say, more) => ({ next: true, say, ...more });

export const SCENES = [
  { id: 'clerk', place: 'town', text: 'The one record you need is behind a clerk who has all the time in the world. “Come back next week,” they say.', choices: [
    skill('Know the forms better than the clerk does', 'Admin', 8, next('You name the regulation. The record is on the counter in a minute.'), next('The clerk finds three more forms. It takes days.', { days: 3 })),
    skill('Offer a small gift', 'Bribery', 7, next('The note vanishes, and the record appears.', { cost: 200 }), { say: 'The clerk calls an officer.', law: true, next: true }),
    sure('Wait', next('You wait a week. The record is one page long.', { days: 7 }))] },
  { id: 'tail', place: 'town', text: 'The same grey coat has been behind you for four streets.', choices: [
    skill('Lose them in the back streets', 'Streetwise', 8, next('Two alleys and a laundry later, you are alone.'), { say: 'The alley is a dead end. The coat has friends.', fight: 'Thugs', next: true }),
    skill('Turn round and ask what they want', ['Brawling', 'Leader'], 8, next('It is a hired watcher, who tells you who else is asking about this.'), next('They run. Now somebody knows that you know.')),
    sure('Lay an ambush', { say: 'You wait round a corner.', fight: 'Thugs', surprise: true, next: true })] },
  { id: 'bar', place: 'town', text: 'The trail leads to a bar where the talk stops when you walk in.', choices: [
    skill('Buy a round and listen', 'Streetwise', 7, next('By the third round they are telling you everything.', { cost: 50 }), { stay: true, say: 'They drink it and say nothing.', cost: 50 }),
    skill('Sit down at the card table', 'Gambling', 8, next('You win the pot, and the loser pays part of it in gossip.', { gain: 400 }), next('You lose, and they like you the better for it.', { cost: 400 })),
    sure('Lean on the loudest one', { say: 'Everybody stands up at once.', fight: 'Rowdies', next: true })] },
  { id: 'checkpoint', place: 'town', text: 'The street ahead is closed. Officers are checking papers and bags.', choices: [
    skill('Show papers that will pass', ['Forgery', 'Admin'], 8, next('They wave you through.'), { say: 'They look at the papers for a long time.', law: true, next: true }),
    skill('Go over the roofs', [], 7, next('A cat is the only witness.'), next('A gutter gives way under you.', { hurt: 1 })),
    sure('Walk up and hope', { say: 'You stand in line with everybody else.', law: true, next: true })] },
  { id: 'office', place: 'town', text: 'What you need is in an office on the third floor. It is night, and there is one light on.', choices: [
    skill('Open the lock', ['Mechanical', 'Electronics'], 8, next('The lock gives up. You are out again in ten minutes.'), { say: 'The alarm works better than the lock does.', law: true, next: true }),
    skill('Get in through their computer instead', 'Computer', 8, next('You never have to leave your room.'), { stay: true, say: 'It throws you out, and the light upstairs moves.' }),
    sure('Kick the door in', { say: 'The night guards come at a run.', fight: 'Guards', next: true })] },
  { id: 'crash', place: 'town', text: 'A ground car swerves across the road and stops in front of you. The doors open.', choices: [
    skill('Drive round it', ['Wheeled Vehicle', 'Tracked Vehicle', 'Grav Vehicle'], 8, next('You leave paint on its bumper, and that is all.'), { say: 'There is not enough room.', fight: 'Thugs', next: true }),
    stat('Jump clear and run', 'Dexterity', 0, next('You are over a wall before they are out.'), next('You land badly, but you get away.', { hurt: 1 })),
    sure('Stand and meet them', { say: 'They did not expect that.', fight: 'Thugs', next: true })] },

  { id: 'river', place: 'wild', text: 'The bridge on the map is not there any more. The river is.', choices: [
    skill('Build a raft', ['Mechanical', 'Small Watercraft'], 7, next('It holds, just.'), next('It comes apart halfway. You swim the rest.', { hurt: 1, days: 1 })),
    stat('Swim with a line', 'Endurance', 0, next('The line holds and everybody gets over.'), next('The current throws you on the rocks.', { hurt: 2 })),
    sure('Go the long way round', next('Three days upstream there is a ford.', { days: 3 }))] },
  { id: 'storm', place: 'wild', text: 'The sky ahead turns the wrong color, and the wind drops.', choices: [
    skill('Find shelter in time', [], 7, next('You sit it out under a ledge.', { days: 1 }), next('It catches you in the open.', { hurt: 1, days: 1 })),
    stat('Push on through it', 'Endurance', 0, next('You come out on the far side, ahead of anyone behind you.'), next('It nearly kills you.', { hurt: 2 }))] },
  { id: 'beast', place: 'wild', text: 'Something has been keeping pace with you since noon, and now it has stopped hiding.', choices: [
    skill('Back away slowly', [], 9, next('It loses interest.'), { say: 'It does not.', fight: 'animal', next: true }),
    sure('Get ready to fight', { say: 'It comes.', fight: 'animal', next: true }),
    sure('Leave it your food', next('It eats well. You go hungry for two days.', { cost: 40, days: 1 }))] },
  { id: 'cliff', place: 'wild', text: 'The track ends at a cliff. The other end of the track is forty meters down.', choices: [
    stat('Climb down', 'Dexterity', 0, next('Hand under hand, you get there.'), next('The last ten meters go quickly.', { hurt: 2 })),
    skill('Rig ropes and lower everyone', 'Mechanical', 7, next('Slow, dull and safe.'), next('A knot slips.', { hurt: 1 })),
    sure('Look for another way', next('There is one, two days off.', { days: 2 }))] },
  { id: 'breakdown', place: 'wild', text: 'The hired ATV coughs twice and dies, a long way from anywhere.', choices: [
    skill('Mend it', 'Mechanical', 8, next('It was the fuel line. It runs better than before.'), next('You make it worse, and walk.', { days: 4 })),
    skill('Call for help', 'Electronics', 7, next('A passing crawler gives you a tow, for a price.', { cost: 300 }), { say: 'Somebody hears you. Not the ones you wanted.', fight: 'Bandits', next: true }),
    sure('Walk', next('It is four days on foot.', { days: 4 }))] },
  { id: 'camp', place: 'wild', text: 'There is smoke beyond the next rise, and voices.', choices: [
    skill('Watch them first', ['Tactics', 'Streetwise'], 7, next('Bandits. You go round them in the dark.'), { say: 'They were watching you.', fight: 'Bandits', next: true }),
    skill('Walk in openly', ['Leader', 'Steward'], 8, next('They are herders. They share their fire and know the country.'), { say: 'They are not herders.', fight: 'Bandits', next: true }),
    sure('Attack at night', { say: 'They have no sentry.', fight: 'Bandits', surprise: true, next: true })] },

  { id: 'dark', place: 'site', text: 'Inside, there is no power and no light, and a long corridor with every door shut.', choices: [
    skill('Get the power back', ['Engineering', 'Electronics'], 8, next('The lights come on, one after another.'), next('Something shorts out in your hands.', { hurt: 1 })),
    skill('Feel your way along', [], 8, next('You count the doors and find the right one.'), next('You find the stairs with your feet.', { hurt: 1 })),
    sure('Search room by room', next('It takes the whole day.', { days: 1 }))] },
  { id: 'vacuum', place: 'site', text: 'The gauge on the next door says there is no air behind it.', choices: [
    skill('Suit up and go through', 'Vacc Suit', 7, next('You do it by the book, and nothing happens. That is what the book is for.'), next('A seal lets go. You get back in time, mostly.', { hurt: 2 })),
    skill('Seal the leak from this side', 'Mechanical', 8, next('The needle climbs.'), next('It takes two days and every patch you have.', { days: 2, cost: 200 }))] },
  { id: 'lock', place: 'site', text: 'A heavy door, a keypad, and a small red light that has just started to blink.', choices: [
    skill('Work out the code', ['Computer', 'Electronics'], 8, next('The light goes green.'), next('The light goes out. Something else goes off.', { hurt: 2 })),
    skill('Set a charge', ['Mechanical', 'Gunnery'], 8, next('The door is no longer a problem.'), next('Nor is the ceiling.', { hurt: 2 })),
    skill('Break the frame out of the wall', 'Mechanical', 9, next('It takes an hour and most of your patience.'), next('It takes two days.', { days: 2 }))] },
  { id: 'hurtman', place: 'site', text: 'Somebody is lying against the wall, alive but not for long.', choices: [
    skill('Treat them', 'Medical', 7, next('They live, and tell you what is waiting ahead. They press some money on you.', { gain: 500 }), next('You do what you can. It is not enough, but they tell you the way.')),
    sure('Take what they carry and go on', next('A little money and a map.', { gain: 150 }))] },
  { id: 'squatters', place: 'site', text: 'You are not the first ones here. Somebody has barred the way ahead with furniture and rifles.', choices: [
    skill('Talk them round', ['Leader', 'Admin', 'Streetwise'], 8, next('They only wanted to be left alone. They let you by.'), { say: 'Somebody’s finger slips.', fight: 'Fugitives', next: true }),
    sure('Pay a toll', next('They count it twice.', { cost: 500 })),
    sure('Rush them', { say: 'You go over the top.', fight: 'Fugitives', next: true })] },
  { id: 'wreck', place: 'site', text: 'The floor sags, and something large above you shifts its weight.', choices: [
    stat('Run for it', 'Dexterity', 0, next('It comes down behind you.'), next('It comes down on you.', { hurt: 2 })),
    skill('Shore it up', ['Engineering', 'Mechanical'], 7, next('It will hold for as long as you need.'), next('It holds for nearly as long as you need.', { hurt: 1 }))] },
];

/** The last scene of a job, by the job's twist. */
export const ENDINGS = [
  { id: 'simple', text: 'There it is, just as the patron said. Nobody is about.', choices: [
    sure('Finish the job', next('For once it is exactly as simple as it sounded.')),
    skill('Look around for anything else of value', ['Streetwise', 'Electronics'], 8, next('A little something for your trouble.', { gain: 1000 }), { say: 'You stay too long.', fight: 'Guards', next: true })] },
  { id: 'rivals', text: 'Another crew is here for the same thing. They see you at the same moment.', choices: [
    skill('Offer to split the pay', ['Leader', 'Bribery'], 8, next('They take half. Nobody bleeds.', { half: true }), { say: 'They want all of it.', fight: 'Adventurers', next: true }),
    sure('Fight for it', { say: 'So be it.', fight: 'Adventurers', next: true }),
    sure('Let them have it', { fail: true, say: 'You go home with nothing.' })] },
  { id: 'offer', text: 'Someone well dressed is waiting. “Whatever they pay you, I will pay double. Just say you failed.”', choices: [
    sure('Take the money', { sold: true, say: 'You shake hands. Word of this will get about.' }),
    sure('Refuse', { say: '“A pity,” they say, and nod to somebody behind you.', fight: 'Thugs', next: true }),
    skill('Keep them talking and slip away', ['Admin', 'Streetwise', 'Leader'], 8, next('They are still making the offer when you are gone.'), { say: 'They stop talking first.', fight: 'Thugs', next: true })] },
  { id: 'guarded', text: 'There are more guards than anyone told you about, and they change every two hours.', choices: [
    skill('Time the change and slip in', ['Tactics', 'Streetwise'], 9, next('In and out between one watch and the next.'), { say: 'One of them has come back for their hat.', fight: 'Guards', next: true }),
    skill('Bluff your way in', ['Admin', 'Forgery', 'Leader'], 8, next('A clipboard and a bad temper will get you in anywhere.'), { say: 'They ask one question too many.', fight: 'Guards', next: true }),
    sure('Hit them hard and fast', { say: 'You pick the darkest hour.', fight: 'Guards', surprise: true, next: true })] },
  { id: 'watched', text: 'You have done it, and as you turn to go the street fills with officers.', choices: [
    skill('Explain', ['Admin', 'Bribery'], 9, next('It is all a misunderstanding. You sign something and leave.'), { say: 'They have heard that one before.', law: true, next: true }),
    stat('Run', 'Endurance', 0, next('They have boots. You have a reason.'), { say: 'They have a car.', law: true, next: true })] },
  { id: 'lied', text: 'It is not what the patron said it was. If this gets out, people will be hurt.', choices: [
    sure('It is not your business', next('You do what you were paid for, and try not to think about it.')),
    sure('Walk away from the job', { fail: true, honest: true, say: 'No pay. But people hear about it, and think well of you.' }),
    skill('Ask the patron for more', ['Bribery', 'Streetwise', 'Admin'], 8, next('They pay half as much again to keep you quiet.', { extra: true }), { say: 'They send somebody to keep you quiet.', fight: 'Thugs', next: true })] },
];

export const JOBS = [
  { id: 'fetch', places: ['town', 'site'], text: 'Bring back {goods} from {site}.', done: 'You hand over {goods}.' },
  { id: 'find', places: ['town', 'wild'], text: 'Find {person}, last seen near {wild}.', done: 'You bring back {person}, tired but in one piece.' },
  { id: 'deliver', places: ['town', 'town'], away: true, text: 'Carry {goods} to {world}, and hand it to {person}.', done: 'You hand {goods} to {person}.' },
  { id: 'learn', places: ['wild', 'site'], text: 'Find out what is going on at {site}.', done: 'You bring back pictures, notes and an answer.' },
  { id: 'rescue', places: ['wild', 'site'], text: 'Get {person} out of {site}.', done: 'You bring {person} out alive.' },
  { id: 'agent', places: ['town', 'site'], away: true, text: 'Go to {world} and find out what happened at {site}.', done: 'You send back the whole story.' },
];
export const WORDS = {
  goods: ['a sealed crate', 'a case of medical drugs', 'a stolen data tape', 'an old star chart', 'a prototype power cell', 'a set of forged papers', 'a family heirloom', 'a box of seed samples', 'the company’s second set of books'],
  person: ['a missing prospector', 'a runaway heir', 'a retired naval officer', 'a frightened witness', 'a scientist who quit', 'a ship’s engineer in debt', 'a country doctor', 'a survey team'],
  site: ['an abandoned mine', 'a remote research station', 'a crashed ship in the hills', 'a sealed ruin', 'an old army depot', 'a power station nobody runs'],
  wild: ['the northern hills', 'the salt flats', 'the old logging country', 'a village off the maps', 'the far coast', 'the edge of the survey'],
};
