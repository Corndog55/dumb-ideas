// Fridge Worthy words, grouped in packs. Edits apply to the next word picked.
//   { id, emoji, name, words: [...] }
// "couch|sofa": the first is shown to the person drawing; the rest also count as right when guesses
// are typed. Capitals, accents, punctuation, a leading "the" or "a", and a final "s" never matter.
// Run node apps/fridge/check-words.mjs (CI runs it too) to catch repeats and typos in the format.

export const PACKS = [
  {
    id: "things", emoji: "💡", name: "Everyday things",
    words: ["umbrella", "toaster", "couch|sofa", "ladder", "light bulb", "scissors", "toothbrush", "backpack", "alarm clock", "vacuum cleaner|vacuum", "glasses|eyeglasses", "sock", "candle", "bathtub|tub", "key", "remote control|remote", "washing machine|washer", "mailbox", "hammer", "guitar", "bicycle|bike", "balloon", "ceiling fan|fan", "tent", "lawn mower|mower", "shopping cart|cart", "stapler", "hair dryer|blow dryer", "piano", "fire hydrant|hydrant", "traffic light|stoplight", "teapot", "parachute", "telescope", "wheelbarrow", "extension cord", "toilet paper", "hot air balloon", "sleeping bag", "garden hose|hose", "microwave", "rocking chair", "fire extinguisher", "bow tie", "flip flops|sandals", "treasure chest", "wind chime", "snow globe"],
  },
  {
    id: "animals", emoji: "🦒", name: "Animals",
    words: ["giraffe", "octopus", "penguin", "snail", "kangaroo", "shark", "hedgehog", "flamingo", "bat", "turtle|tortoise", "elephant", "jellyfish", "owl", "camel", "crab", "peacock", "spider", "sloth", "skunk", "moose", "dolphin", "porcupine", "seahorse", "lobster", "rooster", "caterpillar", "raccoon", "ostrich", "squirrel", "whale", "beaver", "chameleon", "pug", "llama|alpaca", "platypus", "armadillo", "scorpion", "koala", "woodpecker", "goldfish", "hamster", "walrus", "praying mantis", "poodle", "unicorn", "dragon", "wiener dog|dachshund|sausage dog", "mosquito"],
  },
  {
    id: "food", emoji: "🍕", name: "Food and drink",
    words: ["pizza", "taco", "ice cream cone|ice cream", "spaghetti", "pineapple", "hot dog", "sushi", "popcorn", "birthday cake|cake", "pancakes", "watermelon", "french fries|fries", "cupcake", "corn on the cob|corn", "avocado", "pretzel", "fried egg|egg", "burrito", "banana split", "milkshake", "bacon", "coconut", "grilled cheese", "lollipop", "gingerbread man", "carrot", "wedding cake", "bubble tea|boba", "shish kebab|kebab", "peanut butter and jelly|pb and j", "margarita", "mushroom", "fortune cookie", "lasagna", "cotton candy", "nachos", "waffle", "broccoli", "s'mores", "corn dog", "deviled eggs", "champagne", "garlic bread", "apple pie", "ramen", "cheeseburger|hamburger|burger", "turkey leg", "soft serve"],
  },
  {
    id: "places", emoji: "🗽", name: "Places",
    words: ["beach", "volcano", "airport", "lighthouse", "castle", "Eiffel Tower", "igloo", "gas station", "haunted house", "Statue of Liberty", "library", "waterfall", "desert island|island", "zoo", "pyramids", "bowling alley", "farm", "outer space|space", "movie theater|cinema", "swimming pool|pool", "treehouse", "jail|prison", "hospital", "campground|campsite", "car wash", "Hollywood sign", "roller coaster", "circus", "wedding chapel|chapel", "Golden Gate Bridge", "elevator", "Stonehenge", "ski resort", "graveyard|cemetery", "barber shop", "Leaning Tower of Pisa", "drive-through|drive thru", "aquarium", "dentist's office|dentist", "laundromat", "Mount Rushmore", "cave", "wine cellar", "Grand Canyon", "parking garage", "the Moon"],
  },
  {
    id: "doing", emoji: "🏄", name: "Doing things",
    words: ["surfing", "sneezing", "fishing", "juggling", "snoring", "taking a selfie|selfie", "walking the dog", "skydiving", "brushing your teeth", "arm wrestling", "karaoke", "changing a diaper", "pillow fight", "parallel parking", "limbo", "getting a haircut|haircut", "tug of war", "sleepwalking", "mowing the lawn", "hiccups", "doing the splits|the splits", "building a snowman", "yoga", "getting a tattoo", "stepping on a LEGO", "water skiing", "popping a balloon", "missing the bus", "hide and seek", "tightrope walking", "blowing a bubble", "hitchhiking", "milking a cow", "crowd surfing", "burning dinner", "running late", "sunburn", "tripping on the stairs", "moonwalk", "belly flop", "trick or treating", "proposing", "roasting marshmallows", "assembling furniture", "sneaking out", "losing your keys"],
  },
  {
    id: "people", emoji: "🧜", name: "Characters and jobs",
    words: ["pirate", "mermaid", "astronaut", "clown", "zombie", "firefighter|fireman", "vampire", "ninja", "magician", "cowboy", "robot", "plumber", "ballerina", "lifeguard", "mummy", "werewolf", "chef|cook", "tooth fairy", "bigfoot|sasquatch", "DJ", "mime", "electrician", "knight", "scuba diver", "beekeeper", "Medusa", "bouncer", "grim reaper", "caveman", "fortune teller", "referee", "sumo wrestler", "leprechaun", "janitor", "cyclops", "Cupid", "mad scientist", "the invisible man|invisible man", "Rapunzel", "centaur", "weatherman|meteorologist", "bride", "lumberjack", "Robin Hood", "Elvis", "genie"],
  },
  {
    id: "holidays", emoji: "🎄", name: "Holidays",
    words: ["Christmas tree", "Santa Claus|santa", "jack-o'-lantern|pumpkin", "Easter bunny", "fireworks", "stocking", "menorah", "turkey", "snowman", "candy cane", "mistletoe", "New Year's Eve", "sleigh", "reindeer", "elf", "wrapping paper", "costume party", "Easter egg hunt", "ugly sweater", "Christmas lights", "four-leaf clover", "candy corn", "chimney", "party hat", "disco ball|New Year's ball", "nutcracker", "eggnog", "gingerbread house", "box of chocolates", "confetti", "Black Friday", "carving the turkey", "caroling", "resolution", "piñata", "fruitcake", "Mother's Day", "parade float", "white elephant gift|white elephant", "leftovers", "naughty list", "midnight kiss", "Groundhog Day", "Frosty the Snowman", "tangled lights", "falling asleep on the couch"],
  },
  {
    id: "sandiego", emoji: "🌊", name: "San Diego",
    words: ["fish taco", "sea lion", "Comic-Con", "Balboa Park", "Coronado Bridge", "whale watching", "San Diego Zoo", "giant panda|panda", "surfboard", "marine layer", "palm tree", "aircraft carrier|USS Midway", "California burrito", "Torrey Pines", "Hotel del Coronado", "Petco Park", "tide pools|tide pool", "craft beer", "Padres", "boogie board", "Old Town", "LEGOLAND", "Santa Ana winds", "avocado tree", "sunset cliffs", "wetsuit", "border crossing", "beach bonfire", "roller skating on the boardwalk", "lifeguard tower", "stingray", "seagull stealing fries", "pelican", "rip current|rip tide", "Navy ship", "hang glider", "trolley", "kelp", "skateboard", "traffic on the 5|traffic", "Gaslamp Quarter", "Coachella", "June gloom", "sand castle", "food truck", "farmers market"],
  },
  {
    id: "hard", emoji: "🤯", name: "Good luck with that",
    words: ["gravity", "raining cats and dogs", "time travel", "deja vu", "couch potato", "brain freeze", "piece of cake", "butterflies in your stomach", "Wi-Fi", "elephant in the room", "jet lag", "social media", "cold feet", "broken heart|heartbreak", "global warming|climate change", "when pigs fly|pigs fly", "peer pressure", "spill the beans", "monday", "midlife crisis", "plot twist", "inflation", "evolution", "let the cat out of the bag", "bad breath", "personal space", "third wheel", "karma", "autocorrect", "black hole", "wild goose chase", "hangover", "beating a dead horse", "awkward silence", "password", "procrastination", "a chip on your shoulder", "reply all", "sleep deprivation", "food coma", "bite the bullet", "daylight saving time", "small talk", "going viral|viral", "mansplaining", "dad joke", "imposter syndrome", "hot potato"],
  },
];
