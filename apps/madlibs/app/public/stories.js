// Original mad libs. Shared by the browser and the server.
// Blanks: {type} asks for a new word. {type:key} asks once and reuses the word everywhere the key appears.
// Paragraphs are separated by a blank line.

export const STORIES = [
  // ---------- Space ----------
  {
    id: "space-launch",
    theme: "Space",
    title: "Countdown to Liftoff",
    text: `Commander {name:cmdr} strapped into the {adjective} rocket and checked the fuel gauge. It was full of {liquid}.

"Ten, nine, {number}..." said Mission Control. The engines roared like a {adjective} {animal}, and the ship blasted toward {place}.

{name:cmdr} looked out the window and shouted, "{exclamation}! I can see my {noun} from here!"`,
  },
  {
    id: "space-alien-dinner",
    theme: "Space",
    title: "Dinner with the Aliens",
    text: `On my {number}th day aboard the space station, a {color} flying saucer docked next to us. Out stepped an alien with {number} eyes and a {body part} shaped like a {noun}.

"Greetings, Earthling," it said {adverb}. "We have traveled {number} light-years to taste your famous {food}."

I panicked. All we had was a bag of {plural noun} and some freeze-dried {food}. I served it on a {adjective} plate and hoped for the best.

The alien took one bite, turned {color}, and began to {verb} across the ceiling. "This is the most {adjective} thing in the galaxy!" it cried. "Take me to your {occupation}!"

Now I run the only {adjective} restaurant on the Moon. The aliens tip in {plural noun}.`,
  },
  {
    id: "space-mars-colony",
    theme: "Space",
    title: "Welcome to Mars, Population {number:pop}",
    text: `Good morning, colonists! This is your mayor, {name:mayor}, with the daily news from Mars. Our population is now {number:pop}, plus one very {adjective} {animal} that snuck aboard the last supply ship.

Weather today: dusty, with a chance of {plural noun} in the afternoon. Please keep your {body part} inside your helmet at all times.

In farming news, the greenhouse has finally grown its first {food}. It is the size of a {vehicle} and smells like {liquid}. Volunteers are needed to {verb} it before dinner.

A reminder that the gym is closed after someone tried {verb ending in ing} in zero gravity and got stuck to the ceiling. If you see {name:friend}, please tell them we are still looking for the ladder.

Finally, the rover found something {adjective} buried near the crater: a {color} {noun} with the words "{silly word}" carved into it. Scientists are calling it the most {adjective} discovery since sliced {food}.

That is all for today. Stay {adjective}, stay pressurized, and remember: on Mars, nobody can hear you {verb}. This has been {name:mayor}, signing off.`,
  },

  // ---------- Pirates ----------
  {
    id: "pirates-map",
    theme: "Pirates",
    title: "The Treasure Map",
    text: `Captain {name:captain} unrolled a {adjective} treasure map. A big red X marked a spot near {place}.

"Hoist the {plural noun}!" the captain yelled. The crew cheered and started {verb ending in ing} on the deck.

After {number} days at sea, they dug up a chest full of {plural noun}. "{exclamation}!" said {name:captain}. "We're rich!"`,
  },
  {
    id: "pirates-parrot",
    theme: "Pirates",
    title: "The Parrot Who Knew Too Much",
    text: `Every pirate ship needs a parrot, and ours was named {silly word:bird}. {silly word:bird} was {color}, very {adjective}, and could say exactly {number} words.

Unfortunately, one of those words was the location of our {adjective} treasure. Every time a stranger came aboard, {silly word:bird} would flap its wings and squawk, "Buried under the {noun}! Buried under the {noun}!"

Captain {name} tried bribing the parrot with {plural noun}. Then the cook tried {food}. Then the first mate tried singing a {adjective} song about {plural noun}. Nothing worked.

In the end, we moved the treasure every week. So far it has been hidden in a {vehicle}, inside a giant {food}, and under the captain's {body part}. {silly word:bird} still thinks it is under the {noun}.`,
  },
  {
    id: "pirates-mutiny",
    theme: "Pirates",
    title: "Mutiny on the S.S. {adjective:ship}",
    text: `It was a {adjective} night aboard the S.S. {adjective:ship}. The moon was {color}, the sea smelled like {liquid}, and the crew was very, very {adjective}.

"Captain {name:captain} makes us {verb} the deck {number} times a day!" grumbled Bosun {name:bosun}. "And dinner is always {food} with a side of {plural noun}."

So the crew held a secret meeting inside a barrel of {plural noun}. They voted to take over the ship at dawn by {verb ending in ing} as loudly as possible.

But Captain {name:captain} was hiding in the crow's nest with a {adjective} {noun}. "{exclamation}!" the captain shouted. "I heard everything!"

Everyone froze. Then the captain laughed {adverb} and said, "Fine. From now on, dinner is {food}, and Fridays are for {verb ending in ing}."

The crew cheered. {name:bosun} was promoted to Chief {occupation}. And the S.S. {adjective:ship} sailed off toward {place}, the happiest ship on the {adjective} seas.`,
  },

  // ---------- Office ----------
  {
    id: "office-meeting",
    theme: "Office",
    title: "The Monday Meeting",
    text: `At 9 a.m., my boss {name} called a {adjective} meeting about our {plural noun}.

"Sales are down {number} percent," the boss said {adverb}. "From now on, everyone must {verb} before lunch."

Then the projector caught fire and smelled like {food}. The meeting ended early. Best Monday ever.`,
  },
  {
    id: "office-printer",
    theme: "Office",
    title: "The Printer Has Feelings",
    text: `Our office printer is named {name:printer}, and it is the most {adjective} machine in the building. It only works if you say "please" and offer it a {food}.

Yesterday, {name:coworker} tried to print {number} pages without asking nicely. {name:printer} made a {adjective} noise, flashed {color}, and printed nothing but pictures of {plural noun}.

Then it started {verb ending in ing}. Paper flew everywhere. Someone screamed "{exclamation}!" and hid under a {noun}.

Now {name:coworker} has to bring {name:printer} a fresh {food} every morning and compliment its {body part}. Productivity is up {number} percent.`,
  },
  {
    id: "office-review",
    theme: "Office",
    title: "Your Annual Performance Review",
    text: `Dear {name:worker},

Thank you for another {adjective} year at {silly word} Incorporated. Here is your annual performance review.

Strengths: You are excellent at {verb ending in ing}, and your {body part} is always {adjective}. Coworkers say you bring {plural noun} to every meeting, which is both thoughtful and {adjective}.

Areas for improvement: Please stop parking your {vehicle} in the break room. Also, microwaving {food} at 8 a.m. has caused {number} complaints. Last month, you {verb (past tense)} during a client call, and the client is still {adjective}.

Goals for next year: Learn to {verb} without making that {adjective} noise. Answer at least {number} emails. Return the stapler to {name:boss}.

Your new job title will be Senior {occupation} of {plural noun}. Your raise is one {noun} and a {color} sticker.

Keep up the {adjective} work!

Sincerely,
{name:boss}, Head of {plural noun}`,
  },

  // ---------- Spooky ----------
  {
    id: "spooky-knock",
    theme: "Spooky",
    title: "Knock, Knock",
    text: `On a {adjective} night, there was a knock at my door. Standing there was a {color} ghost holding a {noun}.

"Boo," it whispered {adverb}. "Do you have any {food}?"

I gave it {number} pieces. It said "{exclamation}" and floated away toward {place}.`,
  },
  {
    id: "spooky-haunted-house",
    theme: "Spooky",
    title: "The House on {silly word:street} Street",
    text: `Everyone in town knows not to go near the old house on {silly word:street} Street. Some say it is haunted by a {adjective} {occupation} who lost their {body part} in {number} B.C.

But my best friend {name:friend} dared me, so at midnight we crept up the {adjective} stairs. The door creaked open by itself. Inside, the air smelled like {liquid} and old {plural noun}.

Suddenly, a voice moaned, "Who dares {verb} in my house?" A pale shape floated out of a {noun}. It was wearing a {color} bathrobe.

{name:friend} screamed "{exclamation}!" and ran so fast they left their {plural noun} behind. I stayed frozen, {verb ending in ing} as quietly as I could.

The ghost leaned close and said, "Relax. I just want someone to play {silly word} with. Nobody visits anymore."

Now I go over every Tuesday. The ghost cheats, but it makes great {food}.`,
  },
  {
    id: "spooky-campfire",
    theme: "Spooky",
    title: "The Legend of the {adjective:beast} {animal:beast}",
    text: `Gather around the campfire, kids, and I will tell you the legend of the {adjective:beast} {animal:beast}.

Long ago, a {occupation} named {name:hero} lived at the edge of these woods. Every night, {name:hero} would {verb} by the lake and eat a bowl of {food}.

One {adjective} evening, {name:hero} heard a sound like {number} {plural noun} falling down the stairs. Out of the trees came a creature as tall as a {vehicle}, with {color} fur and a {body part} that glowed in the dark.

It was the {adjective:beast} {animal:beast}! Its breath smelled like {liquid}. It looked at {name:hero}, licked its lips, and said in a {adjective} voice, "Is that {food}?"

{name:hero} did the only thing a person could do. They shared.

From that night on, the creature visited every evening. To this day, if you leave a {noun} by the lake and whisper "{silly word}" three times, the {adjective:beast} {animal:beast} will come and eat all your snacks.

So hold on to your marshmallows. And whatever you do, do not {verb} after dark.`,
  },

  // ---------- Cooking ----------
  {
    id: "cooking-recipe",
    theme: "Cooking",
    title: "Grandma's Secret Recipe",
    text: `To make Grandma's famous {food}, start with {number} cups of {liquid} and a {adjective} {noun}.

Stir {adverb} until it turns {color}. Then add a pinch of {plural noun} and bake at 400 degrees for {number} minutes.

Serve it to someone you love. If they {verb}, you did it right.`,
  },
  {
    id: "cooking-show",
    theme: "Cooking",
    title: "Live from the Kitchen",
    text: `Welcome back to "Cooking with {name:chef}," the most {adjective} cooking show on television! Today we are making {adjective} {food} stuffed with {plural noun}.

First, grab a {noun} and preheat your oven to {number} degrees. If you do not have an oven, a {vehicle} will work in a pinch.

Next, pour in a cup of {liquid} and stir {adverb} with your {body part}. Do not let the dog {verb} near the bowl.

Oops! Looks like we have a small fire. That is fine. {exclamation}! Just add more {plural noun} and keep {verb ending in ing}.

And there you have it. It looks {color} and smells like {food}. The judges will love it. Until next time, I am {name:chef}, and remember: when in doubt, add cheese.`,
  },
  {
    id: "cooking-competition",
    theme: "Cooking",
    title: "The Great {adjective:contest} Bake-Off",
    text: `Welcome to the final round of the Great {adjective:contest} Bake-Off! Our two finalists are {name:baker1}, a {occupation} from {place}, and {name:baker2}, who once baked a {food} the size of a {vehicle}.

Today's challenge: a {number}-layer cake made entirely of {plural noun}. Bakers, you have {number} minutes. Ready, set, {verb}!

{name:baker1} starts by {verb ending in ing} a bowl of {liquid} with a {adjective} whisk. Meanwhile, {name:baker2} is carving a {noun} out of frosting. Bold move.

Uh-oh. {name:baker1}'s oven just exploded in a puff of {color} smoke. The crowd gasps. Someone yells "{exclamation}!" But {name:baker1} does not panic. They simply grab a hair dryer and finish the cake by hand.

Time's up! The judges take a bite of {name:baker2}'s cake. It tastes like {food} and {plural noun}. One judge starts crying {adverb}. Another faints into a pile of {plural noun}.

Then they try {name:baker1}'s cake. It is lopsided, it is {color}, and it smells a little like {body part}. But it is {adjective}.

The winner of the Great {adjective:contest} Bake-Off is... both of them! The prize is a lifetime supply of {food} and a {adjective} trophy shaped like a {animal}.`,
  },

  // ---------- Animals ----------
  {
    id: "animals-zoo",
    theme: "Animals",
    title: "A Day at the Zoo",
    text: `Our class went to the zoo, and the first thing we saw was a {adjective} {animal} eating {food}.

It looked at my friend {name} and began to {verb}. Then it stole a {noun} right out of the teacher's {body part}.

The zookeeper said that only happens about {number} times a year. Lucky us!`,
  },
  {
    id: "animals-pet-contest",
    theme: "Animals",
    title: "The Neighborhood Pet Show",
    text: `This year's neighborhood pet show was the most {adjective} one yet. There were {number} entries, including a cat that could {verb} and a goldfish wearing a tiny {noun}.

My pet {animal:pet}, {silly word:petname}, had been training for weeks. Every morning we practiced {verb ending in ing} and jumping through a {color} hoop.

When it was our turn, {silly word:petname} trotted out {adverb}, sniffed the judge's {body part}, and ate the blue ribbon. The crowd yelled "{exclamation}!"

We did not win. But {silly word:petname} got a special award for Most {adjective} {animal:pet}. The prize was a year's supply of {food}, which my {animal:pet} ate in {number} minutes.`,
  },
  {
    id: "animals-safari",
    theme: "Animals",
    title: "Safari Diary",
    text: `Day 1: Our guide, {name:guide}, picked us up in a {color} {vehicle}. It had {number} wheels and smelled like {food}. {name:guide} said we would see the rare {adjective} {animal:rare}. I packed my {noun} and my lucky {plural noun}.

Day 2: We saw a herd of {plural noun} drinking {liquid} by the river. One of them was {verb ending in ing}. {name:guide} said that is a sign of a {adjective} season.

Day 3: A monkey stole my {body part} warmer and ran up a tree. It is now wearing it as a hat. I have named it {silly word}.

Day 4: Still no {adjective} {animal:rare}. To pass the time, we played cards and ate {food}. {name:guide} told a story about a lion who wanted to be a {occupation}. I cried {adverb}.

Day 5: We saw it! The {adjective} {animal:rare} walked right up to the {vehicle}, looked me in the eye, and began to {verb}. I was so excited that I shouted "{exclamation}!" and it ran away.

Day 6: Flying home. Best trip ever. I brought back {number} photos, a jar of {liquid}, and a very {adjective} sunburn.`,
  },

  // ---------- Superheroes ----------
  {
    id: "hero-origin",
    theme: "Superheroes",
    title: "A Hero Is Born",
    text: `It all started when {name:hero} was bitten by a radioactive {animal}. The next morning, {name:hero} could {verb} faster than a speeding {vehicle}.

So {name:hero} sewed a {color} costume, put on a mask made from an old {noun}, and took the name Captain {silly word}.

Now, whenever villains threaten {place}, people look to the sky and yell "{exclamation}!" That is Captain {silly word}'s cue.`,
  },
  {
    id: "hero-villain",
    theme: "Superheroes",
    title: "Doctor {silly word:villain} Strikes Again",
    text: `Breaking news! The evil Doctor {silly word:villain} has taken over the city's {noun} factory and is turning everyone's {plural noun} into {food}.

"Nobody can stop me!" the doctor cackled {adverb}. "Soon the whole world will {verb} for me!"

Luckily, the city has a hero: The {adjective} {animal}, who can lift a {vehicle} with one {body part} and runs on {liquid}.

The {adjective} {animal} burst through the wall shouting "{exclamation}!" After a {adjective} battle that lasted {number} hours, Doctor {silly word:villain} was tied up with a giant {color} {noun}.

"Curses," said the doctor. "Foiled by {plural noun} again."

The mayor gave our hero a medal and a lifetime supply of {food}. The city is safe. For now.`,
  },

  // ---------- Sports ----------
  {
    id: "sports-big-game",
    theme: "Sports",
    title: "The Big Game",
    text: `It is the final second of the championship, and the {adjective} {plural noun} are down by {number} points.

The ball goes to {name}, who has never scored in their life. They close their eyes, {verb} as hard as they can, and launch the ball over a {noun}.

It goes in! The crowd screams "{exclamation}!" and someone throws {food} on the field.`,
  },
  {
    id: "sports-olympics",
    theme: "Sports",
    title: "The Backyard Olympics",
    text: `Welcome, sports fans, to the first-ever Backyard Olympics, held live from {name:host}'s backyard in beautiful {place}!

Our first event is the 100-meter {verb ending in ing}. Competitors must run while balancing a {food} on their {body part}. In the lead is {name:athlete}, wearing {color} shorts and a very {adjective} headband.

Next up: the {adjective} long jump. The record is {number} feet, set last year by a {animal} who was not even registered. Officials are still {adjective} about it.

In synchronized swimming, the pool has been filled with {liquid} for extra difficulty. The judges give the team a {number} out of 10. One judge was distracted by a {noun}.

And now, the final event: the {plural noun} toss! {name:athlete} spins around {number} times, shouts "{exclamation}!" and throws with all their might. It sails over the fence and lands on a passing {vehicle}.

A new world record! {name:athlete} takes home the gold medal, which is actually a {color} {noun} covered in glitter. What a {adjective} day for sports!`,
  },

  // ---------- Fairy Tales ----------
  {
    id: "fairy-wish",
    theme: "Fairy Tales",
    title: "Three Wishes",
    text: `A {adjective} genie popped out of my {noun} and offered me three wishes.

First, I wished for a mountain of {plural noun}. Then I wished I could {verb} like a {animal}.

For my last wish, I asked for {number} more wishes. The genie rolled its eyes and turned me into a {food}.`,
  },
  {
    id: "fairy-princess",
    theme: "Fairy Tales",
    title: "The Royal Problem",
    text: `Once upon a time, in the {adjective} kingdom of {silly word:kingdom}, there lived a royal named {name:royal}. {name:royal} was kind, brave, and could {verb} better than anyone in the land.

But {name:royal} had one problem: a {adjective} dragon had moved into the castle's {noun}. It snored like a {vehicle}, ate all the {food}, and left {color} scales on the royal {plural noun}.

The king offered {number} bags of gold to anyone who could get rid of it. A knight tried waving a {noun}. A wizard tried a spell that turned the moat into {liquid}. Nothing worked.

So {name:royal} walked right up to the dragon and asked, {adverb}, "Why are you here?"

The dragon sniffled. "Everyone runs away from me. I just wanted a friend who likes {verb ending in ing}."

It turned out {name:royal} loved {verb ending in ing}. Now the dragon lives in a {adjective} cottage behind the castle, and every Sunday it gives rides over {place}. The people of {silly word:kingdom} shout "{exclamation}!" every time they fly by.

And they all lived {adverb} ever after.`,
  },

  // ---------- Road Trip ----------
  {
    id: "road-trip",
    theme: "Road Trip",
    title: "Are We There Yet?",
    text: `Our family piled into the {color} {vehicle:car} for a {number}-hour drive to {place:dest}. Dad packed {number} bags of {food}, and Mom brought a map that was mostly {plural noun}.

After ten minutes, my little brother {name:kid} asked, "Are we there yet?" He asked {number} more times before we reached the highway.

Around lunchtime, the {vehicle:car} made a {adjective} noise and started {verb ending in ing}. Dad pulled over, opened the hood, and found a {animal} living inside. It had built a nest out of {plural noun}.

We let it stay. It was surprisingly {adjective} company and only bit {name:kid} once on the {body part}.

By sunset we finally reached {place:dest}. Everyone jumped out and yelled "{exclamation}!" Then we realized we had left the suitcases at home, next to the {noun}.

Next year, we are flying.`,
  },
  // ---------- Added 2026-12 ----------
  {
    id: "road-trip-gas-station",
    theme: "Road Trip",
    title: "The Gas Station Snack Run",
    text: `We stopped at a gas station in {place} with {number} minutes to grab snacks. I bought a bag of {plural noun} and a {adjective} slushie that tasted like {liquid}.

My sister came back with a {noun} and a hat shaped like a {animal}. Dad just said "{exclamation}" and started the car.`,
  },
  {
    id: "road-trip-motel",
    theme: "Road Trip",
    title: "The {adjective:motel} Motel",
    text: `After {number} hours of driving, we pulled into the {adjective:motel} Motel. The sign was missing {number} letters and the parking lot was full of {plural noun}.

The front desk clerk, a {adjective} {occupation} named {name:clerk}, handed us a key shaped like a {noun}. "Breakfast is served at 6 a.m.," {name:clerk} said {adverb}. "It's {food}. It's always {food}."

Our room had a {color} carpet, a bed that smelled like {liquid}, and a painting of a {animal} {verb ending in ing} on a {vehicle}. My brother refused to sleep until we turned it to face the wall.

At midnight, the ice machine started to {verb}. It did not stop until sunrise. We gave the {adjective:motel} Motel five stars anyway, because the pool was full of {plural noun}.`,
  },
  {
    id: "school-science-fair",
    theme: "School",
    title: "The Science Fair Disaster",
    text: `For the science fair, {name:kid} built a volcano out of {plural noun} and filled it with {number} gallons of {liquid}.

"Behold!" {name:kid} said to the judges. "The most {adjective} volcano in history!" Then {name:kid} added one drop of {food}.

The volcano began to {verb}. Then it erupted in a {color} cloud that smelled like {noun}. The principal, who was {verb ending in ing} nearby, got hit right in the {body part}.

{name:kid} won second place. First place went to a kid who taught a {animal} to {verb}.`,
  },
  {
    id: "school-field-trip",
    theme: "School",
    title: "Permission Slip",
    text: `Dear Parents,

Next {silly word}day, our class will take a field trip to the {adjective} Museum of {plural noun}. Please send your child with a sack lunch, {number} dollars, and a {noun} for safety reasons.

Students will see a real {animal} skeleton, learn to {verb} like ancient {occupation}s, and visit the gift shop, where everything is {color}.

Please do not pack {food}. Last year a student brought {food} and the bus had to be {verb (past tense)} with a hose.

The bus leaves at {number} a.m. sharp. Anyone late will be left behind with the gym teacher, who is {adverb} {verb ending in ing} in the parking lot.

Sincerely,
{name}, Grade {number} Teacher`,
  },
  {
    id: "dino-pet",
    theme: "Dinosaurs",
    title: "My Pet Dinosaur",
    text: `I found a {color} egg in my backyard. It hatched into a baby dinosaur, and I named it {silly word:dino}.

{silly word:dino} eats {number} pounds of {food} a day and sleeps in a {noun}. It is very {adjective}, but it keeps trying to {verb} the mailman.`,
  },
  {
    id: "dino-museum",
    theme: "Dinosaurs",
    title: "Night at the Dinosaur Hall",
    text: `I am the night guard at the {adjective} Natural History Museum. My job is easy: walk around, eat {food}, and make sure nothing moves.

Last night, something moved. The giant {silly word:dino}-saurus skeleton turned its {body part} toward me and said, "Excuse me. Do you have any {plural noun}? I have not eaten in {number} million years."

I panicked and threw my {noun} at it. It caught it in its teeth and started {verb ending in ing}. Then the other skeletons woke up. A tiny one began to {verb} across the gift shop, and a flying one knocked over a display of {color} {plural noun}.

By sunrise, everything was back in place, except the {silly word:dino}-saurus was now wearing my hat and holding a cup of {liquid}.

My boss, {name}, asked what happened. I said, "{exclamation}! Nothing. Totally {adjective} night." I start my new job as a {occupation} on Monday.`,
  },
  {
    id: "camping-tent",
    theme: "Camping",
    title: "Pitching the Tent",
    text: `Our family went camping at {place}. Dad said setting up the tent would take {number} minutes. It took {number} hours.

First, the poles were missing, so we used a {noun}, two {plural noun}, and Grandpa's {body part}. Then a {adjective} {animal} carried off the instructions.

When it was finally up, the tent was shaped like a {vehicle} and smelled like {liquid}. Mom crawled inside, said "{exclamation}," and slept in the car.

That night, we roasted {food} over the fire and told {adjective} stories until someone heard a noise and started {verb ending in ing}. It was Dad. He had sat on a {noun}.`,
  },
  {
    id: "holiday-snowman",
    theme: "Holidays",
    title: "The Snowman Contest",
    text: `It snowed {number} inches, so the whole street had a snowman contest. Mine had a {food} for a nose, {plural noun} for eyes, and a {color} scarf.

My neighbor {name} built a snowman as tall as a {vehicle}. It looked so {adjective} that a {animal} tried to {verb} it.`,
  },
  {
    id: "holiday-dinner",
    theme: "Holidays",
    title: "The Big Family Holiday Dinner",
    text: `Every year, {number} relatives cram into Aunt {name:aunt}'s house for the big holiday dinner. This year was the most {adjective} one yet.

Uncle {name:uncle} brought a {food} the size of a {noun}. Cousin {name:cousin} brought a {adjective} {animal} and said it was "just visiting." Grandma brought her famous {color} salad, which nobody eats because it is mostly {plural noun}.

Before dinner, Aunt {name:aunt} made everyone {verb} in a circle and say what they were thankful for. {name:uncle} said, "{plural noun}." {name:cousin} said, "the {animal}."

Then the dog jumped on the table and ran off with the {food}. Everyone screamed "{exclamation}!" and chased it {adverb} through the living room, knocking over the tree, the {noun}, and a bowl of {liquid}.

We ended up eating cereal on the floor while {verb ending in ing} to holiday music. Honestly, it was the best dinner ever. Same time next year.`,
  },
  {
    id: "hero-sidekick",
    theme: "Superheroes",
    title: "Help Wanted: Sidekick",
    text: `WANTED: Sidekick for {adjective} superhero, Captain {silly word}. Must be able to {verb} at least {number} miles per hour and carry a {noun} in each hand.

Duties include polishing the {color} cape, feeding the hero's pet {animal}, and shouting "{exclamation}!" during fights.

Pay is {number} {plural noun} a week, plus all the {food} you can eat. Apply in person at the secret hideout, behind the {place} dumpster.`,
  },
  {
    id: "sports-coach",
    theme: "Sports",
    title: "The Halftime Speech",
    text: `The {adjective} {plural noun:team} were losing {number} to nothing at halftime. Coach {name:coach} stood on a {noun} and cleared their throat.

"Listen up! I have coached for {number} years, and I have never seen a team {verb} this badly. Our goalie was {verb ending in ing} the whole first half. Our captain ate a {food} during a penalty kick.

"But I believe in you! You are {adjective}! You are strong like a {animal}! You are smarter than a {vehicle}! Now get out there and {verb} like your {body part} depends on it!"

The {plural noun:team} ran back onto the field shouting "{exclamation}!" They lost by {number}. Coach {name:coach} still bought everyone {food} afterward.`,
  },
  {
    id: "fairy-giant-beanstalk",
    theme: "Fairy Tales",
    title: "The Very Polite Giant",
    text: `{name:kid} traded the family {animal} for {number} magic {plural noun}. Overnight they grew into a {color} beanstalk that reached the clouds.

At the top lived a {adjective} giant who was eating {food} with a spoon the size of a {vehicle}.

"Fee, fi, fo, {silly word}," the giant said {adverb}. "Would you like some tea? It is made of {liquid}."

{name:kid} stayed for {number} cups and left with a golden {noun}. The giant still writes every week.`,
  },

];

// Hints shown under each input. Keys are lowercase blank types.
export const HINTS = {
  noun: "a person, place, or thing",
  "plural noun": "more than one thing, like 'socks'",
  verb: "an action word, like 'jump'",
  "verb ending in ing": "like 'dancing'",
  "verb (past tense)": "like 'sneezed'",
  adjective: "a describing word, like 'sticky'",
  adverb: "usually ends in -ly",
  number: "any number",
  name: "a person's name",
  place: "a city, country, or spot",
  food: "something you can eat",
  animal: "any creature",
  "body part": "like 'elbow'",
  color: "any color",
  liquid: "something you can pour",
  exclamation: "like 'Yikes' or 'Wow'",
  "silly word": "make one up",
  occupation: "a job",
  vehicle: "something you ride or drive",
};

// Random words for the "fill it for me" button.
export const WORD_BANK = {
  noun: ["toaster", "trombone", "pillow", "cactus", "spatula", "lighthouse", "sock puppet", "bucket"],
  "plural noun": ["pickles", "doorknobs", "marshmallows", "kazoos", "lawn gnomes", "spoons", "pinecones"],
  verb: ["wiggle", "yodel", "sneeze", "moonwalk", "gargle", "tiptoe", "juggle"],
  "verb ending in ing": ["hiccuping", "breakdancing", "snoring", "skipping", "whistling", "wobbling"],
  "verb (past tense)": ["sneezed", "burped", "tripped", "yodeled", "cartwheeled", "fainted"],
  adjective: ["soggy", "sparkly", "grumpy", "enormous", "squishy", "fancy", "suspicious", "wobbly"],
  adverb: ["loudly", "nervously", "gracefully", "sneakily", "dramatically", "sleepily"],
  number: ["7", "42", "3", "100", "12", "999", "56"],
  name: ["Gary", "Beatrice", "Pickles McGee", "Doug", "Luna", "Sir Reginald", "Tina"],
  place: ["Ohio", "the mall", "Antarctica", "Grandma's basement", "Paris", "the Moon"],
  food: ["spaghetti", "pancakes", "nachos", "pudding", "meatloaf", "cheese puffs", "tacos"],
  animal: ["llama", "penguin", "hamster", "walrus", "goat", "octopus", "raccoon"],
  "body part": ["elbow", "kneecap", "eyebrow", "pinky toe", "nostril", "belly button"],
  color: ["purple", "neon green", "polka-dot", "beige", "plaid", "turquoise"],
  liquid: ["gravy", "pickle juice", "lemonade", "maple syrup", "soup", "chocolate milk"],
  exclamation: ["Yikes", "Holy guacamole", "Zoinks", "Great Scott", "Oh snap", "Wowzers"],
  "silly word": ["Flibbertigibbet", "Snorkelwump", "Bazinga", "Gloopy", "Zibzab", "Wigglesworth"],
  occupation: ["dentist", "lumberjack", "astronaut", "mime", "plumber", "librarian"],
  vehicle: ["minivan", "unicycle", "tractor", "hot air balloon", "shopping cart", "submarine"],
};
