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
  {
    id: "easy", emoji: "🖍️", name: "Easy ones",
    words: ["sun", "house", "tree", "flower", "fish", "apple", "star", "heart", "rainbow", "car", "dog", "cat", "cloud", "book", "chair", "hat", "shoe", "bed", "door", "boat", "ball", "snake", "bee", "duck", "frog", "butterfly", "bird", "cup", "spoon", "fork", "clock", "table", "window", "banana", "grapes", "pencil", "crown", "ghost", "lamp", "bus", "train", "bug|insect", "egg", "nose", "hand", "eye", "smile", "ring", "kite"],
  },
  {
    id: "sports", emoji: "🏈", name: "Sports and games",
    words: ["baseball|baseball bat", "basketball hoop", "bowling pin", "golf cart", "hockey", "ping pong|table tennis", "volleyball", "football helmet", "archery", "boxing gloves", "soccer goal", "gymnastics", "darts", "chess", "dominoes", "dice", "poker", "hopscotch", "jump rope", "trampoline", "dodgeball", "pickleball", "cheerleader", "foam finger", "trophy", "gold medal", "finish line", "touchdown", "home run", "slam dunk", "hole in one", "marathon", "weightlifting", "wrestling", "fencing", "rock climbing", "cornhole", "musical chairs", "Rubik's Cube", "pinball", "foosball", "bullfighting", "figure skating", "bobsled", "skeeball", "video game controller"],
  },
  {
    id: "movies", emoji: "🎬", name: "Movies and stories",
    words: ["Jaws", "Titanic", "Jurassic Park", "King Kong", "Godzilla", "E.T.", "Star Wars", "The Wizard of Oz", "Frankenstein", "Dracula", "Peter Pan", "Cinderella", "Pinocchio", "Snow White", "The Little Mermaid", "Aladdin", "The Lion King", "Finding Nemo", "Toy Story", "Shrek", "Spider-Man", "Batman", "Superman", "Harry Potter", "Indiana Jones", "Ghostbusters", "Back to the Future", "Home Alone", "The Matrix", "Rocky", "Up", "Cast Away", "Edward Scissorhands", "Men in Black", "Pirates of the Caribbean", "Beauty and the Beast", "Humpty Dumpty", "Three Little Pigs", "Little Red Riding Hood", "Goldilocks", "Jack and the Beanstalk", "Alice in Wonderland", "Moby Dick", "Robinson Crusoe", "The Grinch"],
  },
  {
    id: "music", emoji: "🎸", name: "Music",
    words: ["drum set|drums", "violin", "trumpet", "saxophone", "harp", "banjo", "accordion", "tambourine", "maracas", "bagpipes", "harmonica", "triangle", "xylophone", "tuba", "flute", "ukulele", "microphone", "headphones", "record player|turntable", "jukebox", "boombox", "cassette tape", "choir", "marching band", "conductor", "one man band", "air guitar", "mosh pit", "concert", "lullaby", "breakdancing", "ballet", "country music", "heavy metal", "rapper", "opera singer", "sheet music", "treble clef", "piano recital", "rock star", "tap dancing", "conga line", "cowbell", "ice cream truck song", "whistling", "encore"],
  },
  {
    id: "travel", emoji: "✈️", name: "Things that go",
    words: ["airplane", "helicopter", "submarine", "sailboat", "motorcycle", "fire truck", "school bus", "monster truck", "tractor", "bulldozer", "limousine|limo", "taxi", "race car", "rowboat", "canoe", "jet ski", "cruise ship", "pirate ship", "rocket ship|rocket", "UFO", "blimp", "unicycle", "tricycle", "scooter", "tandem bike", "horse and buggy|carriage", "dog sled", "snowmobile", "hovercraft", "cement mixer", "garbage truck", "tow truck", "ambulance", "police car", "minivan", "convertible", "RV|motorhome", "ski lift", "cable car", "escalator", "flat tire", "road trip", "traffic jam", "seat belt", "wheelchair", "flying carpet"],
  },
  {
    id: "wear", emoji: "👗", name: "Things to wear",
    words: ["cowboy boots", "high heels", "sunglasses", "necklace", "earrings", "bikini", "wedding dress", "tuxedo", "overalls", "hula skirt|grass skirt", "sombrero", "top hat", "mittens", "scarf", "raincoat", "suspenders", "belt", "wig", "mohawk", "mustache", "braces", "ponytail", "fanny pack", "crop top", "bathrobe", "pajamas", "onesie", "hospital gown", "toga", "kilt", "chef hat", "hard hat", "eye patch", "monocle", "watch", "engagement ring", "tattoo sleeve", "lipstick", "nail polish", "hoodie", "leather jacket", "socks with sandals", "mismatched socks", "wedgie", "zipper", "superhero cape|cape", "beer goggles"],
  },
  {
    id: "themepark", emoji: "🎢", name: "Theme park day",
    words: ["Ferris wheel", "merry-go-round|carousel", "bumper cars", "water slide", "log ride", "churro", "funnel cake", "corn maze", "long line", "height requirement", "souvenir photo", "mascot", "stuffed animal prize", "ring toss", "whack-a-mole", "drop tower", "runaway mine train|mine train", "haunted mansion", "fireworks show", "parade", "balloon animal", "face painting", "lost child", "motion sickness", "bucket hat", "sunscreen", "water bottle", "tram ride", "ticket booth", "turnstile", "princess castle", "spinning teacups|teacups", "swinging pirate ship", "snack cart", "stroller parking", "photo with a character", "3D glasses", "fun house mirror", "petting zoo", "tired dad", "sore feet", "animatronic", "mouse ears", "splash zone"],
  },
  {
    id: "nerd", emoji: "🔬", name: "Science and tech",
    words: ["microscope", "DNA", "atom", "magnet", "robot vacuum", "laptop", "smartphone", "solar panel", "wind turbine", "battery", "extension ladder", "power outlet|outlet", "circuit breaker", "lightning rod", "transformer", "power lines", "satellite", "space station", "moon landing", "solar system", "Saturn", "shooting star", "eclipse", "big bang", "asteroid", "dinosaur skeleton", "fossil", "test tube", "chemistry set", "lava lamp", "laser", "x-ray", "thermometer", "3D printer", "drone", "virtual reality", "computer virus", "spam email", "QR code", "keyboard", "computer mouse", "low battery", "broken screen", "tornado", "earthquake", "tsunami", "photosynthesis", "food chain", "Einstein", "periodic table"],
  },
  {
    id: "throwback", emoji: "📼", name: "Throwback",
    words: ["floppy disk", "rotary phone", "pay phone", "VHS tape", "Walkman", "Game Boy", "Pac-Man", "Tetris", "roller skates", "slinky", "yo-yo", "hula hoop", "Mr. Potato Head", "Etch A Sketch", "Lite-Brite", "troll doll", "Furby", "Tamagotchi", "slap bracelet", "scrunchie", "mullet", "bell bottoms", "leg warmers", "shoulder pads", "drive-in movie", "milkman", "typewriter", "overhead projector", "paper map", "dial-up internet|dial up", "pager|beeper", "MySpace", "Blockbuster", "TV antenna|rabbit ears", "waterbed", "bean bag chair", "pogo stick", "lunch box", "trading cards", "arcade", "Pong", "Polaroid camera|polaroid", "encyclopedia", "phone book", "pet rock", "tie-dye shirt|tie dye", "moon boots"],
  },
  {
    id: "silly", emoji: "🤪", name: "Silly combos",
    words: ["cat on a skateboard", "dog driving a car", "shark in a bathtub", "penguin at the beach", "cow jumping over the moon", "dinosaur in a tutu", "snowman in a sauna", "giraffe in an elevator", "monkey doing taxes", "bear on a unicycle", "grandma skydiving", "pirate at the dentist", "zombie prom", "vampire at brunch", "robot in love", "banana in pajamas", "pizza wearing a crown", "elephant on a diet", "fish on a bicycle", "ninja grandma", "alien ordering tacos", "octopus playing drums", "chicken crossing the road", "pig with wings", "sumo ballet", "werewolf haircut", "ghost at a birthday party", "astronaut mowing the lawn", "Santa at the gym", "clown in court", "squirrel with a jetpack", "mermaid on a treadmill", "cactus hug", "snail race", "angry toaster", "sad hot dog", "sheep getting a haircut", "frog with a mustache", "baby lifting weights", "duck in a business suit", "hamster in a spaceship", "dragon toasting marshmallows", "caveman with a smartphone", "moose on the loose", "unicorn stuck in traffic"],
  },
];
