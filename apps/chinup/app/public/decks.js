// Chin Up decks. To add a deck, add an entry below; nothing else needs to change.
//   label     name on the deck button
//   category  one of CATEGORIES (decks with an unknown category show under "Other")
//   color     button color; light: true uses white text for dark colors
//   cards     the cards. A card is either plain text, or an object:
//               { text: "Canada", image: "ca.svg" }      picture card: shows the picture and the answer
//               { text: "Violin", sound: "violin.mp3" }  sound card: plays out loud; the guesser guesses from the sound
//             Media files go in media/<deck key>/ (e.g. media/flags/ca.svg).
//   credit    required for decks with media: where it came from and its license
//               { text: "...", url: "https://..." }
// Run node apps/chinup/check-decks.mjs (CI runs it too) to catch mistakes, including missing media files.

export const CATEGORIES = ["Movies","TV","Music","Pop Culture","Sports","Party","Everyday & Learning"];

export const DECKS = {
  y2k: {
    label: "2000s", category: "Pop Culture", color: "#35B7FF",
    cards: ["Y2K", "iPod", "MySpace", "Flip Phone", "Razr Phone", "Low-Rise Jeans", "Ugg Boots", "Juicy Couture Tracksuit", "Silly Bandz", "Webkinz", "Guitar Hero", "Napster", "LimeWire", "Von Dutch Hat", "Trucker Hat", "Livestrong Bracelet", "Emo Hair", "MSN Messenger", "Xbox 360", "Nintendo Wii", "Crocs", "Bedazzled Jeans", "Chain Wallet", "Bratz Dolls", "High School Musical", "Side Ponytail", "Polyphonic Ringtone", "Text Speak", "Club Penguin", "Nintendo DS", "Chunky Highlights", "Skinny Jeans", "Planking", "Rickroll", "Disposable Camera", "BlackBerry", "iPod Nano", "Motorola Sidekick", "Bejeweled", "Myspace Top 8"]
  },
  y2010s: {
    label: "2010s", category: "Pop Culture", color: "#FB5607",
    cards: ["Instagram", "Harlem Shake", "Gangnam Style", "Ice Bucket Challenge", "Fidget Spinner", "Selfie Stick", "Vine", "Hoverboard", "Man Bun", "Avocado Toast", "Normcore", "Skinny Jeans", "Athleisure", "iPhone 6", "Snapchat", "Pokemon Go", "AirPods", "Meme Culture", "Kardashians", "Fortnite Dance", "Distressed Jeans", "Woke Culture", "Cancel Culture", "Yeezys", "Cronut", "Unicorn Frappuccino", "Netflix Binge", "Marvel Cinematic Universe", "Game of Thrones", "Left Shark", "Damn Daniel", "On Fleek", "Bae", "Yolo", "Dab Dance Move", "Vape Pen", "Tide Pod Challenge", "Hashtag Activism"]
  },
  rock30: {
    label: "30 Rock", category: "TV", color: "#219EBC", light: true,
    cards: ["Liz Lemon", "Jack Donaghy", "Tracy Jordan", "Jenna Maroney", "Kenneth Parcell", "Pete Hornberger", "Frank Rossitano", "Toofer", "Lutz", "Cerie", "TGS with Tracy Jordan", "Night Cheese", "I Want to Go to There", "Blerg", "Sabor de Soledad", "GE Building", "NBC Page Program", "Dealbreakers Talk Show", "Werewolf Bar Mitzvah", "Rural Juror", "Astronaut Mike Dexter", "MILF Island", "Muffin Top", "Hank Hooper", "Grizz and Dot Com", "Devon Banks", "Nancy Donovan", "Colleen Donaghy", "Dr. Spaceman", "Kabletown", "Floyd", "Liz's Sandwiches", "Jack's Scotch", "Tracy's EGOT", "Kenneth's Page Uniform", "TGS Studio 6H", "Apollo Apollo", "Dennis Duffy"]
  },
  ninetwooneten: {
    label: "90210", category: "TV", color: "#FFB4A2",
    cards: ["Brandon Walsh", "Brenda Walsh", "Kelly Taylor", "Dylan McKay", "Steve Sanders", "Donna Martin", "David Silver", "Andrea Zuckerman", "The Peach Pit", "West Beverly High", "Beverly Hills Zip Code", "Nat Bussichio", "Prom Episode", "Love Triangle", "David and Donna Romance", "Kelly and Dylan Romance", "Brandon's Journalism Career", "Steve's Wild Antics", "Donna Martin Graduates", "The Peach Pit After Dark", "Spin-Off Series", "Jason Priestley", "Shannen Doherty", "Jennie Garth", "Luke Perry", "Tori Spelling", "Ian Ziering", "The Original Cast", "Beverly Hills High School", "Teen Drama Classic"]
  },
  nineties: {
    label: "90s", category: "Pop Culture", color: "#9B5DE5", light: true,
    cards: ["Tamagotchi", "Beanie Babies", "Dial-Up Internet", "Walkman", "Discman", "Furby", "Blockbuster Video", "Grunge", "Backstreet Boys", "Spice Girls", "Game Boy", "Pogs", "Slap Bracelet", "Frosted Tips", "Doc Martens", "Brick Cell Phone", "AOL Instant Messenger", "Scrunchie", "JNCO Jeans", "Trapper Keeper", "Lisa Frank", "Rollerblades", "Nirvana", "Mixtape", "VHS Tape", "Floppy Disk", "Chain Letter", "Butterfly Clips", "Gel Pens", "Lava Lamp", "Dunkaroos", "Surge Soda", "Crystal Pepsi", "Hacky Sack", "Koosh Ball", "Gak", "Full House Theme Song", "Zubaz Pants", "Fanny Pack", "Overalls With One Strap Undone"]
  },
  comedy90s: {
    label: "90s Movie Comedies", category: "Movies", color: "#00C2CB",
    cards: ["Dumb and Dumber", "Ace Ventura: Pet Detective", "Ace Ventura: When Nature Calls", "The Mask", "Wayne's World", "Wayne's World 2", "Billy Madison", "Happy Gilmore", "Tommy Boy", "Black Sheep", "Austin Powers: International Man of Mystery", "The Big Lebowski", "Clueless", "Home Alone", "Home Alone 2: Lost in New York", "Mrs. Doubtfire", "Liar Liar", "The Nutty Professor", "Groundhog Day", "The Wedding Singer", "There's Something About Mary", "American Pie", "Office Space", "Half Baked", "Airheads", "So I Married an Axe Murderer", "Encino Man", "Bio-Dome", "PCU", "Kingpin", "Cool Runnings", "Multiplicity", "The Cable Guy", "Robin Hood: Men in Tights", "Hot Shots! Part Deux", "Naked Gun 33⅓", "Grumpy Old Men", "Sister Act", "My Cousin Vinny", "City Slickers"]
  },
  ace: {
    label: "Ace Ventura", category: "Movies", color: "#C9A66B",
    cards: ["Ace Ventura", "Pet Detective", "Alrighty Then", "Laces Out", "Einhorn is Finkle", "Finkle is Einhorn", "Dan Marino", "Dolphin Named Snowflake", "Miami Dolphins", "Ray Finkle", "Squirrel Impression", "Talking Out of His Backside", "Melissa Robinson", "Spike the Monkey", "Shikaka", "Sean Young", "Rhino Costume", "Mr. Shickadance", "Wachootoo Tribe", "Wachati Tribe", "Bat Cave Scene", "Snapping Gum", "Kicking Down the Door", "Do Not Go In There", "Turtle Neck Sweater", "Loud Hawaiian Shirt", "White Suit", "Ace's Convertible", "Detective Einhorn", "Miss Finkle", "Hair Flip", "Talking to Animals", "Squeaky Voice", "Courteney Cox", "Fake Mustache", "Super Bowl Ring", "Ventura's Apartment", "Answering Machine Message", "Monastery Retreat", "Like a Glove"]
  },
  actitout: {
    label: "Act It Out", category: "Party", color: "#06D6A0",
    cards: ["Brushing Teeth", "Riding a Bike", "Swimming", "Playing Guitar", "Sleeping", "Cooking", "Driving a Car", "Fishing", "Boxing", "Dancing", "Painting", "Reading a Book", "Typing", "Shooting a Basketball", "Bowling", "Skiing", "Surfing", "Climbing a Ladder", "Shoveling Snow", "Playing Golf", "Sneezing", "Yawning", "Crying", "Laughing", "Praying", "Juggling", "Hammering a Nail", "Sawing Wood", "Mowing the Lawn", "Ironing Clothes", "Vacuuming", "Washing Dishes", "Taking a Photo", "Texting", "Applying Makeup", "Shaving", "Tying Shoes", "Flying a Kite", "Playing Chess", "Rowing a Boat"]
  },
  adult: {
    label: "Adult Supervision", category: "Party", color: "#C1121F", light: true,
    cards: ["Netflix and Chill", "Booty Call", "One Night Stand", "Skinny Dipping", "Walk of Shame", "Friends with Benefits", "Speed Dating", "Blind Date", "Sexting", "Awkward Boner", "Bachelor Party", "Bachelorette Party", "Strip Poker", "Lap Dance", "Hot Tub Makeout", "Third Wheel", "Wingman", "Player", "Cougar", "Sugar Daddy", "Ghosting", "Drunk Text", "Morning After", "Tinder Date", "Pillow Talk", "Love Bite", "Cuddle Buddy", "Spring Break", "Hookup", "Flirty Text", "Man Candy", "Eye Candy", "Hot Mess", "Party Foul", "Truth or Dare", "Seven Minutes in Heaven", "Spin the Bottle", "Sultry Look", "Naughty List", "Honeymoon Phase"]
  },
  sunny: {
    label: "Always Sunny", category: "TV", color: "#2EC4B6",
    cards: ["Paddy's Pub", "The Gang", "Nightman", "Dayman", "Kitten Mittons", "Rum Ham", "Milk Steak", "Wildcard", "Charlie Work", "The D.E.N.N.I.S. System", "Green Man", "Troll Toll", "Fight Milk", "The McPoyles", "The Gang Solves the Gas Crisis", "Chardee MacDennis", "Sweet Dee", "Mac's Karate Moves", "Frank in the Couch", "Wolf Cola", "Cricket", "PTSDee", "Lethal Weapon 5", "Pop-Pop", "Da Maniac", "Gail the Snail", "The Waitress", "The Implication", "Nightcrawlers", "South Philly", "Philadelphia Eagles", "The Lawyer", "Paddy's Dollars", "Dennis's Lamborghini", "Bonnie Kelly", "Trash Man", "The Gang Goes to the Jersey Shore", "Danny DeVito", "The Nightman Cometh", "Bird Law"]
  },
  american: {
    label: "American History", category: "Everyday & Learning", color: "#3C3B6E", light: true,
    cards: ["George Washington", "Declaration of Independence", "Boston Tea Party", "American Revolution", "Abraham Lincoln", "The Civil War", "Emancipation Proclamation", "The Constitution", "The Bill of Rights", "Louisiana Purchase", "Manifest Destiny", "The Gold Rush", "Industrial Revolution", "The Great Depression", "World War II", "Pearl Harbor", "D-Day", "Civil Rights Movement", "Underground Railroad", "The Alamo", "Gettysburg Address", "Trail of Tears", "Women's Suffrage", "Prohibition", "The Great Migration", "Cold War", "Space Race", "Moon Landing", "Watergate Scandal", "Fall of the Berlin Wall", "September 11th", "The Pilgrims", "The Mayflower", "Founding Fathers", "Statue of Liberty", "Ellis Island", "Wall Street Crash of 1929", "Vietnam War", "Lewis and Clark Expedition", "Continental Congress"]
  },
  animals: {
    label: "Animals", category: "Everyday & Learning", color: "#A8E063",
    cards: ["Elephant", "Giraffe", "Penguin", "Kangaroo", "Octopus", "Platypus", "Hedgehog", "Flamingo", "Cheetah", "Sloth", "Koala", "Otter", "Peacock", "Raccoon", "Chameleon", "Armadillo", "Walrus", "Narwhal", "Toucan", "Jellyfish", "Porcupine", "Meerkat", "Wombat", "Alpaca", "Hippopotamus", "Rhinoceros", "Beaver", "Skunk", "Ostrich", "Pelican", "Seahorse", "Crab", "Lobster", "Firefly", "Bumblebee", "Ladybug", "Owl", "Bat", "Squirrel", "Dolphin"]
  },
  arrested: {
    label: "Arrested Development", category: "TV", color: "#FF7F6B",
    cards: ["Banana Stand", "There's Always Money in the Banana Stand", "Chicken Dance", "Steve Holt", "Annyong", "Her?", "I've Made a Huge Mistake", "Bluth Company", "Frozen Banana", "Gob's Magic Tricks", "Segway", "Cornballer", "Motherboy", "Never Nude", "Hot Cops", "Franklin the Puppet", "Tobias Fünke", "Blue Man Group Audition", "Light Treason", "Bob Loblaw", "Bob Loblaw's Law Blog", "Ann Veal", "The Model Home", "Buster's Hook Hand", "Maeby's Fake Name", "Come On!", "I Just Blue Myself", "The Stair Car", "Lucille 2", "Mr. F", "Gene Parmesan", "Loose Seal", "Balboa Towers", "Illusion, Michael", "Marry Me", "Magician's Alliance", "Skip's Scramble", "Mock Trial with J. Reinhold", "The Bluth Family Yacht", "Fakeblock"]
  },
  arsenio: {
    label: "Arsenio Hall Show Guests", category: "TV", color: "#3A0CA3", light: true,
    cards: ["Bill Clinton", "Eddie Murphy", "Magic Johnson", "Public Enemy", "Tupac Shakur", "Louis Farrakhan", "Paula Abdul", "Muhammad Ali", "Mary-Kate and Ashley Olsen", "Prince", "Dan Rather", "Spike Lee", "Bill Cosby", "Mike Tyson", "Evander Holyfield", "Brooke Shields", "Leslie Nielsen", "Luther Vandross", "Ice Cube", "Mac Miller", "Nas", "Kendrick Lamar", "Russell Simmons", "Big Sean", "2 Chainz", "Nick Cannon", "Chris Tucker", "Lisa Kudrow", "George Lopez", "Mark Harmon", "Penn & Teller", "Earth, Wind & Fire", "Angela Bassett", "Ice-T", "Dr. Dre", "Eazy-E", "Snoop Dogg", "LL Cool J", "Wu-Tang Clan", "Sinbad"]
  },
  spanish: {
    label: "Basic Spanish", category: "Everyday & Learning", color: "#E76F51",
    cards: ["Hola", "Gracias", "Por Favor", "Buenos Días", "Buenas Noches", "Amigo", "Familia", "Casa", "Agua", "Comida", "Perro", "Gato", "Sol", "Luna", "Playa", "Fiesta", "Baile", "Música", "Trabajo", "Escuela", "Libro", "Coche", "Ciudad", "País", "Mar", "Montaña", "Cielo", "Corazón", "Amor", "Feliz", "Triste", "Grande", "Pequeño", "Rápido", "Lento", "Rojo", "Azul", "Verde", "Cerveza", "Mañana"]
  },
  batman: {
    label: "Batman", category: "Movies", color: "#3A3F58", light: true,
    cards: ["Batman", "Bruce Wayne", "The Joker", "Batmobile", "Gotham City", "Robin", "Alfred", "Batcave", "Commissioner Gordon", "Harley Quinn", "Catwoman", "The Riddler", "Two-Face", "Bane", "Penguin", "Batarang", "Bat-Signal", "Wayne Manor", "Arkham Asylum", "The Dark Knight", "Utility Belt", "Batwing", "Poison Ivy", "Mr. Freeze", "Ra's al Ghul", "Scarecrow", "Batgirl", "Lucius Fox", "Wayne Enterprises", "The Batcomputer", "Crime Alley", "Nightwing", "Clayface", "Court of Owls", "Joker's Laugh", "Caped Crusader", "Dark Knight Rises", "Batsuit", "Grappling Hook", "Batmobile Chase"]
  },
  beatles: {
    label: "Beatles", category: "Music", color: "#EF476F", light: true,
    cards: ["John Lennon", "Paul McCartney", "George Harrison", "Ringo Starr", "Abbey Road", "Let It Be", "Hey Jude", "Yesterday", "Sgt. Pepper's Lonely Hearts Club Band", "A Hard Day's Night", "Here Comes the Sun", "Come Together", "Yellow Submarine", "Strawberry Fields Forever", "Twist and Shout", "I Want to Hold Your Hand", "Help!", "The White Album", "Revolver", "Rubber Soul", "Beatlemania", "The Fab Four", "Liverpool", "The Cavern Club", "Apple Records", "Ed Sullivan Show Performance", "Magical Mystery Tour", "Let It Be Rooftop Concert", "Eleanor Rigby", "Penny Lane", "In My Life", "Blackbird", "Across the Universe", "All You Need Is Love", "While My Guitar Gently Weeps", "Octopus's Garden", "Norwegian Wood", "Get Back", "The Long and Winding Road"]
  },
  beertrivia: {
    label: "Beer Trivia", category: "Party", color: "#D4A017",
    cards: ["IPA", "Lager", "Stout", "Pilsner", "Craft Brewery", "Hops", "Barley", "Oktoberfest", "Keg Stand", "Bottoms Up", "Beer Pong", "Growler", "Happy Hour", "Six-Pack", "Brewpub", "Cold One", "Beer Goggles", "Chugging", "Beer Belly", "Session Beer", "Wheat Beer", "Porter", "Ale", "Draft Beer", "Beer Pretzel", "Bar Tab", "Bottle Cap", "Pale Ale", "Beer Koozie", "Hangover Cure", "Pub Crawl", "Beer Snob", "Light Beer", "Beer Run", "Cheers", "Tailgate Beer", "Beer Garden", "Beer Bong"]
  },
  blink182: {
    label: "Blink-182 Songs", category: "Music", color: "#FF3EA5",
    cards: ["All the Small Things", "What's My Age Again?", "Adam's Song", "First Date", "Dammit", "I Miss You", "Feeling This", "Down", "Stay Together for the Kids", "The Rock Show", "Man Overboard", "Josie", "Aliens Exist", "Dysentery Gary", "Reckless Abandon", "Every Time I Look for You", "Wasting Time", "Not Now", "Always", "Bored to Death", "She's Out of Her Mind", "Left Alone", "Ghost on the Dance Floor", "Up All Night", "After Midnight", "Anthem", "Anthem Part Two", "Wendy Clear", "Going Away to College", "Family Reunion", "Voyeur", "Stockholm Syndrome", "Violence", "Happy Days", "Edging", "Fell in Love", "One More Time", "Carousel", "Apple Shampoo", "Los Angeles"]
  },
  blockbuster: {
    label: "Blockbuster Movies", category: "Movies", color: "#E63946", light: true,
    cards: ["Avengers: Endgame", "Titanic", "Avatar", "Star Wars: The Force Awakens", "Jurassic World", "The Avengers", "Black Panther", "Frozen II", "Harry Potter and the Deathly Hallows Part 2", "The Lion King", "Spider-Man: No Way Home", "Top Gun: Maverick", "Jurassic Park", "Independence Day", "The Dark Knight", "Iron Man", "Transformers", "Pirates of the Caribbean: Dead Man's Chest", "The Hunger Games", "Twilight", "Furious 7", "Jaws", "E.T. the Extra-Terrestrial", "Raiders of the Lost Ark", "Terminator 2: Judgment Day", "The Matrix", "Gladiator", "Braveheart", "Forrest Gump", "The Sixth Sense", "Men in Black", "Mission: Impossible", "Deadpool", "Wonder Woman", "Aquaman", "Minions", "Despicable Me", "Shrek 2", "Finding Dory", "Incredibles 2"]
  },
  boys: {
    label: "Boys Night Out", category: "Party", color: "#3D5A80", light: true,
    cards: ["Poker Night", "Wings and Beer", "Sports Bar", "Fantasy Football Draft", "Cigars", "Bachelor Party", "Grilling", "Video Game Tournament", "Pool Table", "Darts", "Karaoke", "Road Trip", "Fishing Trip", "Golf Outing", "Barbecue", "Beer Pong", "Buffalo Wings", "March Madness Bracket", "Whiskey Tasting", "Poker Chips", "Arm Wrestling", "Sports Jersey", "Man Cave", "Tailgate Party", "Trivia Night", "Bowling Night", "Bar Crawl", "Steakhouse", "Fireworks", "Cornhole", "Bromance", "Hunting Trip", "Camping Trip", "Dive Bar", "High Fives", "Wingman", "Guys' Trip", "Late Night Pizza", "Chugging Contest", "Buddy System"]
  },
  brands: {
    label: "Brands", category: "Pop Culture", color: "#457B9D", light: true,
    cards: ["Nike", "Apple", "Coca-Cola", "McDonald's", "Google", "Amazon", "Netflix", "Disney", "Starbucks", "Adidas", "Nintendo", "Tesla", "Samsung", "Sony", "Toyota", "Ford", "Pepsi", "Walmart", "Target", "IKEA", "LEGO", "Spotify", "Instagram", "YouTube", "Uber", "Airbnb", "FedEx", "UPS", "Visa", "Mastercard", "Levi's", "Gucci", "Chanel", "Rolex", "Harley-Davidson", "Dunkin'", "KFC", "Subway", "Oreo", "Kleenex"]
  },
  celebs: {
    label: "Celebrities", category: "Pop Culture", color: "#FFD23F",
    cards: ["Oprah Winfrey", "Tom Hanks", "Beyoncé", "Elvis Presley", "Marilyn Monroe", "Albert Einstein", "Michael Jordan", "Serena Williams", "Taylor Swift", "Elton John", "Meryl Streep", "Will Smith", "Dwayne Johnson", "Jennifer Lawrence", "Robin Williams", "Charlie Chaplin", "Walt Disney", "Steve Jobs", "Bill Gates", "Abraham Lincoln", "Cleopatra", "Leonardo da Vinci", "Mozart", "William Shakespeare", "Muhammad Ali", "Babe Ruth", "Amelia Earhart", "Neil Armstrong", "Martin Luther King Jr.", "Rosa Parks", "Bruce Lee", "Jackie Chan", "Betty White", "Julia Child", "Fred Rogers", "Stan Lee", "Lady Gaga", "Vincent van Gogh", "Pablo Picasso", "Frida Kahlo"]
  },
  cuisine: {
    label: "Cuisine", category: "Everyday & Learning", color: "#FFC24B",
    cards: ["Sushi", "Tacos", "Pizza", "Pasta", "Curry", "Dumplings", "Paella", "Ramen", "Falafel", "Kebab", "Risotto", "Gumbo", "Ceviche", "Poutine", "Croissant", "Baguette", "Tempura", "Pho", "Bibimbap", "Hummus", "Guacamole", "Empanada", "Quiche", "Lasagna", "Moussaka", "Goulash", "Schnitzel", "Tiramisu", "Baklava", "Churros", "Fondue", "Sashimi", "Dim Sum", "Biryani", "Tandoori Chicken", "Shawarma", "Bruschetta", "Gnocchi", "Chowder", "Jambalaya"]
  },
  dadjokes: {
    label: "Dad Joke Punchlines", category: "Party", color: "#52B788",
    cards: ["Because They Make Up Everything", "He Was Outstanding In His Field", "They'd Crack Each Other Up", "A Gummy Bear", "It Was Two-Tired", "Nacho Cheese", "She'll Let It Go", "An Impasta", "It Got Mugged", "A Can't Opener", "In Case He Got A Hole In One", "Tyrannosaurus Wrecks", "Because They're Shellfish", "A Bulldozer", "It Had Too Many Problems", "Nothing, It Just Waved", "It Saw The Salad Dressing", "A Meow-ntain", "They Don't Have The Guts", "An Investigator", "It Felt Crummy", "A Stick", "All The Fans Left", "A Satisfactory", "It Had The Drumsticks", "An Abdominal Snowman", "For Holding Up A Pair Of Pants", "Sofishticated", "They're Always Up To Something", "Ground Beef", "It Was Framed", "A Pouch Potato", "It Lost Its Contacts", "Tweethearts", "He Knew A Shortcut", "A Pork Chop", "It Just Didn't Work Out", "A Labracadabrador", "It Wasn't Peeling Well", "A Fsh"]
  },
  dadsetup: {
    label: "Dad Joke Setups", category: "Party", color: "#F4A261",
    cards: ["Why don't scientists trust atoms?", "Why did the scarecrow win an award?", "What do you call a fish with no eyes?", "Why don't eggs tell jokes?", "What do you call a bear with no teeth?", "Why did the bicycle fall over?", "What do you call cheese that isn't yours?", "Why can't you give Elsa a balloon?", "What do you call a fake noodle?", "Why did the coffee file a police report?", "What do you call a can opener that doesn't work?", "Why did the golfer bring two pairs of pants?", "What do you call a dinosaur that crashes his car?", "Why don't oysters share?", "What do you call a sleeping bull?", "Why did the math book look sad?", "What did the ocean say to the beach?", "Why did the tomato turn red?", "What do you call a pile of cats?", "Why don't skeletons fight each other?", "What do you call an alligator in a vest?", "Why did the cookie go to the doctor?", "What do you call a boomerang that won't come back?", "Why did the stadium get hot after the game?", "What do you call a factory that makes okay products?", "Why did the chicken join a band?", "What do you call a snowman with a six pack?", "Why did the belt get arrested?", "What do you call a fish wearing a bowtie?", "Why don't scientists trust stairs?", "What do you call a cow with no legs?", "Why did the picture go to jail?", "What do you call a lazy kangaroo?", "Why did the smartphone need glasses?", "What do you call two birds in love?", "Why did the barber win the race?", "What do you call a pig that does karate?", "Why did the gym close down?", "What do you call a dog magician?", "Why did the banana go to the doctor?"]
  },
  disneyparks: {
    label: "Disney Parks", category: "Everyday & Learning", color: "#4CC9F0",
    cards: ["Space Mountain", "Pirates of the Caribbean Ride", "Haunted Mansion", "It's a Small World", "Splash Mountain", "Big Thunder Mountain Railroad", "Magic Kingdom", "Epcot", "Hollywood Studios", "Animal Kingdom", "Cinderella Castle", "Main Street U.S.A.", "Fantasyland", "Tomorrowland", "Adventureland", "Frontierland", "Dole Whip", "Mickey Ears", "Fireworks Show", "Character Meet and Greet", "Lightning Lane", "Monorail", "Matterhorn Bobsleds", "Star Wars: Galaxy's Edge", "Toy Story Land", "Soarin' Around the World", "Test Track", "Expedition Everest", "Kilimanjaro Safaris", "Jungle Cruise", "Mad Tea Party", "Peter Pan's Flight", "Astro Orbiter", "Carousel of Progress", "Turkey Leg", "Club 33", "Disney PhotoPass", "Rope Drop"]
  },
  dolly: {
    label: "Dolly Parton", category: "Music", color: "#FF69B4",
    cards: ["Jolene", "9 to 5", "I Will Always Love You", "Coat of Many Colors", "Dollywood", "Here You Come Again", "Islands in the Stream", "Steel Magnolias", "The Best Little Whorehouse in Texas", "Rhinestone", "Blue Smoke", "Backwoods Barbie", "My Tennessee Mountain Home", "Applejack", "Pure and Simple", "Sevierville, Tennessee", "The Grand Ole Opry", "Porter Wagoner", "Imagination Library", "Dollywood's Splash Country", "Chasing Rainbows", "Country Music Hall of Fame", "Signature Blonde Wig", "Rhinestone Cowgirl Style", "Butterfly Logo", "It Costs A Lot Of Money To Look This Cheap", "Songwriter", "Platinum Blonde", "Big Hair", "Kenny Rogers Duet Partner", "Whitney Houston Cover Song", "Trio Album With Linda Ronstadt", "9 to 5 The Musical", "Heartstrings Netflix Series", "Vaccine Jolene Parody", "Rhinestone Movie With Sylvester Stallone", "Southern Belle Persona", "Grammy Lifetime Achievement Award", "Moderna Vaccine Donation", "East Tennessee Roots"]
  },
  dumb: {
    label: "Dumb and Dumber", category: "Movies", color: "#F4A300",
    cards: ["Lloyd Christmas", "Harry Dunne", "The Mutt Cutts Van", "Sea Bass", "So You're Telling Me There's a Chance", "Most Annoying Sound in the World", "Briefcase Full of Money", "Aspen, Colorado", "Mary Swanson", "Ear Muffs", "Petey the Parakeet", "Toilet Scene", "Tuxedo Rental", "Samsonite Luggage", "Hitchhiking", "Harry and Lloyd", "Pretty Bird", "Turbo Lax", "Powder Blue Tuxedo", "Hot Pepper Burger Prank", "Snowmobile", "Ski Lodge", "Nicholas Andre", "Dog Groomer", "Joe Mentalino", "Big Gulp", "Motorcycle Cop", "Bikini Tour Bus", "We Landed on the Moon!", "Scooter", "Bowl Cut", "Chipped Tooth", "Frozen Tongue on Ski Lift", "Fanny Pack", "Big Gulps, Huh?", "Rhode Island", "Providence", "Limo Driver", "Shaggin' Wagon", "Orange Tuxedo"]
  },
  famousdrunks: {
    label: "Famous Drunks", category: "Party", color: "#6D597A", light: true,
    cards: ["Winston Churchill", "Ernest Hemingway", "Dean Martin", "W.C. Fields", "Dylan Thomas", "Ulysses S. Grant", "Edgar Allan Poe", "F. Scott Fitzgerald", "Hunter S. Thompson", "Charles Bukowski", "Keith Moon", "Jim Morrison", "Janis Joplin", "Ozzy Osbourne", "Mickey Mantle", "Babe Ruth", "George Best", "Oliver Reed", "Richard Burton", "John Belushi", "Amy Winehouse", "Judy Garland", "Peter O'Toole", "Humphrey Bogart", "Frank Sinatra", "Keith Richards", "Shane MacGowan", "Richard Harris", "John Bonham", "Jack Kerouac", "William Faulkner", "Truman Capote", "Ava Gardner", "Errol Flynn", "Robert Mitchum", "Grover Cleveland Alexander", "Andre the Giant"]
  },
  friends: {
    label: "Friends", category: "TV", color: "#FF6F59",
    cards: ["Ross Geller", "Rachel Green", "Monica Geller", "Chandler Bing", "Joey Tribbiani", "Phoebe Buffay", "Central Perk", "We Were On A Break", "How You Doin'?", "Could I BE Any More...", "Smelly Cat", "The Rachel Haircut", "Unagi", "Pivot!", "Ross's Sandwich", "Fun Bobby", "Janice", "Gunther", "Emma", "Ben Geller", "The One With...", "Friends Theme Song", "Apartment 20", "Apartment 19", "Thanksgiving Episode", "The Holiday Armadillo", "Joey's Chick and Duck", "Ross's Divorces", "Monica's Competitiveness", "Chandler's Sarcasm", "Joey Doesn't Share Food", "The Lobster Analogy", "Ross and Rachel Breakup", "Chandler and Monica Wedding", "Ugly Naked Guy", "Ross's Leather Pants", "The Routine", "Foosball Table", "Barcalounger Chairs", "Vegas Wedding"]
  },
  girls: {
    label: "Girls Night Out", category: "Party", color: "#FF8FAB",
    cards: ["Karaoke", "Wine Night", "Spa Day", "Brunch", "Photo Booth", "Bachelorette Party", "Manicure", "Girls Trip", "Cocktail Hour", "Dance Floor", "Group Chat", "Matching Pajamas", "Face Masks", "Rom-Com Marathon", "Gossip Session", "Shopping Spree", "Selfie Stick", "Mimosas", "Book Club", "Trivia Night", "Dive Bar", "Sleepover", "Nail Polish", "Prosecco", "Statement Heels", "Hair and Makeup", "Bridal Shower", "Photo Dump", "Dance Party", "Late Night Tacos", "Uber Home", "Bar Crawl", "Confetti", "Disco Ball", "The Squad", "Best Friends", "Champagne Toast", "Retail Therapy", "Chick Flick", "Sisterhood"]
  },
  greek: {
    label: "Greek History", category: "Everyday & Learning", color: "#2A6F97", light: true,
    cards: ["Socrates", "Plato", "Aristotle", "Alexander the Great", "Sparta", "Athens", "The Parthenon", "Trojan War", "Olympic Games", "Democracy", "Homer's Odyssey", "Zeus", "Battle of Marathon", "Battle of Thermopylae", "The 300 Spartans", "Peloponnesian War", "Oracle of Delphi", "Mount Olympus", "Hippocrates", "Pythagoras", "Archimedes", "Euclid", "The Iliad", "Minoan Civilization", "Mycenae", "The Agora", "The Acropolis", "Byzantine Empire", "Alexander's Empire", "Herodotus", "Thucydides", "Hellenistic Period", "Greek City-States", "Pheidippides", "Colossus of Rhodes", "The Trojan Horse", "Golden Age of Pericles", "Draco's Laws", "Solon's Reforms", "Cleisthenes"]
  },
  holidaymovies: {
    label: "Holiday Movies", category: "Movies", color: "#2A9D8F", light: true,
    cards: ["It's a Wonderful Life", "Home Alone", "Miracle on 34th Street", "A Christmas Story", "Elf", "The Santa Clause", "National Lampoon's Christmas Vacation", "How the Grinch Stole Christmas", "White Christmas", "Rudolph the Red-Nosed Reindeer", "Frosty the Snowman", "A Christmas Carol", "The Polar Express", "Love Actually", "Die Hard", "The Nightmare Before Christmas", "Jingle All the Way", "Christmas with the Kranks", "Four Christmases", "The Holiday", "Klaus", "Arthur Christmas", "The Grinch", "Last Christmas", "Holiday Inn", "Meet Me in St. Louis", "A Charlie Brown Christmas", "Scrooged", "Bad Santa", "Deck the Halls"]
  },
  mlb: {
    label: "MLB Teams", category: "Sports", color: "#588157", light: true,
    cards: ["Arizona Diamondbacks", "Atlanta Braves", "Baltimore Orioles", "Boston Red Sox", "Chicago Cubs", "Chicago White Sox", "Cincinnati Reds", "Cleveland Guardians", "Colorado Rockies", "Detroit Tigers", "Houston Astros", "Kansas City Royals", "Los Angeles Angels", "Los Angeles Dodgers", "Miami Marlins", "Milwaukee Brewers", "Minnesota Twins", "New York Mets", "New York Yankees", "Athletics", "Philadelphia Phillies", "Pittsburgh Pirates", "San Diego Padres", "San Francisco Giants", "Seattle Mariners", "St. Louis Cardinals", "Tampa Bay Rays", "Texas Rangers", "Toronto Blue Jays", "Washington Nationals"]
  },
  movies: {
    label: "Movies", category: "Movies", color: "#FF4E7A", light: true,
    cards: ["Titanic", "Inception", "Frozen", "Jurassic Park", "The Matrix", "Rocky", "Gladiator", "Toy Story", "Shrek", "Avatar", "Casablanca", "Psycho", "Grease", "Ghostbusters", "Aladdin", "Moana", "Coco", "Up", "Cars", "Finding Nemo", "The Lion King", "Star Wars", "Jumanji", "Elf", "Home Alone", "The Grinch", "Twilight", "Frankenstein", "Dracula", "Godzilla", "King Kong", "E.T.", "Back to the Future", "Ferris Bueller's Day Off", "The Sandlot", "Space Jam", "The Goonies", "Babe", "Ratatouille", "The Godfather"]
  },
  mtv: {
    label: "MTV", category: "TV", color: "#FF6B35",
    cards: ["Total Request Live", "MTV Video Music Awards", "The Real World", "Jersey Shore", "Cribs", "Pimp My Ride", "Punk'd", "Teen Mom", "16 and Pregnant", "Yo! MTV Raps", "Beavis and Butt-Head", "Daria", "MTV Unplugged", "Road Rules", "The Hills", "Laguna Beach", "Making the Video", "Ridiculousness", "Catfish", "Parental Control", "My Super Sweet 16", "Rob & Big", "Jackass", "Celebrity Deathmatch", "Moon Person Award", "VJ", "Music Video Premiere", "The Osbournes", "Making the Band", "Wild 'N Out", "True Life", "Video Killed the Radio Star", "MTV Spring Break", "Snooki", "The Situation", "Carson Daly", "Behind the Music", "Singled Out", "Made", "The Grind"]
  },
  nfl: {
    label: "NFL Teams", category: "Sports", color: "#A6753D", light: true,
    cards: ["Arizona Cardinals", "Atlanta Falcons", "Baltimore Ravens", "Buffalo Bills", "Carolina Panthers", "Chicago Bears", "Cincinnati Bengals", "Cleveland Browns", "Dallas Cowboys", "Denver Broncos", "Detroit Lions", "Green Bay Packers", "Houston Texans", "Indianapolis Colts", "Jacksonville Jaguars", "Kansas City Chiefs", "Las Vegas Raiders", "Los Angeles Chargers", "Los Angeles Rams", "Miami Dolphins", "Minnesota Vikings", "New England Patriots", "New Orleans Saints", "New York Giants", "New York Jets", "Philadelphia Eagles", "Pittsburgh Steelers", "San Francisco 49ers", "Seattle Seahawks", "Tampa Bay Buccaneers", "Tennessee Titans", "Washington Commanders"]
  },
  nhl: {
    label: "NHL Teams", category: "Sports", color: "#8ECAE6",
    cards: ["Anaheim Ducks", "Boston Bruins", "Buffalo Sabres", "Calgary Flames", "Carolina Hurricanes", "Chicago Blackhawks", "Colorado Avalanche", "Columbus Blue Jackets", "Dallas Stars", "Detroit Red Wings", "Edmonton Oilers", "Florida Panthers", "Los Angeles Kings", "Minnesota Wild", "Montreal Canadiens", "Nashville Predators", "New Jersey Devils", "New York Islanders", "New York Rangers", "Ottawa Senators", "Philadelphia Flyers", "Pittsburgh Penguins", "San Jose Sharks", "Seattle Kraken", "St. Louis Blues", "Tampa Bay Lightning", "Toronto Maple Leafs", "Utah Mammoth", "Vancouver Canucks", "Vegas Golden Knights", "Washington Capitals", "Winnipeg Jets"]
  },
  olympics: {
    label: "Olympics", category: "Sports", color: "#118AB2", light: true,
    cards: ["Gold Medal", "Silver Medal", "Bronze Medal", "Opening Ceremony", "Closing Ceremony", "Olympic Torch", "Olympic Rings", "Summer Olympics", "Winter Olympics", "Decathlon", "Marathon", "Figure Skating", "Gymnastics", "Swimming Relay", "Track and Field", "Podium Finish", "Olympic Village", "Photo Finish", "World Record", "Doping Scandal", "Host City", "Olympic Flame", "Parade of Nations", "Michael Phelps", "Usain Bolt", "Simone Biles", "Nadia Comaneci", "Jesse Owens", "Faster Higher Stronger", "Team USA", "Olympic Oath", "Mascot", "Ice Hockey Gold", "Curling", "Snowboarding Halfpipe", "Balance Beam"]
  },
  popculture: {
    label: "Pop Culture", category: "Pop Culture", color: "#F72585", light: true,
    cards: ["TikTok", "Viral Meme", "Influencer", "Selfie", "Reality TV", "Award Show", "Paparazzi", "Red Carpet", "Celebrity Gossip", "Streaming Service", "Binge-Watching", "Fan Fiction", "Cosplay", "Comic-Con", "Podcast", "Emoji", "Hashtag", "Going Viral", "Cancel Culture", "Photobomb", "Selfie Stick", "Filter", "Livestream", "Unboxing Video", "Catchphrase", "Reboot", "Spin-Off", "Plot Twist", "Fandom", "Merch", "Collab", "Trending Topic", "Clickbait", "Deepfake", "AI Chatbot", "Streaming Wars", "Celebrity Feud", "Award Season", "Tabloid Headline", "Viral Dance Challenge"]
  },
  poppunk: {
    label: "Pop Punk", category: "Music", color: "#9E2A2B", light: true,
    cards: ["Blink-182", "Green Day", "Sum 41", "Fall Out Boy", "Paramore", "My Chemical Romance", "Good Charlotte", "Simple Plan", "All Time Low", "New Found Glory", "The Offspring", "Yellowcard", "Bowling for Soup", "Avril Lavigne", "Panic! At The Disco", "A Day to Remember", "Neck Deep", "State Champs", "5 Seconds of Summer", "Machine Gun Kelly", "Warped Tour", "Skater Shoes", "Studded Belt", "Checkered Vans", "Eyeliner", "Snapback Hat", "Band Tee", "Mosh Pit", "Power Chords", "Three Chord Song", "Emo Bangs", "Guyliner", "Pop Punk Anthem", "Teenage Angst", "Suburbia", "Basement Show", "Battle of the Bands", "Skate Park", "Wallet Chain", "Hot Topic"]
  },
  powerrangers: {
    label: "Power Rangers", category: "TV", color: "#D90429", light: true,
    cards: ["Red Ranger", "Blue Ranger", "Yellow Ranger", "Black Ranger", "Pink Ranger", "Green Ranger", "White Ranger", "Zordon", "Alpha 5", "Rita Repulsa", "Lord Zedd", "Megazord", "Zords", "Command Center", "Morphin' Time", "Power Coins", "Putty Patrollers", "Angel Grove", "Tommy Oliver", "Dino Thunder", "Ninja Storm", "S.P.D.", "Time Force", "Turbo", "In Space", "Lost Galaxy", "Lightspeed Rescue", "Wild Force", "Samurai Rangers", "Mighty Morphin", "Morpher", "Goldar", "Finster"]
  },
  savedbythebell: {
    label: "Saved By The Bell", category: "TV", color: "#8338EC", light: true,
    cards: ["Zack Morris", "Kelly Kapowski", "Screech", "Lisa Turtle", "A.C. Slater", "Jessie Spano", "Mr. Belding", "Bayside High", "Time Out Freeze Frame", "The Max", "Zack's Schemes", "Jessie's Caffeine Pill Episode", "Malibu Sands", "Miss Bliss Spin-Off", "Prom Episode", "Graduation Episode", "Zack and Kelly Romance", "Slater and Jessie Romance", "Screech's Inventions", "Lisa's Fashion Sense", "Bayside Tigers", "Hey Hey Hey What Is Going On Here", "College Years Spin-Off", "The New Class Spin-Off", "Hawaiian Style Episode", "Wedding in Las Vegas", "Zack Attack Band", "I'm So Excited Song", "Screech's Robot Kevin"]
  },
  seinfeld: {
    label: "Seinfeld", category: "TV", color: "#FF8C42",
    cards: ["The Soup Nazi", "Master of My Domain", "Yada Yada Yada", "Festivus", "The Puffy Shirt", "Junior Mint", "Not That There's Anything Wrong With That", "Close Talker", "Low Talker", "Man Hands", "Shrinkage", "Spongeworthy", "Double-Dipping", "Regifting", "The Contest", "Serenity Now", "The Big Salad", "Bizarro World", "Newman", "The Marble Rye", "No Soup For You", "Elaine's Dance", "The Opposite", "Vandelay Industries", "Art Vandelay", "The Bubble Boy", "The Jerk Store", "The Mango", "Kramer's Entrance", "The Hamptons", "Kramer's Coffee Table Book", "Pretzels Making Me Thirsty", "The Armoire", "Puddy", "Assman", "Del Boca Vista", "Superman", "Cuban Cigars", "Peterman", "The Chicken Roaster"]
  },
  snl: {
    label: "SNL", category: "TV", color: "#D4AF37",
    cards: ["Weekend Update", "Church Lady", "Wayne's World", "Da Bears", "More Cowbell", "Debbie Downer", "MacGruber", "The Californians", "Celebrity Jeopardy", "Matt Foley Motivational Speaker", "Coneheads", "Ambiguously Gay Duo", "Spartan Cheerleaders", "Roxbury Guys", "Blues Brothers", "Ladies Man", "Toonces the Driving Cat", "Mr. Bill", "Stefon", "Dick in a Box", "Lazy Sunday", "Black Jeopardy", "TV Funhouse", "Bass-O-Matic", "Chippendales Audition", "Deep Thoughts by Jack Handey", "Grumpy Old Man", "Opera Man", "It's Pat", "Sprockets", "The Herlihy Boy", "The Richmeister"]
  },
  tswift: {
    label: "Taylor Swift", category: "Music", color: "#E0AAFF",
    cards: ["Shake It Off", "Love Story", "Blank Space", "Bad Blood", "You Belong With Me", "22", "Style", "Delicate", "Cardigan", "Anti-Hero", "Cruel Summer", "Lover", "Folklore", "Evermore", "Red", "1989", "Fearless", "Reputation", "Midnights", "The Eras Tour", "Taylor's Version", "Swiftie", "Easter Eggs", "Willow", "Karma", "All Too Well", "Enchanted", "We Are Never Ever Getting Back Together", "Look What You Made Me Do", "Wildest Dreams", "Speak Now", "Betty", "August", "Champagne Problems", "Lavender Haze", "Bejeweled", "Travis Kelce", "Kansas City Chiefs Games"]
  },
  tmnt: {
    label: "Teenage Mutant Ninja Turtles", category: "TV", color: "#38B000",
    cards: ["Leonardo", "Michelangelo", "Donatello", "Raphael", "Splinter", "Shredder", "April O'Neil", "Casey Jones", "Foot Clan", "Krang", "Technodrome", "Sewer Lair", "Pizza", "Nunchucks", "Katana Swords", "Bo Staff", "Sai Weapons", "Heroes in a Half Shell", "Cowabunga", "Ooze", "Mutagen", "Turtle Van", "Bebop", "Rocksteady", "Baxter Stockman", "New York Sewers", "Turtle Power", "TMNT Cartoon", "Master Splinter's Lessons", "Dimension X", "Turtle Shell", "Radical Attitude", "Turtle Blimp", "Pizza Delivery"]
  },
  twss: {
    label: "That's What She Said", category: "Party", color: "#D00000", light: true,
    cards: ["It's Bigger Than I Expected", "I Didn't Think It Would Fit", "That's What I'm Talking About", "I Need Two Hands For This", "It's So Much Bigger In Person", "I've Never Seen One This Size", "Give It To Me Slow", "That Was Longer Than I Thought", "I Can Barely Handle It", "It Just Slipped Right In", "Go Easy On Me", "That's A Tight Squeeze", "I Need A Minute To Catch My Breath", "It Feels Better Than Last Time", "Push It In Further", "That's The Spot", "It's Hard To Get A Grip", "This Is My First Time With One This Big", "I'm Getting Tired Already", "Just A Little More", "That Really Filled Me Up", "Slow And Steady Wins", "It's Bigger Than My Hand", "I Need To Stretch First", "That's Deep", "Keep Going, Don't Stop", "It's Too Big To Handle Alone", "I Like A Firm Grip", "That Was Intense", "It Took A While To Get It In", "Let's Do That Again", "I Wasn't Ready For That", "It's Been A While Since I've Done This", "That's Impressive", "I'm Out Of Practice", "It's Bigger Than My Expectations", "That Escalated Quickly", "I Need A Bigger One", "This Is Harder Than It Looks"]
  },
  avengers: {
    label: "The Avengers", category: "Movies", color: "#FF3B3B", light: true,
    cards: ["Iron Man", "Captain America", "Thor", "Hulk", "Black Widow", "Hawkeye", "Nick Fury", "Loki", "Vision", "Scarlet Witch", "Ant-Man", "Spider-Man", "Black Panther", "Doctor Strange", "Thanos", "Infinity Gauntlet", "Captain Marvel", "Star-Lord", "Groot", "Rocket Raccoon", "Gamora", "War Machine", "Falcon", "Winter Soldier", "Wakanda", "Asgard", "Mjolnir", "Vibranium Shield", "S.H.I.E.L.D.", "Avengers Tower", "Quinjet", "Infinity Stones", "Ultron", "The Snap", "Wanda Maximoff", "Peter Parker", "Tony Stark", "Bruce Banner", "Nebula", "Shuri"]
  },
  mask: {
    label: "The Mask", category: "Movies", color: "#39FF14",
    cards: ["Stanley Ipkiss", "The Mask of Loki", "Cuban Pete", "Smokin'!", "Somebody Stop Me!", "Bank Clerk", "Green Face", "Milo the Dog", "Tina Carlyle", "Big Bad Wolf", "Zoot Suit", "Revenge on the Mechanics", "Bank Robbery", "Cartoon Physics", "Mrs. Peenman", "Cha-Cha-Cha", "Coco Bongo Club", "Dorian Tyrell", "Police Chase", "Balloon Animals", "Wolf Whistle", "Eyes Popping Out", "Heart Pounding Out of Chest", "P-A-R-T-Y Because I Gotta!", "Norse Mythology", "Trickster God", "Edge City", "Charlie the Coworker", "Peggy Brandt", "Lieutenant Kellaway", "Tornado Spin", "Mask Transformation", "Mask Thrown in the River", "Tuxedo Dance Number", "Alarm Clock Smash", "Gun Twirling", "Big Mouth Gag", "Tex Avery Style", "Jim Carrey", "Cameron Diaz"]
  },
  office: {
    label: "The Office", category: "TV", color: "#5B8DEF", light: true,
    cards: ["Dunder Mifflin", "World's Best Boss", "Schrute Farms", "Bears, Beets, Battlestar Galactica", "That's What She Said", "Prison Mike", "Threat Level Midnight", "Fire Drill", "The Dundies", "Parkour", "Assistant to the Regional Manager", "Identity Theft", "Kevin's Chili", "Diversity Day", "The Birthday Party", "Michael Scott Paper Company", "Booze Cruise", "Casino Night", "Jim's Pranks", "Stapler in Jell-O", "The Finer Things Club", "Basketball Game", "Golden Ticket", "Nard Dog", "Angela's Cats", "Creed's Secrets", "Party Planning Committee", "Toby From HR", "Scranton Strangler", "Vance Refrigeration", "Pretzel Day", "The Office Olympics", "Pam's Teapot", "Dwight's Bobblehead", "The Alliance", "Ryan Howard", "Cece Halpert", "Sensei Dwight", "Merger with Sabre", "Kelly Kapoor"]
  },
  tv: {
    label: "TV Shows", category: "TV", color: "#33D6B0",
    cards: ["Friends", "Seinfeld", "The Office", "Cheers", "Frasier", "Lost", "Survivor", "Jeopardy!", "Wheel of Fortune", "SpongeBob SquarePants", "The Simpsons", "South Park", "Sesame Street", "MythBusters", "Shark Tank", "American Idol", "The Voice", "Big Brother", "The Bachelor", "Dancing with the Stars", "Breaking Bad", "Grey's Anatomy", "ER", "M*A*S*H", "I Love Lucy", "The Twilight Zone", "Scooby-Doo", "Tom and Jerry", "Power Rangers", "Full House", "Saved by the Bell", "Gilligan's Island", "The Price Is Right", "Family Feud", "America's Got Talent", "American Ninja Warrior", "Deal or No Deal", "Antiques Roadshow", "Wild Kratts", "The Sopranos"]
  },
  starwars: {
    label: "Star Wars", category: "Movies", color: "#FFE81F",
    cards: ["Luke Skywalker", "Darth Vader", "Princess Leia", "Han Solo", "Chewbacca", "Yoda", "Obi-Wan Kenobi", "R2-D2", "C-3PO", "Emperor Palpatine", "Boba Fett", "Jabba the Hutt", "Lando Calrissian", "Death Star", "Millennium Falcon", "Lightsaber", "The Force", "Jedi Knight", "Sith Lord", "Stormtrooper", "Tatooine", "Hoth", "Endor", "Ewok", "X-Wing", "TIE Fighter", "AT-AT Walker", "I Am Your Father", "May the Force Be With You", "Grogu", "The Mandalorian", "Kylo Ren", "Rey", "Anakin Skywalker", "Darth Maul", "Jar Jar Binks", "Padmé Amidala", "Wookiee", "Cantina Band", "It's a Trap!"]
  },
  harrypotter: {
    label: "Harry Potter", category: "Movies", color: "#7F0909", light: true,
    cards: ["Harry Potter", "Hermione Granger", "Ron Weasley", "Albus Dumbledore", "Severus Snape", "Lord Voldemort", "Hagrid", "Draco Malfoy", "Hogwarts", "Gryffindor", "Slytherin", "Hufflepuff", "Ravenclaw", "Quidditch", "Golden Snitch", "Sorting Hat", "Platform 9¾", "Hogwarts Express", "Diagon Alley", "Butterbeer", "Invisibility Cloak", "Marauder's Map", "Patronus", "Expelliarmus", "Wingardium Leviosa", "Horcrux", "Dementor", "Dobby", "Hedwig", "Bertie Bott's Every Flavour Beans", "Chocolate Frog", "Mirror of Erised", "Elder Wand", "Death Eaters", "Muggle", "Azkaban", "Professor McGonagall", "Sirius Black", "Nimbus 2000", "Sorcerer's Stone"]
  },
  pixar: {
    label: "Pixar", category: "Movies", color: "#2E86DE", light: true,
    cards: ["Toy Story", "Finding Nemo", "Monsters, Inc.", "The Incredibles", "Cars", "Ratatouille", "WALL-E", "Up", "Inside Out", "Coco", "Brave", "A Bug's Life", "Onward", "Soul", "Luca", "Turning Red", "Elemental", "Inside Out 2", "Woody", "Buzz Lightyear", "Dory", "Sulley", "Mike Wazowski", "Lightning McQueen", "Mater", "Remy", "Carl Fredricksen", "Russell", "Dug the Dog", "Joy", "Sadness", "Edna Mode", "Boo", "Jessie", "Mr. Potato Head", "Luxo Lamp", "Pizza Planet", "Miguel", "Merida", "Nemo"]
  },
  movies80s: {
    label: "80s Movies", category: "Movies", color: "#FF006E", light: true,
    cards: ["Back to the Future", "The Breakfast Club", "Ghostbusters", "E.T.", "The Goonies", "Top Gun", "Ferris Bueller's Day Off", "Die Hard", "Raiders of the Lost Ark", "The Empire Strikes Back", "Gremlins", "Footloose", "Dirty Dancing", "Beetlejuice", "Big", "Coming to America", "Sixteen Candles", "Pretty in Pink", "The Karate Kid", "Stand by Me", "The Princess Bride", "Caddyshack", "Airplane!", "The Terminator", "Rambo", "Who Framed Roger Rabbit", "Weekend at Bernie's", "Fast Times at Ridgemont High", "Beverly Hills Cop", "Trading Places", "Risky Business", "Back to School", "Three Amigos", "Spaceballs", "Uncle Buck", "Say Anything", "Rain Man", "When Harry Met Sally", "The Little Mermaid", "Batman (1989)"]
  },
  sandler: {
    label: "Adam Sandler Movies", category: "Movies", color: "#F9C74F",
    cards: ["Billy Madison", "Happy Gilmore", "The Wedding Singer", "The Waterboy", "Big Daddy", "Little Nicky", "Mr. Deeds", "Anger Management", "50 First Dates", "The Longest Yard", "Click", "I Now Pronounce You Chuck and Larry", "You Don't Mess with the Zohan", "Grown Ups", "Grown Ups 2", "Just Go with It", "Jack and Jill", "That's My Boy", "Blended", "Pixels", "Hotel Transylvania", "The Ridiculous 6", "Murder Mystery", "Uncut Gems", "Hubie Halloween", "Hustle", "Punch-Drunk Love", "Eight Crazy Nights", "Bulletproof", "Airheads", "Spanglish", "Funny People", "Reign Over Me", "Leo", "Happy Gilmore 2"]
  },
  ferrell: {
    label: "Will Ferrell Movies", category: "Movies", color: "#577590", light: true,
    cards: ["Anchorman", "Elf", "Step Brothers", "Talladega Nights", "Old School", "Blades of Glory", "Semi-Pro", "The Other Guys", "Zoolander", "Stranger Than Fiction", "Kicking & Screaming", "Megamind", "The Lego Movie", "Daddy's Home", "Get Hard", "Eurovision Song Contest", "A Night at the Roxbury", "Bewitched", "Land of the Lost", "The Campaign", "Spirited", "Holmes & Watson", "Ron Burgundy", "Ricky Bobby", "Buddy the Elf", "Frank the Tank", "Mugatu", "Chazz Michael Michaels", "Jackie Moon", "Stay Classy, San Diego", "I'm Kind of a Big Deal", "Shake and Bake", "Boats 'N Hoes", "Jazz Flute", "You're My Boy, Blue!", "Brennan and Dale", "Sex Panther", "60% of the Time, It Works Every Time"]
  },
  moviequotes: {
    label: "Famous Movie Quotes", category: "Movies", color: "#CDB4DB",
    cards: ["Here's Looking at You, Kid", "I'll Be Back", "You Can't Handle the Truth!", "Houston, We Have a Problem", "There's No Place Like Home", "Show Me the Money!", "I See Dead People", "Life Is Like a Box of Chocolates", "You're Gonna Need a Bigger Boat", "Here's Johnny!", "Say Hello to My Little Friend!", "I'm the King of the World!", "Why So Serious?", "Nobody Puts Baby in a Corner", "E.T. Phone Home", "Hasta La Vista, Baby", "I Feel the Need for Speed", "You Talkin' to Me?", "Frankly, My Dear, I Don't Give a Damn", "An Offer He Can't Refuse", "Go Ahead, Make My Day", "Wax On, Wax Off", "Yippee-Ki-Yay", "Inconceivable!", "Bueller? Bueller?", "Just Keep Swimming", "Toto, We're Not in Kansas Anymore", "My Precious", "Run, Forrest, Run!", "I Am Groot", "Wakanda Forever", "They're Here!", "Stella!", "You Shall Not Pass!", "I'm Walking Here!", "Snakes. Why'd It Have to Be Snakes?", "Keep the Change, You Filthy Animal", "Is It Safe?", "Mama Says Stupid Is as Stupid Does", "Of All the Gin Joints"]
  },
  simpsons: {
    label: "The Simpsons", category: "TV", color: "#FED90F",
    cards: ["Homer Simpson", "Marge Simpson", "Bart Simpson", "Lisa Simpson", "Maggie Simpson", "Mr. Burns", "Smithers", "Ned Flanders", "Moe's Tavern", "Duff Beer", "Krusty the Clown", "Sideshow Bob", "Apu", "Kwik-E-Mart", "Chief Wiggum", "Ralph Wiggum", "Milhouse", "Nelson Muntz", "Principal Skinner", "Comic Book Guy", "Grandpa Simpson", "Barney Gumble", "Springfield", "Nuclear Power Plant", "D'oh!", "Eat My Shorts", "Ay Caramba", "Treehouse of Horror", "Itchy & Scratchy", "Pink Donut", "Lard Lad", "Mr. Plow", "Marge vs. the Monorail", "Couch Gag", "Hans Moleman", "Patty and Selma", "Edna Krabappel", "Lionel Hutz", "Groundskeeper Willie", "Ha-Ha!"]
  },
  parksrec: {
    label: "Parks and Rec", category: "TV", color: "#43AA8B",
    cards: ["Leslie Knope", "Ron Swanson", "April Ludgate", "Andy Dwyer", "Tom Haverford", "Ben Wyatt", "Ann Perkins", "Chris Traeger", "Jerry Gergich", "Donna Meagle", "Pawnee", "Eagleton", "Li'l Sebastian", "Treat Yo' Self", "JJ's Diner", "Waffles", "Galentine's Day", "Mouse Rat", "Johnny Karate", "Duke Silver", "Lagavulin", "Cones of Dunshire", "Entertainment 720", "The Pit", "Harvest Festival", "Tammy Two", "Jean-Ralphio", "Perd Hapley", "Gryzzl", "Sweetums", "Snake Juice", "Literally", "Bert Macklin, FBI", "Janet Snakehole", "Councilman Jamm"]
  },
  cartoons90s: {
    label: "90s Cartoons", category: "TV", color: "#F15BB5",
    cards: ["Rugrats", "Doug", "Hey Arnold!", "Rocko's Modern Life", "The Ren & Stimpy Show", "Animaniacs", "Pinky and the Brain", "Tiny Toon Adventures", "Dexter's Laboratory", "The Powerpuff Girls", "Johnny Bravo", "Cow and Chicken", "Ed, Edd n Eddy", "Courage the Cowardly Dog", "CatDog", "The Angry Beavers", "Aaahh!!! Real Monsters", "The Wild Thornberrys", "Rocket Power", "Darkwing Duck", "DuckTales", "TaleSpin", "Chip 'n Dale Rescue Rangers", "Gargoyles", "Batman: The Animated Series", "X-Men: The Animated Series", "Pokémon", "Sailor Moon", "Dragon Ball Z", "Recess", "Pepper Ann", "Freakazoid!", "The Magic School Bus", "Arthur", "Bobby's World", "Captain Planet", "Goof Troop", "Earthworm Jim", "SWAT Kats", "Beavis and Butt-Head"]
  },
  gameshows: {
    label: "Game Shows", category: "TV", color: "#00BBF9",
    cards: ["Jeopardy!", "Wheel of Fortune", "The Price Is Right", "Family Feud", "Who Wants to Be a Millionaire?", "Deal or No Deal", "Let's Make a Deal", "Match Game", "The Newlywed Game", "Hollywood Squares", "Press Your Luck", "Supermarket Sweep", "Double Dare", "Legends of the Hidden Temple", "Guts", "American Gladiators", "Wipeout", "Minute to Win It", "Weakest Link", "Password", "Pyramid", "Card Sharks", "Name That Tune", "Plinko", "Final Jeopardy", "Daily Double", "Phone a Friend", "Showcase Showdown", "Come On Down!", "Big Money, No Whammies", "Survey Says!", "Bob Barker", "Alex Trebek", "Pat Sajak", "Vanna White", "Steve Harvey", "Drew Carey", "Regis Philbin", "Ken Jennings", "Spin the Wheel"]
  },
  music80s: {
    label: "80s Music", category: "Music", color: "#9B5DE5", light: true,
    cards: ["Michael Jackson", "Madonna", "Prince", "Whitney Houston", "Cyndi Lauper", "Bon Jovi", "Def Leppard", "Duran Duran", "Journey", "Van Halen", "Guns N' Roses", "Bruce Springsteen", "Billy Idol", "Tina Turner", "Hall & Oates", "Wham!", "Culture Club", "The Police", "U2", "Run-DMC", "Thriller", "Like a Virgin", "Purple Rain", "Livin' on a Prayer", "Don't Stop Believin'", "Sweet Child o' Mine", "Take On Me", "Girls Just Want to Have Fun", "Billie Jean", "Born in the U.S.A.", "Every Breath You Take", "Jump", "Pour Some Sugar on Me", "Material Girl", "We Are the World", "Moonwalk", "Boombox", "Hair Metal", "New Wave", "Footloose (Song)"]
  },
  hiphop90s: {
    label: "90s Hip Hop", category: "Music", color: "#495057", light: true,
    cards: ["Tupac Shakur", "The Notorious B.I.G.", "Dr. Dre", "Snoop Dogg", "Ice Cube", "Nas", "Jay-Z", "Wu-Tang Clan", "Missy Elliott", "Lauryn Hill", "The Fugees", "Salt-N-Pepa", "Busta Rhymes", "Outkast", "A Tribe Called Quest", "Naughty by Nature", "Coolio", "MC Hammer", "Vanilla Ice", "DMX", "Bone Thugs-n-Harmony", "Eminem", "Puff Daddy", "Lil' Kim", "Queen Latifah", "Mobb Deep", "Cypress Hill", "House of Pain", "Gin and Juice", "Gangsta's Paradise", "Juicy", "Nuthin' but a 'G' Thang", "California Love", "U Can't Touch This", "Ice Ice Baby", "Hypnotize", "Jump Around", "The Chronic", "Death Row Records", "Bad Boy Records"]
  },
  onehits: {
    label: "One-Hit Wonders", category: "Music", color: "#FEE440",
    cards: ["Macarena", "Ice Ice Baby", "Come On Eileen", "Tainted Love", "Mambo No. 5", "Who Let the Dogs Out", "Barbie Girl", "Blue (Da Ba Dee)", "Tubthumping", "Mickey", "Video Killed the Radio Star", "Achy Breaky Heart", "I'm Too Sexy", "Rico Suave", "Baby Got Back", "Gangnam Style", "Somebody That I Used to Know", "Hey There Delilah", "What's Up?", "Steal My Sunshine", "Kung Fu Fighting", "Spirit in the Sky", "99 Luftballons", "MMMBop", "Cotton Eye Joe", "The Ketchup Song", "The Safety Dance", "My Sharona", "Two Princes", "Bad Day", "Butterfly", "Teenage Dirtbag", "Breakfast at Tiffany's", "How Bizarre", "Unbelievable", "Take On Me"]
  },
  greenday: {
    label: "Green Day", category: "Music", color: "#2B9348", light: true,
    cards: ["Basket Case", "Good Riddance (Time of Your Life)", "American Idiot", "Boulevard of Broken Dreams", "Wake Me Up When September Ends", "Holiday", "Longview", "When I Come Around", "Welcome to Paradise", "Minority", "Know Your Enemy", "21 Guns", "Jesus of Suburbia", "Brain Stew", "Hitchin' a Ride", "Warning", "Waiting", "She", "Geek Stink Breath", "Nice Guys Finish Last", "Redundant", "Walking Contradiction", "Oh Love", "Bang Bang", "Father of All...", "The American Dream Is Killing Me", "Dookie", "Nimrod", "Insomniac", "Kerplunk", "21st Century Breakdown", "Saviors", "Billie Joe Armstrong", "Mike Dirnt", "Tré Cool", "Woodstock '94 Mud Fight", "American Idiot Musical"]
  },
  eighties: {
    label: "80s", category: "Pop Culture", color: "#FF5D8F",
    cards: ["Rubik's Cube", "Cabbage Patch Kids", "Pac-Man", "Atari", "Leg Warmers", "Shoulder Pads", "Mullet", "Big Hair", "Parachute Pants", "Members Only Jacket", "Jelly Shoes", "Care Bears", "Teddy Ruxpin", "Garbage Pail Kids", "Breakdancing", "Aerobics", "Jane Fonda Workout", "Pop Rocks", "New Coke", "Max Headroom", "Knight Rider", "The A-Team", "Miami Vice", "Where's the Beef?", "Just Say No", "Swatch", "Neon Colors", "Valley Girl", "Cassette Tape", "VCR", "Garfield", "Smurfs", "He-Man", "Strawberry Shortcake", "Nintendo Entertainment System", "Super Mario Bros.", "Lite-Brite", "Speak & Spell", "Boombox", "Walkman"]
  },
  videogames: {
    label: "Video Games", category: "Pop Culture", color: "#4361EE", light: true,
    cards: ["Super Mario", "The Legend of Zelda", "Pac-Man", "Tetris", "Minecraft", "Fortnite", "Call of Duty", "Halo", "Grand Theft Auto", "Pokémon", "Sonic the Hedgehog", "Donkey Kong", "Street Fighter", "Mortal Kombat", "The Sims", "World of Warcraft", "Space Invaders", "Frogger", "Galaga", "Angry Birds", "Candy Crush", "Among Us", "Animal Crossing", "Mario Kart", "Super Smash Bros.", "GoldenEye 007", "Resident Evil", "Final Fantasy", "Kirby", "Metroid", "Duck Hunt", "Pong", "Crash Bandicoot", "Spyro the Dragon", "Tony Hawk's Pro Skater", "Madden NFL", "Rock Band", "Dance Dance Revolution", "Wii Sports", "Roblox"]
  },
  toys: {
    label: "Toys", category: "Pop Culture", color: "#FF9F1C",
    cards: ["LEGO", "Barbie", "Hot Wheels", "Slinky", "Etch A Sketch", "Play-Doh", "Rubik's Cube", "Mr. Potato Head", "Teddy Bear", "Yo-Yo", "Hula Hoop", "Frisbee", "Super Soaker", "Nerf Blaster", "Lincoln Logs", "Lite-Brite", "Easy-Bake Oven", "Tickle Me Elmo", "Furby", "Beanie Babies", "Tamagotchi", "G.I. Joe", "Transformers", "Polly Pocket", "Magic 8 Ball", "View-Master", "Silly Putty", "Spirograph", "Operation", "Hungry Hungry Hippos", "Connect Four", "Jenga", "Monopoly", "Uno", "K'NEX", "Bop It", "Simon", "Tonka Truck", "Rock 'Em Sock 'Em Robots", "Pogo Stick"]
  },
  fastfood: {
    label: "Fast Food", category: "Pop Culture", color: "#E85D04", light: true,
    cards: ["McDonald's", "Big Mac", "Happy Meal", "Whopper", "Frosty", "Chicken McNuggets", "Crunchwrap Supreme", "Baja Blast", "Taco Bell", "Wendy's", "Burger King", "Chick-fil-A", "In-N-Out", "Animal Style Fries", "Five Guys", "Popeyes", "Arby's", "Jack in the Box", "Sonic Drive-In", "Dairy Queen Blizzard", "Krispy Kreme", "Colonel Sanders", "Ronald McDonald", "Drive-Thru", "Dollar Menu", "Supersize", "McFlurry", "Filet-O-Fish", "McRib", "Shamrock Shake", "Chalupa", "Waffle Fries", "Curly Fries", "Spicy Chicken Sandwich", "Kids' Meal Toy", "Onion Rings", "Chili Cheese Fries", "Hash Browns", "Breakfast Burrito", "Milkshake"]
  },
  nba: {
    label: "NBA Teams", category: "Sports", color: "#C8102E", light: true,
    cards: ["Atlanta Hawks", "Boston Celtics", "Brooklyn Nets", "Charlotte Hornets", "Chicago Bulls", "Cleveland Cavaliers", "Dallas Mavericks", "Denver Nuggets", "Detroit Pistons", "Golden State Warriors", "Houston Rockets", "Indiana Pacers", "LA Clippers", "Los Angeles Lakers", "Memphis Grizzlies", "Miami Heat", "Milwaukee Bucks", "Minnesota Timberwolves", "New Orleans Pelicans", "New York Knicks", "Oklahoma City Thunder", "Orlando Magic", "Philadelphia 76ers", "Phoenix Suns", "Portland Trail Blazers", "Sacramento Kings", "San Antonio Spurs", "Toronto Raptors", "Utah Jazz", "Washington Wizards"]
  },
  athletes: {
    label: "Famous Athletes", category: "Sports", color: "#0077B6", light: true,
    cards: ["Michael Jordan", "LeBron James", "Serena Williams", "Tom Brady", "Babe Ruth", "Muhammad Ali", "Wayne Gretzky", "Tiger Woods", "Usain Bolt", "Michael Phelps", "Simone Biles", "Kobe Bryant", "Shaquille O'Neal", "Pelé", "Lionel Messi", "Cristiano Ronaldo", "Derek Jeter", "Jackie Robinson", "Tony Hawk", "Shaun White", "Peyton Manning", "Patrick Mahomes", "Stephen Curry", "Venus Williams", "Roger Federer", "Rafael Nadal", "Dale Earnhardt", "Mia Hamm", "Joe Montana", "Jerry Rice", "Shohei Ohtani", "Caitlin Clark", "Bo Jackson", "Dennis Rodman", "Larry Bird", "Hulk Hogan", "Danica Patrick", "Magic Johnson", "Mike Tyson", "Jim Thorpe"]
  },
  couples: {
    label: "Famous Couples", category: "Party", color: "#E5989B",
    cards: ["Romeo and Juliet", "Mickey and Minnie", "Barbie and Ken", "Johnny Cash and June Carter", "Beyoncé and Jay-Z", "Sonny and Cher", "Lucy and Ricky", "Homer and Marge", "Ross and Rachel", "Jim and Pam", "Kermit and Miss Piggy", "Bonnie and Clyde", "Antony and Cleopatra", "Lady and the Tramp", "Shrek and Fiona", "Danny and Sandy", "Jack and Rose", "Tom Hanks and Rita Wilson", "Kurt Russell and Goldie Hawn", "Brangelina", "Bennifer", "Taylor Swift and Travis Kelce", "Prince William and Kate", "Barack and Michelle Obama", "Fred and Wilma Flintstone", "Han Solo and Princess Leia", "Westley and Buttercup", "Noah and Allie", "Edward and Bella", "Ozzy and Sharon Osbourne", "Kim and Kanye", "David and Victoria Beckham", "Blake Lively and Ryan Reynolds", "Chip and Joanna Gaines", "John Lennon and Yoko Ono", "Elvis and Priscilla", "Popeye and Olive Oyl", "Gomez and Morticia Addams", "Sid and Nancy"]
  },
  cocktails: {
    label: "Cocktails", category: "Party", color: "#90BE6D",
    cards: ["Margarita", "Mojito", "Martini", "Old Fashioned", "Manhattan", "Cosmopolitan", "Piña Colada", "Daiquiri", "Bloody Mary", "Mai Tai", "Long Island Iced Tea", "Moscow Mule", "Negroni", "Whiskey Sour", "Tom Collins", "Gin and Tonic", "Screwdriver", "White Russian", "Sex on the Beach", "Mint Julep", "Aperol Spritz", "Paloma", "Espresso Martini", "Mimosa", "Sangria", "Irish Coffee", "Hurricane", "Tequila Sunrise", "Dark 'n' Stormy", "Sidecar", "Kamikaze", "Lemon Drop", "Appletini", "Blue Hawaiian", "Rum Punch", "Jäger Bomb", "Mudslide", "Shirley Temple", "Bellini", "Caipirinha"]
  },
  impressions: {
    label: "Impressions", category: "Party", color: "#B5838D",
    cards: ["Arnold Schwarzenegger", "Christopher Walken", "Sean Connery", "Jack Nicholson", "Elvis Presley", "Marilyn Monroe", "Donald Duck", "Kermit the Frog", "Yoda", "Gollum", "Chewbacca", "Darth Vader", "Homer Simpson", "Scooby-Doo", "Elmo", "Cookie Monster", "Mickey Mouse", "Owen Wilson", "Matthew McConaughey", "Morgan Freeman", "Al Pacino", "Robert De Niro", "Marlon Brando as The Godfather", "Forrest Gump", "Borat", "Austin Powers", "Dr. Evil", "Mr. Bean", "The Terminator", "Captain Jack Sparrow", "The Joker", "Napoleon Dynamite", "Steve Urkel", "Julia Child", "Bob Ross", "Gilbert Gottfried", "Jeff Goldblum", "Sylvester Stallone", "Barack Obama", "Batman"]
  },
  usstates: {
    label: "US States", category: "Everyday & Learning", color: "#3A86FF", light: true,
    cards: ["Alabama", "Alaska", "Arizona", "Arkansas", "California", "Colorado", "Connecticut", "Delaware", "Florida", "Georgia", "Hawaii", "Idaho", "Illinois", "Indiana", "Iowa", "Kansas", "Kentucky", "Louisiana", "Maine", "Maryland", "Massachusetts", "Michigan", "Minnesota", "Mississippi", "Missouri", "Montana", "Nebraska", "Nevada", "New Hampshire", "New Jersey", "New Mexico", "New York", "North Carolina", "North Dakota", "Ohio", "Oklahoma", "Oregon", "Pennsylvania", "Rhode Island", "South Carolina", "South Dakota", "Tennessee", "Texas", "Utah", "Vermont", "Virginia", "Washington", "West Virginia", "Wisconsin", "Wyoming"]
  },
  landmarks: {
    label: "World Landmarks", category: "Everyday & Learning", color: "#A8DADC",
    cards: ["Eiffel Tower", "Statue of Liberty", "Great Wall of China", "Taj Mahal", "Colosseum", "Machu Picchu", "Pyramids of Giza", "Big Ben", "Sydney Opera House", "Christ the Redeemer", "Golden Gate Bridge", "Mount Rushmore", "Stonehenge", "Leaning Tower of Pisa", "Grand Canyon", "Niagara Falls", "Mount Everest", "Burj Khalifa", "Empire State Building", "Times Square", "Hollywood Sign", "Space Needle", "Gateway Arch", "Mount Fuji", "Parthenon", "Petra", "Angkor Wat", "Chichen Itza", "Easter Island Heads", "Sagrada Família", "Neuschwanstein Castle", "Buckingham Palace", "Tower Bridge", "Arc de Triomphe", "Louvre Pyramid", "The Kremlin", "Victoria Falls", "Great Barrier Reef", "Old Faithful", "Las Vegas Strip"]
  },
  occupations: {
    label: "Occupations", category: "Everyday & Learning", color: "#8D99AE",
    cards: ["Doctor", "Nurse", "Firefighter", "Police Officer", "Teacher", "Chef", "Pilot", "Astronaut", "Plumber", "Electrician", "Carpenter", "Mechanic", "Dentist", "Veterinarian", "Lawyer", "Judge", "Farmer", "Mail Carrier", "Barber", "Hairstylist", "Bartender", "Waiter", "Lifeguard", "Construction Worker", "Engineer", "Architect", "Scientist", "Librarian", "Magician", "Clown", "Photographer", "Personal Trainer", "Truck Driver", "Taxi Driver", "Flight Attendant", "Accountant", "Zookeeper", "Garbage Collector", "Tattoo Artist", "Weather Forecaster"]
  },
  superheroes: {
    label: "Superheroes", category: "Everyday & Learning", color: "#D62828", light: true,
    cards: ["Superman", "Wonder Woman", "The Flash", "Aquaman", "Green Lantern", "Cyborg", "Martian Manhunter", "Supergirl", "Shazam", "Wolverine", "Storm", "Cyclops", "Jean Grey", "Professor X", "Deadpool", "Daredevil", "The Punisher", "Ghost Rider", "Silver Surfer", "Fantastic Four", "Mister Fantastic", "The Thing", "Human Torch", "Invisible Woman", "Hellboy", "Spawn", "The Tick", "Teen Titans", "Static Shock", "Blue Beetle", "Green Arrow", "Hawkman", "Ms. Marvel", "Moon Knight", "Blade", "Venom", "Miles Morales", "Rogue", "Gambit", "Captain Underpants"]
  },
  lotr: {
    label: "Lord of the Rings", category: "Movies", color: "#B08968",
    cards: ["Frodo Baggins", "Samwise Gamgee", "Gandalf", "Aragorn", "Legolas", "Gimli", "Boromir", "Gollum", "Sauron", "Saruman", "Bilbo Baggins", "Merry", "Pippin", "Arwen", "Elrond", "Galadriel", "Éowyn", "Théoden", "The One Ring", "Mount Doom", "Mordor", "The Shire", "Rivendell", "Minas Tirith", "Helm's Deep", "Isengard", "Middle-earth", "Hobbit", "Orc", "Ent", "Treebeard", "Nazgûl", "Balrog", "Eye of Sauron", "The Fellowship of the Ring", "The Two Towers", "The Return of the King", "Second Breakfast", "Elvish", "Gandalf the White"]
  },
  disneyanim: {
    label: "Disney Animated Movies", category: "Movies", color: "#5390D9", light: true,
    cards: ["Snow White", "Cinderella", "Sleeping Beauty", "Peter Pan", "Lady and the Tramp", "101 Dalmatians", "The Jungle Book", "The Aristocats", "Robin Hood", "The Little Mermaid", "Beauty and the Beast", "Aladdin", "The Lion King", "Pocahontas", "The Hunchback of Notre Dame", "Hercules", "Mulan", "Tarzan", "Lilo & Stitch", "The Emperor's New Groove", "Tangled", "Frozen", "Moana", "Zootopia", "Big Hero 6", "Wreck-It Ralph", "Encanto", "The Princess and the Frog", "Bambi", "Dumbo", "Pinocchio", "Fantasia", "Alice in Wonderland", "The Fox and the Hound", "Oliver & Company", "Treasure Planet", "Atlantis: The Lost Empire", "Bolt", "Wish", "Raya and the Last Dragon"]
  },
  horror: {
    label: "Horror Movies", category: "Movies", color: "#6A040F", light: true,
    cards: ["Halloween", "Friday the 13th", "A Nightmare on Elm Street", "The Exorcist", "The Shining", "Scream", "It", "The Ring", "Saw", "The Conjuring", "Poltergeist", "Psycho", "Get Out", "Hereditary", "The Blair Witch Project", "Paranormal Activity", "Child's Play", "The Texas Chain Saw Massacre", "Carrie", "Annabelle", "Insidious", "The Babadook", "Candyman", "Hellraiser", "The Silence of the Lambs", "Night of the Living Dead", "28 Days Later", "A Quiet Place", "Us", "Smile", "Terrifier", "Final Destination", "The Grudge", "Michael Myers", "Freddy Krueger", "Jason Voorhees", "Chucky", "Ghostface", "Pennywise", "The Evil Dead"]
  },
  romcoms: {
    label: "Rom-Coms", category: "Movies", color: "#FFC2D1",
    cards: ["When Harry Met Sally", "Sleepless in Seattle", "You've Got Mail", "Pretty Woman", "Notting Hill", "Love Actually", "Bridget Jones's Diary", "10 Things I Hate About You", "She's All That", "How to Lose a Guy in 10 Days", "13 Going on 30", "The Proposal", "Crazy Rich Asians", "Clueless", "Hitch", "50 First Dates", "The Wedding Singer", "My Big Fat Greek Wedding", "Sweet Home Alabama", "Runaway Bride", "Four Weddings and a Funeral", "Crazy, Stupid, Love", "Forgetting Sarah Marshall", "Knocked Up", "The 40-Year-Old Virgin", "Wedding Crashers", "The Wedding Planner", "Maid in Manhattan", "Legally Blonde", "27 Dresses", "Silver Linings Playbook", "The Holiday", "Anyone but You", "To All the Boys I've Loved Before", "Easy A", "While You Were Sleeping"]
  },
  freshprince: {
    label: "Fresh Prince of Bel-Air", category: "TV", color: "#7209B7", light: true,
    cards: ["Will Smith", "Carlton Banks", "Uncle Phil", "Aunt Viv", "Hilary Banks", "Ashley Banks", "Geoffrey the Butler", "Jazz", "Nicky Banks", "Bel-Air", "West Philadelphia", "The Carlton Dance", "Jazz Gets Thrown Out", "The Theme Song", "It's Not Unusual", "Yo Homes, Smell Ya Later", "Bel-Air Academy", "Princeton", "The Banks Mansion", "Will's Inside-Out Uniform", "Lisa Wilkes", "DJ Jazzy Jeff", "The Reunion Special", "Dice in the Mirror", "Mom Sends Will to Bel-Air", "Two Aunt Vivs", "Uncle Phil's Temper", "Will's Dad Leaves", "Hilary's Shopping", "Carlton's Tom Jones Moment"]
  },
  strangerthings: {
    label: "Stranger Things", category: "TV", color: "#9D0208", light: true,
    cards: ["Eleven", "Mike Wheeler", "Dustin Henderson", "Lucas Sinclair", "Will Byers", "Joyce Byers", "Jim Hopper", "Steve Harrington", "Nancy Wheeler", "Jonathan Byers", "Max Mayfield", "Robin Buckley", "Eddie Munson", "Billy Hargrove", "The Upside Down", "Demogorgon", "Mind Flayer", "Vecna", "Hawkins", "Hawkins Lab", "Starcourt Mall", "Scoops Ahoy", "Eggos", "Christmas Lights Alphabet", "Dungeons & Dragons", "Hellfire Club", "Running Up That Hill", "Kate Bush", "Walkie-Talkies", "Bike Gang", "Barb", "Dr. Brenner", "Erica Sinclair", "Murray Bauman", "Should I Stay or Should I Go", "Nosebleed", "The Russian Base", "Demodogs"]
  },
  familyguy: {
    label: "Family Guy", category: "TV", color: "#F4D35E",
    cards: ["Peter Griffin", "Lois Griffin", "Stewie Griffin", "Brian Griffin", "Meg Griffin", "Chris Griffin", "Glenn Quagmire", "Cleveland Brown", "Joe Swanson", "Mayor Adam West", "Tricia Takanawa", "The Evil Monkey", "Ernie the Giant Chicken", "Consuela", "Quahog", "The Drunken Clam", "Pawtucket Brewery", "Giggity", "Shut Up, Meg", "Surfin' Bird", "Cutaway Gag", "Stewie's Football Head", "Death", "Mort Goldman", "Carter Pewterschmidt", "Seamus", "Bonnie Swanson", "Rupert the Teddy Bear", "Freakin' Sweet", "Peter's Laugh", "Peter Grabs His Knee", "Conway Twitty", "Road to... Episodes", "Blue Harvest", "Herbert", "Spooner Street"]
  },
  southpark: {
    label: "South Park", category: "TV", color: "#EE964B",
    cards: ["Cartman", "Kyle Broflovski", "Stan Marsh", "Kenny McCormick", "Butters", "Randy Marsh", "Mr. Garrison", "Chef", "Mr. Hankey", "Towelie", "Timmy", "Jimmy", "Mr. Mackey", "Officer Barbrady", "Scott Tenorman", "Terrance and Phillip", "ManBearPig", "They Killed Kenny!", "Respect My Authoritah!", "Tegridy Farms", "Cheesy Poofs", "Mysterion", "Professor Chaos", "Big Gay Al", "Satan", "Underpants Gnomes", "Canada", "Kyle's Mom", "Shelly Marsh", "Imaginationland", "City Wok", "Tolkien", "Wendy Testaburger", "PC Principal", "Chinpokomon", "Faith+1", "South Park Elementary", "M'kay"]
  },
  breakingbad: {
    label: "Breaking Bad", category: "TV", color: "#386641", light: true,
    cards: ["Walter White", "Jesse Pinkman", "Heisenberg", "Skyler White", "Hank Schrader", "Marie Schrader", "Saul Goodman", "Gus Fring", "Mike Ehrmantraut", "Tuco Salamanca", "Hector Salamanca", "Walter Jr.", "Los Pollos Hermanos", "Albuquerque", "Blue Meth", "The RV", "Say My Name", "I Am the One Who Knocks", "Pizza on the Roof", "A1A Car Wash", "Madrigal", "Lydia", "Todd", "Uncle Jack", "The Train Heist", "Ricin", "Magnets", "Yeah, Science!", "Pork Pie Hat", "Tighty-Whities", "Better Call Saul", "El Camino", "Badger and Skinny Pete", "Gale Boetticher", "Jesse, We Need to Cook", "DEA", "Ozymandias", "The Fly Episode", "Hector's Bell", "Huell"]
  },
  realitytv: {
    label: "Reality TV", category: "TV", color: "#FF477E", light: true,
    cards: ["Survivor", "The Bachelor", "Big Brother", "The Real World", "Jersey Shore", "Keeping Up with the Kardashians", "The Real Housewives", "Love Island", "The Amazing Race", "American Idol", "Dancing with the Stars", "Top Chef", "Project Runway", "Queer Eye", "RuPaul's Drag Race", "Below Deck", "Vanderpump Rules", "Duck Dynasty", "Pawn Stars", "Storage Wars", "Hell's Kitchen", "Kitchen Nightmares", "Fear Factor", "Love Is Blind", "Too Hot to Handle", "Selling Sunset", "Tribal Council", "The Final Rose", "Confessional", "Bar Rescue", "Deadliest Catch", "Extreme Makeover: Home Edition", "Supernanny", "The Osbournes", "Flavor of Love", "The Simple Life", "Laguna Beach", "Teen Mom", "Tiger King", "Naked and Afraid"]
  },
  nirvana: {
    label: "Nirvana", category: "Music", color: "#F2E8CF",
    cards: ["Smells Like Teen Spirit", "Come as You Are", "Lithium", "In Bloom", "Heart-Shaped Box", "All Apologies", "Dumb", "Polly", "Breed", "About a Girl", "Drain You", "Sliver", "Pennyroyal Tea", "Serve the Servants", "Something in the Way", "The Man Who Sold the World", "Where Did You Sleep Last Night", "Lake of Fire", "Aneurysm", "School", "Love Buzz", "Stay Away", "On a Plain", "Lounge Act", "You Know You're Right", "Nevermind", "In Utero", "Bleach", "Incesticide", "MTV Unplugged in New York", "Kurt Cobain", "Krist Novoselic", "Dave Grohl", "Seattle", "Grunge", "Baby in the Pool", "Sub Pop Records", "Aberdeen, Washington", "Fender Mustang", "Pep Rally Music Video"]
  },
  alt90s: {
    label: "90s Alternative", category: "Music", color: "#6B705C", light: true,
    cards: ["Pearl Jam", "Soundgarden", "Alice in Chains", "Stone Temple Pilots", "Smashing Pumpkins", "Radiohead", "No Doubt", "Bush", "Live", "Counting Crows", "The Cranberries", "Hole", "Garbage", "Beck", "Oasis", "Blur", "R.E.M.", "Third Eye Blind", "Matchbox Twenty", "Goo Goo Dolls", "Everclear", "Sublime", "Collective Soul", "Candlebox", "Tool", "Rage Against the Machine", "Nine Inch Nails", "Alanis Morissette", "Lollapalooza", "Flannel", "Black Hole Sun", "Zombie", "Semi-Charmed Life", "Wonderwall", "Creep", "Jeremy", "Santeria", "Iris", "1979", "Ironic"]
  },
  foo: {
    label: "Foo Fighters", category: "Music", color: "#BC4749", light: true,
    cards: ["Dave Grohl", "Taylor Hawkins", "Everlong", "Learn to Fly", "My Hero", "Best of You", "The Pretender", "Times Like These", "Monkey Wrench", "All My Life", "Big Me", "Walk", "This Is a Call", "Breakout", "Rope", "Long Road to Ruin", "Run", "Shame Shame", "These Days", "Wheels", "Arlandria", "Rescued", "The Colour and the Shape", "Wasting Light", "There Is Nothing Left to Lose", "One by One", "In Your Honor", "Medicine at Midnight", "But Here We Are", "Sonic Highways", "Studio 666", "Pat Smear", "Nate Mendel", "Chris Shiflett", "Big Me Mentos Video", "Grohl's Broken Leg Throne"]
  },
  weezer: {
    label: "Weezer", category: "Music", color: "#4EA8DE",
    cards: ["Buddy Holly", "Say It Ain't So", "Undone (The Sweater Song)", "Island in the Sun", "Hash Pipe", "Beverly Hills", "Pork and Beans", "My Name Is Jonas", "El Scorcho", "Pink Triangle", "The Good Life", "Africa (Cover)", "Photograph", "Keep Fishin'", "Perfect Situation", "Troublemaker", "Feels Like Summer", "The Blue Album", "Pinkerton", "The Green Album", "The Red Album", "The White Album", "The Teal Album", "OK Human", "Van Weezer", "SZNZ", "Rivers Cuomo", "Patrick Wilson", "Brian Bell", "Scott Shriner", "Happy Days Music Video", "Thick-Rimmed Glasses", "Oo-ee-oo, I Look Just Like Buddy Holly", "Muppets Video"]
  },
  rhcp: {
    label: "Red Hot Chili Peppers", category: "Music", color: "#EF233C", light: true,
    cards: ["Under the Bridge", "Californication", "Scar Tissue", "Give It Away", "Otherside", "By the Way", "Can't Stop", "Dani California", "Snow (Hey Oh)", "Suck My Kiss", "Soul to Squeeze", "Higher Ground", "Aeroplane", "My Friends", "Around the World", "The Zephyr Song", "Tell Me Baby", "Black Summer", "Blood Sugar Sex Magik", "Mother's Milk", "One Hot Minute", "Stadium Arcadium", "Unlimited Love", "Return of the Dream Canteen", "Anthony Kiedis", "Flea", "John Frusciante", "Chad Smith", "Dave Navarro", "Hillel Slovak", "Funk Rock", "Slap Bass", "Venice Beach", "Chad Smith vs. Will Ferrell Drum-Off", "Super Bowl Halftime Show"]
  },
  boybands: {
    label: "Boy Bands", category: "Music", color: "#A2D2FF",
    cards: ["Backstreet Boys", "NSYNC", "New Kids on the Block", "Boyz II Men", "98 Degrees", "O-Town", "Hanson", "One Direction", "Jonas Brothers", "BTS", "New Edition", "Take That", "Westlife", "Big Time Rush", "The Wanted", "Menudo", "LFO", "Bye Bye Bye", "I Want It That Way", "Tearin' Up My Heart", "Everybody (Backstreet's Back)", "End of the Road", "Step by Step", "Hangin' Tough", "What Makes You Beautiful", "Story of My Life", "Dynamite", "Butter", "Justin Timberlake", "Nick Carter", "Harry Styles", "Joey Fatone", "Lance Bass", "Donnie Wahlberg", "Synchronized Dance Moves", "Matching Denim Outfits", "Puppet Strings Video", "Frosted Tips"]
  },
  classicrock: {
    label: "Classic Rock", category: "Music", color: "#8D5524", light: true,
    cards: ["Led Zeppelin", "The Rolling Stones", "Pink Floyd", "The Who", "Queen", "AC/DC", "Aerosmith", "Lynyrd Skynyrd", "The Eagles", "Fleetwood Mac", "The Doors", "Jimi Hendrix", "Creedence Clearwater Revival", "Black Sabbath", "Deep Purple", "Boston", "Kiss", "Tom Petty", "Rush", "ZZ Top", "Stairway to Heaven", "Bohemian Rhapsody", "Hotel California", "Free Bird", "Back in Black", "Dream On", "Another Brick in the Wall", "Smoke on the Water", "(I Can't Get No) Satisfaction", "Baba O'Riley", "Born to Run", "More Than a Feeling", "Purple Haze", "Light My Fire", "Fortunate Son", "Paranoid", "Gimme Shelter", "Rock and Roll All Nite", "Air Guitar", "Sweet Home Alabama"]
  },
  cereals: {
    label: "Breakfast Cereals", category: "Pop Culture", color: "#FFD166",
    cards: ["Cheerios", "Frosted Flakes", "Froot Loops", "Lucky Charms", "Cap'n Crunch", "Cinnamon Toast Crunch", "Cocoa Puffs", "Trix", "Rice Krispies", "Corn Flakes", "Raisin Bran", "Honey Nut Cheerios", "Fruity Pebbles", "Cocoa Pebbles", "Apple Jacks", "Honey Smacks", "Golden Grahams", "Reese's Puffs", "Count Chocula", "Franken Berry", "Kix", "Life", "Special K", "Wheaties", "Frosted Mini-Wheats", "Honey Bunches of Oats", "Corn Pops", "Crunch Berries", "Cookie Crisp", "Oreo O's", "Tony the Tiger", "Toucan Sam", "The Trix Rabbit", "Snap, Crackle and Pop", "Lucky the Leprechaun", "Sonny the Cuckoo Bird", "Silly Rabbit, Trix Are for Kids", "Prize in the Box", "Grape-Nuts", "They're Gr-r-reat!"]
  },
  candy: {
    label: "Candy", category: "Pop Culture", color: "#FF70A6",
    cards: ["Snickers", "M&M's", "Reese's Peanut Butter Cups", "Kit Kat", "Twix", "Skittles", "Starburst", "Sour Patch Kids", "Swedish Fish", "Gummy Bears", "Hershey's Kiss", "Milky Way", "3 Musketeers", "Butterfinger", "Baby Ruth", "Twizzlers", "Red Vines", "Jolly Rancher", "Nerds", "Pop Rocks", "Ring Pop", "Push Pop", "Blow Pop", "Tootsie Roll", "Tootsie Pop", "Laffy Taffy", "Airheads", "Warheads", "Pez", "Candy Corn", "Cotton Candy", "Jelly Belly", "Peeps", "Whoppers", "Junior Mints", "Mike and Ike", "Hot Tamales", "Almond Joy", "Candy Cigarettes", "Fun Dip"]
  },
  memes: {
    label: "Internet Memes", category: "Pop Culture", color: "#70D6FF",
    cards: ["Distracted Boyfriend", "Grumpy Cat", "Doge", "Rickroll", "Nyan Cat", "Success Kid", "Bad Luck Brian", "Woman Yelling at a Cat", "This Is Fine", "Harambe", "Charlie Bit My Finger", "Evil Kermit", "Kermit Sipping Tea", "Hide the Pain Harold", "Trollface", "Rage Comics", "Ermahgerd", "Keyboard Cat", "Leeroy Jenkins", "Chuck Norris Facts", "One Does Not Simply Walk into Mordor", "Arthur's Fist", "Salt Bae", "Dancing Baby", "Numa Numa", "Dramatic Chipmunk", "Surprised Pikachu", "Drake Hotline Bling", "Stonks", "Galaxy Brain", "Is This a Pigeon?", "Two Buttons", "Mocking SpongeBob", "Ight Imma Head Out", "Disaster Girl", "Overly Attached Girlfriend", "Philosoraptor", "Y U No", "Dat Boi", "Ice Bucket Challenge"]
  },
  mascots: {
    label: "Mascots", category: "Pop Culture", color: "#FF9770",
    cards: ["Ronald McDonald", "Tony the Tiger", "Mr. Peanut", "The Pillsbury Doughboy", "The Michelin Man", "The Kool-Aid Man", "The Energizer Bunny", "The Geico Gecko", "Flo from Progressive", "The Jolly Green Giant", "The Aflac Duck", "Mr. Clean", "Chester Cheetah", "Colonel Sanders", "Captain Morgan", "Smokey Bear", "McGruff the Crime Dog", "Spuds MacKenzie", "The Taco Bell Chihuahua", "Mayhem", "Phillie Phanatic", "Mr. Met", "The San Diego Chicken", "Benny the Bull", "Gritty", "The Stanford Tree", "Bucky Badger", "Brutus Buckeye", "Mike the Tiger", "Uga", "Youppi!", "Bernie Brewer", "Slider", "Charmin Bears", "The Hamburglar", "Grimace", "The Noid", "Elsie the Cow"]
  },
  wrestling: {
    label: "Pro Wrestling", category: "Sports", color: "#3C096C", light: true,
    cards: ["Hulk Hogan", "The Rock", "Stone Cold Steve Austin", "The Undertaker", "John Cena", "Macho Man Randy Savage", "Ric Flair", "Andre the Giant", "Shawn Michaels", "Bret Hart", "Triple H", "Mankind", "Ultimate Warrior", "Rey Mysterio", "Randy Orton", "Roman Reigns", "Kane", "Jake the Snake Roberts", "Rowdy Roddy Piper", "Goldberg", "Batista", "Chyna", "Trish Stratus", "Becky Lynch", "WrestleMania", "Royal Rumble", "SummerSlam", "Monday Night Raw", "SmackDown", "Steel Cage Match", "Hell in a Cell", "Folding Chair", "Body Slam", "Piledriver", "Stone Cold Stunner", "People's Elbow", "You Can't See Me", "Ohhh Yeah!", "Tag Team", "Championship Belt"]
  },
  golf: {
    label: "Golf", category: "Sports", color: "#6A994E", light: true,
    cards: ["Hole in One", "Birdie", "Eagle", "Bogey", "Par", "Albatross", "Mulligan", "Fore!", "Caddie", "Putter", "Driver", "Golf Cart", "Sand Trap", "Water Hazard", "Fairway", "The Rough", "Putting Green", "Tee Time", "Back Nine", "19th Hole", "The Masters", "Green Jacket", "Augusta National", "U.S. Open", "The Open Championship", "Ryder Cup", "PGA Tour", "Tiger Woods", "Jack Nicklaus", "Arnold Palmer", "Phil Mickelson", "Rory McIlroy", "Scottie Scheffler", "Happy Gilmore", "Caddyshack", "Mini Golf", "Driving Range", "Golf Clap", "Shank", "Gimme Putt"]
  },
  mls: {
    label: "MLS Teams", category: "Sports", color: "#2D6A4F", light: true,
    cards: ["Atlanta United", "Austin FC", "Charlotte FC", "Chicago Fire FC", "FC Cincinnati", "Colorado Rapids", "Columbus Crew", "D.C. United", "FC Dallas", "Houston Dynamo FC", "LA Galaxy", "LAFC", "Inter Miami CF", "Minnesota United FC", "CF Montréal", "Nashville SC", "New England Revolution", "Red Bull New York", "New York City FC", "Orlando City", "Philadelphia Union", "Portland Timbers", "Real Salt Lake", "San Diego FC", "San Jose Earthquakes", "Seattle Sounders FC", "Sporting Kansas City", "St. Louis City SC", "Toronto FC", "Vancouver Whitecaps FC"]
  },
  wnba: {
    label: "WNBA Teams", category: "Sports", color: "#FF6D00",
    cards: ["Atlanta Dream", "Chicago Sky", "Connecticut Sun", "Dallas Wings", "Golden State Valkyries", "Indiana Fever", "Las Vegas Aces", "Los Angeles Sparks", "Minnesota Lynx", "New York Liberty", "Phoenix Mercury", "Portland Fire", "Seattle Storm", "Toronto Tempo", "Washington Mystics"]
  },
  weddings: {
    label: "Weddings", category: "Party", color: "#FFF1E6",
    cards: ["Bride", "Groom", "Best Man", "Maid of Honor", "Bridesmaids", "Groomsmen", "Ring Bearer", "Flower Girl", "Wedding Cake", "Cake Cutting", "First Dance", "Garter Toss", "Bouquet Toss", "Wedding Vows", "I Do", "Exchanging Rings", "Walking Down the Aisle", "Officiant", "Rehearsal Dinner", "Honeymoon", "Engagement Ring", "Proposal", "Save the Date", "Wedding Registry", "Something Borrowed", "Something Blue", "Father-Daughter Dance", "The Toast", "Open Bar", "Chicken Dance", "Cha Cha Slide", "YMCA", "Wedding DJ", "Photo Booth", "Veil", "Tuxedo", "Elopement", "Las Vegas Chapel", "Bridezilla", "Just Married Car"]
  },
  bargames: {
    label: "Bar Games", category: "Party", color: "#7F5539", light: true,
    cards: ["Beer Pong", "Flip Cup", "Quarters", "Kings Cup", "Darts", "8-Ball Pool", "Shuffleboard", "Cornhole", "Giant Jenga", "Pinball", "Skee-Ball", "Golden Tee", "Big Buck Hunter", "Jukebox", "Bar Trivia", "Karaoke", "Arm Wrestling", "Never Have I Ever", "Truth or Dare", "Rock Paper Scissors", "Boxing Machine", "Claw Machine", "Foosball", "Air Hockey", "Cards Against Humanity", "Most Likely To", "Power Hour", "Bar Dice", "Hook and Ring", "Pac-Man Arcade", "Ring the Bell", "Drinking Song"]
  },
  countries: {
    label: "Countries", category: "Everyday & Learning", color: "#00A6FB",
    cards: ["United States", "Canada", "Mexico", "Brazil", "Argentina", "Peru", "Chile", "Colombia", "United Kingdom", "Ireland", "France", "Germany", "Italy", "Spain", "Portugal", "Netherlands", "Switzerland", "Sweden", "Norway", "Iceland", "Greece", "Russia", "Egypt", "South Africa", "Kenya", "Morocco", "Nigeria", "India", "China", "Japan", "South Korea", "Thailand", "Vietnam", "Philippines", "Indonesia", "Australia", "New Zealand", "Jamaica", "Cuba", "Turkey"]
  },
  dogs: {
    label: "Dog Breeds", category: "Everyday & Learning", color: "#DDB892",
    cards: ["Labrador Retriever", "Golden Retriever", "German Shepherd", "Bulldog", "French Bulldog", "Poodle", "Beagle", "Dachshund", "Chihuahua", "Pug", "Boxer", "Rottweiler", "Siberian Husky", "Corgi", "Great Dane", "Shih Tzu", "Yorkshire Terrier", "Border Collie", "Australian Shepherd", "Dalmatian", "Doberman", "Saint Bernard", "Bernese Mountain Dog", "Pit Bull", "Basset Hound", "Bloodhound", "Greyhound", "Cocker Spaniel", "Pomeranian", "Maltese", "Chow Chow", "Shar-Pei", "Akita", "Bichon Frise", "Jack Russell Terrier", "Schnauzer", "Newfoundland", "Weimaraner", "Labradoodle", "Goldendoodle"]
  },
  cars: {
    label: "Car Brands", category: "Everyday & Learning", color: "#5C677D", light: true,
    cards: ["Ford", "Chevrolet", "Toyota", "Honda", "Tesla", "BMW", "Mercedes-Benz", "Audi", "Volkswagen", "Porsche", "Ferrari", "Lamborghini", "Jeep", "Dodge", "Subaru", "Nissan", "Hyundai", "Kia", "Mazda", "Volvo", "Jaguar", "Land Rover", "Cadillac", "Lexus", "Buick", "Chrysler", "GMC", "Ram", "Mini", "Fiat", "Bentley", "Rolls-Royce", "Aston Martin", "Bugatti", "McLaren", "Maserati", "Rivian", "Lincoln", "Acura", "Mitsubishi"]
  },
  instruments: {
    label: "Musical Instruments", category: "Everyday & Learning", color: "#C77DFF",
    cards: ["Acoustic Guitar", "Electric Guitar", "Bass Guitar", "Drums", "Piano", "Violin", "Cello", "Trumpet", "Trombone", "Saxophone", "Clarinet", "Flute", "Harmonica", "Ukulele", "Banjo", "Harp", "Tuba", "French Horn", "Accordion", "Bagpipes", "Xylophone", "Tambourine", "Triangle", "Cowbell", "Maracas", "Bongos", "Keytar", "Synthesizer", "Oboe", "Bassoon", "Mandolin", "Sitar", "Didgeridoo", "Kazoo", "Recorder", "Steel Drum", "Harpsichord", "Pipe Organ", "Theremin", "Gong"]
  },
  space: {
    label: "Outer Space", category: "Everyday & Learning", color: "#5A189A", light: true,
    cards: ["The Sun", "The Moon", "Mercury", "Venus", "Earth", "Mars", "Jupiter", "Saturn", "Uranus", "Neptune", "Pluto", "Black Hole", "Milky Way", "Big Dipper", "North Star", "Comet", "Asteroid", "Meteor Shower", "Solar Eclipse", "Astronaut", "Rocket", "Space Shuttle", "International Space Station", "Hubble Telescope", "NASA", "SpaceX", "Apollo 11", "Neil Armstrong", "Moon Landing", "Mars Rover", "Galaxy", "Supernova", "Shooting Star", "Alien", "UFO", "Satellite", "Spacewalk", "Zero Gravity", "Saturn's Rings", "The Big Bang"]
  },
  flags: {
    label: "Flags", category: "Everyday & Learning", color: "#E63946", light: true,
    credit: { text: "Flag pictures from flag-icons by Panayiotis Lipiridis (MIT license)", url: "https://github.com/lipis/flag-icons" },
    cards: [
      { text: "United States", image: "us.svg" },
      { text: "Canada", image: "ca.svg" },
      { text: "Mexico", image: "mx.svg" },
      { text: "Brazil", image: "br.svg" },
      { text: "Argentina", image: "ar.svg" },
      { text: "Jamaica", image: "jm.svg" },
      { text: "Cuba", image: "cu.svg" },
      { text: "Colombia", image: "co.svg" },
      { text: "Chile", image: "cl.svg" },
      { text: "Peru", image: "pe.svg" },
      { text: "United Kingdom", image: "gb.svg" },
      { text: "Ireland", image: "ie.svg" },
      { text: "France", image: "fr.svg" },
      { text: "Germany", image: "de.svg" },
      { text: "Italy", image: "it.svg" },
      { text: "Spain", image: "es.svg" },
      { text: "Portugal", image: "pt.svg" },
      { text: "Netherlands", image: "nl.svg" },
      { text: "Belgium", image: "be.svg" },
      { text: "Switzerland", image: "ch.svg" },
      { text: "Sweden", image: "se.svg" },
      { text: "Norway", image: "no.svg" },
      { text: "Denmark", image: "dk.svg" },
      { text: "Finland", image: "fi.svg" },
      { text: "Greece", image: "gr.svg" },
      { text: "Turkey", image: "tr.svg" },
      { text: "Russia", image: "ru.svg" },
      { text: "Ukraine", image: "ua.svg" },
      { text: "Poland", image: "pl.svg" },
      { text: "Japan", image: "jp.svg" },
      { text: "South Korea", image: "kr.svg" },
      { text: "China", image: "cn.svg" },
      { text: "India", image: "in.svg" },
      { text: "Pakistan", image: "pk.svg" },
      { text: "Thailand", image: "th.svg" },
      { text: "Vietnam", image: "vn.svg" },
      { text: "Philippines", image: "ph.svg" },
      { text: "Indonesia", image: "id.svg" },
      { text: "Australia", image: "au.svg" },
      { text: "New Zealand", image: "nz.svg" },
      { text: "South Africa", image: "za.svg" },
      { text: "Egypt", image: "eg.svg" },
      { text: "Nigeria", image: "ng.svg" },
      { text: "Kenya", image: "ke.svg" },
      { text: "Israel", image: "il.svg" },
      { text: "Saudi Arabia", image: "sa.svg" }
    ]
  },
  instrumentsounds: {
    label: "Name That Instrument", category: "Music", color: "#FFB703",
    credit: { text: "Instrument sounds made from the FluidR3 GM soundfont by Frank Wen, via gleitz/midi-js-soundfonts (CC BY 3.0); notes combined into short clips", url: "https://github.com/gleitz/midi-js-soundfonts" },
    cards: [
      { text: "Piano", sound: "piano.mp3" },
      { text: "Harpsichord", sound: "harpsichord.mp3" },
      { text: "Church Organ", sound: "organ.mp3" },
      { text: "Accordion", sound: "accordion.mp3" },
      { text: "Harmonica", sound: "harmonica.mp3" },
      { text: "Acoustic Guitar", sound: "acousticguitar.mp3" },
      { text: "Electric Guitar", sound: "electricguitar.mp3" },
      { text: "Bass Guitar", sound: "bassguitar.mp3" },
      { text: "Violin", sound: "violin.mp3" },
      { text: "Cello", sound: "cello.mp3" },
      { text: "Harp", sound: "harp.mp3" },
      { text: "Timpani", sound: "timpani.mp3" },
      { text: "Trumpet", sound: "trumpet.mp3" },
      { text: "Trombone", sound: "trombone.mp3" },
      { text: "Tuba", sound: "tuba.mp3" },
      { text: "French Horn", sound: "frenchhorn.mp3" },
      { text: "Saxophone", sound: "saxophone.mp3" },
      { text: "Clarinet", sound: "clarinet.mp3" },
      { text: "Oboe", sound: "oboe.mp3" },
      { text: "Bassoon", sound: "bassoon.mp3" },
      { text: "Flute", sound: "flute.mp3" },
      { text: "Recorder", sound: "recorder.mp3" },
      { text: "Pan Flute", sound: "panflute.mp3" },
      { text: "Ocarina", sound: "ocarina.mp3" },
      { text: "Whistle", sound: "whistle.mp3" },
      { text: "Bagpipes", sound: "bagpipes.mp3" },
      { text: "Banjo", sound: "banjo.mp3" },
      { text: "Sitar", sound: "sitar.mp3" },
      { text: "Koto", sound: "koto.mp3" },
      { text: "Xylophone", sound: "xylophone.mp3" },
      { text: "Marimba", sound: "marimba.mp3" },
      { text: "Glockenspiel", sound: "glockenspiel.mp3" },
      { text: "Music Box", sound: "musicbox.mp3" },
      { text: "Steel Drums", sound: "steeldrums.mp3" },
      { text: "Kalimba", sound: "kalimba.mp3" },
      { text: "Church Bells", sound: "bells.mp3" },
      { text: "Choir", sound: "choir.mp3" },
      { text: "Taiko Drum", sound: "taiko.mp3" }
    ]
  }
};
