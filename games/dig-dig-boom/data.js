/* Dig Dig BOOM!: the cards and every number of the rules. It started as the original game's script and is this game's own file now, so change it here. */
const DDB = {
  title: 'Dig Dig BOOM!',
  // The cards, imported once from the owner's "v2.7.1 Cards" tab and kept here: the game never reads the sheet while it runs (no network, no saved copy).
  // Columns: Name, Type, Number (the power a card needs: every Power card, and a few Single-Use cards), Deck (Starting / Booster), Count, Card Text, Can't Start ("Yes" = may not go in a Starter Kit; cantStart here).
  // To change a card, edit its line. Source: tools/cards-v271.psv, printed by tools/embed-cards.js.
  cards: [
    { id: "ON-01", name: "Pet", type: "Power", number: 9, deck: "Starting", count: 1, text: "Defeat the Monster. You take no {damage}." },
    { id: "TR-01", name: "Geode", type: "Treasure", number: null, deck: "Starting", count: 21, text: "1 {gem}" },
    { id: "MO-01", name: "Ember Imp", type: "Monster", number: null, deck: "Starting", count: 4, text: "{damage} 1 → 3 → 5 → 7. Loot: 1 {gem}" },
    { id: "MO-02", name: "Gloop", type: "Monster", number: null, deck: "Starting", count: 3, text: "{damage} 2 → 4 → 6. Loot: 1 {gem}" },
    { id: "MO-03", name: "Spore Cap", type: "Monster", number: null, deck: "Starting", count: 2, text: "{damage} 3 → 5. Loot: 1 {gem}" },
    { id: "ON-02", name: "Prickly Porcupine", type: "Power", number: 1, deck: "Booster", count: 1, text: "+1 {grit}. When dug, lose 1 {heart}, then +2 {grit}" },
    { id: "ON-03", name: "Unlucky Duck", type: "Power", number: 3, deck: "Booster", count: 1, text: "If no other card triggers, +1 {extraroll}" },
    { id: "ON-04", name: "Gritty Gecko", type: "Power", number: 2, deck: "Booster", count: 1, text: "+1 {grit}" },
    { id: "ON-05", name: "Nervous Mouse", type: "Power", number: 2, deck: "Booster", count: 1, text: "If you have 5 {heart} or less, +1 {extraroll}" },
    { id: "ON-06", name: "Nurse Newt", type: "Power", number: 4, deck: "Booster", count: 1, text: "+1 {heart}" },
    { id: "ON-07", name: "Snowball Beetle", type: "Power", number: 4, deck: "Booster", count: 1, text: "+2 {grit}, then move this card up 2 (max 10)" },
    { id: "ON-08", name: "Helper Hamster", type: "Power", number: 3, deck: "Booster", count: 1, text: "+1 {grit}. When dug, +2 {heart}" },
    { id: "ON-09", name: "Pill Bug", type: "Power", number: 3, deck: "Booster", count: 1, text: "Put 1 {damage} on the Monster" },
    { id: "ON-10", name: "Snack Raccoon", type: "Power", number: 9, deck: "Booster", count: 1, text: "+4 {heart}" },
    { id: "ON-11", name: "Grit Gopher", type: "Power", number: 4, deck: "Booster", count: 1, text: "+1 {grit}. When dug, +1 {grit}" },
    { id: "ON-12", name: "Conga Crab", type: "Power", number: 10, deck: "Booster", count: 1, text: "+3 {grit} for each other card that triggers" },
    { id: "ON-13", name: "Dart Frog", type: "Power", number: 6, deck: "Booster", count: 1, text: "Put 2 {damage} on the Monster" },
    { id: "ON-14", name: "Good Boy", type: "Power", number: 8, deck: "Booster", count: 1, text: "+1 {grit} and +1 {heart}" },
    { id: "ON-15", name: "Lucky Cricket", type: "Power", number: 6, deck: "Booster", count: 1, text: "If this Monster would make you BOOM, survive with 1 {heart}" },
    { id: "ON-16", name: "Venom Spider", type: "Power", number: 7, deck: "Booster", count: 1, text: "This Monster deals half {damage}, rounded down" },
    { id: "ON-17", name: "Do-Over Dodo", type: "Power", number: 7, deck: "Booster", count: 1, text: "+1 {extraroll}" },
    { id: "ON-18", name: "Energy Bat", type: "Power", number: 8, deck: "Booster", count: 1, text: "+1 {extraroll}. When dug, +1 {grit}" },
    { id: "ON-19", name: "Jolt Eel", type: "Power", number: 7, deck: "Booster", count: 1, text: "If you have 3 {heart} or less, +5 {heart}" },
    { id: "ON-20", name: "Moss Sloth", type: "Power", number: 8, deck: "Booster", count: 1, text: "+2 {heart}" },
    { id: "ON-21", name: "Tank Tortoise", type: "Power", number: 7, deck: "Booster", count: 1, text: "Put 3 {damage} on the Monster" },
    { id: "ON-22", name: "Falcon Finisher", type: "Power", number: 8, deck: "Booster", count: 1, text: "Roll again. If it's 6 or more, defeat this Monster" },
    { id: "ON-23", name: "Magpie", type: "Power", number: 8, deck: "Booster", count: 1, text: "Do the effect of the top Immediate card in your discard pile" },
    { id: "ON-24", name: "Muscle Mole", type: "Power", number: 6, deck: "Booster", count: 1, text: "+1 {grit}. When dug, +2 {grit}" },
    { id: "ON-25", name: "Busy Finch", type: "Power", number: 9, deck: "Booster", count: 1, text: "+1 {extraroll}. When dug, +1 {grit}" },
    { id: "ON-26", name: "Double-Take Owl", type: "Power", number: 9, deck: "Booster", count: 1, text: "+2 {extraroll}" },
    { id: "ON-27", name: "Picnic Ant", type: "Power", number: 9, deck: "Booster", count: 1, text: "Gain {heart} equal to half your power, rounded down" },
    { id: "ON-28", name: "Carrot Bunny", type: "Power", number: 10, deck: "Booster", count: 1, text: "+5 {heart}" },
    { id: "ON-29", name: "Hype Squirrel", type: "Power", number: 10, deck: "Booster", count: 1, text: "+4 {grit}" },
    { id: "ON-30", name: "Jackpot Ferret", type: "Power", number: 10, deck: "Booster", count: 1, text: "+1 {extraroll}, +1 {grit} and +2 {heart}" },
    { id: "ON-31", name: "Proud Lion", type: "Power", number: 10, deck: "Booster", count: 1, text: "+2 {extraroll}" },
    { id: "ON-32", name: "Sponge Slug", type: "Power", number: 10, deck: "Booster", count: 1, text: "Gain {heart} equal to this Monster's {damage}" },
    { id: "ON-33", name: "Adrenaline Pump", type: "Ongoing", number: null, deck: "Booster", count: 1, text: "Whenever you gain {heart}, +1 {grit}" },
    { id: "ON-34", name: "Applause Meter", type: "Ongoing", number: null, deck: "Booster", count: 1, text: "Whenever 3+ cards trigger on one roll, +2 {extraroll}" },
    { id: "ON-35", name: "Backfire", type: "Ongoing", number: null, deck: "Booster", count: 1, text: "If your power is 1, you may make it a 10" },
    { id: "ON-36", name: "Bounty Poster", type: "Ongoing", number: null, deck: "Booster", count: 1, text: "Monsters you defeat are worth 2 {gem}" },
    { id: "ON-37", name: "Bumper", type: "Ongoing", number: null, deck: "Booster", count: 1, text: "Whenever you dig a Monster with 3+ {damage}, put 1 {damage} on it" },
    { id: "ON-38", name: "Cloning Machine", type: "Ongoing", number: null, deck: "Booster", count: 1, text: "Place under one of your Power cards. That card triggers twice" },
    { id: "ON-39", name: "Confetti Cannon", type: "Ongoing", number: null, deck: "Booster", count: 1, text: "Whenever you dig an Immediate card, +2 {grit}" },
    { id: "ON-40", name: "Cowcatcher", type: "Ongoing", number: null, deck: "Booster", count: 1, text: "Your next Monster deals no {damage}, then discard this" },
    { id: "ON-41", name: "Crumple Zone", type: "Ongoing", number: null, deck: "Booster", count: 1, text: "Whenever you take 4+ {damage}, +2 {extraroll}" },
    { id: "ON-42", name: "Danger Siren", type: "Ongoing", number: null, deck: "Booster", count: 1, text: "When dug, +2 {grit}. Whenever you dig a Monster with 6+ {damage}, +1 {grit}" },
    { id: "ON-43", name: "Depth Gauge", type: "Ongoing", number: null, deck: "Booster", count: 1, text: "+1 to your rolls for every 3 Monsters you've survived this Dig, up to +3" },
    { id: "ON-44", name: "Dice Bag", type: "Ongoing", number: null, deck: "Booster", count: 1, text: "When dug, +1 {extraroll}. Whenever you gain {extraroll}, gain 1 more" },
    { id: "ON-45", name: "Disco Ball", type: "Ongoing", number: null, deck: "Booster", count: 1, text: "Whenever you dig an Immediate card, +2 {heart}" },
    { id: "ON-46", name: "Drone Booster", type: "Ongoing", number: null, deck: "Booster", count: 1, text: "The first {grit} you spend before each roll gives +2" },
    { id: "ON-47", name: "Dynamo", type: "Ongoing", number: null, deck: "Booster", count: 1, text: "At the start of each Dig, +2 {grit}" },
    { id: "ON-48", name: "Floor Jack", type: "Ongoing", number: null, deck: "Booster", count: 1, text: "If your power is less than 4, it becomes 4" },
    { id: "ON-49", name: "Flywheel", type: "Ongoing", number: null, deck: "Booster", count: 1, text: "+1 to your rolls for each Immediate card in your discard pile, up to +2" },
    { id: "ON-50", name: "Giant Slayer", type: "Ongoing", number: null, deck: "Booster", count: 1, text: "Before rolling against a Monster with 6+ {damage}, you may use this for +3. If you do, roll a die. On 5 or less, discard this" },
    { id: "ON-51", name: "Grit Caddy", type: "Ongoing", number: null, deck: "Booster", count: 1, text: "Whenever you spend 3+ {grit} on one roll, get 1 back" },
    { id: "ON-52", name: "Monster Jerky", type: "Ongoing", number: null, deck: "Booster", count: 1, text: "Whenever you defeat a Monster, +3 {heart}" },
    { id: "ON-53", name: "Monster Scope", type: "Ongoing", number: null, deck: "Booster", count: 1, text: "Before rolling against a Monster with 5+ {damage}, you may use this for +2. If you do, roll a die. On 5 or less, discard this" },
    { id: "ON-54", name: "Nurse Bot", type: "Ongoing", number: null, deck: "Booster", count: 1, text: "Whenever you gain {heart}, gain 2 more" },
    { id: "ON-55", name: "Panic Button", type: "Ongoing", number: null, deck: "Booster", count: 1, text: "The first time a roll would make you BOOM, take a free {extraroll}, then discard this" },
    { id: "ON-56", name: "Patch Kit", type: "Ongoing", number: null, deck: "Booster", count: 1, text: "Whenever you take {damage}, +1 {heart}" },
    { id: "ON-57", name: "Pep Horn", type: "Ongoing", number: null, deck: "Booster", count: 1, text: "Whenever you gain {grit}, gain 1 more" },
    { id: "ON-58", name: "Pet Whistle", type: "Ongoing", number: null, deck: "Booster", count: 1, text: "Your Pet triggers on 8 instead of 9" },
    { id: "ON-59", name: "Rage Valve", type: "Ongoing", number: null, deck: "Booster", count: 1, text: "Whenever you take 3+ {damage}, +2 {grit}" },
    { id: "ON-60", name: "Redline", type: "Ongoing", number: null, deck: "Booster", count: 1, text: "While you have 3 {heart} or less, +2 to your rolls" },
    { id: "ON-61", name: "Salvage Claw", type: "Ongoing", number: null, deck: "Booster", count: 1, text: "Whenever you defeat a Monster, +1 {grit} and +1 {heart}" },
    { id: "ON-62", name: "Second Spark", type: "Ongoing", number: null, deck: "Booster", count: 1, text: "If your power is 3 or less, take a free {extraroll}" },
    { id: "ON-63", name: "Stubborn Engine", type: "Ongoing", number: null, deck: "Booster", count: 1, text: "Whenever you take {damage}, +1 {grit}" },
    { id: "ON-64", name: "Thorned Gadget", type: "Ongoing", number: null, deck: "Booster", count: 1, text: "During a battle, you may lose 1 {heart} to take an {extraroll}" },
    { id: "ON-65", name: "Trophy Case", type: "Ongoing", number: null, deck: "Booster", count: 1, text: "When dug, +2 {grit}. Whenever you defeat a Monster, +1 {grit}" },
    { id: "ON-66", name: "Tune-Up", type: "Ongoing", number: null, deck: "Booster", count: 1, text: "+1 to your rolls" },
    { id: "ON-67", name: "Victory Bell", type: "Ongoing", number: null, deck: "Booster", count: 1, text: "Whenever you defeat a Monster, +1 {extraroll}" },
    { id: "ON-68", name: "Workbench", type: "Ongoing", number: null, deck: "Booster", count: 1, text: "Any time, trade 2 {grit} for 1 {extraroll}, or 1 {extraroll} for 1 {grit}" },
    { id: "ON-69", name: "Wrecking Ball", type: "Ongoing", number: null, deck: "Booster", count: 1, text: "Double your power against your first Monster each Dig" },
    { id: "CO-01", name: "Adrenaline Shot", type: "Consumable", number: null, deck: "Booster", count: 1, text: "If you have 1 {heart}, discard for +6 {heart}." },
    { id: "CO-02", name: "Average Potion", type: "Consumable", number: null, deck: "Booster", count: 1, text: "Before any roll, discard to just make it a 6." },
    { id: "CO-03", name: "Beating Heart", type: "Consumable", number: 5, deck: "Booster", count: 1, text: "If you would BOOM, discard to survive with 1 {heart}." },
    { id: "CO-04", name: "Big Swing", type: "Consumable", number: null, deck: "Booster", count: 1, text: "Before any roll, discard to double it." },
    { id: "CO-05", name: "Blast Plating", type: "Consumable", number: null, deck: "Booster", count: 1, text: "When a Monster would damage you, discard to put 4 {damage} on it." },
    { id: "CO-06", name: "Caffeine", type: "Consumable", number: null, deck: "Booster", count: 1, text: "When you dig a Monster with 7+ {damage}, you may discard for +4 {grit}." },
    { id: "CO-07", name: "Carrot Cake", type: "Consumable", number: null, deck: "Booster", count: 1, text: "When you defeat a Monster, discard for +5 {heart}." },
    { id: "CO-08", name: "Confidence Booster", type: "Consumable", number: null, deck: "Booster", count: 1, text: "Discard before rolling. If your Pet defeats the Monster, +2 {extraroll}." },
    { id: "CO-09", name: "Dire Potion", type: "Consumable", number: null, deck: "Booster", count: 1, text: "If your power is less than or equal to your {heart}, discard to roll again with +1." },
    { id: "CO-10", name: "Double Shot", type: "Consumable", number: null, deck: "Booster", count: 1, text: "Before any roll, discard to roll twice and add them together." },
    { id: "CO-11", name: "Duct Tape", type: "Consumable", number: null, deck: "Booster", count: 1, text: "Discard to take any Single-Use or Ongoing card from your discard pile, or for +2 {grit}." },
    { id: "CO-12", name: "Dumpster Dive", type: "Consumable", number: null, deck: "Booster", count: 1, text: "Discard for +1 {heart} for each Booster Card in your discard pile." },
    { id: "CO-13", name: "Energy Drink", type: "Consumable", number: null, deck: "Booster", count: 1, text: "When dug, +2 {grit}. When you dig a Monster with 7+ {damage}, discard for +1 {extraroll}." },
    { id: "CO-14", name: "Finisher", type: "Consumable", number: null, deck: "Booster", count: 1, text: "When your Pet doesn't defeat a Monster, you may roll once more. If that roll defeats it, discard this." },
    { id: "CO-15", name: "Fletching Tools", type: "Consumable", number: 7, deck: "Booster", count: 1, text: "When dug, +1 {grit}. When you take {damage}, discard for +2 {extraroll}." },
    { id: "CO-16", name: "Generator", type: "Consumable", number: null, deck: "Booster", count: 1, text: "Discard to gain any Single-Use card except Duct Tape from your discard pile, or for +2 {grit}." },
    { id: "CO-17", name: "Giant Juice", type: "Consumable", number: null, deck: "Booster", count: 1, text: "Before rolling against a Monster with 7+ {damage}, discard for +3." },
    { id: "CO-18", name: "Good Fortune", type: "Consumable", number: null, deck: "Booster", count: 1, text: "Discard to take up to 2 Immediate cards from your discard pile and shuffle them into your Mine." },
    { id: "CO-19", name: "Healing Potion", type: "Consumable", number: null, deck: "Booster", count: 1, text: "Discard for +4 {heart}." },
    { id: "CO-20", name: "Luck Potion", type: "Consumable", number: null, deck: "Booster", count: 1, text: "After you roll, discard. If your roll was 5+, set the die to any number. Otherwise, +1 {grit}." },
    { id: "CO-21", name: "Lucky Unlucky Coin", type: "Consumable", number: null, deck: "Booster", count: 1, text: "When you roll 1-2, discard for +2 {extraroll}." },
    { id: "CO-22", name: "Matter Inverter", type: "Consumable", number: null, deck: "Booster", count: 1, text: "Discard to set your {heart} to your power. If it was 1-4, +1 {heart}." },
    { id: "CO-23", name: "Momentum Tonic", type: "Consumable", number: null, deck: "Booster", count: 1, text: "Before any roll, discard for +1 for each Booster Card in your discard pile." },
    { id: "CO-24", name: "Mystery Snack", type: "Consumable", number: null, deck: "Booster", count: 1, text: "Discard for {heart} equal to half your power, rounded up." },
    { id: "CO-25", name: "Poison Dart", type: "Consumable", number: null, deck: "Booster", count: 1, text: "Discard to put 3 {damage} on a Monster." },
    { id: "CO-26", name: "Portable Scanner", type: "Consumable", number: null, deck: "Booster", count: 1, text: "Discard for +1 {grit} and Scan 5." },
    { id: "CO-27", name: "Rage Potion", type: "Consumable", number: 6, deck: "Booster", count: 1, text: "When you take {damage}, discard for +1 {extraroll} and +2 {grit}." },
    { id: "CO-28", name: "Recycling Bin", type: "Consumable", number: null, deck: "Booster", count: 1, text: "Discard for +1 {heart} for each Single-Use card in your discard pile, including this one." },
    { id: "CO-29", name: "Shoo Spray", type: "Consumable", number: null, deck: "Booster", count: 1, text: "When dug, +2 {grit}. When you dig a card, discard to put it on the bottom of your Mine instead of resolving it." },
    { id: "CO-30", name: "Steroids", type: "Consumable", number: 9, deck: "Booster", count: 1, text: "When dug, +1 {grit}. When you dig a Monster, you may discard for +2 {extraroll}." },
    { id: "CO-31", name: "Time Turner", type: "Consumable", number: null, deck: "Booster", count: 1, text: "Discard to move an Immediate card from your discard pile to the top of your Mine." },
    { id: "CO-32", name: "Unstable Explosive", type: "Consumable", number: null, deck: "Booster", count: 1, text: "If your power is 1-2, discard to make it a 10." },
    { id: "CO-33", name: "Vial of Poison", type: "Consumable", number: null, deck: "Booster", count: 1, text: "Discard to put {damage} on the Monster equal to half your power, rounded up." },
    { id: "CO-34", name: "Victory Snack", type: "Consumable", number: null, deck: "Booster", count: 1, text: "When your Pet defeats a Monster, discard for +2 {extraroll}." },
    { id: "IM-01", name: "All In", type: "Immediate", number: null, deck: "Booster", count: 1, text: "Set your {heart} to 2. Fill up your {extraroll}", cantStart: true },
    { id: "IM-02", name: "Boomerang", type: "Immediate", number: null, deck: "Booster", count: 1, text: "+2 {grit}. Slide this card back into the middle of your Mine" },
    { id: "IM-03", name: "Cave Scout", type: "Immediate", number: null, deck: "Booster", count: 1, text: "Keep digging until you dig a Monster. Put it back on top of your Mine, face up" },
    { id: "IM-04", name: "Crystal Ball", type: "Immediate", number: null, deck: "Booster", count: 1, text: "Look at the top 5 cards of your Mine. Play any Ongoing cards you see; put the rest back" },
    { id: "IM-05", name: "Echo", type: "Immediate", number: null, deck: "Booster", count: 1, text: "Do the effect of the top Immediate card in your discard pile" },
    { id: "IM-06", name: "Four-Leaf Clover", type: "Immediate", number: null, deck: "Booster", count: 1, text: "Don't roll for your next Monster. Your power is 10", cantStart: true },
    { id: "IM-07", name: "Fuzzy Radar", type: "Immediate", number: null, deck: "Booster", count: 1, text: "Look at the top 5 cards of your Mine. +2 {heart} per Monster, then shuffle them back on top" },
    { id: "IM-08", name: "Hot Spring", type: "Immediate", number: null, deck: "Booster", count: 1, text: "+2 {grit} and +3 {heart}", cantStart: true },
    { id: "IM-09", name: "Iron Vein", type: "Immediate", number: null, deck: "Booster", count: 1, text: "+4 {grit}", cantStart: true },
    { id: "IM-10", name: "Lucky Dice", type: "Immediate", number: null, deck: "Booster", count: 1, text: "+2 {extraroll}", cantStart: true },
    { id: "IM-11", name: "Lunchbox", type: "Immediate", number: null, deck: "Booster", count: 1, text: "+1 {grit}, +1 {extraroll} and +2 {heart}", cantStart: true },
    { id: "IM-12", name: "Med Kit", type: "Immediate", number: null, deck: "Booster", count: 1, text: "+5 {heart}" },
    { id: "IM-13", name: "Mystery Box A", type: "Immediate", number: null, deck: "Booster", count: 1, text: "+3 {heart}. When kept from a Booster Pack, also keep the top card of the Booster Deck" },
    { id: "IM-14", name: "Mystery Box B", type: "Immediate", number: null, deck: "Booster", count: 1, text: "+2 {grit}. When kept from a Booster Pack, also keep the top card of the Booster Deck" },
    { id: "IM-15", name: "Mystery Box C", type: "Immediate", number: null, deck: "Booster", count: 1, text: "+1 {extraroll}. When kept from a Booster Pack, also keep the top card of the Booster Deck" },
    { id: "IM-16", name: "Old Map", type: "Immediate", number: null, deck: "Booster", count: 1, text: "Look at the top card of your Mine. If it's a Monster, move it to the bottom" },
    { id: "IM-17", name: "Patch-Up", type: "Immediate", number: null, deck: "Booster", count: 1, text: "+2 {heart}. +4 {heart} for each Ongoing card you have" },
    { id: "IM-18", name: "Pet Treat", type: "Immediate", number: null, deck: "Booster", count: 1, text: "For your next Monster, your Pet triggers on 7 instead of 9" },
    { id: "IM-19", name: "Pocket Scanner", type: "Immediate", number: null, deck: "Booster", count: 1, text: "+2 {grit}. Look at the top 3 cards of your Mine" },
    { id: "IM-20", name: "Repair Kit", type: "Immediate", number: null, deck: "Booster", count: 1, text: "+1 {extraroll} for each Monster you've survived this Dig" },
    { id: "IM-21", name: "Reset Button", type: "Immediate", number: null, deck: "Booster", count: 1, text: "Set your {heart} to 8" },
    { id: "IM-22", name: "Rewind Tape", type: "Immediate", number: null, deck: "Booster", count: 1, text: "Put the top Immediate card of your discard pile on top of your Mine" },
    { id: "IM-23", name: "Risky Shortcut", type: "Immediate", number: null, deck: "Booster", count: 1, text: "Lose 1 {heart}. +2 {extraroll}" },
    { id: "IM-24", name: "Rockslide", type: "Immediate", number: null, deck: "Booster", count: 1, text: "+2 {grit}. Move the top card of your Mine to the bottom without looking" },
    { id: "IM-25", name: "Salvage Yard", type: "Immediate", number: null, deck: "Booster", count: 1, text: "Reveal cards from your Mine until you find an Ongoing card. Play it and shuffle the rest back" },
    { id: "IM-26", name: "Scrap Heap", type: "Immediate", number: null, deck: "Booster", count: 1, text: "+1 {heart} for each Immediate card in your discard pile, including this one" },
    { id: "IM-27", name: "Second Wind", type: "Immediate", number: null, deck: "Booster", count: 1, text: "+1 {heart} for each Monster you've survived this Dig" },
    { id: "IM-28", name: "Sneak Attack", type: "Immediate", number: null, deck: "Booster", count: 1, text: "Dig 2 cards. Defeat any Monster you dig", cantStart: true },
    { id: "IM-29", name: "Spare Parts", type: "Immediate", number: null, deck: "Booster", count: 2, text: "+1 {extraroll} and +1 {grit}" },
    { id: "IM-30", name: "Stink Bomb", type: "Immediate", number: null, deck: "Booster", count: 1, text: "Look at the top 3 cards of your Mine. Move any Monsters to the bottom" },
    { id: "IM-31", name: "Surprise Package", type: "Immediate", number: null, deck: "Booster", count: 1, text: "When kept from a Booster Pack, also keep the next Immediate card in the Booster Deck. Shuffle the top Immediate card of your discard pile back into your Mine" },
    { id: "IM-32", name: "Tool Shed", type: "Immediate", number: null, deck: "Booster", count: 1, text: "+1 {grit}. +2 {grit} for each Ongoing card you have" },
    { id: "IM-33", name: "Wishing Well", type: "Immediate", number: null, deck: "Booster", count: 1, text: "Shuffle the top 2 Immediate cards of your discard pile back into your Mine" },
    { id: "IM-34", name: "Wormhole", type: "Immediate", number: null, deck: "Booster", count: 1, text: "Reveal cards from your Mine until you find an Immediate card. Do it, then shuffle the rest back" },
    { id: "IM-35", name: "Wrench Rat", type: "Immediate", number: null, deck: "Booster", count: 1, text: "+2 to your next roll" },
    { id: "ON-70", name: "Junk Golem", type: "Power", number: 6, deck: "Booster", count: 1, text: "Put 1 {damage} on the Monster for each Single-Use card in your discard pile" },
    { id: "ON-71", name: "Scrap Dealer", type: "Ongoing", number: null, deck: "Booster", count: 1, text: "Any time, discard any of your Ongoing cards, including this one, for +3 {grit} each" },
    { id: "ON-72", name: "Last Stand", type: "Ongoing", number: null, deck: "Booster", count: 1, text: "Any time, discard any of your Ongoing cards, including this one, for +2 {extraroll} each" },
    { id: "ON-73", name: "Time Wizard", type: "Ongoing", number: null, deck: "Booster", count: 1, text: "When you dig an Immediate card, you may shuffle it back into your Mine instead. Any time, discard this for +2 {grit}" },
    { id: "ON-74", name: "Trash Compactor", type: "Ongoing", number: null, deck: "Booster", count: 1, text: "Any time, discard any of your unused Single-Use cards for +1 {heart} each" },
    { id: "ON-75", name: "Recycler", type: "Ongoing", number: null, deck: "Booster", count: 1, text: "Whenever you discard a Single-Use card, +1 {grit}" },
    { id: "CO-35", name: "Comeback Kit", type: "Consumable", number: null, deck: "Booster", count: 1, text: "Discard for +2 {heart}, then put this card on the bottom of your Mine" },
    { id: "ON-76", name: "Bargain Badger", type: "Ongoing", number: null, deck: "Booster", count: 1, text: "When dug, +1 {grit}. After you roll, 2 {grit} gives +1 to your power instead of 3" },
    { id: "ON-77", name: "Encore Parrot", type: "Ongoing", number: null, deck: "Booster", count: 1, text: "Once per battle, untap all your Power cards" },
    { id: "CO-36", name: "Refresh Elixir", type: "Consumable", number: null, deck: "Booster", count: 1, text: "Discard to untap all your Power cards and gain 1 {heart}" },
    { id: "ON-78", name: "Battery Beetle", type: "Ongoing", number: null, deck: "Booster", count: 1, text: "In a battle, tap any of your Power cards for +1 {grit} each" },
    { id: "ON-79", name: "Wake-Up Rooster", type: "Ongoing", number: null, deck: "Booster", count: 1, text: "Tap this card to untap 1 of your Power cards" },
  ],
  // Card types (v2.7 Rules, "Card types"): colour, icon, and a second cue (pattern) so no type depends on colour alone.
  // (Power green, Ongoing silver, Single-Use (Consumable) purple, Immediate yellow, Treasure (Geode) blue, Monster red. A card is one type only: a Power card is no Ongoing card (Patrick, December 31, 2026). What you rolled, with every bonus, is your power.)
  types: {
    Power:      { icon: 't-power',      color: '#35b06a', on: '#14110e', pattern: 'p-power',      role: 'Stays in play for the Dig. Use it when your power reaches its number' },
    Ongoing:    { icon: 't-ongoing',    color: '#c3cad3', on: '#14110e', pattern: 'p-ongoing',    role: 'Stays in play for the Dig and works by itself' },
    Consumable: { icon: 't-consumable', color: '#7a3fb8', on: '#ffffff', label: 'Single-Use', pattern: 'p-consumable', role: 'In play when dug; you choose when to use it, once' },
    Immediate:  { icon: 't-immediate',  color: '#ffd84a', on: '#14110e', pattern: 'p-immediate',  role: 'Do it when dug, then discard' },
    Treasure:   { icon: 't-treasure',   color: '#2b86d1', on: '#ffffff', pattern: 'p-treasure',   role: 'Geodes' },
    Monster:    { icon: 't-monster',    color: '#cf2f2f', on: '#ffffff', pattern: 'p-monster',    role: 'Roll, resolve, take damage' },
  },
  // Every Geode is a different gem: colour and cut, so no two look alike and a flip is a little surprise. (Colour is never the only clue: each cut is a different shape.)
  // A Geode takes its gem from its copy number (the card's uid), so the 18 Geodes are three of each of the six.
  gems: [
    { name: 'Sapphire',    cut: 'kite',     color: '#2f7fe6', light: '#a9d2ff', dark: '#0d2f73', on: '#ffffff' },
    { name: 'Emerald',     cut: 'octagon',  color: '#1fae5f', light: '#a6f0c4', dark: '#0b4a28', on: '#ffffff' },
    { name: 'Topaz',       cut: 'triangle', color: '#f29a1f', light: '#ffe0a3', dark: '#7a4300', on: '#1d1712' },
    { name: 'Rose Quartz', cut: 'round',    color: '#ec5fa6', light: '#ffc3df', dark: '#7a1c4e', on: '#ffffff' },
    { name: 'Amethyst',    cut: 'hexagon',  color: '#9b52e0', light: '#dcb8ff', dark: '#431a73', on: '#ffffff' },
    { name: 'Aquamarine',  cut: 'drop',     color: '#1bbdc2', light: '#a5f3f3', dark: '#065255', on: '#1d1712' },
  ],
  // Each Monster set looks different on sight: its own creature and its own colours (by order in the Starting deck; the last look is for Bonus Monsters from beyond the Mine).
  monsterLooks: [
    { sym: 't-monster', name: 'horned beast', hot: 'rgba(255,226,150,.95)', c1: '#f25a3c', c2: '#d23a27', border: '#7a1d1d', ink: '#2a0d0d' },
    { sym: 'm-slime',   name: 'one-eyed slime', hot: 'rgba(240,255,170,.95)', c1: '#6fd16a', c2: '#3fa84a', border: '#1d5a2a', ink: '#0d2a14' },
    { sym: 'm-shroom',  name: 'spore mushroom', hot: 'rgba(255,244,190,.95)', c1: '#f2c53a', c2: '#d9a21a', border: '#6a4a08', ink: '#2a1d02' },          // (yellow, so the blue Loot gem is the only blue on a Monster card)
    { sym: 'm-skull',   name: 'bonus skull', hot: 'rgba(235,220,255,.95)', c1: '#9a7fe0', c2: '#6d55b8', border: '#2d1f66', ink: '#150d33' },
  ],
  // {code} in Card Text -> icon
  // What the symbols and keywords on a card mean: the zoomed card shows a chip for each one on it (and the symbols in its text can be tapped). [[caps.grit]] etc. are filled in from `rules`.
  glossary: [
    { key: 'heart', name: 'Health', icon: 'heart', re: /\{heart\}/, text: 'Your Health, up to [[caps.heart]]. Damage takes it away. At 0 you go BOOM.' },
    { key: 'grit', name: 'Grit', icon: 'grit', re: /\{grit\}/, text: 'Saved-up effort, up to [[caps.grit]]. Before a roll, each Grit you put in is +1 to the roll. After a roll, [[grit.after]] Grit is +1 to your power.' },
    { key: 'extraroll', name: 'Extra Roll', icon: 'extraroll', re: /\{extraroll\}/, text: 'Spend one to roll again. The new roll is your power (the old one is gone). You can hold up to [[caps.reroll]].' },
    { key: 'damage', name: 'Damage', icon: 'damage', re: /\{damage\}/, text: 'What a Monster does to your Health when you face it. Damage put on a Monster (the tokens on it) is taken off what it deals: with as much on it as it deals, it is defeated.' },
    { key: 'gem', name: 'Gem', icon: 'gem', re: /\{gem\}/, text: 'Gems are your score for the round: the more you bank, the better the Booster Pack you open.' },
    { key: 'whenDug', name: 'When dug', re: /When dug/, text: 'Happens once, the moment you dig this card.' },
    { key: 'whenever', name: 'Whenever', re: /Whenever/, text: 'Happens every time that thing happens, for as long as this card is in play. When it is about defeating a Monster, tap the card once the Monster is defeated.' },
    { key: 'discard', name: 'Discard', re: /[Dd]iscard/, text: 'Using the card takes it out of play: it goes to your discard pile.' },
    { key: 'scan', name: 'Scan', re: /Scan \d+/, text: 'Look at that many cards from the top of your Mine. They stay on top, face up, so you know what is coming.' },
    { key: 'untap', name: 'Untap', re: /[Uu]ntap/, text: 'A card you have used lies on its side until the battle ends. Untapping stands it up so it can be used again.' },
    { key: 'boom', name: 'BOOM', re: /BOOM/, text: 'Your Health reached 0: the Dig is over and you take nothing home.' },
    { key: 'pet', name: 'Pet', re: /\bPet\b/, text: 'Your Pet starts every Dig in play. It is a Power card like any other.' },
    { key: 'mine', name: 'Mine', re: /\bMine\b/, text: 'Your draw pile: you dig the top card.' },
  ],
  iconCodes: { heart: 'i-heart', grit: 'i-grit', extraroll: 'i-extraroll', damage: 'i-damage', gem: 'i-gem' },
  // Poker-size card, in hundredths of an inch (1 unit = 0.01 in).
  screen: { designHeight: 640 },                      // the game is laid out for a screen at least this tall (CSS px); a shorter one (an iPhone on its side) gets the same layout, scaled down to fit
  card: { trimW: 250, trimH: 350, bleed: 12.5, safe: 12.5, textMax: 32, textKeep: 27 },          // textMax: the biggest effect text on a card; textKeep: it is only made smaller than this to fit a long text, or to keep lines of more than a word or two
  // ---- The rules of a Dig (v2.7 Rules tab). Numbers here are the rules; the engine (script "dig") only does what they say. ----
  rules: {
    die: 10,                                             // sides of the die (owner: a d10)
    caps: { heart: 10, reroll: 5, grit: 6 },             // Drill tracks (v2.7.1): Health 0-10, Extra Rolls 0-5, Grit 0-6 (owner), Grit 0-3 (the Grit track is 3 long: see GRIT-EXPERIMENT.md; the sheet's {extraroll} is `reroll` in the code)
    start: { heart: 10, reroll: 0, grit: 0 },            // each track's starred space: where it is at the start of every Dig (owner: 10 / 0 / 0)
    // Grit (v2.7.1): spend it before a roll (+1 to that roll for each) or after seeing it (3 Grit = +1 to the result, and cards the result now reaches fire).
    grit: { before: 1, after: 3 },
    rerollCost: 1,
    pet: { at: 9 },                                      // the Pet (the Starting Power card, number 9) can be used when your power reaches 9; Pet Whistle / Pet Treat lower it
    line: { min: 1, max: 10 },
    startingDeck: 'Starting',                            // the Deck column value for the Mine's cards and the Pet
    survivedGems: 1, geodeGems: 1,
    beyond: { firstDamage: 8, maxDamage: 99, gems: 0 },  // the gauntlet, after all 9 Monsters of the Mine: 8, then +1 for each Monster, worth no Loot (v2.7.1)
    mostMonsters: 30,                                    // a Dig ends, with its number kept, once it has survived this many, those of the Mine included; the game says that something is busted (Patrick, Jan 1, 2027)
    endless: { cards: 40 },                              // the last round, where nobody can bank: a Dig ends, with its number kept, after this many cards in a row with no Monster (Patrick, Dec 12)
    kitSizes: [1, 2, 2, 3, 3],                           // Round tracker: Starter Kit cards per round (owner)
    pledges: false,                                      // owner: the app has no pledging; your live marker simply follows every Monster you survive (the engine still knows pledges)
    soloKit: 3,                                          // Starter Kit size offered in the solo prototype (the round tracker's round 1 is 1)                              // Round tracker: Starter Kit cards per round (testing)
    maxChain: 6,                                         // safety limit on effects that trigger effects
    rulings: {                                           // each one is a question in QUESTIONS.md; change the value to change the rule
      transformOrder: ['double', 'becomes', 'floor'],    // #9  what happens to the result, in order, after bonuses are added
      damageOrder: 'halveThenMarkers',                   // #2 Venom Spider halves the Monster's damage first, then the damage markers come off
      bankWhen: 'anytime',                               // #6  between cards (not mid-fight); there is no Pledge in a solo Dig
      gainAtCapFires: false,                             // #13 "Whenever you gain" needs the track to actually move
      kitImmediates: 'top',                              // #14 an Immediate Starter Kit card is on top of your Mine: you dig it first and it does its thing then
    },
  },
  // ---- The basic AI opponent ----
  ai: {
    giveUpDigs: 40,                                      // if it has dug this many cards without the Dig ending (a loop of cards that never reaches a Monster), it banks
    bankAtHealth: 3,                                     // it banks as soon as its Health is this low (it has survived at least one Monster)
    confidentHealth: 6,                                  // ...and also banks to take the lead, unless its Health is at least this much: then it is confident it can go further
    maxRolls: 3,                                         // rolls per Monster (the first plus rerolls)
    fastMs: 60,                                          // Fast forward: one card per fastMs, once you are done
    pace: {                                              // it digs on its own clock at the speed of a person who knows the game well (about 1.5 s a card; a Monster takes a few seconds more)
      startMs: 2500, cardMs: 1500, monsterMs: 3000, actionMs: 900, bankMs: 1700, jitter: 0.25,     // before its first card; per card; extra for a Monster (roll, look, take the damage); per card it triggers or reroll; thinking before it banks; random +/- on every wait
    },
    think: {                                             // how the thinking AI works (see the script "ai"); every number here is a tuning knob
      cardTries: 8,                                      // copies per card it could use (useBest)
      rolls: 40, idleRolls: 80, quickRolls: 12, quickIdleRolls: 24,   // playouts per option at a decision; the "quick" numbers are for Fast forward
      bankAt: [1, 2, 3, 4, 5, 6, 8],                     // at "dig on or bank?" it also tries "play on until this many Monsters have been survived, then bank"
      fightBankAt: 5, fightMargin: 0.02, rerollBelow: 3, digCap: 70,        // the quick policy inside playouts: bank at (in a fight), reroll when it would leave this little Health, give up a playout after this many cards
      lambda: 0.03,                                      // what one more card kept from a pack is worth, in chance of winning
      phiLeft: 5, phiBest: 8, phiPrior: 25,              // the win-chance table covers up to this many rounds left and this big a best; a guess counts as this many games where data is thin
      prepSims: 60, screenSims: 16, finalists: 3, kitMargin: 0.003, prepSeed: 31337,   // Prep: Digs played to judge a deck; to screen a set of kept cards; how many sets get the full look; a Kit place is only filled by a card that adds at least this much (else it is a gem)
    },
    cards: {                                             // how the computer players judge a card they could use now (`useBest` in dig.js): what a player has between two battles is worth this many points
      gain: { heart: 1.3, grit: 1.1, reroll: 1.9 }, low: 4, lowHeart: 2.5, boom: -25,          // a Health (the first 4 more), a Grit, an Extra Roll; a BOOM
      ongoing: 4, immediate: 1.5,                        // an Ongoing card in play; an Immediate card still in the Mine
      keep: { other: 3, preSet: 1.5, prePlusBooster: 1.5, confidence: 0.5, dire: 1.5, scanner: 0.8, timeTurner: 0.5, goodFortune: 0.5, gainBottom: 1.5, refresh: 2, finisher: 2, generator: 2, shoo: 3 },          // a Single-Use card not used yet
      margin: 0.4, shoo: 7, look: 4,                     // using one must be this much better; a Monster that costs more than `shoo` is sprayed away; how many cards of the discard pile are looked at
    },
    level: 'skilled',                                    // the AI a plain Match gets (tests and simulations); the game itself plays against all three opponents below
    // the library's levels (engine/modules/rivals.js: their names stand there), all three at one table
    levels: {
      casual: { plain: true },                           // the old simple rules of thumb: no thinking at all
      skilled: { cardTries: 4, prepSims: 12, screenSims: 4, finalists: 1, rolls: 8, idleRolls: 16, quickRolls: 4, quickIdleRolls: 8, bankAt: [4, 5, 6] },          // the thinking AI with a small budget
      master: { cardTries: 8, prepSims: 16, screenSims: 6, finalists: 2, rolls: 12, idleRolls: 24, quickRolls: 5, quickIdleRolls: 10, bankAt: [3, 4, 5, 6, 8] },          // a somewhat bigger budget, still cheap (about 55% against skilled in simulation; skilled is about 60% against casual)
    },
    best: { cardTries: 16, prepSims: 200, screenSims: 50, finalists: 4, rolls: 80, idleRolls: 120 },          // as strong as we know how to make it: much too slow to play against, only for tests
    // The opponents you face, all at once (Pass & Play with the Leaderboard): how hard they are to beat, and how quickly they play, which is the tiebreaker on the Leaderboard (whoever reaches a number first takes the better spot).
    // An id never changes: it is in people's saves.
    opponents: [
      { id: 'easy',   name: TL.rivals.name('casual') + ' AI',  tag: TL.rivals.name('casual'),  level: 'casual',  color: '#2eaf68', speed: 1.7 },          // speed: how long it takes compared with the pace below (1 = a person who knows the game well)
      { id: 'medium', name: TL.rivals.name('skilled') + ' AI', tag: TL.rivals.name('skilled'), level: 'skilled', color: '#e8b923', speed: 1 },
      { id: 'hard',   name: TL.rivals.name('master') + ' AI',  tag: TL.rivals.name('master'),  level: 'master',  color: '#e8344e', speed: 0.5 },
    ],
    phi: {"1|4|4|1":[2720,4136],"1|4|4|-1":[1416,4136],"1|0|0|0":[3314,6628],"1|4|0|0":[6752,8616],"1|0|4|0":[1864,8616],"1|0|6|0":[72,686],"1|6|0|0":[614,686],"1|6|4|0":[947,1233],"1|4|6|0":[286,1233],"1|5|0|0":[1794,2053],"1|0|5|0":[259,2053],"1|4|5|0":[1271,4558],"1|5|4|0":[3287,4558],"1|0|7|0":[40,458],"1|7|0|0":[418,458],"1|5|5|1":[586,951],"1|5|5|-1":[365,951],"1|6|5|0":[779,1101],"1|5|6|0":[322,1101],"1|7|5|0":[680,887],"1|5|7|0":[207,887],"1|4|7|0":[164,1021],"1|7|4|0":[857,1021],"2|4|4|1":[2017,3463],"2|4|4|-1":[1446,3463],"2|0|0|0":[3276,6552],"2|4|0|0":[5645,8032],"2|0|4|0":[2387,8032],"2|0|6|0":[76,518],"2|6|0|0":[442,518],"2|6|4|0":[544,769],"2|4|6|0":[225,769],"2|5|0|0":[1388,1717],"2|0|5|0":[329,1717],"2|4|5|0":[1163,3420],"2|5|4|0":[2257,3420],"2|0|7|0":[42,272],"2|7|0|0":[230,272],"1|6|6|1":[88,135],"1|6|6|-1":[47,135],"2|5|5|1":[326,608],"2|5|5|-1":[282,608],"2|6|5|0":[385,614],"2|5|6|0":[229,614],"2|7|5|0":[281,388],"2|5|7|0":[107,388],"2|4|7|0":[98,497],"2|7|4|0":[399,497],"3|4|4|1":[1374,2521],"3|4|4|-1":[1147,2521],"3|0|0|0":[3177,6354],"3|4|0|0":[4546,6957],"3|0|4|0":[2411,6957],"1|7|7|1":[146,238],"1|7|7|-1":[92,238],"3|0|6|0":[67,338],"3|6|0|0":[271,338],"3|6|4|0":[271,402],"3|4|6|0":[131,402],"1|6|7|0":[131,448],"1|7|6|0":[317,448],"3|5|0|0":[981,1300],"3|0|5|0":[319,1300],"3|4|5|0":[752,2097],"3|5|4|0":[1345,2097],"3|0|7|0":[22,140],"3|7|0|0":[118,140],"2|6|6|1":[33,61],"2|6|6|-1":[28,61],"3|5|5|1":[175,330],"3|5|5|-1":[155,330],"3|6|5|0":[138,248],"3|5|6|0":[110,248],"3|7|5|0":[74,107],"3|5|7|0":[33,107],"3|4|7|0":[41,177],"3|7|4|0":[136,177],"4|4|4|1":[708,1388],"4|4|4|-1":[680,1388],"4|0|0|0":[2904,5808],"4|4|0|0":[3207,5224],"4|0|4|0":[2017,5224],"2|7|7|1":[35,50],"2|7|7|-1":[15,50],"4|0|6|0":[45,163],"4|6|0|0":[118,163],"4|6|4|0":[90,142],"4|4|6|0":[52,142],"2|6|7|0":[55,154],"2|7|6|0":[99,154],"4|5|0|0":[606,817],"4|0|5|0":[211,817],"4|4|5|0":[355,959],"4|5|4|0":[604,959],"4|0|7|0":[4,52],"4|7|0|0":[48,52],"3|6|6|1":[8,17],"3|6|6|-1":[9,17],"4|5|5|1":[55,101],"4|5|5|-1":[46,101],"4|6|5|0":[30,59],"4|5|6|0":[29,59],"4|7|5|0":[15,20],"4|5|7|0":[5,20],"4|4|7|0":[16,46],"4|7|4|0":[30,46],"5|4|4|1":[203,432],"5|4|4|-1":[229,432],"5|0|0|0":[2133,4266],"5|4|0|0":[1596,2671],"5|0|4|0":[1075,2671],"3|7|7|1":[5,7],"3|7|7|-1":[2,7],"5|0|6|0":[16,58],"5|6|0|0":[42,58],"5|6|4|0":[15,25],"5|4|6|0":[10,25],"3|6|7|0":[11,32],"3|7|6|0":[21,32],"5|5|0|0":[226,320],"5|0|5|0":[94,320],"5|4|5|0":[86,237],"5|5|4|0":[151,237],"5|0|7|0":[2,11],"5|7|0|0":[9,11],"5|5|5|1":[6,11],"5|5|5|-1":[5,11],"5|6|5|0":[3,7],"5|5|6|0":[4,7],"5|4|7|0":[5,7],"5|7|4|0":[2,7]},                                      // chance of winning from "rounds left|my best|their best|who holds the better spot when level" -> [wins, games]; measured in self-play (tools/gather.js)
  },
  // ---- The table ----
  table: { playerColors: ['#2b86d1', '#e8344e', '#2b86d1', '#2eaf68', '#7a3fb8', '#1d1712'] },   // each player's Drill trim = their Leaderboard marker
  // ---- A run: rounds of Dig + Prep, the Leaderboard and the Crown (v2.7 Rules tab), for one player ----
  run: {
    rounds: 4,                                               // the length of a run (owner: 4 rounds; 5 felt too long) (not a setting). Everything about the final round keys on round === rounds, so this is the only number to change
    crownStart: 2,                                       // the Crown tracker starts at 2 (owner): reaching 3 Monsters is enough to claim the Crown
    boosterDeck: 'Booster',                              // the Deck column value of the Booster Deck
    boosterBan: ['\\{gem\\}'],                            // (owner) no Booster cards that boost gems: a card whose text matches one of these stays out of the Booster Deck
    // Reward ladder (owner, "Booster Pack Reward Ladder"): your gems (Geodes + Monsters survived + the Escape Bonus) -> the highest tier you reach: draw that many, keep that many, trash the rest. BOOM = 0 gems = Bronze. Gold+ is the top: more gems do not help.
    ladder: [
      { at: 0,  name: 'Bronze',   draw: 3, keep: 1, color: '#b8743a' },
      { at: 6,  name: 'Bronze+',  draw: 4, keep: 1, color: '#b8743a' },
      { at: 12, name: 'Silver',   draw: 4, keep: 2, color: '#b9c5d2' },
      { at: 18, name: 'Silver+',  draw: 5, keep: 2, color: '#b9c5d2' },
      { at: 24, name: 'Gold',     draw: 5, keep: 3, color: '#f2c21b' },
      { at: 30, name: 'Gold+',    draw: 6, keep: 3, color: '#f2c21b' },
    ],
    firstPack: 'Bronze',                                 // round 1 opens with a pack too (draw 3, keep 1), then you choose your Starter Kit from the cards you own
    boardNumbers: 9,                                     // the Leaderboard shows 0 to this many by default (the Mine holds 9 Monsters: 4 + 3 + 2); it grows by one place beyond whoever is furthest (somebody at 9 makes a 10)
    startGems: 1,                                        // every Starter Kit place you leave empty is filled with this many gems at the start of the Dig
    boomPack: 'Bronze',                                  // "If you went BOOM, open a Bronze Pack"
  },
  // ---- First-time tips (v2.8): one short pop-up the first time each thing comes up, only for a player who chose "Teach me how to play". [[a.b]] is filled in from this block; {kit} {draw} {keep} from the game. ----
  tips: [
    { id: 'welcome',  title: 'Welcome to Dig Dig BOOM!', body: 'You and three rivals dig through your Mines at the same time, over [[run.rounds]] rounds. Find gems, fight Monsters, and get out before you go BOOM. Whoever survives the most Monsters in a single dig wins. Gems buy Booster Packs that make your next dig stronger.' },
    { id: 'pack',     title: 'Booster Pack!', body: 'You see {draw} new cards and keep {keep} of them. Not sure which is best? That\'s okay, just pick one that sounds fun.' },
    { id: 'imm-pack', title: 'Immediate cards', body: 'These do their thing the moment you dig them up, then they\'re discarded.' },
    { id: 'imm-dug',  title: 'Immediate card!', body: 'It took effect right away. Nothing to do: it\'s already been used and discarded.' },
    { id: 'pow-pack', title: 'Power cards', body: 'The green ones stay in play once you dig them up. After you roll against a Monster, every one whose number your power reaches lights up. Tap it to use it.' },
    { id: 'pow-dug',  title: 'Power card in play!', body: 'It\'s on your row for this dig. Whenever your power reaches its number it lights up: tap it to use it. A card you use lies down until the fight is over.' },
    { id: 'ong-pack', title: 'Ongoing cards', body: 'These stay in play once you dig them up. They work by themselves whenever the thing written on them happens.' },
    { id: 'ong-dug',  title: 'Ongoing card in play!', body: 'It\'s on your row now. You don\'t have to do anything: it works by itself whenever the thing written on it happens. Tap it any time to read it larger.' },
    { id: 'one-pack', title: 'Single-Use cards', body: 'These wait in play until you need them. Use one at the right moment, and then it\'s gone.' },
    { id: 'one-dug',  title: 'Single-Use card ready!', body: 'Tap it when you want to use it. Once it\'s used, it\'s gone for good, so save it for the right moment.' },
    { id: 'kit',      title: 'Your Starter Kit', body: 'Cards in your Kit go on top of your Mine, so you dig them first. Tap this card to put it in. A card you leave out is shuffled into your Mine.' },
    { id: 'dig',      title: 'Time to dig!', body: 'Tap your Mine to dig up the next card. Your Pet is already with you, and it lights up whenever your power reaches [[rules.pet.at]]. You can Bank between any two cards (not in the middle of a fight) to keep your gems and end your dig.' },
    { id: 'monster',  title: 'A Monster!', body: 'Roll the die. Your roll plus bonuses is your power, and every Power card it reaches lights up for you to use. Then the Monster\'s damage comes off your Health: at 0 you go BOOM. Each Damage token you put on the Monster cuts that damage, and a defeated Monster deals none.' },
    { id: 'lit',      title: 'A card lit up!', body: 'Your power reached its number. Tap it to use it. The more Power cards you have, the more can happen on every roll.' },
    { id: 'grit',     title: 'You have Grit', body: 'Grit is saved-up effort (up to [[rules.caps.grit]]). Spend it before you roll: each Grit is +1 to the roll. Already rolled and just short? Spend [[rules.grit.after]] Grit for +1 to your power.' },
    { id: 'extra',    title: 'You have an Extra Roll', body: 'Don\'t like your roll? Spend an Extra Roll to roll again. The new roll replaces the old one, even if it\'s worse.' },
    { id: 'danger',   title: 'Careful!', body: 'The next Monster could make you go BOOM. If you go BOOM, you lose the gems you\'re carrying, and the Monsters you survived this dig don\'t count. Banking now keeps your gems safe.', last: 'The next Monster could make you go BOOM. Then the Monsters you survived this dig don\'t count: only your best from earlier rounds does.' },          // (last: what it says in the last round, where nobody banks and no pack follows)
    { id: 'bank',     title: 'Banked!', body: 'Your gems are safe. Next you will see the Leaderboard.', last: 'Your score is safe. Next you will see how the game ended.' },
    { id: 'boom',     title: 'BOOM!', body: 'Your Health ran out, so this dig earned you nothing: you lost the gems you were carrying, and the Monsters you survived this dig don\'t count. Your best score from earlier rounds stays. You still open a Bronze Booster Pack. Dust yourself off.', last: 'Your Health ran out, so the Monsters you survived this dig don\'t count. Your best score from earlier rounds stays, and the best score wins the game.' },
    { id: 'board',    title: 'The Leaderboard', body: 'This is a replay of the round. Each marker moves up for every Monster that player digs, even if that Monster makes them go BOOM. Your best dig is tracked on top, and the best single dig wins the game.' },
    { id: 'packgems', title: 'Gems → better packs', body: 'The more gems you bank, the better your Booster Pack: you see more cards and keep more of them. Before you open it, everyone who banked adds the same Escape Bonus roll to their gems. That way you never know exactly which pack you will get until after you bank.' },
    { id: 'kitgrew',  title: 'Your Kit grew!', body: 'You can bring another card into this dig.' },
  ],
  // ---- The phrase book: card text -> effect. [op, regular expression]. Unmatched text is shown as "not implemented yet" ----
  // (v2.7.1) Every card's behaviour is read from its text through these lists; the engine ("dig") only knows what each op does.
  phrases: {
    whole: [                                             // matched against the entire card text first
      ['falcon',  /^Roll again\. If it's (\d+) or more, defeat this Monster$/],
      ['clover',  /^Don't roll for your next Monster\. Your power is (\d+)$/],
      ['crystal', /^Look at the top (\d+) cards of your Mine\. Play any Ongoing cards you see; put the rest back$/],
      ['radar',   /^Look at the top (\d+) cards of your Mine\. \+(\d+) \{heart\} per Monster, then shuffle them back on top$/],
      ['stink',   /^Look at the top (\d+) cards of your Mine\. Move any Monsters to the bottom$/],
      ['oldmap',  /^Look at the top card of your Mine\. If it's a Monster, move it to the bottom$/],
      ['cave',    /^Keep digging until you dig a Monster\. Put it back on top of your Mine, face up$/],
      ['sneak',   /^Dig (?:a card\. If it's a Monster, defeat it|(\d+) cards\. Defeat any Monster you dig)$/],
      ['reveal',  /^Reveal cards from your Mine until you find (?:a|an) (Ongoing|Immediate) card\. (?:Play it and|Do it, then) shuffle the rest back$/],
      ['risk',    /^Before rolling against a Monster with (\d+)\+ \{damage\}, you may use this for \+(\d+)\. If you do, roll a die\. On (\d+) or less, discard this$/],
      ['clone',   /^Place under one of your Power cards\. That card triggers twice$/],
    ],
    sentence: [                                          // one sentence of an Immediate or Power card (also the part after "When dug,")
      ['list',      /^(?:[Ll]ose \d+ \{heart\}|\+\d+ \{(?:heart|grit|extraroll)\})(?:(?:, then |, and |, | and )(?:Lose \d+ \{heart\}|\+\d+ \{(?:heart|grit|extraroll)\}))*$/],
      ['gainHalf',  /^Gain \{heart\} equal to half your power, rounded down$/],
      ['gainDmg',   /^Gain \{heart\} equal to this Monster's \{damage\}$/],
      ['gainPer',   /^\+(\d+) \{(heart|grit|extraroll)\} (?:for each|per) (.+)$/],
      ['markPer',   /^Put (\d+) \{damage\} on the Monster for each (.+)$/],
      ['ifNoOther', /^If (?:no other card triggers|this is the only card you trigger), (.+)$/],
      ['ifHeart',   /^If you have (\d+) \{heart\} or less, (.+)$/],
      ['ifDmg',     /^If this Monster's \{damage\} is (\d+) or less, (.+)$/],
      ['mark',      /^Put (\d+) \{damage\} on (?:the|that|a) Monster$/],
      ['survive1',  /^If this Monster would make you BOOM, survive with (\d+) \{heart\}$/],
      ['halve',     /^This Monster deals half \{damage\}, rounded down$/],
      ['defeat',    /^[Dd]efeat (?:the Monster|it)$/],
      ['noDamage',  /^You take no \{damage\}$/],
      ['echo',      /^Do the effect of the top Immediate card in your discard pile$/],
      ['burnout',   /^(.+), then move this card up (\d+) \(max (\d+)\)$/],                // a Burnout card: it moves UP after it fires, and stops at its max (10)
      ['slide',     /^Slide this card back into the middle of your Mine$/],
      ['look',      /^Look at the top (\d+) cards of your Mine$/],
      ['look',      /^Scan (\d+)$/],                      // look at the top N of your Mine and put them back in the same order
      ['setHeart',  /^Set your \{heart\} to (\d+)$/],
      ['fill',      /^Fill up your \{extraroll\}$/],
      ['rewind',    /^Put the top Immediate card of your discard pile on top of your Mine$/],
      ['shoo',      /^Move the top card of your Mine to the bottom without looking$/],
      ['wishing',   /^Shuffle the top (?:(\d+) Immediate cards|Immediate card) of your discard pile back into your Mine$/],
      ['whenKept',  /^When kept from a Booster Pack, .*$/],
      ['petTreat',  /^For your next Monster, your Pet triggers on (\d+) instead of \d+$/],
      ['nextRoll',  /^\+(\d+) to your next roll$/],
    ],
    kept: [                                              // what a card does when you keep it from a Booster Pack
      ['alsoKeepTop', /^When kept from a Booster Pack, also keep the top card of the Booster Deck$/],
      ['alsoKeepImmediate', /^When kept from a Booster Pack, also keep the next Immediate card in the Booster Deck$/],
    ],
    per: [                                               // what "for each ..." counts
      ['otherTriggers', /^other card that triggers$/],
      ['ongoing',       /^Ongoing card you have$/],
      ['immediateInDiscardThis', /^Immediate card in your discard pile, including this one$/],
      ['immediateInDiscard',     /^Immediate card in your discard pile$/],
      ['consumableInDiscard',    /^Single-Use card in your discard pile$/],
      ['survivedDig',   /^Monster you've survived this Dig$/],
    ],
    ongoing: [                                           // Ongoing cards: one sentence of the text each
      ['whenever',   /^Whenever (.+?), (.+)$/],
      ['startDig',   /^At the start of each Dig, (.+)$/],
      ['modPlain',   /^\+(\d+) to your rolls$/],
      ['modPer',     /^\+(\d+) to your rolls for every (\d+) Monsters you've survived this Dig(?:, up to \+(\d+))?$/],
      ['modImm',     /^\+(\d+) to your rolls for each Immediate card in your discard pile, up to \+(\d+)$/],
      ['modVs',      /^\+(\d+) to your rolls against Monsters with (\d+)\+ \{damage\}$/],
      ['modLow',     /^While you have (\d+) \{heart\} or less, \+(\d+) to your rolls$/],
      ['becomes',    /^If your power is (\d+), it becomes a (\d+)$/],
      ['becomesMay', /^If your power is (\d+), you may make it a (\d+)$/],          // the same, but you choose
      ['floor',      /^If your power is less than (\d+), it becomes (\d+)$/],
      ['sparkLow',   /^If your power is (\d+) or less, take a free \{extraroll\}$/],
      ['double',     /^Double your power against your first Monster each Dig$/],
      ['bounty',     /^Monsters you defeat are worth (\d+) \{gem\}$/],
      ['cowcatcher', /^Your next Monster deals no \{damage\}, then discard this$/],
      ['panic',      /^The first time a roll would make you BOOM, take a free \{extraroll\}, then discard this$/],
      ['thorned',    /^During a battle, you may lose (\d+) \{heart\} to take an \{extraroll\}$/],
      ['petWhistle', /^Your Pet triggers on (\d+) instead of \d+$/],
      ['drone',      /^The first \{grit\} you spend before each roll gives \+(\d+)$/],
      ['workbench',  /^Any time, trade (\d+) \{grit\} for (\d+) \{extraroll\}, or (\d+) \{extraroll\} for (\d+) \{grit\}$/],
      ['scrapDealer', /^Any time, discard any of your Ongoing cards, including this one, for \+(\d+) \{(grit|extraroll)\} each$/],
      ['compactor',  /^Any time, discard any of your unused Single-Use cards for \+(\d+) \{heart\} each$/],
      ['timeWizard', /^When you dig an Immediate card, you may shuffle it back into your Mine instead$/],
      ['discardSelf', /^Any time, discard this for \+(\d+) \{(grit|extraroll|heart)\}$/],
      ['afterRate',  /^After you roll, (\d+) \{grit\} gives \+1 to your power instead of \d+$/],
      ['untapAll',   /^Once per battle, untap all your Power cards$/],
      ['tapFor',     /^In a battle, tap any of your Power cards for \+(\d+) \{(grit|extraroll)\} each$/],
      ['untapTwo',   /^Tap this card to untap (\d+) of your Power cards$/],
      ['whenDug',    /^When dug, (.+)$/],
    ],
    events: [                                            // what comes after "Whenever"
      ['gainHeart',   /^you gain \{heart\}$/],
      ['gainGrit',    /^you gain \{grit\}$/],
      ['gainReroll',  /^you gain \{extraroll\}$/],
      ['digImmediate', /^you dig an Immediate card$/],
      ['digMonster',  /^you dig a Monster(?: with (\d+)\+ \{damage\})?$/],
      ['takeDamage',  /^you take (?:(\d+)\+ )?\{damage\}$/],
      ['defeat',      /^you defeat a Monster$/],
      ['spendReroll', /^you spend an? \{extraroll\}$/],
      ['spendGrit',   /^you spend (\d+)\+ \{grit\} on one roll$/],
      ['discardConsumable', /^you discard a Single-Use card$/],
      ['triggers',    /^(\d+)\+ cards trigger on one roll$/],
      ['rollExact',   /^you roll an? (\d+)$/],
    ],
    reactions: [                                         // what a "Whenever ..." card does
      ['gainMore', /^gain (\d+) more$/],
      ['getBack',  /^get (\d+) back$/],
      ['mark',     /^put (\d+) \{damage\} on it$/],
      ['list',     /^(?:\+\d+ \{(?:heart|grit|extraroll)\})(?:(?:, | and )(?:\+\d+ \{(?:heart|grit|extraroll)\}))*$/],
    ],
    // Consumables: each sentence is one thing the card can do. The card goes to your play area when dug; you choose when to use it (once), within what its text says.
    // "your power" is the current result of the battle.
    consumable: [
      ['dug',          /^When dug, (.+)$/],
      ['gain',         /^Discard for ((?:\+\d+ \{(?:heart|grit|extraroll)\})(?:(?:, | and )(?:\+\d+ \{(?:heart|grit|extraroll)\}))*)$/],
      ['gainBottom',   /^Discard for (\+\d+ \{(?:heart|grit|extraroll)\}), then put this card on the bottom of your Mine$/],
      ['gainHalfRoll', /^Discard for \{heart\} equal to half your power, rounded up$/],
      ['gainPerCard',  /^Discard for \+(\d+) \{heart\} for each (Booster Card|Single-Use card) in your discard pile(, including this one)?$/],
      ['ifHeartIs',    /^If you have (\d+) \{heart\}, discard for \+(\d+) \{heart\}$/],
      ['preSet',       /^Before any roll, discard to just make it a (\d+)$/],
      ['preDouble',    /^Before any roll, discard to double it$/],
      ['preTwice',     /^Before any roll, discard to roll twice and add them together$/],
      ['prePlusVs',    /^Before rolling against a Monster with (\d+)\+ \{damage\}, discard for \+(\d+)$/],
      ['prePlusBooster', /^Before any roll, discard for \+1 for each Booster Card in your discard pile$/],
      ['confidence',   /^Discard before rolling\. If your Pet defeats the Monster, \+(\d+) \{extraroll\}$/],
      ['dire',         /^If your power is less than or equal to your \{heart\}, discard to roll again with \+(\d+)$/],
      ['beating',      /^If you would BOOM, discard to survive with (\d+) \{heart\}$/],
      ['blast',        /^When a Monster would damage you, discard to put (\d+) \{damage\} on it$/],
      ['digMonsterGain', /^When you dig a Monster with (\d+)\+ \{damage\}, (?:you may )?discard for ((?:\+\d+ \{(?:heart|grit|extraroll)\})(?:(?:, | and )(?:\+\d+ \{(?:heart|grit|extraroll)\}))*)$/],
      ['ductTape',     /^Discard to take any Single-Use or Ongoing card from your discard pile, or for \+(\d+) \{grit\}$/],
      ['generator',    /^Discard to gain any Single-Use card(?: except (.+?))? from your discard pile, or for \+(\d+) \{grit\}$/],
      ['finisher',     /^When your Pet doesn't defeat a Monster, you may roll once more\. If that roll defeats it, discard this$/],
      ['damageGain',   /^When you take \{damage\}, discard for ((?:\+\d+ \{(?:heart|grit|extraroll)\})(?:(?:, | and )(?:\+\d+ \{(?:heart|grit|extraroll)\}))*)$/],
      ['goodFortune',  /^Discard to take up to (\d+) Immediate cards from your discard pile and shuffle them into your Mine$/],
      ['luck',         /^After you roll, discard\. If your roll was (\d+)\+, set the die to any number\. Otherwise, \+(\d+) \{grit\}$/],
      ['coin',         /^When you roll 1-2, discard for \+(\d+) \{extraroll\}$/],
      ['inverter',     /^Discard to set your \{heart\} to your power\. If it was 1-4, \+(\d+) \{heart\}$/],
      ['putDamage',    /^Discard to put (\d+) \{damage\} on a Monster$/],
      ['vial',         /^Discard to put \{damage\} on the Monster equal to half your power, rounded up$/],
      ['scanner',      /^Discard for \+(\d+) \{grit\} and Scan (\d+)$/],
      ['shoo',         /^When you dig a card, discard to put it on the bottom of your Mine instead of resolving it$/],
      ['rollGain',     /^When you dig a Monster, you may discard for ((?:\+\d+ \{(?:heart|grit|extraroll)\})(?:(?:, | and )(?:\+\d+ \{(?:heart|grit|extraroll)\}))*)$/],
      ['timeTurner',   /^Discard to move an Immediate card from your discard pile to the top of your Mine$/],
      ['unstable',     /^If your power is 1-2, discard to make it a (\d+)$/],
      ['petDefeatGain', /^When your Pet defeats a Monster, discard for ((?:\+\d+ \{(?:heart|grit|extraroll)\})(?:(?:, | and )(?:\+\d+ \{(?:heart|grit|extraroll)\}))*)$/],
      ['untapAll',     /^Discard to untap all your Power cards$/],
      ['refresh',      /^Discard to untap all your Power cards and gain (\d+) \{heart\}$/],
      ['defeatGain',   /^When you defeat a Monster, discard for ((?:\+\d+ \{(?:heart|grit|extraroll)\})(?:(?:, | and )(?:\+\d+ \{(?:heart|grit|extraroll)\}))*)$/],
    ],
  },
};
