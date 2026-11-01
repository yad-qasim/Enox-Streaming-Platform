import { tmdb, TMDBCollection, TMDBCollectionPart, TMDBMovie, TMDBTV } from "@/lib/tmdb";

/**
 * Universes are resolved AUTOMATICALLY from TMDB - no hardcoded TMDB IDs.
 *
 * Each universe is a lightweight "seed": a name plus search queries.
 * - `collections` queries hit /search/collection - TMDB finds the right
 *   franchise collection and we pull every member film from it.
 * - `movies` queries hit /search/movie for standalone films not covered
 *   by a collection (e.g. Rogue One, The Batman).
 * - `tv` queries hit /search/tv for series in the same universe.
 *
 * Additionally, franchises are auto-discovered by scanning top/popular/
 * trending movies for `belongs_to_collection`, so anything we forgot
 * still shows up.
 */

export interface UniverseSeed {
  id: string;
  name: string;
  description: string;
  collectionQueries?: string[];
  movieQueries?: string[];
  tvQueries?: string[];
}

export interface UniverseMediaItem {
  id: number;
  mediaType: "movie" | "tv";
  title: string;
  posterPath: string | null;
  backdropPath: string | null;
  releaseDate: string | null;
  voteAverage: number;
  overview?: string;
  runtime?: number;
  episodeCount?: number;
  seasonCount?: number;
}

export interface ResolvedUniverse {
  id: string;
  name: string;
  description: string;
  posterPath: string | null;
  backdropPath: string | null;
  media: UniverseMediaItem[];
}

export interface UniverseCardData {
  id: string;
  name: string;
  description: string;
  posterPath: string | null;
  backdropPath: string | null;
  itemCount: number;
  kind: "seed" | "collection";
}

// ---------------------------------------------------------------------------
// Franchise seeds - name-based, resolved against TMDB at runtime
// ---------------------------------------------------------------------------

export const universeSeeds: UniverseSeed[] = [
  {
    id: "marvel",
    name: "Marvel Cinematic Universe",
    description: "The MCU - Earth's Mightiest Heroes across films and Disney+ series.",
    collectionQueries: ["Avengers", "Iron Man", "Thor", "Captain America", "Guardians of the Galaxy", "Ant-Man", "Black Panther", "Doctor Strange"],
    movieQueries: ["The Incredible Hulk", "Black Widow", "Shang-Chi and the Legend of the Ten Rings", "Eternals", "Captain America: Brave New World", "Thunderbolts*", "The Fantastic Four: First Steps"],
    tvQueries: ["WandaVision", "Loki", "The Falcon and the Winter Soldier", "Hawkeye", "Moon Knight", "Ms. Marvel", "She-Hulk: Attorney at Law", "Secret Invasion", "Echo", "Agatha All Along", "Daredevil: Born Again", "Ironheart", "What If...?", "Agents of S.H.I.E.L.D.", "Daredevil", "Jessica Jones", "Luke Cage", "Iron Fist", "The Defenders", "The Punisher"],
  },
  {
    id: "dc",
    name: "DC Universe",
    description: "DC's films and series - Superman, Batman, Wonder Woman, the Arrowverse and beyond.",
    collectionQueries: ["The Dark Knight", "Wonder Woman", "Aquaman", "Shazam", "Suicide Squad", "The Batman"],
    movieQueries: ["Man of Steel", "Batman v Superman: Dawn of Justice", "Justice League", "Zack Snyder's Justice League", "Birds of Prey", "Wonder Woman 1984", "The Suicide Squad", "Black Adam", "The Flash", "Blue Beetle", "Aquaman and the Lost Kingdom", "Joker", "Joker: Folie à Deux", "Superman"],
    tvQueries: ["Peacemaker", "Arrow", "The Flash", "Supergirl", "DC's Legends of Tomorrow", "Batwoman", "Black Lightning", "Titans", "Doom Patrol", "Pennyworth", "The Penguin", "Creature Commandos", "Krypton"],
  },
  {
    id: "spider-man",
    name: "Spider-Man Universe",
    description: "Every wall-crawler - Tobey, Andrew, Tom, the Spider-Verse films and Sony's adjacent universe.",
    collectionQueries: ["Spider-Man", "Venom"],
    movieQueries: ["Morbius", "Madame Web", "Kraven the Hunter", "Spider-Man: Into the Spider-Verse", "Spider-Man: Across the Spider-Verse"],
  },
  {
    id: "star-wars",
    name: "Star Wars",
    description: "The Skywalker saga, anthology films, and the expanding galaxy of Disney+ series.",
    collectionQueries: ["Star Wars"],
    movieQueries: ["Rogue One: A Star Wars Story", "Solo: A Star Wars Story"],
    tvQueries: ["The Mandalorian", "The Book of Boba Fett", "Obi-Wan Kenobi", "Andor", "Ahsoka", "The Acolyte", "Skeleton Crew", "Star Wars: The Clone Wars", "Star Wars Rebels", "The Bad Batch", "Tales of the Jedi", "Star Wars: Visions"],
  },
  {
    id: "harry-potter",
    name: "Wizarding World",
    description: "Harry Potter, Fantastic Beasts, and the magical world of Hogwarts.",
    collectionQueries: ["Harry Potter", "Fantastic Beasts"],
  },
  {
    id: "middle-earth",
    name: "Middle-earth",
    description: "Tolkien's world - The Hobbit, The Lord of the Rings, and The Rings of Power.",
    collectionQueries: ["The Lord of the Rings", "The Hobbit"],
    tvQueries: ["The Lord of the Rings: The Rings of Power"],
  },
  {
    id: "star-trek",
    name: "Star Trek",
    description: "Decades of exploration across the final frontier - films and series from every era.",
    collectionQueries: ["Star Trek: The Original Series", "Star Trek: The Next Generation", "Star Trek: Alternate Reality"],
    movieQueries: ["Star Trek: Section 31"],
    tvQueries: ["Star Trek: The Original Series", "Star Trek: The Next Generation", "Star Trek: Deep Space Nine", "Star Trek: Voyager", "Star Trek: Enterprise", "Star Trek: Discovery", "Star Trek: Picard", "Star Trek: Lower Decks", "Star Trek: Strange New Worlds", "Star Trek: Prodigy"],
  },
  {
    id: "westeros",
    name: "World of Westeros",
    description: "Game of Thrones, House of the Dragon, and the history of the Seven Kingdoms.",
    tvQueries: ["Game of Thrones", "House of the Dragon", "A Knight of the Seven Kingdoms"],
  },
  {
    id: "james-bond",
    name: "James Bond",
    description: "25 films, six Bonds - the longest-running spy franchise in cinema.",
    collectionQueries: ["James Bond"],
  },
  {
    id: "jurassic",
    name: "Jurassic Park",
    description: "Dinosaurs brought back to life, from Isla Nublar to the world itself.",
    collectionQueries: ["Jurassic Park"],
    tvQueries: ["Jurassic World Camp Cretaceous", "Jurassic World: Chaos Theory"],
  },
  {
    id: "fast-furious",
    name: "Fast & Furious",
    description: "Street racing turned globe-trotting heist saga - family included.",
    collectionQueries: ["The Fast and the Furious"],
    tvQueries: ["Fast & Furious Spy Racers"],
  },
  {
    id: "pirates",
    name: "Pirates of the Caribbean",
    description: "Captain Jack Sparrow's supernatural adventures on the high seas.",
    collectionQueries: ["Pirates of the Caribbean"],
  },
  {
    id: "indiana-jones",
    name: "Indiana Jones",
    description: "The whip-cracking archaeologist's adventures in pursuit of ancient treasures.",
    collectionQueries: ["Indiana Jones"],
    tvQueries: ["The Young Indiana Jones Chronicles"],
  },
  {
    id: "alien",
    name: "Alien",
    description: "The xenomorph saga - in space, no one can hear you scream.",
    collectionQueries: ["Alien"],
    tvQueries: ["Alien: Earth"],
  },
  {
    id: "predator",
    name: "Predator",
    description: "The ultimate hunter stalks prey across jungles, cities, and centuries.",
    collectionQueries: ["Predator", "Alien vs. Predator"],
    movieQueries: ["Prey", "Predator: Killer of Killers", "Predator: Badlands"],
  },
  {
    id: "terminator",
    name: "Terminator",
    description: "Skynet, Judgment Day, and the machines sent back through time.",
    collectionQueries: ["Terminator"],
    tvQueries: ["Terminator Zero", "Terminator: The Sarah Connor Chronicles"],
  },
  {
    id: "matrix",
    name: "The Matrix",
    description: "Reality is a simulation - the Wachowskis' sci-fi landmark.",
    collectionQueries: ["The Matrix"],
    movieQueries: ["The Animatrix"],
  },
  {
    id: "transformers",
    name: "Transformers",
    description: "Autobots vs. Decepticons across live-action and animated films.",
    collectionQueries: ["Transformers"],
    movieQueries: ["Bumblebee", "Transformers One"],
  },
  {
    id: "mission-impossible",
    name: "Mission: Impossible",
    description: "Ethan Hunt's death-defying espionage - it only gets bigger.",
    collectionQueries: ["Mission: Impossible"],
  },
  {
    id: "john-wick",
    name: "John Wick",
    description: "The Baba Yaga's revenge saga, plus The Continental and Ballerina.",
    collectionQueries: ["John Wick"],
    movieQueries: ["Ballerina"],
    tvQueries: ["The Continental: From the World of John Wick"],
  },
  {
    id: "x-men",
    name: "X-Men",
    description: "Marvel's mutants - the X-Men, Wolverine, and Deadpool timelines.",
    collectionQueries: ["X-Men", "Wolverine", "Deadpool"],
    movieQueries: ["The New Mutants"],
    tvQueries: ["X-Men '97", "Legion", "The Gifted"],
  },
  {
    id: "monsterverse",
    name: "MonsterVerse",
    description: "Godzilla, Kong, and the Titans who rule the Earth.",
    movieQueries: ["Godzilla", "Kong: Skull Island", "Godzilla: King of the Monsters", "Godzilla vs. Kong", "Godzilla x Kong: The New Empire"],
    tvQueries: ["Monarch: Legacy of Monsters"],
  },
  {
    id: "avatar",
    name: "Avatar",
    description: "James Cameron's Pandora - the Na'vi saga.",
    collectionQueries: ["Avatar"],
  },
  {
    id: "hunger-games",
    name: "The Hunger Games",
    description: "Katniss Everdeen and the dystopian world of Panem.",
    collectionQueries: ["The Hunger Games"],
  },
  {
    id: "twilight",
    name: "The Twilight Saga",
    description: "Vampires, werewolves, and the love story that defined a generation.",
    collectionQueries: ["Twilight"],
  },
  {
    id: "divergent",
    name: "Divergent",
    description: "Tris Prior and the faction-divided dystopia of future Chicago.",
    collectionQueries: ["Divergent"],
  },
  {
    id: "maze-runner",
    name: "Maze Runner",
    description: "The Gladers' escape from WCKD's deadly mazes.",
    collectionQueries: ["Maze Runner"],
  },
  {
    id: "dune",
    name: "Dune",
    description: "Frank Herbert's epic of Arrakis, sandworms, and the spice melange.",
    collectionQueries: ["Dune"],
    tvQueries: ["Dune: Prophecy"],
  },
  {
    id: "godfather",
    name: "The Godfather",
    description: "The Corleone crime family saga - an offer you can't refuse.",
    collectionQueries: ["The Godfather"],
    tvQueries: ["The Offer"],
  },
  {
    id: "rocky",
    name: "Rocky & Creed",
    description: "The Italian Stallion and his legacy through Adonis Creed.",
    collectionQueries: ["Rocky", "Creed"],
  },
  {
    id: "bourne",
    name: "Jason Bourne",
    description: "The amnesiac assassin unraveling Treadstone's secrets.",
    collectionQueries: ["Bourne"],
    tvQueries: ["Treadstone"],
  },
  {
    id: "oceans",
    name: "Ocean's",
    description: "Danny Ocean's crew and the art of the heist.",
    collectionQueries: ["Ocean's"],
  },
  {
    id: "expendables",
    name: "The Expendables",
    description: "Every action legend in one mercenary team.",
    collectionQueries: ["The Expendables"],
  },
  {
    id: "back-to-the-future",
    name: "Back to the Future",
    description: "Marty McFly, Doc Brown, and the DeLorean time machine.",
    collectionQueries: ["Back to the Future"],
  },
  {
    id: "ghostbusters",
    name: "Ghostbusters",
    description: "Who you gonna call? Paranormal eliminators across generations.",
    collectionQueries: ["Ghostbusters"],
    tvQueries: ["The Real Ghostbusters"],
  },
  {
    id: "die-hard",
    name: "Die Hard",
    description: "John McClane - the wrong guy in the wrong place at the wrong time.",
    collectionQueries: ["Die Hard"],
  },
  {
    id: "mad-max",
    name: "Mad Max",
    description: "The wasteland saga of Max Rockatansky and Furiosa.",
    collectionQueries: ["Mad Max"],
  },
  {
    id: "men-in-black",
    name: "Men in Black",
    description: "The secret agency policing Earth's alien population.",
    collectionQueries: ["Men in Black"],
  },
  {
    id: "planet-of-apes",
    name: "Planet of the Apes",
    description: "A world where apes rule - the classic and reboot sagas.",
    collectionQueries: ["Planet of the Apes"],
    movieQueries: ["Kingdom of the Planet of the Apes"],
  },
  {
    id: "lethal-weapon",
    name: "Lethal Weapon",
    description: "Riggs and Murtaugh - LAPD's most explosive partnership.",
    collectionQueries: ["Lethal Weapon"],
    tvQueries: ["Lethal Weapon"],
  },
  {
    id: "rush-hour",
    name: "Rush Hour",
    description: "Detectives Lee and Carter - East meets West police action-comedy.",
    collectionQueries: ["Rush Hour"],
  },
  {
    id: "bad-boys",
    name: "Bad Boys",
    description: "Miami detectives Mike Lowrey and Marcus Burnett ride together.",
    collectionQueries: ["Bad Boys"],
    tvQueries: ["L.A.'s Finest"],
  },
  {
    id: "now-you-see-me",
    name: "Now You See Me",
    description: "The Four Horsemen - magic as the ultimate heist.",
    collectionQueries: ["Now You See Me"],
  },
  {
    id: "kingsman",
    name: "Kingsman",
    description: "Manners maketh man - the Savile Row spy agency.",
    collectionQueries: ["Kingsman"],
  },
  {
    id: "knives-out",
    name: "Knives Out",
    description: "Benoit Blanc's stylish murder mysteries.",
    collectionQueries: ["Knives Out"],
  },
  {
    id: "karate-kid",
    name: "The Karate Kid / Cobra Kai",
    description: "Wax on, wax off - from Daniel LaRusso to Cobra Kai.",
    collectionQueries: ["The Karate Kid"],
    movieQueries: ["The Karate Kid", "Karate Kid: Legends"],
    tvQueries: ["Cobra Kai"],
  },
  {
    id: "narnia",
    name: "The Chronicles of Narnia",
    description: "Through the wardrobe - C.S. Lewis's magical world.",
    collectionQueries: ["Narnia"],
  },
  {
    id: "mummy",
    name: "The Mummy",
    description: "Ancient Egyptian curses and Brendan Fraser's adventure trilogy.",
    collectionQueries: ["The Mummy", "The Scorpion King"],
  },
  {
    id: "tomb-raider",
    name: "Tomb Raider",
    description: "Lara Croft - the world's most famous archaeologist-adventurer.",
    collectionQueries: ["Tomb Raider"],
    tvQueries: ["Tomb Raider: The Legend of Lara Croft"],
  },
  {
    id: "resident-evil",
    name: "Resident Evil",
    description: "The T-virus saga based on the survival horror games.",
    collectionQueries: ["Resident Evil"],
    movieQueries: ["Resident Evil: Welcome to Raccoon City"],
    tvQueries: ["Resident Evil"],
  },
  {
    id: "saw",
    name: "Saw",
    description: "Jigsaw's deadly games - I want to play a game.",
    collectionQueries: ["Saw"],
  },
  {
    id: "conjuring",
    name: "The Conjuring Universe",
    description: "The Warrens' case files - Conjuring, Annabelle, The Nun and more.",
    collectionQueries: ["The Conjuring", "Annabelle", "The Nun"],
  },
  {
    id: "insidious",
    name: "Insidious",
    description: "Astral projection and the Further - James Wan's horror saga.",
    collectionQueries: ["Insidious"],
  },
  {
    id: "paranormal-activity",
    name: "Paranormal Activity",
    description: "Found-footage terror and the demon that follows Katie.",
    collectionQueries: ["Paranormal Activity"],
  },
  {
    id: "scream",
    name: "Scream",
    description: "Ghostface terrorizes Woodsboro across generations.",
    collectionQueries: ["Scream"],
    tvQueries: ["Scream"],
  },
  {
    id: "halloween",
    name: "Halloween",
    description: "Michael Myers - the shape of horror since 1978.",
    collectionQueries: ["Halloween"],
  },
  {
    id: "nightmare-elm-street",
    name: "A Nightmare on Elm Street",
    description: "Freddy Krueger haunts the dreams of Elm Street's children.",
    collectionQueries: ["A Nightmare on Elm Street"],
  },
  {
    id: "friday-13th",
    name: "Friday the 13th",
    description: "Jason Voorhees and the curse of Camp Crystal Lake.",
    collectionQueries: ["Friday the 13th"],
  },
  {
    id: "it-stephen-king",
    name: "It",
    description: "Pennywise the Dancing Clown and the Losers' Club of Derry.",
    collectionQueries: ["It"],
    tvQueries: ["It: Welcome to Derry"],
  },
  {
    id: "final-destination",
    name: "Final Destination",
    description: "Death's design - you can't cheat fate.",
    collectionQueries: ["Final Destination"],
  },
  {
    id: "purge",
    name: "The Purge",
    description: "One night a year, all crime is legal.",
    collectionQueries: ["The Purge"],
    tvQueries: ["The Purge"],
  },
  {
    id: "jaws",
    name: "Jaws",
    description: "You're gonna need a bigger boat - Spielberg's shark classic and sequels.",
    collectionQueries: ["Jaws"],
  },
  {
    id: "toy-story",
    name: "Toy Story",
    description: "Woody, Buzz, and the toys that come alive when we're not looking.",
    collectionQueries: ["Toy Story"],
    tvQueries: ["Forky Asks a Question"],
  },
  {
    id: "cars",
    name: "Cars",
    description: "Lightning McQueen and the world of anthropomorphic automobiles.",
    collectionQueries: ["Cars", "Planes"],
    tvQueries: ["Cars on the Road"],
  },
  {
    id: "incredibles",
    name: "The Incredibles",
    description: "Pixar's superhero family - the Parrs save the day.",
    collectionQueries: ["The Incredibles"],
  },
  {
    id: "finding-nemo",
    name: "Finding Nemo",
    description: "Just keep swimming - Marlin, Dory, and the Great Barrier Reef.",
    collectionQueries: ["Finding Nemo"],
  },
  {
    id: "monsters-inc",
    name: "Monsters, Inc.",
    description: "Mike, Sulley, and the screams (and laughs) of Monstropolis.",
    collectionQueries: ["Monsters, Inc."],
    tvQueries: ["Monsters at Work"],
  },
  {
    id: "inside-out",
    name: "Inside Out",
    description: "The emotions inside Riley's mind - Joy, Sadness, Anxiety and more.",
    collectionQueries: ["Inside Out"],
  },
  {
    id: "shrek",
    name: "Shrek",
    description: "The ogre of Far Far Away, plus Puss in Boots spin-offs.",
    collectionQueries: ["Shrek", "Puss in Boots"],
  },
  {
    id: "despicable-me",
    name: "Despicable Me",
    description: "Gru, his family, and an army of Minions.",
    collectionQueries: ["Despicable Me", "Minions"],
  },
  {
    id: "kung-fu-panda",
    name: "Kung Fu Panda",
    description: "Po the Dragon Warrior - skadoosh.",
    collectionQueries: ["Kung Fu Panda"],
    tvQueries: ["Kung Fu Panda: The Dragon Knight", "Kung Fu Panda: The Paws of Destiny"],
  },
  {
    id: "how-to-train-dragon",
    name: "How to Train Your Dragon",
    description: "Hiccup and Toothless - DreamWorks' Viking dragon saga.",
    collectionQueries: ["How to Train Your Dragon"],
    tvQueries: ["DreamWorks Dragons"],
  },
  {
    id: "madagascar",
    name: "Madagascar",
    description: "Zoo animals loose in the wild - and the Penguins who steal every scene.",
    collectionQueries: ["Madagascar"],
    movieQueries: ["Penguins of Madagascar"],
    tvQueries: ["The Penguins of Madagascar"],
  },
  {
    id: "ice-age",
    name: "Ice Age",
    description: "Manny, Sid, Diego, and Scrat through the prehistoric era.",
    collectionQueries: ["Ice Age"],
    movieQueries: ["The Ice Age Adventures of Buck Wild"],
  },
  {
    id: "frozen",
    name: "Frozen",
    description: "Elsa and Anna of Arendelle - let it go.",
    collectionQueries: ["Frozen"],
    tvQueries: ["Olaf Presents"],
  },
  {
    id: "hotel-transylvania",
    name: "Hotel Transylvania",
    description: "Dracula's resort for monsters - and his very human son-in-law.",
    collectionQueries: ["Hotel Transylvania"],
  },
  {
    id: "sonic",
    name: "Sonic the Hedgehog",
    description: "Gotta go fast - the blue blur's live-action adventures.",
    collectionQueries: ["Sonic the Hedgehog"],
    tvQueries: ["Knuckles", "Sonic Prime"],
  },
  {
    id: "walking-dead",
    name: "The Walking Dead",
    description: "The zombie apocalypse saga - the flagship show and its spin-offs.",
    tvQueries: ["The Walking Dead", "Fear the Walking Dead", "The Walking Dead: World Beyond", "The Walking Dead: Dead City", "The Walking Dead: Daryl Dixon", "The Walking Dead: The Ones Who Live", "Tales of the Walking Dead"],
  },
  {
    id: "breaking-bad",
    name: "Breaking Bad Universe",
    description: "Walter White's empire, Saul Goodman's story, and El Camino.",
    tvQueries: ["Breaking Bad", "Better Call Saul"],
    movieQueries: ["El Camino: A Breaking Bad Movie"],
  },
  {
    id: "the-boys",
    name: "The Boys Universe",
    description: "Vought's supes and the vigilantes hunting them - including Gen V.",
    tvQueries: ["The Boys", "Gen V", "The Boys Presents: Diabolical"],
  },
  {
    id: "whoniverse",
    name: "Whoniverse",
    description: "Doctor Who and its spin-offs - the longest-running sci-fi universe.",
    tvQueries: ["Doctor Who", "Torchwood", "The Sarah Jane Adventures", "Class"],
  },
  {
    id: "stranger-things",
    name: "Stranger Things",
    description: "Hawkins, the Upside Down, and the kids who fought Vecna.",
    tvQueries: ["Stranger Things"],
  },
  {
    id: "witcher",
    name: "The Witcher",
    description: "Geralt of Rivia, Yennefer, and the Continent's monsters.",
    tvQueries: ["The Witcher", "The Witcher: Blood Origin"],
    movieQueries: ["The Witcher: Nightmare of the Wolf", "The Witcher: Sirens of the Deep"],
  },
  {
    id: "vikings",
    name: "Vikings",
    description: "Ragnar Lothbrok's saga and the Valhalla sequel series.",
    tvQueries: ["Vikings", "Vikings: Valhalla"],
  },
  {
    id: "dexter",
    name: "Dexter",
    description: "The Bay Harbor Butcher - Dexter Morgan's bloody saga.",
    tvQueries: ["Dexter", "Dexter: New Blood", "Dexter: Original Sin", "Dexter: Resurrection"],
  },
  {
    id: "supernatural",
    name: "Supernatural",
    description: "Sam and Dean Winchester - saving people, hunting things.",
    tvQueries: ["Supernatural", "The Winchesters"],
  },
  {
    id: "ncis",
    name: "NCIS Universe",
    description: "The naval crime franchise - NCIS and its many city spin-offs.",
    tvQueries: ["NCIS", "NCIS: Los Angeles", "NCIS: New Orleans", "NCIS: Hawaiʻi", "NCIS: Sydney", "NCIS: Origins", "NCIS: Tony & Ziva"],
  },
  {
    id: "csi",
    name: "CSI Universe",
    description: "Crime scene investigation across Las Vegas, Miami, and New York.",
    tvQueries: ["CSI: Crime Scene Investigation", "CSI: Miami", "CSI: NY", "CSI: Cyber", "CSI: Vegas"],
  },
  {
    id: "chicago",
    name: "One Chicago",
    description: "Dick Wolf's interconnected Chicago - Fire, P.D., and Med.",
    tvQueries: ["Chicago Fire", "Chicago P.D.", "Chicago Med", "Chicago Justice"],
  },
  {
    id: "law-order",
    name: "Law & Order Universe",
    description: "The legendary franchise - the original, SVU, Criminal Intent, Organized Crime.",
    tvQueries: ["Law & Order", "Law & Order: Special Victims Unit", "Law & Order: Criminal Intent", "Law & Order: Organized Crime", "Law & Order: Trial by Jury"],
  },
  {
    id: "yellowstone",
    name: "Yellowstone Universe",
    description: "The Dutton dynasty - Yellowstone, 1883, and 1923.",
    tvQueries: ["Yellowstone", "1883", "1923", "The Madison"],
  },
  {
    id: "power",
    name: "Power Universe",
    description: "50 Cent's crime saga - Power and its Book spin-offs.",
    tvQueries: ["Power", "Power Book II: Ghost", "Power Book III: Raising Kanan", "Power Book IV: Force"],
  },
  {
    id: "greys-anatomy",
    name: "Grey's Anatomy Universe",
    description: "Seattle's hospitals - Grey's Anatomy, Private Practice, Station 19.",
    tvQueries: ["Grey's Anatomy", "Private Practice", "Station 19"],
  },
  {
    id: "vampire-diaries",
    name: "The Vampire Diaries Universe",
    description: "Mystic Falls and New Orleans - vampires, originals, and legacies.",
    tvQueries: ["The Vampire Diaries", "The Originals", "Legacies"],
  },
  {
    id: "big-bang",
    name: "The Big Bang Universe",
    description: "Bazinga - The Big Bang Theory and Young Sheldon.",
    tvQueries: ["The Big Bang Theory", "Young Sheldon", "Georgie & Mandy's First Marriage"],
  },
  {
    id: "blade-runner",
    name: "Blade Runner",
    description: "Replicants, rain, and Ridley Scott's neon noir.",
    movieQueries: ["Blade Runner", "Blade Runner 2049"],
    tvQueries: ["Blade Runner 2099"],
  },
  {
    id: "da-vinci-code",
    name: "Robert Langdon",
    description: "Dan Brown's symbologist - The Da Vinci Code, Angels & Demons, Inferno.",
    movieQueries: ["The Da Vinci Code", "Angels & Demons", "Inferno"],
    tvQueries: ["The Lost Symbol"],
  },
  {
    id: "taken",
    name: "Taken",
    description: "Bryan Mills' particular set of skills.",
    collectionQueries: ["Taken"],
    tvQueries: ["Taken"],
  },
  {
    id: "fifty-shades",
    name: "Fifty Shades",
    description: "The Anastasia Steele and Christian Grey trilogy.",
    collectionQueries: ["Fifty Shades"],
  },
  {
    id: "after",
    name: "After",
    description: "The Tessa and Hardin romance saga.",
    collectionQueries: ["After"],
  },
];

export function getUniverseSeed(id: string): UniverseSeed | undefined {
  return universeSeeds.find((u) => u.id === id);
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

const CONCURRENCY = 8;

async function mapLimit<T, R>(items: T[], limit: number, fn: (item: T) => Promise<R>): Promise<R[]> {
  const results: R[] = new Array(items.length) as R[];
  let index = 0;
  const workers = Array.from({ length: Math.min(limit, items.length) }, async () => {
    while (index < items.length) {
      const i = index++;
      results[i] = await fn(items[i]);
    }
  });
  await Promise.all(workers);
  return results;
}

function stripCollectionSuffix(name: string): string {
  return name.replace(/\s+collection$/i, "").trim();
}

function partToMediaItem(part: TMDBCollectionPart): UniverseMediaItem {
  return {
    id: part.id,
    mediaType: "movie",
    title: part.title,
    posterPath: part.poster_path,
    backdropPath: part.backdrop_path,
    releaseDate: part.release_date,
    voteAverage: part.vote_average ?? 0,
    overview: part.overview,
  };
}

/** Pick the best-matching collection search result for a query */
async function findCollectionId(query: string): Promise<number | null> {
  try {
    const res = await tmdb.search.collections(query);
    if (!res.results.length) return null;
    const q = query.toLowerCase().replace(/[^a-z0-9 ]/g, "").trim();
    const qWords = q.split(/\s+/).filter(Boolean);
    const scored = res.results.map((c) => {
      const name = stripCollectionSuffix(c.name).toLowerCase().replace(/[^a-z0-9 ]/g, "").trim();
      let score = 0;
      if (name === q) score = 100;
      else if (name.includes(q) || q.includes(name)) score = 50;
      else {
        const nameWords = new Set(name.split(/\s+/));
        score = qWords.filter((w) => nameWords.has(w)).length * 10;
      }
      return { id: c.id, score };
    });
    scored.sort((a, b) => b.score - a.score);
    return scored[0].score > 0 ? scored[0].id : res.results[0].id;
  } catch {
    return null;
  }
}

/** Resolve all collection IDs for a seed (deduplicated) */
async function resolveSeedCollectionIds(seed: UniverseSeed): Promise<number[]> {
  const ids = new Set<number>();
  const resolved = await mapLimit(seed.collectionQueries ?? [], CONCURRENCY, findCollectionId);
  for (const id of resolved) if (id !== null) ids.add(id);
  return [...ids];
}

// ---------------------------------------------------------------------------
// Cards for the /universes index page
// ---------------------------------------------------------------------------

const MAX_DISCOVERY_COLLECTIONS = 30;

interface DiscoveredCollection {
  id: number;
  name: string;
  posterPath: string | null;
  backdropPath: string | null;
  hits: number;
}

/** Scan popular/top movies, read belongs_to_collection, rank by frequency */
async function discoverCollections(excludeIds: Set<number>): Promise<DiscoveredCollection[]> {
  const lists = await Promise.all([
    tmdb.movies.popular(1),
    tmdb.movies.popular(2),
    tmdb.movies.topRated(1),
    tmdb.trending.movies("week"),
  ]);

  const movieIds = new Set<number>();
  for (const list of lists) for (const m of list.results) movieIds.add(m.id);

  const details = await mapLimit([...movieIds], CONCURRENCY, async (id) => {
    try {
      return await tmdb.movies.details(id);
    } catch {
      return null;
    }
  });

  const map = new Map<number, DiscoveredCollection>();
  for (const movie of details) {
    const col = movie?.belongs_to_collection;
    if (!col || excludeIds.has(col.id)) continue;
    const existing = map.get(col.id);
    if (existing) {
      existing.hits += 1;
      if (!existing.posterPath && col.poster_path) existing.posterPath = col.poster_path;
      if (!existing.backdropPath && col.backdrop_path) existing.backdropPath = col.backdrop_path;
    } else {
      map.set(col.id, {
        id: col.id,
        name: col.name,
        posterPath: col.poster_path,
        backdropPath: col.backdrop_path,
        hits: 1,
      });
    }
  }

  return [...map.values()].sort((a, b) => b.hits - a.hits).slice(0, MAX_DISCOVERY_COLLECTIONS);
}

export async function resolveUniverseCards(): Promise<UniverseCardData[]> {
  // 1. Resolve seed collection IDs (name-based search)
  const seedCollectionIds = await Promise.all(universeSeeds.map(resolveSeedCollectionIds));
  const seedIdSet = new Set<number>();
  for (const ids of seedCollectionIds) for (const id of ids) seedIdSet.add(id);

  // 2. Fetch collection details for card art + counts
  const seedCards = await Promise.all(
    universeSeeds.map(async (seed, i): Promise<UniverseCardData> => {
      let posterPath: string | null = null;
      let backdropPath: string | null = null;
      let itemCount = (seed.movieQueries?.length ?? 0) + (seed.tvQueries?.length ?? 0);

      const details = await mapLimit(seedCollectionIds[i], CONCURRENCY, async (cid) => {
        try {
          return await tmdb.collections.details(cid);
        } catch {
          return null;
        }
      });

      for (const col of details) {
        if (!col) continue;
        itemCount += col.parts.length;
        if (!posterPath && col.poster_path) posterPath = col.poster_path;
        if (!backdropPath && col.backdrop_path) backdropPath = col.backdrop_path;
      }

      // Fallback art: grab poster/backdrop from the first tv/movie search hit
      if (!posterPath || !backdropPath) {
        try {
          if (seed.tvQueries?.length) {
            const res = await tmdb.search.tv(seed.tvQueries[0]);
            const hit = res.results[0];
            if (hit) {
              if (!posterPath && hit.poster_path) posterPath = hit.poster_path;
              if (!backdropPath && hit.backdrop_path) backdropPath = hit.backdrop_path;
            }
          }
        } catch {
          // keep
        }
        if ((!posterPath || !backdropPath) && seed.movieQueries?.length) {
          try {
            const res = await tmdb.search.movies(seed.movieQueries[0]);
            const hit = res.results[0];
            if (hit) {
              if (!posterPath && hit.poster_path) posterPath = hit.poster_path;
              if (!backdropPath && hit.backdrop_path) backdropPath = hit.backdrop_path;
            }
          } catch {
            // keep
          }
        }
      }

      return {
        id: seed.id,
        name: seed.name,
        description: seed.description,
        posterPath,
        backdropPath,
        itemCount,
        kind: "seed",
      };
    })
  );

  // 3. Auto-discover extra franchises not covered by seeds
  const discovered = await discoverCollections(seedIdSet);
  const discoveredCards = await mapLimit(discovered, CONCURRENCY, async (col): Promise<UniverseCardData> => {
    let itemCount = col.hits;
    let posterPath = col.posterPath;
    let backdropPath = col.backdropPath;
    let description = "";
    try {
      const details = await tmdb.collections.details(col.id);
      itemCount = details.parts.length;
      if (!posterPath && details.poster_path) posterPath = details.poster_path;
      if (!backdropPath && details.backdrop_path) backdropPath = details.backdrop_path;
      description = details.overview ?? "";
    } catch {
      // keep what we have
    }
    return {
      id: `col-${col.id}`,
      name: stripCollectionSuffix(col.name),
      description,
      posterPath,
      backdropPath,
      itemCount,
      kind: "collection",
    };
  });

  return [...seedCards, ...discoveredCards];
}

// ---------------------------------------------------------------------------
// Detail resolution for /universes/[id]
// ---------------------------------------------------------------------------

export async function resolveUniverse(id: string): Promise<ResolvedUniverse | null> {
  if (id.startsWith("col-")) {
    return resolveCollectionUniverse(id);
  }
  const seed = getUniverseSeed(id);
  if (seed) {
    return resolveSeedUniverse(seed);
  }
  return null;
}

async function resolveSeedUniverse(seed: UniverseSeed): Promise<ResolvedUniverse> {
  const mediaMap = new Map<string, UniverseMediaItem>();
  let posterPath: string | null = null;
  let backdropPath: string | null = null;

  const collectionIds = await resolveSeedCollectionIds(seed);

  // Movies from collections
  const collections = await mapLimit(collectionIds, CONCURRENCY, async (cid) => {
    try {
      return await tmdb.collections.details(cid);
    } catch {
      return null;
    }
  });
  for (const col of collections) {
    if (!col) continue;
    if (!posterPath && col.poster_path) posterPath = col.poster_path;
    if (!backdropPath && col.backdrop_path) backdropPath = col.backdrop_path;
    for (const part of col.parts) {
      mediaMap.set(`movie-${part.id}`, partToMediaItem(part));
    }
  }

  // Standalone movie queries -> take top search result, then fetch details
  const movieIds = await mapLimit(seed.movieQueries ?? [], CONCURRENCY, async (q) => {
    try {
      const res = await tmdb.search.movies(q);
      return res.results[0]?.id ?? null;
    } catch {
      return null;
    }
  });
  await mapLimit(movieIds.filter((x): x is number => x !== null), CONCURRENCY, async (mid) => {
    if (mediaMap.has(`movie-${mid}`)) return;
    try {
      const m: TMDBMovie = await tmdb.movies.details(mid);
      mediaMap.set(`movie-${m.id}`, {
        id: m.id,
        mediaType: "movie",
        title: m.title,
        posterPath: m.poster_path,
        backdropPath: m.backdrop_path,
        releaseDate: m.release_date,
        voteAverage: m.vote_average,
        overview: m.overview,
        runtime: m.runtime,
      });
      if (!posterPath && m.poster_path) posterPath = m.poster_path;
      if (!backdropPath && m.backdrop_path) backdropPath = m.backdrop_path;
    } catch {
      // skip
    }
  });

  // TV queries -> top search result, then fetch details
  const tvIds = await mapLimit(seed.tvQueries ?? [], CONCURRENCY, async (q) => {
    try {
      const res = await tmdb.search.tv(q);
      return res.results[0]?.id ?? null;
    } catch {
      return null;
    }
  });
  await mapLimit(tvIds.filter((x): x is number => x !== null), CONCURRENCY, async (tid) => {
    if (mediaMap.has(`tv-${tid}`)) return;
    try {
      const t: TMDBTV = await tmdb.tv.details(tid);
      mediaMap.set(`tv-${t.id}`, {
        id: t.id,
        mediaType: "tv",
        title: t.name,
        posterPath: t.poster_path,
        backdropPath: t.backdrop_path,
        releaseDate: t.first_air_date,
        voteAverage: t.vote_average,
        overview: t.overview,
        episodeCount: t.number_of_episodes,
        seasonCount: t.number_of_seasons,
      });
      if (!posterPath && t.poster_path) posterPath = t.poster_path;
      if (!backdropPath && t.backdrop_path) backdropPath = t.backdrop_path;
    } catch {
      // skip
    }
  });

  const media = [...mediaMap.values()].sort((a, b) => {
    const da = a.releaseDate ? new Date(a.releaseDate).getTime() : Infinity;
    const db = b.releaseDate ? new Date(b.releaseDate).getTime() : Infinity;
    return da - db;
  });

  return {
    id: seed.id,
    name: seed.name,
    description: seed.description,
    posterPath: posterPath ?? media.find((m) => m.posterPath)?.posterPath ?? null,
    backdropPath: backdropPath ?? media.find((m) => m.backdropPath)?.backdropPath ?? null,
    media,
  };
}

async function resolveCollectionUniverse(id: string): Promise<ResolvedUniverse | null> {
  const collectionId = Number(id.slice(4));
  if (!Number.isFinite(collectionId)) return null;

  let col: TMDBCollection;
  try {
    col = await tmdb.collections.details(collectionId);
  } catch {
    return null;
  }

  const media = col.parts
    .map(partToMediaItem)
    .sort((a, b) => {
      const da = a.releaseDate ? new Date(a.releaseDate).getTime() : Infinity;
      const db = b.releaseDate ? new Date(b.releaseDate).getTime() : Infinity;
      return da - db;
    });

  await mapLimit(media, CONCURRENCY, async (item) => {
    try {
      const m = await tmdb.movies.details(item.id);
      item.runtime = m.runtime;
    } catch {
      // skip
    }
  });

  return {
    id,
    name: stripCollectionSuffix(col.name),
    description: col.overview,
    posterPath: col.poster_path ?? media.find((m) => m.posterPath)?.posterPath ?? null,
    backdropPath: col.backdrop_path ?? media.find((m) => m.backdropPath)?.backdropPath ?? null,
    media,
  };
}
