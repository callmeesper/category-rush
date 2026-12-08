/* Category Rush - content. Every item belongs to exactly one category. */
window.CATEGORIES = [
  { id: 'fruit', name: 'Fruits', emoji: '🍎', hue: 355, items: [
    ['🍎','Apple'],['🍌','Banana'],['🍇','Grapes'],['🍊','Orange'],['🍓','Strawberry'],['🍉','Watermelon'],
    ['🍍','Pineapple'],['🍒','Cherry'],['🍑','Peach'],['🍐','Pear'],['🍋','Lemon'],['🥭','Mango'],
    ['🥝','Kiwi'],['🥥','Coconut'],['🍈','Melon'] ] },
  { id: 'veg', name: 'Vegetables', emoji: '🥕', hue: 125, items: [
    ['🥕','Carrot'],['🥦','Broccoli'],['🌽','Corn'],['🥔','Potato'],['🍆','Eggplant'],['🥬','Lettuce'],['🍠','Sweet Potato'],['🌶️','Hot Pepper'] ] },
  { id: 'land', name: 'Land Animals', emoji: '🐘', hue: 25, items: [
    ['🐘','Elephant'],['🦁','Lion'],['🐯','Tiger'],['🐒','Monkey'],['🦒','Giraffe'],['🦓','Zebra'],
    ['🐄','Cow'],['🐖','Pig'],['🐎','Horse'],['🐕','Dog'],['🐈','Cat'],['🐇','Rabbit'],['🐻','Bear'],
    ['🦘','Kangaroo'],['🦊','Fox'],['🐺','Wolf'],['🦌','Deer'],['🐑','Sheep'],['🐪','Camel'],['🐼','Panda'] ] },
  { id: 'sea', name: 'Sea Life', emoji: '🐠', hue: 215, items: [
    ['🐬','Dolphin'],['🐳','Whale'],['🦈','Shark'],['🐙','Octopus'],['🦀','Crab'],['🦞','Lobster'],
    ['🦐','Shrimp'],['🦑','Squid'],['🐟','Fish'],['🐠','Tropical Fish'],['🐡','Pufferfish'] ] },
  { id: 'bird', name: 'Birds', emoji: '🦅', hue: 175, items: [
    ['🦅','Eagle'],['🦉','Owl'],['🦆','Duck'],['🐧','Penguin'],['🦜','Parrot'],['🦩','Flamingo'],
    ['🦢','Swan'],['🦚','Peacock'],['🐔','Chicken'],['🦃','Turkey'],['🕊️','Dove'] ] },
  { id: 'bug', name: 'Bugs', emoji: '🐞', hue: 95, items: [
    ['🐜','Ant'],['🐝','Bee'],['🦋','Butterfly'],['🐞','Ladybug'],['🕷️','Spider'],['🐌','Snail'],
    ['🦗','Cricket'],['🦟','Mosquito'],['🦂','Scorpion'],['🐛','Caterpillar'] ] },
  { id: 'sport', name: 'Sports', emoji: '⚽', hue: 8, items: [
    ['⚽','Soccer'],['🏀','Basketball'],['🏈','Football'],['⚾','Baseball'],['🎾','Tennis'],['🏐','Volleyball'],
    ['🏉','Rugby'],['⛳','Golf'],['🎳','Bowling'],['🏓','Ping Pong'],['🏸','Badminton'],['🏒','Hockey'],
    ['🥊','Boxing'],['⛷️','Skiing'],['🏄','Surfing'],['🏊','Swimming'],['🏹','Archery'] ] },
  { id: 'vehicle', name: 'Vehicles', emoji: '🚗', hue: 240, items: [
    ['🚗','Car'],['🚌','Bus'],['🚆','Train'],['✈️','Airplane'],['🚁','Helicopter'],['🚲','Bicycle'],
    ['🏍️','Motorcycle'],['🚚','Truck'],['🚜','Tractor'],['🚑','Ambulance'],['🚒','Fire Truck'],['🚕','Taxi'],
    ['🚢','Ship'],['⛵','Sailboat'],['🛴','Scooter'],['🚓','Police Car'] ] },
  { id: 'clothes', name: 'Clothes', emoji: '👕', hue: 295, items: [
    ['👕','T-Shirt'],['👖','Jeans'],['👗','Dress'],['🎩','Top Hat'],['🧢','Cap'],['🧣','Scarf'],
    ['🧤','Gloves'],['🧥','Coat'],['🧦','Socks'],['👟','Sneaker'],['🥾','Boot'],['👡','Sandal'],
    ['👠','High Heel'],['👘','Kimono'] ] },
  { id: 'dessert', name: 'Desserts', emoji: '🍰', hue: 330, items: [
    ['🍰','Cake'],['🧁','Cupcake'],['🍦','Ice Cream'],['🍩','Donut'],['🍪','Cookie'],['🍫','Chocolate Bar'],
    ['🍬','Candy'],['🍭','Lollipop'],['🥧','Pie'],['🍮','Pudding'],['🍧','Shaved Ice'] ] },
  { id: 'meal', name: 'Meals & Snacks', emoji: '🍔', hue: 42, items: [
    ['🍔','Burger'],['🍕','Pizza'],['🍟','Fries'],['🌭','Hot Dog'],['🌮','Taco'],['🌯','Burrito'],
    ['🥪','Sandwich'],['🍿','Popcorn'],['🥨','Pretzel'],['🍝','Spaghetti'],['🍜','Ramen'],['🍣','Sushi'],
    ['🥟','Dumpling'] ] },
  { id: 'tool', name: 'Tools', emoji: '🔧', hue: 62, items: [
    ['🔨','Hammer'],['🔧','Wrench'],['🗜️','Clamp'],['🔩','Nut & Bolt'],['⛏️','Pickaxe'],['🧰','Toolbox'],
    ['✂️','Scissors'],['📏','Ruler'] ] },
  { id: 'tech', name: 'Electronics', emoji: '📱', hue: 268, items: [
    ['📱','Phone'],['💻','Laptop'],['📺','Television'],['📷','Camera'],['🎧','Headphones'],['📻','Radio'],
    ['🎮','Game Controller'],['⌨️','Keyboard'],['🖱️','Computer Mouse'],['🖨️','Printer'],['🔋','Battery'] ] },
  { id: 'house', name: 'Household', emoji: '🛋️', hue: 340, items: [
    ['🛋️','Couch'],['🛏️','Bed'],['🖼️','Picture Frame'],['🚪','Door'],['🚽','Toilet'],['🚿','Shower'],
    ['🛁','Bathtub'],['🕯️','Candle'],['🔑','Key'],['🧹','Broom'],['🧼','Soap'],['🧽','Sponge'] ] },
  { id: 'plant', name: 'Plants', emoji: '🌳', hue: 150, items: [
    ['🌳','Tree'],['🌴','Palm Tree'],['🌵','Cactus'],['🌹','Rose'],['🌻','Sunflower'],['🌷','Tulip'],
    ['🌸','Blossom'],['🍁','Maple Leaf'],['🍀','Clover'],['🌱','Seedling'],['🌺','Hibiscus'] ] },
  { id: 'building', name: 'Buildings', emoji: '🏰', hue: 312, items: [
    ['🏰','Castle'],['🏠','House'],['🏥','Hospital'],['🏫','School'],['🏦','Bank'],['⛪','Church'],
    ['🏭','Factory'],['🏟️','Stadium'],['🏨','Hotel'],['🏤','Post Office'],['⛺','Tent'] ] },
  { id: 'space', name: 'Space', emoji: '🌌', hue: 280, items: [
    ['☀️','Sun'],['🌙','Moon'],['⭐','Star'],['🌍','Earth'],['☄️','Comet'],['🌠','Shooting Star'],
    ['🛸','UFO'],['🛰️','Satellite'],['🔭','Telescope'],['🌌','Galaxy'],['🚀','Rocket'] ] },
  { id: 'weather', name: 'Weather', emoji: '⛈️', hue: 195, items: [
    ['☁️','Cloud'],['🌧️','Rain'],['🌨️','Snow'],['⛈️','Thunderstorm'],['🌪️','Tornado'],['🌈','Rainbow'],
    ['🌫️','Fog'],['💨','Wind'],['⚡','Lightning'] ] },
  { id: 'body', name: 'Body Parts', emoji: '🧠', hue: 182, items: [
    ['👁️','Eye'],['👂','Ear'],['👃','Nose'],['👄','Mouth'],['👅','Tongue'],['🧠','Brain'],
    ['🦴','Bone'],['🦷','Tooth'],['✋','Hand'],['🦶','Foot'],['🦵','Leg'],['💪','Muscle'] ] }
];
