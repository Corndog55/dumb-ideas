// Question packs. Everyone answers each question twice: once about themselves, once as their partner.
//
// A question is { ask, guess, options }:
//   ask     what you read about yourself
//   guess   what you read about your partner; {n} becomes their name (use "they", never he/she)
//   options 4 short choices, in the answerer's own words (they sit two to a row on a phone)
// Packs with who: true have no options: the choices are the couple's two names, "Both of us" and
// "Neither of us", and guess can be left out.
const q = (ask, guess, ...options) => ({ ask, guess, options });
const who = (thing) => ({ ask: `Who is more likely to ${thing}?`, guess: `Who would {n} say is more likely to ${thing}?`, who: true });

export const PACKS = [
  {
    id: "favorites", emoji: "⭐", name: "Favorites", items: [
      q("What's your ideal pizza topping?", "What's {n}'s ideal pizza topping?", "Pepperoni", "Mushrooms or veggies", "Pineapple, no regrets", "Just cheese"),
      q("Which season is your favorite?", "Which season is {n}'s favorite?", "Spring", "Summer", "Fall", "Winter"),
      q("Pick a takeout night.", "{n} picks takeout. What is it?", "Mexican", "Thai or Chinese", "Pizza", "Burgers"),
      q("What's your favorite kind of movie?", "What's {n}'s favorite kind of movie?", "Comedy", "Action", "Horror or thriller", "Drama or romance"),
      q("Which dessert wins?", "Which dessert wins for {n}?", "Chocolate anything", "Ice cream", "Pie or fruit", "I'd rather have cheese"),
      q("What's your drink of choice in the morning?", "What does {n} want to drink in the morning?", "Coffee", "Tea", "Water or juice", "Soda or energy drink"),
      q("Best time of the day?", "What's {n}'s best time of the day?", "Early morning", "Midday", "Evening", "After midnight"),
      q("Which snack disappears first around you?", "Which snack disappears first around {n}?", "Chips", "Cookies", "Candy", "Nuts or popcorn"),
      q("What music goes on for a road trip?", "What music does {n} put on for a road trip?", "Throwbacks", "Country or folk", "Rock", "Pop or hip hop"),
      q("Which holiday is the best one?", "Which holiday does {n} think is best?", "Christmas or winter holidays", "Halloween", "Thanksgiving", "Fourth of July"),
      q("Pick a pet.", "Which pet would {n} pick?", "Dog", "Cat", "Something with scales or feathers", "No pets, thanks"),
      q("How do you like your eggs?", "How does {n} like their eggs?", "Scrambled", "Fried or over easy", "Boiled or poached", "Keep them away from me"),
      q("What's the best part of Thanksgiving dinner?", "What's {n}'s favorite part of Thanksgiving dinner?", "Turkey", "Stuffing", "Mashed potatoes", "Pie"),
      q("Which room in the house is yours?", "Which room in the house is {n}'s happy place?", "Kitchen", "Living room couch", "Bedroom", "Garage, office or yard"),
      q("What do you watch when nobody else gets a vote?", "What does {n} watch when nobody else gets a vote?", "Reality TV", "True crime or documentaries", "Sports", "A show I've seen five times"),
      q("Which breakfast do you want on a Saturday?", "Which breakfast does {n} want on a Saturday?", "Pancakes or waffles", "Eggs and bacon", "Breakfast burrito", "Coffee is breakfast"),
      q("What's your favorite kind of weather?", "What's {n}'s favorite kind of weather?", "Hot and sunny", "Cool and crisp", "Rainy and cozy", "Snowy"),
      q("Pick a condiment to keep forever.", "Which condiment would {n} keep forever?", "Ketchup or mustard", "Ranch", "Hot sauce", "Mayo or aioli"),
      q("Which souvenir comes home with you?", "Which souvenir comes home with {n}?", "Magnet or mug", "T-shirt or hat", "Food or drink", "Nothing, just photos"),
      q("What's your favorite kind of game?", "What's {n}'s favorite kind of game?", "Board or card games", "Video games", "Sports", "I came for the snacks"),
    ],
  },
  {
    id: "everyday", emoji: "🏠", name: "Everyday life", items: [
      q("What's your first move in the morning?", "What's {n}'s first move in the morning?", "Check my phone", "Hit snooze", "Coffee, now", "Straight to the shower"),
      q("Which chore do you dislike most?", "Which chore does {n} dislike most?", "Dishes", "Laundry", "Bathrooms", "Yard work or trash"),
      q("How early do you get to the airport?", "How early does {n} want to get to the airport?", "3 hours, at least", "2 hours", "1 hour", "As the doors close"),
      q("How do you handle being lost?", "How does {n} handle being lost?", "Follow the GPS", "Ask someone", "Insist I know the way", "Enjoy the detour"),
      q("What do you do with leftovers?", "What does {n} do with leftovers?", "Eat them the next day", "Eat them at midnight", "Forget them in the fridge", "I don't do leftovers"),
      q("How full is your phone battery right now, usually?", "How full is {n}'s phone battery, usually?", "Always near 100%", "Comfortably half", "In the red", "What charger?"),
      q("What are you like when you're sick?", "What is {n} like when they're sick?", "Totally dramatic", "I pretend I'm fine", "I sleep until it's over", "I research my symptoms"),
      q("You have a free Saturday. What happens?", "{n} has a free Saturday. What happens?", "Out and about", "Projects around the house", "Couch, all day", "Friends or family"),
      q("How do you load a dishwasher?", "How does {n} load a dishwasher?", "With a precise system", "However it fits", "I reload it after others", "I avoid it"),
      q("How do you shop for groceries?", "How does {n} shop for groceries?", "With a list", "By memory, badly", "By whatever looks good", "Someone else does it"),
      q("What's your thermostat setting?", "Where does {n} want the thermostat?", "Arctic", "Slightly cool", "Slightly warm", "Tropical"),
      q("What do you do when the phone rings?", "What does {n} do when the phone rings?", "Answer it", "Stare until it stops", "Let it go, then text", "What phone? It's on silent"),
      q("How do you fall asleep?", "How does {n} fall asleep?", "In about 10 seconds", "Scrolling my phone", "With the TV or a podcast on", "Eventually, after overthinking"),
      q("What's your driving style?", "What's {n}'s driving style?", "Calm and careful", "Efficient, let's say", "Loud opinions on others", "I'd rather be a passenger"),
      q("How do you pack for a trip?", "How does {n} pack for a trip?", "Days ahead, with a list", "The night before", "The morning of", "Way too much, any time"),
      q("Something breaks at home. What do you do?", "Something breaks at home. What does {n} do?", "Fix it myself", "Watch a video, then try", "Call someone", "Live with it"),
      q("What would you splurge on without guilt?", "What would {n} splurge on without guilt?", "Good food", "Travel", "Gadgets or tools", "Clothes or shoes"),
      q("How many alarms do you set?", "How many alarms does {n} set?", "None, I just wake up", "One", "Two or three", "A small orchestra"),
      q("What do you do at a party?", "What does {n} do at a party?", "Talk to everyone", "Find one good conversation", "Find the dog or the food", "Plan my exit"),
      q("How do you follow a recipe?", "How does {n} follow a recipe?", "To the letter", "As a suggestion", "I make it up", "I order in"),
    ],
  },
  {
    id: "whatif", emoji: "🔮", name: "What if", items: [
      q("You win $10,000 today. Where does it go?", "{n} wins $10,000 today. Where does it go?", "Savings or bills", "A big trip", "Something for the house", "Something fun and silly"),
      q("Pick a superpower.", "Which superpower would {n} pick?", "Flying", "Invisibility", "Time travel", "Reading minds"),
      q("Where would you live for a year?", "Where would {n} live for a year?", "A beach town", "A mountain cabin", "A big city", "A small village abroad"),
      q("Zombies are coming. What's your role?", "Zombies are coming. What's {n}'s role?", "The leader", "The one with supplies", "The one who hides well", "First to go"),
      q("Which fear is the real one?", "Which one scares {n} most?", "Spiders or snakes", "Heights", "Public speaking", "Deep water"),
      q("You can have dinner with anyone. Who?", "{n} can have dinner with anyone. Who?", "A historical figure", "A favorite musician or actor", "A sports legend", "A relative I miss"),
      q("Which reality show would you survive?", "Which reality show would {n} do best on?", "A baking contest", "A survival island", "A singing contest", "A trivia show"),
      q("You're famous. What for?", "{n} is famous. What for?", "Being funny", "Inventing something", "A talent on stage or field", "A scandal, probably"),
      q("Which era would you visit?", "Which era would {n} visit?", "Ancient times", "The Wild West", "The 60s, 70s or 80s", "The far future"),
      q("What's your dream vehicle?", "What's {n}'s dream vehicle?", "Classic car", "Sports car", "Truck or camper", "A boat"),
      q("You open a small business. What is it?", "{n} opens a small business. What is it?", "Restaurant or bakery", "Shop full of nice things", "Workshop or repair", "Something with animals"),
      q("You're stuck on an island. What do you want most?", "{n} is stuck on an island. What do they want most?", "A good knife", "A book collection", "Music", "My pillow"),
      q("Which vacation would you book tomorrow?", "Which vacation would {n} book tomorrow?", "Beach and nothing else", "City, museums and food", "Hiking or camping", "Theme park"),
      q("Which would you give up first?", "Which would {n} give up first?", "Social media", "Coffee or alcohol", "Sweets", "TV and streaming"),
      q("You hear a strange noise at 2 a.m. What do you do?", "{n} hears a strange noise at 2 a.m. What do they do?", "Investigate", "Send my partner", "Hide under the blanket", "Sleep right through it"),
      q("Which job would you try for a day?", "Which job would {n} try for a day?", "Pilot or astronaut", "Chef", "Detective", "Zookeeper"),
      q("There's a karaoke stage. What do you do?", "There's a karaoke stage. What does {n} do?", "I'm already on it", "Only in a group", "After a drink or two", "Never, ever"),
      q("Pick your dream home.", "What's {n}'s dream home?", "Modern and minimal", "Old house with character", "Cabin in the woods", "High-rise with a view"),
    ],
  },
  {
    id: "datenight", emoji: "💕", name: "Date night", items: [
      q("What's your perfect date?", "What's {n}'s perfect date?", "A nice dinner out", "An adventure outdoors", "A concert or show", "Couch, blanket, movie"),
      q("How do you like to be shown love?", "How does {n} like to be shown love?", "Kind words", "Quality time", "Hugs and touch", "Help or a thoughtful gift"),
      q("What do you do after an argument?", "What does {n} do after an argument?", "Talk it out right away", "Take some space", "Crack a joke", "Make food"),
      q("What first caught your eye about your partner?", "What would {n} say first caught their eye about you?", "The smile", "The sense of humor", "The eyes", "The confidence"),
      q("Which gift would make your day?", "Which gift would make {n}'s day?", "Something handmade", "Something I've been hinting at", "A surprise experience", "A nap with no interruptions"),
      q("How do you feel about public affection?", "How does {n} feel about public affection?", "All for it", "Holding hands is plenty", "A quick kiss is fine", "Please, people can see us"),
      q("Which of these is most romantic?", "Which would {n} say is most romantic?", "Breakfast in bed", "A handwritten note", "Dancing in the kitchen", "Doing the dishes, unasked"),
      q("How do you flirt?", "How does {n} flirt?", "Teasing", "Compliments", "Eye contact", "Very badly"),
      q("Pick a weekend away together.", "Which weekend away would {n} pick?", "Spa hotel", "Cabin with a hot tub", "New city, no plan", "Camping under the stars"),
      q("What's the best thing your partner makes or orders for you?", "What would {n} say is the best thing you get them?", "Dinner", "Coffee or a drink", "Dessert", "Takeout, perfectly ordered"),
      q("When do you feel closest to your partner?", "When does {n} feel closest to you?", "Laughing together", "Long talks", "Traveling together", "Doing nothing together"),
      q("What kind of anniversary do you like?", "What kind of anniversary does {n} like?", "Big trip", "Fancy dinner", "Quiet night in", "Wait, when is it?"),
      q("Which pet name could you live with?", "Which pet name could {n} live with?", "Babe or baby", "Honey or sweetie", "Something weird and private", "Just my name, please"),
      q("What's your move on the dance floor?", "What's {n}'s move on the dance floor?", "Center of the circle", "Slow songs only", "A solid side step", "Guarding the table"),
      q("What makes you laugh most?", "What makes {n} laugh most?", "Bad puns", "People falling over", "Dry sarcasm", "Our inside jokes"),
    ],
  },
  {
    id: "us", emoji: "👫", name: "Who's more likely", who: true, items: [
      who("fall asleep during a movie"), who("get lost with the GPS on"), who("cry at a commercial"), who("start a dance party in the kitchen"),
      who("forget an anniversary"), who("talk to strangers in line"), who("eat the last cookie and deny it"), who("survive a week without a phone"),
      who("bring home a stray animal"), who("win an argument"), who("spend too much on a hobby"), who("laugh at the wrong moment"),
      who("steal the blankets"), who("be late"), who("send a text to the wrong person"), who("become accidentally famous"),
      who("burn dinner"), who("cheat at a board game"), who("plan the whole vacation"), who("say \"I'm fine\" when they aren't"),
      who("lose their keys"), who("sing in the shower"), who("read the instructions first"), who("apologize first"),
    ],
  },
];
