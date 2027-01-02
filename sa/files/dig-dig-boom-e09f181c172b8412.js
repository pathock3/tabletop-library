/* ==== games/dig-dig-boom/data.js ==== */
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

;
/* ==== games/dig-dig-boom/cards.js ==== */
/* Dig Dig BOOM!: the card list and card text. It started as the original game's script and is this game's own file now, so change it here. */
/* =====================================================================
   ENGINE — no DOM. The card list -> cards; card text -> tokens; fitting arithmetic.
   ===================================================================== */
const Engine = (() => {
  // The card list: DDB.cards, in the game's own file (v2.7.1: the sheet is never read while the game runs).
  function cards() {
    return DDB.cards.map(c => ({ id: c.id, name: c.name, type: c.type, number: c.number === undefined ? null : c.number, deck: c.deck, count: c.count || 1, text: c.text, cantStart: !!c.cantStart, trigger: '', note: '' }));
  }
  // "+1 {extraroll}. When dug, +1 {heart}" -> [{t:'text',v:'+1 '},{t:'icon',v:'extraroll'},...]
  function tokens(text, iconCodes) {
    const out = []; const re = /\{(\w+)\}/g; let last = 0, m;
    while ((m = re.exec(text))) {
      if (m.index > last) out.push({ t: 'text', v: text.slice(last, m.index) });
      out.push(iconCodes[m[1]] ? { t: 'icon', v: m[1] } : { t: 'text', v: m[0] });
      last = m.index + m[0].length;
    }
    if (last < text.length) out.push({ t: 'text', v: text.slice(last) });
    return out;
  }
  // Largest value in [lo, hi] (steps of `step`) for which fits(v) is true. fits must be monotone: true for small values.
  function largestFitting(fits, lo, hi, step = 0.25) {
    let a = Math.round(lo / step), b = Math.round(hi / step);
    if (!fits(a * step)) return a * step;
    while (a < b) { const mid = Math.ceil((a + b) / 2); if (fits(mid * step)) a = mid; else b = mid - 1; }
    return a * step;
  }
  // "{damage} 1 → 3 → 5 → 7. Loot: 1 {gem}" -> [1, 3, 5, 7]   (null when the text is not a damage ladder)
  function damageSteps(text) {
    const m = /^\s*\{damage\}\s*([\d\s→>,\-]+?)\s*(?:\.\s*Loot:.*)?$/.exec(text);
    if (!m) return null;
    const nums = m[1].split(/[^\d]+/).filter(Boolean).map(Number);
    return nums.length ? nums : null;
  }
  // "1 {gem}" -> 1   (how many gems a Treasure card is worth)
  const gemWorth = text => { const m = /^\s*(\d+)\s*\{gem\}\s*$/.exec(text); return m ? Number(m[1]) : null; };
  // "... Loot: 1 {gem}" -> 1   (the gems a Monster pays when you survive it; 0 when it has no Loot line)
  const lootOf = text => { const m = /Loot:\s*(\d+)\s*\{gem\}/.exec(text); return m ? Number(m[1]) : 0; };
  const formatSize = u => (u / 100).toFixed(2) + ' in (' + (u * 0.01 * 72).toFixed(1) + ' pt)';
  return { cards, tokens, largestFitting, damageSteps, gemWorth, lootOf, formatSize };
})();

;
/* ==== games/dig-dig-boom/dig.js ==== */
/* Dig Dig BOOM!: one Dig. It started as the original game's script and is this game's own file now, so change it here. */
/* =====================================================================
   DIG — the rules of one Dig (v2.7.1). No DOM. All numbers come from DDB.rules; card text is read through DDB.phrases.
   state = one player's Dig. Actions mutate it and write to state.log. Cards are plain objects from Engine.cards().

   A battle: a Monster is dug (phase "before") -> you may spend Grit before the roll (plan it, 1 Grit = +1) and use "before any roll" Consumables ->
   you roll (phase "after"): the result is the die plus Grit plus the cards' bonuses, never the bare die -> every upright Power card at or below the result (your power, on the screen)
   is powered up: you tap the ones you want (its effect, then it lies down; a card that lies down cannot be used again in this battle) -> you may spend Grit (3 = +1 to the result),
   take an Extra Roll (the new roll is your result; tapped cards stay tapped, and the roll powers up the cards that are still upright), or use Consumables -> you face the Monster:
   damage minus damage markers. After the battle every card is untapped and the markers go away.
   ===================================================================== */
const Dig = (() => {
  const R = DDB.rules, P = DDB.phrases, RL = R.rulings, G = R.grit;
  const rx = list => list.map(([op, re]) => [op, new RegExp(re)]);
  const PH = { kept: rx(P.kept), whole: rx(P.whole), sentence: rx(P.sentence), per: rx(P.per), ongoing: rx(P.ongoing), events: rx(P.events), reactions: rx(P.reactions), consumable: rx(P.consumable) };
  const match = (list, s) => { for (const [op, re] of list) { const m = re.exec(s); if (m) return { op, m }; } return null; };
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const RESNAME = { heart: 'heart', grit: 'grit', extraroll: 'reroll', reroll: 'reroll' };       // the icon code in a card's text -> the track in the state
  const isNumbered = c => c.type === 'Power';

  // ---------------- random numbers ----------------
  // Real play uses the device's secure random source (crypto.getRandomValues): fair dice and shuffles, nothing to predict or replay.
  // Giving a seed (tests, or one typed into a Practice Dig) makes a replayable stream instead.
  function secureRng() {
    const c = globalThis.crypto, two = new Uint32Array(2), one = new Uint32Array(1);
    const f = () => { c.getRandomValues(two); return ((two[0] >>> 5) * 67108864 + (two[1] >>> 6)) / 9007199254740992; };       // 53 random bits in [0, 1)
    f.int = n => { const limit = Math.floor(4294967296 / n) * n; let v; do { c.getRandomValues(one); v = one[0]; } while (v >= limit); return v % n; };     // 0..n-1, no modulo bias
    f.state = () => null; f.restore = () => {};
    return f;
  }
  function makeRng(seed) {
    if (seed === undefined || seed === null) return secureRng();
    let a = seed >>> 0;
    const f = () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    f.int = n => Math.floor(f() * n);
    f.state = () => a; f.restore = v => { a = v >>> 0; };      // so a saved seeded Dig carries on with the same dice and shuffles
    return f;
  }
  // Fisher–Yates with an unbiased integer for every swap.
  function shuffle(state, arr) { for (let i = arr.length - 1; i > 0; i--) { const j = state.rng.int(i + 1); [arr[i], arr[j]] = [arr[j], arr[i]]; } return arr; }

  // ---------------- card text -> behaviour ----------------
  function listItems(text) { const out = []; const re = /([Ll]ose |\+)(\d+) \{(heart|grit|extraroll)\}/g; let m; while ((m = re.exec(text))) out.push({ lose: m[1] !== '+', n: Number(m[2]), res: RESNAME[m[3]] }); return out; }
  function parseSentence(s) {
    const h = match(PH.sentence, s); if (!h) return null; const m = h.m;
    switch (h.op) {
      case 'list': return { op: 'list', items: listItems(s) };
      case 'whenKept': { const k = match(PH.kept, s); return k ? { op: 'whenKept', kept: k.op } : null; }
      case 'gainHalf': case 'gainDmg': case 'survive1': case 'halve': case 'defeat': case 'noDamage': case 'echo': case 'slide': case 'fill': case 'rewind': case 'shoo':
        return { op: h.op, n: m[1] ? Number(m[1]) : undefined };
      case 'mark': return { op: 'mark', n: Number(m[1]) };
      case 'nextRoll': return { op: 'nextRoll', n: Number(m[1]) };
      case 'petTreat': return { op: 'petTreat', n: Number(m[1]) };
      case 'gainPer': { const per = match(PH.per, m[3]); return per ? { op: 'gainPer', n: Number(m[1]), res: RESNAME[m[2]], per: per.op } : null; }
      case 'markPer': { const per = match(PH.per, m[2]); return per ? { op: 'markPer', n: Number(m[1]), per: per.op } : null; }
      case 'ifNoOther': { const t = parseSentence(m[1]); return t ? { op: 'if', cond: { noOther: true }, then: t } : null; }
      case 'ifHeart': { const t = parseSentence(m[2]); return t ? { op: 'if', cond: { heartAtMost: Number(m[1]) }, then: t } : null; }
      case 'ifDmg': { const t = parseSentence(m[2]); return t ? { op: 'if', cond: { dmgAtMost: Number(m[1]) }, then: t } : null; }
      case 'burnout': { const t = parseSentence(m[1]); return t ? { op: 'seq', list: [t, { op: 'burnout', n: Number(m[2]), max: Math.min(R.line.max, Number(m[3])) }] } : null; }
      case 'look': return { op: 'look', n: Number(m[1]) };
      case 'setHeart': return { op: 'setHeart', n: Number(m[1]) };
      case 'wishing': return { op: 'wishing', n: m[1] ? Number(m[1]) : 1 };
    }
    return null;
  }
  const splitSentences = text => text.replace(/\.\s*$/, '').split(/\.\s+(?=[A-Z+])/);
  function parseEffects(text) {
    const w = match(PH.whole, text);
    if (w) { const m = w.m; return { effects: [{ op: w.op, a: m[1] === undefined ? undefined : (isNaN(Number(m[1])) ? m[1] : Number(m[1])), b: m[2] === undefined ? undefined : Number(m[2]) }], dug: [], unsupported: [] }; }
    const effects = [], dug = [], unsupported = [];
    for (const s of splitSentences(text)) {
      const wd = /^When dug, (.+)$/.exec(s);
      const e = parseSentence(wd ? wd[1] : s);
      if (!e) unsupported.push(s); else (wd ? dug : effects).push(e);
    }
    return { effects, dug, unsupported };
  }
  // An Ongoing card: one sentence of its text at a time.
  function parseOngoing(text) {
    const o = { watchers: [], mods: [], transforms: [], flags: {}, startDig: [], dug: [], actions: [], unsupported: [] };
    const w = match(PH.whole, text); if (w && w.op === 'clone') { o.flags.clone = true; return o; }
    if (w && w.op === 'risk') { o.actions.push({ op: 'risk', vs: Number(w.m[1]), n: Number(w.m[2]), low: Number(w.m[3]) }); return o; }
    for (const s of splitSentences(text)) {
      const h = match(PH.ongoing, s); if (!h) { o.unsupported.push(s); continue; }
      const m = h.m, n = i => Number(m[i]);
      switch (h.op) {
        case 'whenever': {
          const ev = match(PH.events, m[1]), re = match(PH.reactions, m[2]);
          if (!ev || !re) { o.unsupported.push(s); break; }
          const min = ev.m[1] === undefined ? 0 : Number(ev.m[1]);
          if (re.op === 'gainMore') { const res = { gainHeart: 'heart', gainGrit: 'grit', gainReroll: 'reroll' }[ev.op]; if (!res) o.unsupported.push(s); else o.flags['amp_' + res] = (o.flags['amp_' + res] || 0) + Number(re.m[1]); }
          else if (re.op === 'getBack') o.watchers.push({ ev: ev.op, min, react: { op: 'list', items: [{ lose: false, n: Number(re.m[1]), res: 'grit' }] } });
          else if (re.op === 'mark') o.watchers.push({ ev: ev.op, min, react: { op: 'mark', n: Number(re.m[1]) } });
          else o.watchers.push({ ev: ev.op, min, react: { op: 'list', items: listItems(m[2]) } });
          break;
        }
        case 'whenDug': { const e = parseSentence(m[1]); if (!e) o.unsupported.push(s); else o.dug.push(e); break; }
        case 'startDig': { const e = parseSentence(m[1]); if (!e) o.unsupported.push(s); else o.startDig.push(e); break; }
        case 'modPlain': o.mods.push({ plus: n(1) }); break;
        case 'modPer': o.mods.push({ plus: n(1), perSurvived: n(2), cap: m[3] === undefined ? Infinity : n(3) }); break;
        case 'modImm': o.mods.push({ plus: n(1), perImmediate: true, cap: n(2) }); break;
        case 'modVs': o.mods.push({ plus: n(1), vsDamage: n(2) }); break;
        case 'modLow': o.mods.push({ plus: n(2), heartAtMost: n(1) }); break;
        case 'becomes': o.transforms.push({ kind: 'becomes', from: n(1), to: n(2) }); break;
        case 'becomesMay': o.transforms.push({ kind: 'becomes', from: n(1), to: n(2), may: true }); break;
        case 'floor': o.transforms.push({ kind: 'floor', below: n(1), to: n(2) }); break;
        case 'sparkLow': o.flags.sparkLow = n(1); break;
        case 'double': o.transforms.push({ kind: 'double' }); break;
        case 'bounty': o.flags.bounty = n(1); break;
        case 'cowcatcher': o.flags.cowcatcher = true; break;
        case 'panic': o.flags.panic = true; break;
        case 'thorned': o.flags.thorned = n(1); break;
        case 'petWhistle': o.flags.petAt = n(1); break;
        case 'drone': o.flags.drone = n(1); break;
        case 'workbench': o.actions.push({ op: 'workbench', g: n(1), e: n(2), e2: n(3), g2: n(4) }); break;
        case 'scrapDealer': o.actions.push({ op: 'scrap', n: n(1), res: RESNAME[m[2]] }); break;
        case 'compactor': o.actions.push({ op: 'compactor', n: n(1) }); break;
        case 'timeWizard': o.flags.timeWizard = true; break;
        case 'afterRate': o.flags.afterRate = n(1); break;
        case 'untapAll': o.actions.push({ op: 'untapAll' }); break;
        case 'tapFor': o.actions.push({ op: 'tapFor', n: n(1), res: RESNAME[m[2]] }); break;
        case 'untapTwo': o.actions.push({ op: 'untapTwo', n: n(1) }); break;
        case 'discardSelf': o.actions.push({ op: 'discardSelf', n: n(1), res: RESNAME[m[2]] }); break;
      }
    }
    return o;
  }
  // A Consumable: what it does when dug, and each way you can use it.
  function parseConsumable(text, number) {          // number: the roll a card with a number in its corner needs (the same rule as a Power card's number)
    const c = { dug: [], abilities: [], unsupported: [] }, min = number === null || number === undefined ? 0 : number;
    const whole = match(PH.consumable, text.replace(/\.\s*$/, '')), sentences = whole && whole.op !== 'dug' ? [text.replace(/\.\s*$/, '')] : splitSentences(text);          // (a few cards are one idea over two sentences)
    for (const s of sentences) {
      const h = match(PH.consumable, s); if (!h) { c.unsupported.push(s); continue; }
      const m = h.m;
      if (h.op === 'dug') { const e = parseSentence(m[1]); if (!e) c.unsupported.push(s); else c.dug.push(e); continue; }
      const ab = { op: h.op, a: m[1] === undefined ? undefined : isNaN(Number(m[1])) ? m[1] : Number(m[1]), b: m[2] === undefined ? undefined : isNaN(Number(m[2])) ? m[2] : Number(m[2]), c: m[3], min };
      if (['gain', 'digMonsterGain', 'damageGain', 'rollGain', 'petDefeatGain', 'defeatGain'].includes(h.op)) ab.items = listItems(m[h.op === 'digMonsterGain' ? 2 : 1]);
      if (h.op === 'gainBottom') ab.items = listItems(m[1]);
      if (h.op === 'coin' || h.op === 'confidence') ab.items = [{ lose: false, n: Number(m[1]), res: 'reroll' }];
      if (h.op === 'scanner') ab.items = [{ lose: false, n: Number(m[1]), res: 'grit' }];
      if (h.op === 'generator') { ab.not = m[1]; ab.a = ab.b; }
      if (h.op === 'luck') { ab.min = Number(m[1]); ab.items = [{ lose: false, n: Number(m[2]), res: 'grit' }]; }
      c.abilities.push(ab);
    }
    return c;
  }
  // What Duct Tape (Single-Use and Ongoing) and Generator (Single-Use, but not Duct Tape) can take from your discard pile
  const fetchable = (st, ab) => st.discard.filter(x => (x.type === 'Consumable' || (ab.op === 'ductTape' && x.type === 'Ongoing')) && x.name !== ab.not);
  const cache = new Map();                                  // by card id; the text is checked too
  function compile(card) {
    const hit = cache.get(card.id); if (hit && hit.text === card.text) return hit.b;
    const b = { kind: card.type, effects: [], dug: [], unsupported: [] };
    if (card.type === 'Treasure') b.worth = Engine.gemWorth(card.text);
    else if (card.type === 'Monster') { b.ladder = Engine.damageSteps(card.text); b.loot = Engine.lootOf(card.text); if (!b.ladder) b.unsupported.push(card.text); }
    else if (isNumbered(card)) { const e = parseEffects(card.text); b.effects = e.effects; b.dug = e.dug; b.unsupported = e.unsupported; }
    else if (card.type === 'Ongoing') { b.ongoing = parseOngoing(card.text); b.dug = b.ongoing.dug; b.unsupported = b.ongoing.unsupported; }
    else if (card.type === 'Consumable') { b.cons = parseConsumable(card.text, card.number); b.dug = b.cons.dug; b.unsupported = b.cons.unsupported; }
    else { const e = parseEffects(card.text); b.effects = e.effects; b.dug = e.dug; b.unsupported = e.unsupported; }
    if (card.type === 'Treasure' && b.worth === null) b.unsupported.push(card.text);
    cache.set(card.id, { text: card.text, b }); return b;
  }
  const supported = card => compile(card).unsupported.length === 0;

  // ---------------- a Dig ----------------
  let uid = 1;
  const copy = card => ({ ...card, uid: uid++ });
  const copies = card => Array.from({ length: card.count || 1 }, () => copy(card));
  // allCards: every card. kit: Booster cards chosen for the Starter Kit.
  // opts: { seed, dice, start, extra: cards shuffled into the Mine (your acquired cards), gems: empty Kit places (Geodes face up on top), board: { crown, final } for a run }
  function start(allCards, kit = [], opts = {}) {
    const seed = opts.seed === undefined || opts.seed === null ? null : opts.seed >>> 0;                  // no seed: the secure random source
    const st = { seed, rng: makeRng(seed), dice: opts.dice ? opts.dice.slice() : null, log: [], over: null, fight: null, pending: null, flags: {}, known: 0,
      mine: [], discard: [], monsterPile: [], line: [], ongoing: [], cons: [], cloned: [], under: {}, setCount: {}, beyond: 0,
      digs: 0, monstersDug: 0, survived: 0, defeated: 0, geodeGems: 0, monsterGems: 0, panicUsed: false,
      heart: 0, reroll: 0, grit: 0, rules: { ...R.start, ...(opts.start || {}) }, kit: [], board: opts.board || null, pledge: null, hit: null };
    st.heart = st.rules.heart; st.reroll = st.rules.reroll; st.grit = st.rules.grit;
    const starting = allCards.filter(c => c.deck === R.startingDeck);
    const pet = starting.find(c => isNumbered(c));
    const mine = []; for (const c of starting) if (c !== pet) mine.push(...copies(c));
    if (pet) { st.pet = copy(pet); st.line.push({ card: st.pet, at: pet.number, base: pet.number, pet: true, tapped: false }); }
    const kitTop = [];
    for (const c of kit) { const k = copy(c); k.fromKit = true; st.kit.push(k); kitTop.push(k); }
    st.mine = shuffle(st, [...mine, ...(opts.extra || []).map(copy)]);                // everything else you own is shuffled into the Mine with the Starting cards
    // Kit places you left empty are gems: Geode cards, face up on top of the Mine right after your Kit cards (you dig them first)
    const gemBase = starting.find(c => c.type === 'Treasure'), gemCards = gemBase ? Array.from({ length: opts.gems || 0 }, () => { const g = copy(gemBase); g.fromKit = true; g.kitGem = true; return g; }) : [];
    if (!gemBase && opts.gems) st.geodeGems += opts.gems;
    st.mine.unshift(...kitTop, ...gemCards); st.known = kitTop.length + gemCards.length;   // the Starter Kit goes on top, face up, in the order you chose
    refreshPet(st);
    log(st, 'sys', `New Dig${seed === null ? "" : ` (seed ${seed})`}. Mine: ${st.mine.length} cards. ${st.pet ? st.pet.name + ' is in play.' : ''}`);
    if (st.kit.length) log(st, 'sys', `Starter Kit: ${st.kit.map(k => k.name).join(', ')}.`);
    if (gemCards.length) log(st, 'sys', `${gemCards.length} {gem} face up on top of your Mine.`);
    return st;
  }
  function log(st, kind, text, extra) { if (st.quiet) return; st.log.push({ kind, text, ...(extra || {}) }); }
  // An Ongoing card with a Cloning Machine under it does everything it does twice.
  const times = (st, o) => (st.cloned.includes(o.uid) ? 2 : 1);
  const entryOf = (st, card) => st.line.find(e => e.card === card);
  const timesE = e => (e && e.cloned ? 2 : 1);
  const flag = (st, name) => { let v; for (const o of st.ongoing) { const f = compile(o).ongoing.flags[name]; if (f !== undefined && (v === undefined || f > v || f === true)) v = f; } return v; };
  const anyFlag = (st, name) => st.ongoing.some(o => compile(o).ongoing.flags[name] !== undefined);
  const flagCard = (st, name) => st.ongoing.find(o => compile(o).ongoing.flags[name] !== undefined);
  // The Pet's number: 9, or what Pet Whistle says, or what Pet Treat says for the next Monster.
  function refreshPet(st) {
    const e = st.line.find(x => x.pet); if (!e) return;
    let at = e.base; const w = flag(st, 'petAt'); if (w !== undefined) at = Math.min(at, w); if (st.flags.petTreat) at = Math.min(at, st.flags.petTreat);
    e.at = clamp(at, R.line.min, R.line.max);
  }
  const over = st => !!st.over;

  // ---------------- resources ----------------
  function amplifier(st, res) { let n = 0; for (const o of st.ongoing) n += (compile(o).ongoing.flags['amp_' + res] || 0); return n; }
  function gain(st, res, n, src, depth = 0) {
    if (over(st) || n <= 0) return;
    const bonus = depth >= R.maxChain ? 0 : amplifier(st, res); const want = n + bonus;
    const before = st[res], cap = R.caps[res]; st[res] = Math.min(cap, before + want); const got = st[res] - before;
    log(st, 'effect', `${src}: +${n}${bonus ? ' (+' + bonus + ' more)' : ''} {${res === 'reroll' ? 'extraroll' : res}}${got < want ? ' (the track is full at ' + cap + ')' : ''}`); if (!got) why(st, FULL[res]);
    if ((got > 0 || RL.gainAtCapFires) && depth < R.maxChain) fire(st, res === 'heart' ? 'gainHeart' : res === 'grit' ? 'gainGrit' : 'gainReroll', { n: got }, depth + 1);
  }
  function lose(st, n, src) {
    if (over(st) || n <= 0) return;
    st.heart = Math.max(0, st.heart - n); log(st, 'effect', `${src}: lose ${n} {heart}`);
    if (st.heart === 0) boom(st, `${src} cost your last {heart}`);
  }
  let overSeq = 0;                                              // the order in which Digs end, across all players (for telling the results of a round in the order they happened)
  function boom(st, why) { if (st.over) return; st.over = { kind: 'boom', why, seq: ++overSeq }; st.fight = null; st.pledge = null; log(st, 'boom', `BOOM! ${why}.`); }

  // ---------------- watchers: "Whenever ..." Ongoing cards ----------------
  function fire(st, ev, data, depth) {
    if (over(st)) return;
    for (const o of st.ongoing.slice()) {
      for (const w of compile(o).ongoing.watchers) {
        if (w.ev !== ev) continue;
        const v = ev === 'takeDamage' ? data.n : ev === 'digMonster' ? data.damage : ev === 'triggers' ? data.n : ev === 'rollExact' ? data.die : ev === 'spendGrit' ? data.n : 1;
        if (ev === 'triggers' || ev === 'rollExact' ? v !== w.min : v < w.min) continue;
        run(st, [w.react], { src: o, depth });
      }
    }
  }

  // ---------------- effects ----------------
  const per = (st, key, ctx) => {
    switch (key) {
      case 'otherTriggers': return Math.max(0, (st.fight ? st.fight.rollFired.length : 1) - 1);
      case 'ongoing': return st.ongoing.length;          // (a Power card is no Ongoing card)
      case 'immediateInDiscard': return st.discard.filter(c => c.type === 'Immediate').length;
      case 'immediateInDiscardThis': return st.discard.filter(c => c.type === 'Immediate').length + ((ctx.by || ctx.src || {}).type === 'Power' ? 0 : 1);          // (Magpie doing it is no Immediate card itself)
      case 'consumableInDiscard': return st.discard.filter(c => c.type === 'Consumable').length;
      case 'survivedDig': return st.survived;
    }
    return 0;
  };
  // A card that had nothing to do says so where it lies: st.idle, by card, holds the reason (the table shows it; it is empty again at the next card you dig).
  // Whatever finds nothing to do names its reason with `why`; it counts only if nothing at all changed while the card did its thing (`doing`).
  const FULL = { heart: 'Health is already full', grit: 'Grit is already full', reroll: 'Extra Rolls are already full' };
  const NONE = { otherTriggers: 'No other card was used', immediateInDiscard: 'No Immediate cards discarded yet', immediateInDiscardThis: 'No Immediate cards discarded yet', consumableInDiscard: 'No Single-Use cards discarded yet', survivedDig: 'No Monsters survived yet' };
  const why = (st, text) => { if (!st.quiet) st.why = st.why && st.why !== text ? 'Already full' : text; };
  const sofar = st => { const f = st.fight; return JSON.stringify([st.heart, st.grit, st.reroll, st.mine.length, st.discard.length, st.line.map(e => [e.at, e.tapped]), st.ongoing.length, st.cons.length, st.flags, st.peekN, st.over, st.pending && st.pending.kind, f && [f.monster.uid, f.markers, f.result, f.rolls, f.halve, f.noDamage, f.defeat, f.surviveAt]]); };
  function doing(st, card, go) {
    if (st.quiet) return go();          // (the computer players trying things out)
    const outer = st.why, was = sofar(st); st.why = null; go();
    if (st.why && !over(st) && sofar(st) === was) { (st.idle = st.idle || {})[card.uid] = st.why; log(st, 'effect', `${card.name}: no effect. ${st.why}`); }
    st.why = outer; if (!st.why) delete st.why;
  }
  function run(st, effs, ctx) {
    for (const e of effs) { if (over(st)) return; apply(st, e, ctx); }
  }
  function putMarkers(st, n, src) { const f = st.fight; if (!f || n <= 0) return; f.markers += n; log(st, 'effect', `${src}: ${n} damage marker${n === 1 ? '' : 's'} on the Monster (${f.markers})`); markDefeat(st); }
  // Damage on the Monster that is as much as the damage it deals defeats it: it says so, and there is nothing left to defeat or to take.
  function markDefeat(st) {
    const f = st.fight; if (!f || f.defeat || f.phase !== 'after' || f.noDamage || !f.markers) return;
    const d = RL.damageOrder !== 'markersThenHalve' && f.halve ? Math.floor(f.damage / 2) : f.damage;
    if (f.markers >= d) { f.defeat = true; log(st, 'effect', `The Monster has ${f.markers} damage on it, as much as it deals (${d}): it is defeated`); }
  }
  function apply(st, e, ctx) {
    const src = ctx.src ? ctx.src.name : 'Rules', depth = ctx.depth || 0, f = st.fight;
    switch (e.op) {
      case 'list': for (const it of e.items) { if (over(st)) return; if (it.lose) lose(st, it.n, src); else gain(st, it.res, it.n, src, depth); } break;
      case 'gainHalf': gain(st, 'heart', Math.floor((f ? f.result : 0) / 2), src, depth); break;
      case 'gainDmg': gain(st, 'heart', f ? f.damage : 0, src, depth); break;
      case 'gainPer': if (!per(st, e.per, ctx)) why(st, NONE[e.per]); gain(st, e.res, e.n * per(st, e.per, ctx), src, depth); break;
      case 'markPer': if (!per(st, e.per, ctx)) why(st, NONE[e.per]); putMarkers(st, e.n * per(st, e.per, ctx), src); break;
      case 'if': {
        const ok = e.cond.noOther ? (st.fight ? st.fight.rollFired.length : 1) <= 1 : e.cond.heartAtMost !== undefined ? st.heart <= e.cond.heartAtMost : e.cond.dmgAtMost !== undefined ? !!f && f.damage <= e.cond.dmgAtMost : true;
        if (ok) apply(st, e.then, ctx); else { log(st, 'effect', `${src}: its condition is not met`); why(st, e.cond.noOther ? 'Another card was used too' : e.cond.heartAtMost !== undefined ? `You have more than ${e.cond.heartAtMost} Health` : `This Monster deals more than ${e.cond.dmgAtMost}`); }
        break;
      }
      case 'seq': for (const x of e.list) apply(st, x, ctx); break;
      case 'mark': putMarkers(st, e.n, src); break;
      case 'survive1': if (f) { f.surviveAt = e.n; log(st, 'effect', `${src}: if this Monster would BOOM you, you survive with ${e.n} {heart}`); } break;
      case 'halve': if (f) { f.halve = true; log(st, 'effect', `${src}: this Monster deals half {damage}`); markDefeat(st); } break;
      case 'defeat': if (f) { f.defeat = true; if (ctx.pet) f.byPet = true; log(st, 'effect', `${src}: the Monster is defeated`); } break;
      case 'noDamage': if (f) { f.noDamage = true; log(st, 'effect', `${src}: you take no damage`); } break;
      case 'falcon': {                                         // "Roll again": a roll like an Extra Roll (a card rolls it, so no Grit goes into it): it is your result now, and it powers up the cards that are still upright
        if (!f) break;
        const d = rollDie(st), rv = rollValue(st, f, d, 0, {}, false), v = rv.total;
        log(st, 'roll', `${src}: rolls again — ${d} → ${v}`);
        runDeferred(st); f.rollFired = []; f.die = d; f.lastDie = d; f.rolls++; f.result = v; f.parts = rv.parts;
        if (v >= e.a) { f.defeat = true; log(st, 'effect', `${src}: ${v} is ${e.a} or more — the Monster is defeated`); } else log(st, 'effect', `${src}: ${v} is not enough`);
        break;
      }
      case 'burnout': {                                       // right after it fires (never otherwise, never down): up, and no further than its max
        const en = entryOf(st, ctx.src);
        if (en && !en.pet) { const to = Math.min(e.max, en.at + e.n); if (to !== en.at) { en.at = to; log(st, 'effect', `${src} burns up to ${en.at}`); } else log(st, 'effect', `${src} is at its top, ${en.at}`); }
        break;
      }
      case 'echo': {
        const top = [...st.discard].reverse().find(c => c.type === 'Immediate');
        const b = top && compile(top);
        if (!top) { log(st, 'effect', `${src}: no Immediate card in your discard pile`); why(st, 'No Immediate card to copy yet'); }
        else if (b.effects.some(x => x.op === 'echo') || (ctx.depth || 0) >= R.maxChain) { log(st, 'effect', `${src}: the top Immediate is ${top.name} — nothing to copy`); why(st, 'Nothing to copy'); }
        else { log(st, 'effect', `${src}: does ${top.name}`); run(st, b.effects, { ...ctx, by: ctx.by || ctx.src, src: top, depth: (ctx.depth || 0) + 1 }); }
        break;
      }
      case 'slide': {
        const at = Math.floor(st.mine.length / 2); st.mine.splice(at, 0, ctx.src); ctx.moved = true; st.known = Math.min(st.known, at);
        log(st, 'effect', `${src} slides into the middle of your Mine`); break;
      }
      case 'look': { st.known = Math.max(st.known, Math.min(e.n, st.mine.length)); peek(st, src, st.mine.slice(0, e.n), 'They stay on top of your Mine, face up. 1 is dug next.'); log(st, 'effect', `${src}: look at the top ${e.n}: ${peekNames(st, e.n)}`); break; }
      case 'setHeart': st.heart = clamp(e.n, 0, R.caps.heart); log(st, 'effect', `${src}: {heart} set to ${st.heart}`); break;
      case 'fill': st.reroll = R.caps.reroll; log(st, 'effect', `${src}: {extraroll} filled to ${st.reroll}`); break;
      case 'rewind': {
        const i = lastIndex(st.discard, c => c.type === 'Immediate');
        if (i < 0) { log(st, 'effect', `${src}: no Immediate card in your discard pile`); why(st, 'No Immediate card to bring back yet'); }
        else { const [c] = st.discard.splice(i, 1); st.mine.unshift(c); st.known = Math.min(st.mine.length, st.known + 1); log(st, 'effect', `${src}: ${c.name} goes on top of your Mine`); }
        break;
      }
      case 'shoo': if (st.mine.length) { st.mine.push(st.mine.shift()); st.known = Math.max(0, st.known - 1); log(st, 'effect', `${src}: the top card of your Mine goes to the bottom, unseen`); } break;
      case 'wishing': {
        const moved = []; for (let k = 0; k < e.n; k++) { const i = lastIndex(st.discard, c => c.type === 'Immediate'); if (i < 0) break; moved.push(st.discard.splice(i, 1)[0]); }
        if (!moved.length) why(st, 'No Immediate cards to bring back yet');
        st.mine.push(...moved); shuffle(st, st.mine); st.known = 0; log(st, 'effect', `${src}: ${moved.length ? moved.map(c => c.name).join(', ') + ' shuffled back into your Mine' : 'no Immediate cards in your discard pile'}`); break;
      }
      case 'clover': st.flags.clover = e.a; log(st, 'effect', `${src}: your next Monster is a ${e.a} without rolling`); break;
      case 'nextRoll': st.flags.nextRoll = (st.flags.nextRoll || 0) + e.n; log(st, 'effect', `${src}: +${e.n} to your next roll`); break;
      case 'petTreat': if (f) st.flags.petTreatNext = e.n; else st.flags.petTreat = e.n; refreshPet(st);          // (done by Magpie in a battle, it waits for the next one)
        log(st, 'effect', `${src}: for your next Monster, your Pet triggers on ${e.n}`); break;
      case 'oldmap': {
        const top = st.mine[0];
        if (!top) break;
        peek(st, src, [top], top.type === 'Monster' ? 'A Monster: it goes to the bottom of your Mine.' : 'Not a Monster: it stays on top of your Mine, face up.');
        if (top.type === 'Monster') { st.mine.push(st.mine.shift()); st.known = Math.max(0, st.known - 1); log(st, 'effect', `${src}: top card is ${top.name} — moved to the bottom`); } else { st.known = Math.max(st.known, 1); log(st, 'effect', `${src}: top card is ${top.name} — it stays`); }
        break;
      }
      case 'stink': {
        const n = Math.min(e.a, st.mine.length), top = st.mine.splice(0, n), keep = top.filter(c => c.type !== 'Monster'), gone = top.filter(c => c.type === 'Monster');
        peek(st, src, top, (gone.length ? `${gone.length} Monster${gone.length === 1 ? '' : 's'} moved to the bottom of your Mine.` : 'No Monsters here.') + (keep.length ? ' The rest stay on top, face up.' : ''), top.map(c => (c.type === 'Monster' ? 'bottom' : String(keep.indexOf(c) + 1))));
        st.mine = [...keep, ...st.mine, ...gone]; st.known = Math.max(st.known, n) - gone.length; log(st, 'effect', `${src}: top ${n}: ${top.map(c => c.name).join(', ')} — ${gone.length} Monster(s) to the bottom`); break;
      }
      case 'radar': {
        const n = Math.min(e.a, st.mine.length), top = st.mine.splice(0, n), mons = top.filter(c => c.type === 'Monster').length;
        shuffle(st, top); st.mine.unshift(...top); st.known = Math.max(st.known, n);          // they go back on top, shuffled, and face up: nobody has to remember them
        peek(st, src, top, (mons ? `${mons} Monster${mons === 1 ? '' : 's'}: +${e.b * mons} {heart}.` : 'No Monsters, so no {heart}.') + ' They go back on top, shuffled and face up. 1 is dug next.');
        log(st, 'effect', `${src}: top ${n} had ${mons} Monster(s); shuffled back on top`); gain(st, 'heart', e.b * mons, src, depth); break;
      }
      case 'crystal': {
        const n = Math.min(e.a, st.mine.length), top = st.mine.splice(0, n);
        const play = top.filter(c => c.type === 'Ongoing'), back = top.filter(c => c.type !== 'Ongoing');
        st.mine.unshift(...back); st.known = Math.max(st.known, n) - play.length; log(st, 'effect', `${src}: top ${n}: ${top.map(c => c.name).join(', ')}`);
        peek(st, src, top, (play.length ? `${play.length} Ongoing card${play.length === 1 ? '' : 's'} put into play.` : 'No Ongoing cards.') + ' The rest go back on top, face up. 1 is dug next.', top.map(c => (c.type === 'Ongoing' ? 'played' : String(back.indexOf(c) + 1))));
        for (const c of play) { if (over(st)) break; place(st, c, depth + 1); }
        break;
      }
      case 'reveal': {
        const want = e.a === 'Immediate' ? ['Immediate'] : ['Ongoing'], seen = [];
        let hit = null;
        while (st.mine.length) { const c = st.mine.shift(); if (want.includes(c.type)) { hit = c; break; } seen.push(c); }
        st.mine.push(...seen); shuffle(st, st.mine); st.known = 0;
        if (!hit) { log(st, 'effect', `${src}: no ${e.a} card in your Mine`); why(st, `No ${e.a} card left in your Mine`); }
        else { peek(st, src, [hit], `Found it, after looking at ${seen.length} other card${seen.length === 1 ? '' : 's'}. The rest are shuffled back.`); log(st, 'effect', `${src}: found ${hit.name} (revealed ${seen.length} others, shuffled back)`); if (hit.type === 'Immediate') playImmediate(st, hit, depth + 1, true); else place(st, hit, depth + 1); }
        break;
      }
      case 'cave': {
        let n = 0, guard = st.mine.length + R.maxChain;           // cards that slide back into the Mine (Boomerang) must not make this loop forever
        while (st.mine.length && !over(st) && guard-- > 0) {
          const c = st.mine.shift(); st.known = Math.max(0, st.known - 1);
          if (c.type === 'Monster') { st.mine.unshift(c); st.known = 1; peek(st, src, [c], `A Monster, after ${n} card${n === 1 ? '' : 's'} dug. It goes back on top of your Mine, face up.`); log(st, 'effect', `${src}: found ${c.name} — it goes back on top, face up`); return; }
          n++; log(st, 'dig', `${src}: digs ${c.name}`); resolveDug(st, c, depth + 1);
        }
        log(st, 'effect', `${src}: dug ${n} cards and found no Monster`); break;
      }
      case 'sneak': {
        for (let k = 0; k < (e.a || 1) && !over(st); k++) {          // (a Cloning Machine among them waits for its place until both are dug)
          const c = st.mine.shift(); st.known = Math.max(0, st.known - 1);
          if (!c) { log(st, 'effect', `${src}: your Mine is empty`); break; }
          log(st, 'dig', `${src}: digs ${c.name}`); resolveDug(st, c, depth + 1, { autoDefeat: true });
        }
        break;
      }
      case 'clone': break;                                // an Ongoing card; handled when placed
      case 'whenKept': break;                             // only matters in Prep (Booster Pack)
    }
  }
  const immediates = st => st.discard.filter(c => c.type === 'Immediate');          // (the last one is on top)
  const lastIndex = (arr, fn) => { for (let i = arr.length - 1; i >= 0; i--) if (fn(arr[i])) return i; return -1; };
  // A card that looks at your Mine shows you what it saw: a pop-up with those cards and what came of it (the Mine itself may be shuffled again straight after).
  const peek = (st, src, cards, note, tags) => { st.peekN = (st.peekN || 0) + 1; st.peek = { n: st.peekN, src: String(src), cards: cards.map((c, i) => ({ id: c.id, uid: c.uid, tag: tags ? tags[i] : (cards.length > 1 ? String(i + 1) : '') })), note }; };
  const peekNames = (st, n) => st.mine.slice(0, n).map(c => c.name).join(', ') || 'nothing';

  // ---------------- digging ----------------
  function place(st, c, depth) {                           // a Power or an Ongoing card comes into play
    const b = compile(c);
    if (isNumbered(c)) { st.line.push({ card: c, at: c.number, base: c.number, tapped: false }); log(st, 'dig', `${c.name} is in play at ${c.number}`); }
    else { st.ongoing.push(c); log(st, 'dig', `${c.name} is in play`); if (b.ongoing.flags.clone) st.pending = { kind: 'clone', card: c }; }
    doing(st, c, () => {
      if (b.dug.length) run(st, b.dug, { src: c, depth });
      refreshPet(st);
      if (isNumbered(c) || over(st)) return;
      if (c.fromKit && st.monstersDug === 0) for (const e of b.ongoing.startDig) run(st, [e], { src: c, depth });     // "at the start of each Dig": your kit is how a Dig starts
      else if (b.ongoing.startDig.length) why(st, 'It only works from your Starter Kit');
      if (st.monstersDug > 0 && !st.fight && b.ongoing.transforms.some(t => t.kind === 'double')) why(st, 'You have already met your first Monster');
      if (b.ongoing.flags.bounty !== undefined && st.board && st.board.final) why(st, 'Gems do not count in the last round');
    });
  }
  function placeConsumable(st, c, depth) {                 // a Consumable goes to your play area; you use it when you choose (see useConsumable)
    st.cons.push(c); log(st, 'dig', `${c.name} is in your play area`);
    const b = compile(c); if (b.dug.length) doing(st, c, () => run(st, b.dug, { src: c, depth }));
  }
  function playImmediate(st, c, depth, revealed = false) {
    const ctx = { src: c, depth };
    log(st, 'dig', `${c.name} (Immediate)`);
    doing(st, c, () => run(st, compile(c).effects, ctx));
    if (!ctx.moved) st.discard.push(c);
    if (!revealed) fire(st, 'digImmediate', {}, depth + 1);
  }
  // The gauntlet: after all 9 Monsters of the Mine, the Mine gives out Monsters with no card, only a number: 8, then 1 more each time. They are known before you dig them (face up on the empty Mine); they pay no Loot.
  const bonusCard = dmg => ({ id: 'BONUS', name: 'Gauntlet Monster', type: 'Monster', number: null, deck: '', count: 1, text: `{damage} ${dmg}`, bonus: true, uid: uid++, damageNow: dmg });
  const bonusDamage = st => Math.min(R.beyond.maxDamage, R.beyond.firstDamage + st.beyond);
  function peekBonus(st) { const dmg = bonusDamage(st); if (!st.bonusNext || st.bonusNext.damageNow !== dmg) st.bonusNext = bonusCard(dmg); return st.bonusNext; }
  function resolveDug(st, c, depth = 0, opt = {}) {
    if (over(st)) return;
    const b = compile(c);
    if (c.type === 'Treasure') { st.discard.push(c); st.geodeGems += b.worth || 0; log(st, 'dig', `${c.name}: +${b.worth} {gem}`); }
    else if (c.type === 'Immediate') playImmediate(st, c, depth);
    else if (isNumbered(c) || c.type === 'Ongoing') place(st, c, depth);
    else if (c.type === 'Consumable') placeConsumable(st, c, depth);
    else if (c.type === 'Monster') startFight(st, c, opt);
    refreshPet(st);
  }
  function dig(st) {
    if (!can(st).dig) return false;
    // (a fix: in the last round nobody can bank, so a Mine that only goes round in a loop, such as a lone Boomerang or Echo with Rewind Tape,
    //  would never reach a Monster and the round could never end. After R.endless.cards cards in a row with no Monster, the Dig ends and keeps its number.
    //  A Mine that beats everything ends at R.mostMonsters: see finishFight.)
    if (st.board && st.board.final) {
      const fl = st.flags;
      if (fl.loopMon !== st.monstersDug || fl.loopAt === undefined) { fl.loopMon = st.monstersDug; fl.loopAt = st.digs; }
      if (st.digs - fl.loopAt >= R.endless.cards) { const s = score(st); st.over = { kind: 'bank', looped: true, ...s, seq: ++overSeq }; log(st, 'sys', `Your Mine only goes round in a loop, so your Dig ends here: you keep ${s.survived} Monster${s.survived === 1 ? '' : 's'} survived.`); return true; }
    }
    st.digs++; st.hit = null; delete st.idle;
    st.flags.lastOutcome = undefined; let c = st.mine.shift(); st.known = Math.max(0, st.known - 1);
    if (!c) { c = peekBonus(st); st.bonusNext = null; st.beyond++; log(st, 'dig', `Your Mine is empty — a ${c.name} appears`); }
    else log(st, 'dig', `You dig ${c.name}`);
    st.last = c;
    const opts = digOptions(st, c);
    if (opts.length) { st.pending = { kind: 'dug', card: c, options: opts }; log(st, 'dig', `${c.name}: you may use ${opts.map(o => o.name).join(' or ')} instead of resolving it`); return true; }
    resolveDug(st, c);
    return true;
  }
  // Cards that let you do something else with a card you have just dug (Shoo Spray: put it on the bottom of the Mine; Time Wizard: shuffle an Immediate card back).
  function digOptions(st, c) {
    const out = [];
    if (c.id === 'BONUS') return out;
    for (const k of st.cons) if (compile(k).cons.abilities.some(a => a.op === 'shoo')) out.push({ kind: 'shoo', card: k, name: k.name });
    if (c.type === 'Immediate') { const w = flagCard(st, 'timeWizard'); if (w) out.push({ kind: 'wizard', card: w, name: w.name }); }
    return out;
  }
  // The choice for a dug card: 'resolve' (the usual), or the uid of the card you use on it.
  function chooseDug(st, how) {
    const p = st.pending; if (!p || p.kind !== 'dug') return false;
    const c = p.card; st.pending = null;
    const o = how === 'resolve' || how === undefined ? null : p.options.find(x => String(x.card.uid) === String(how));
    if (!o) { resolveDug(st, c); return true; }
    if (o.kind === 'shoo') { discardCons(st, o.card); st.mine.push(c); st.last = c; log(st, 'effect', `${o.card.name}: ${c.name} goes to the bottom of your Mine instead`); }
    else { st.mine.push(c); shuffle(st, st.mine); st.known = 0; log(st, 'effect', `${o.card.name}: ${c.name} is shuffled back into your Mine`); }
    refreshPet(st);
    return true;
  }

  // ---------------- the Monster roll ----------------
  function rollDie(st) { if (st.dice && st.dice.length) return st.dice.shift(); return 1 + st.rng.int(R.die); }
  function startFight(st, m, opt = {}) {
    st.monstersDug++;
    const set = m.id, n = st.setCount[set] = (st.setCount[set] || 0) + 1, b = compile(m), lad = b.ladder || [0];          // (a Monster whose text is no damage ladder deals nothing rather than crash)
    const dmg = m.bonus ? m.damageNow : lad[Math.min(n, lad.length) - 1];
    const prev = st.fight;                                    // a Monster dug by Sneak Attack while another is being faced must not replace it
    const f = st.fight = { monster: m, damage: dmg, step: m.bonus ? undefined : Math.min(n, lad.length), phase: 'before', die: null, result: 0, lastDie: null, first: st.monstersDug === 1, fixed: null,
      markers: 0, halve: false, noDamage: false, defeat: false, byPet: false, surviveAt: null, rolls: 0, again: false, plan: 0, spent: 0, rollSpent: 0, pre: {}, parts: [],
      fired: [], rollFired: [], deferred: [], used: [], n: st.monstersDug, finisher: null, finisherUsed: false, faced: false };
    log(st, 'dig', `${m.name}${m.bonus ? '' : ' #' + n} — deals ${dmg} {damage}`);
    if (!prev && st.flags.petTreatNext) { st.flags.petTreat = st.flags.petTreatNext; delete st.flags.petTreatNext; }
    refreshPet(st);
    const cow = st.ongoing.find(o => compile(o).ongoing.flags.cowcatcher);
    if (cow) { f.noDamage = true; log(st, 'effect', `${cow.name}: this Monster deals no {damage}`); st.ongoing.splice(st.ongoing.indexOf(cow), 1); st.discard.push(cow); log(st, 'effect', `${cow.name} is discarded`); }
    if (opt.autoDefeat) { fire(st, 'digMonster', { damage: dmg }, 1); f.defeat = true; log(st, 'effect', `The Monster is defeated without a roll`); if (!over(st)) finishFight(st, true, 0, !!prev); st.fight = over(st) ? null : prev; return; }
    fire(st, 'digMonster', { damage: dmg }, 1);
    if (over(st)) return;
    if (st.flags.clover !== undefined) { f.fixed = st.flags.clover; delete st.flags.clover; f.phase = 'after'; f.result = f.fixed; f.parts = [{ label: 'Fixed', v: f.fixed }]; log(st, 'roll', `No roll: your power is ${f.fixed}`); }
  }
  // What a roll adds up to: the die (or dice), the Grit you spent, the cards' bonuses, then what cards change the result into. Never the bare die.
  function modsTotal(st, f) {
    let t = 0;
    for (const o of st.ongoing) for (const m of compile(o).ongoing.mods) {
      if (m.vsDamage !== undefined && !(f.damage >= m.vsDamage)) continue;
      if (m.heartAtMost !== undefined && !(st.heart <= m.heartAtMost)) continue;
      let v = m.plus;
      if (m.perSurvived) v = Math.min(m.cap, m.plus * Math.floor(st.survived / m.perSurvived));
      if (m.perImmediate) v = Math.min(m.cap, m.plus * st.discard.filter(c => c.type === 'Immediate').length);
      t += v;
    }
    return t;
  }
  function transform(st, f, r, pre) {
    const ts = []; for (const o of st.ongoing) for (const t of compile(o).ongoing.transforms) { if (t.may) continue; ts.push({ ...t, n: 1 }); }          // (a "you may" card only does something when you use it: see useMod)
    for (const kind of RL.transformOrder) {
      if (kind === 'double') { if (f.first) for (const t of ts) if (t.kind === 'double') r *= 2; if (pre && pre.double) r *= 2 ** pre.double; continue; }
      for (const t of ts) {
        if (t.kind !== kind) continue;
        if (kind === 'becomes' && r === t.from) r = t.to;
        else if (kind === 'floor' && r < t.below) r = t.to;
      }
    }
    return r;
  }
  // The result of one roll with this die: { total, parts }. `pre` holds the "before any roll" Consumables you used; `grit` is the roll boost from Grit.
  function rollValue(st, f, die, grit, pre, next) {          // next: a roll that uses up "+2 to your next roll"
    const parts = []; let d = die; pre = pre || {};
    if (pre.set) { d = pre.set; parts.push({ label: 'Die made', v: d }); } else parts.push({ label: 'Die', v: d });
    if (pre.second) { d += pre.second; parts.push({ label: 'Second die', v: pre.second }); }
    let r = d;
    if (grit) { parts.push({ label: 'Grit', v: grit }); r += grit; }
    let mt = modsTotal(st, f) + (pre.plus || 0) + (next ? (st.flags.nextRoll || 0) : 0); if (mt) { parts.push({ label: 'Cards', v: mt }); r += mt; }
    const t = transform(st, f, r, pre); if (t !== r) parts.push({ label: 'Cards change it to', v: t, set: true });
    return { total: t, parts, raw: r };
  }
  function result(st) {
    const f = st.fight; if (!f) return null;
    return { total: f.result, parts: f.parts || [], die: f.die };
  }
  const resultTotal = st => (st.fight ? st.fight.result : 0);
  // ---- Grit ----
  const gritLeft = (st, f) => Math.max(0, st.grit);          // what you may spend: all you have (the only limit is what the track can hold)
  function planGrit(st, n) {                                  // before a roll: how much Grit goes into it (+1 each). Nothing is spent until you roll.
    const f = st.fight; if (!f || f.phase !== 'before' || over(st)) return false;
    f.plan = clamp(Math.floor(n), 0, gritLeft(st, f)); return true;
  }
  const planBoost = (st, f) => { const d = flag(st, 'drone'); return f.plan * G.before + (f.plan > 0 && d !== undefined ? d - G.before : 0); };
  function spentOnRoll(st, f) {                                // "Whenever you spend 3+ Grit on one roll": once a roll's Grit reaches the number, the watchers hear of it
    for (const o of st.ongoing) for (const w of compile(o).ongoing.watchers) if (w.ev === 'spendGrit' && f.rollSpent >= w.min && !(f.caddy || (f.caddy = {}))[o.uid + ':' + f.rolls]) { f.caddy[o.uid + ':' + f.rolls] = true; run(st, [w.react], { src: o, depth: 0 }); }
  }
  // After the roll: 3 Grit is +1 to the result (the cards it now reaches are powered up); a card can make it 2.
  const gritAfterCost = st => { const r = flag(st, 'afterRate'); return r === undefined ? G.after : Math.min(G.after, r); };
  function spendGrit(st, steps = 1) {
    const f = st.fight; if (!f || f.phase !== 'after' || over(st)) return false;
    const cost = steps * gritAfterCost(st); if (steps < 1 || cost > gritLeft(st, f)) return false;
    st.grit -= cost; f.spent += cost; f.rollSpent += cost;
    f.result += steps; f.parts = [...f.parts, { label: 'Grit after', v: steps }];
    log(st, 'effect', `You spend ${cost} {grit}: +${steps} to your power → ${f.result}`);
    spentOnRoll(st, f); return true;
  }
  // Would one more spend of Grit after the roll power up a card you cannot use now? (Otherwise the game does not suggest it.)
  function gritUseful(st) {
    const f = st.fight; if (!f || over(st) || f.phase !== 'after' || !canSpendGrit(st)) return false;
    const c = clone(st), g = c.fight; if (!g || !spendGrit(c)) return false;
    return eligible(c).length + usable(c).length + mayUse(c).length > eligible(st).length + usable(st).length + mayUse(st).length;
  }
  function canSpendGrit(st) { const f = st.fight; return !!f && !over(st) && f.phase === 'after' && gritLeft(st, f) >= gritAfterCost(st); }
  // ---- rolling ----
  function roll(st) {
    if (!can(st).roll) return false;
    const f = st.fight;
    if (f.deferred.length) runDeferred(st);          // what was waiting for the other cards of the last roll happens now
    f.rollSpent = 0;
    const boost = planBoost(st, f);
    if (f.plan > 0) { st.grit -= f.plan; f.spent += f.plan; f.rollSpent = f.plan; log(st, 'effect', `You spend ${f.plan} {grit} before the roll: +${boost}`); }
    const pre = f.pre; f.pre = {}; const grit = f.plan; f.plan = 0;
    const d = pre.set ? rollDie(st) && pre.set : rollDie(st), d2 = pre.twice ? rollDie(st) : 0;
    const rv = rollValue(st, f, d, boost, { ...pre, second: d2 || undefined }, true);
    f.die = d; f.lastDie = d; f.rolls++; f.phase = 'after'; f.again = false; f.rollFired = [];          // (damage already on the Monster may be enough: see markDefeat, after the result is added up)
    delete st.flags.nextRoll; delete f.risked; delete f.risk;
    log(st, 'roll', `You roll ${pre.set ? `a 6 (made by a card)` : d}${d2 ? ` and ${d2}` : ''} → ${rv.total}`);
    if (grit) spentOnRoll(st, f);
    fire(st, 'rollExact', { die: d }, 1);
    applyRoll(st, f, rv);
    return true;
  }
  // A roll has a value: that is your result now (an Extra Roll does not keep the best one), and the cards that are still upright and at or below it are powered up.
  function applyRoll(st, f, rv) {
    f.result = rv.total; f.parts = rv.parts; f.lastTotal = rv.total;
    markDefeat(st);          // damage already on the Monster may be as much as it deals
    afterRoll(st, f);
  }
  function afterRoll(st, f) {                                // free Extra Rolls from Ongoing cards that look at the result
    if (over(st) || st.fight !== f) return;
    const lim = flag(st, 'sparkLow');
    if (lim !== undefined && !f.sparkUsed && f.result <= lim && f.fixed === null) { f.sparkUsed = true; const o = flagCard(st, 'sparkLow'); log(st, 'roll', `${o.name}: your power is ${lim} or less — a free Extra Roll`); f.phase = 'before'; f.again = true; }
  }
  const freeSpin = st => false;
  function reroll(st, opt = {}) {
    const c = can(st); if (!c.reroll) return false;
    const f = st.fight, th = flag(st, 'thorned'), useHealth = !!th && (opt.withHealth || st.reroll <= 0);
    if (useHealth) { lose(st, th, 'Thorned Gadget'); if (over(st)) return true; } else { st.reroll -= 1; fire(st, 'spendReroll', {}, 1); }
    log(st, 'roll', `You take an Extra Roll${useHealth ? ' (paid with {heart})' : ''}`);
    f.phase = 'before'; f.again = true; return true;          // you may put Grit and Consumables into this roll too; then you roll
  }
  // For the AI and tests: an Extra Roll and the roll at once, with `grit` Grit put into it.
  function rerollNow(st, grit = 0, opt = {}) { if (!reroll(st, opt)) return false; if (st.fight && st.fight.phase === 'before') { planGrit(st, grit); roll(st); } return true; }

  // ---------------- using the cards the result reaches ----------------
  // A card is powered up when it is upright and its number is at or below your result. It is OFFERED when everything it asks for is true right now:
  // "If you have 4 {heart} or less, ..." does nothing at 7 {heart}, so it waits (still upright) for a time when it does.
  const needHeart = (st, effs) => {                                   // the most {heart} you may have for this card to do anything, or null when it asks nothing of the kind (or is met)
    let need = null;
    for (const e of effs) {
      if (e.op === 'seq') { const n = needHeart(st, e.list); if (n === null) return null; need = n; continue; }
      if (e.op === 'if' && e.cond && e.cond.heartAtMost !== undefined && st.heart > e.cond.heartAtMost) { need = e.cond.heartAtMost; continue; }
      return null;                                                    // some effect has no such condition: the card does something
    }
    return need;
  };
  const unmetFor = (st, entry) => needHeart(st, compile(entry.card).effects);
  // A card with nothing left to do is not offered: one that only softens the damage once there is no damage left to take, one that only defeats the Monster once it is defeated,
  // one that only heals you at full Health, one that only gives what the track is already full of.
  const flatOps = effs => effs.flatMap(e => e.op === 'seq' ? flatOps(e.list) : [e]);
  const heals = e => (e.op === 'list' && e.items.every(it => !it.lose && it.res === 'heart')) || e.op === 'gainHalf' || e.op === 'gainDmg' || (e.op === 'gainPer' && e.res === 'heart');
  function pointless(st, entry) {
    const f = st.fight, effs = flatOps(compile(entry.card).effects), ops = effs.map(e => e.op);
    if (!ops.length) return false;
    if (effs.every(e => e.op === 'if' && e.cond.dmgAtMost !== undefined && f.damage > e.cond.dmgAtMost)) return true;          // "If this Monster's damage is 3 or less": it is not
    if (st.heart >= R.caps.heart && effs.every(heals)) return true;
    if (effs.every(e => e.op === 'list' && e.items.every(it => !it.lose && st[it.res] >= R.caps[it.res]))) return true;
    if (effs.every(e => e.op === 'if' && e.cond && e.cond.noOther && (f.rollFired.some(x => x !== entry) || (e.then && e.then.op === 'list' && e.then.items.every(it => !it.lose && st[it.res] >= R.caps[it.res]))))) return true;          // "If no other card triggers": not once another has, and not when there is no room for what it gives
    const soften = ['mark', 'markPer', 'halve', 'noDamage', 'survive1'];
    if (f.defeat) return ops.every(o => soften.includes(o) || o === 'defeat');
    return previewDamage(st) === 0 && ops.every(o => soften.includes(o));
  }
  // A card that only saves you from BOOM (Lucky Cricket) is never tapped by you: it works by itself, at the moment the damage would knock you out.
  const autoOnly = e => { const ops = flatOps(compile(e.card).effects).map(x => x.op); return ops.length > 0 && ops.every(o => o === 'survive1'); };
  function eligible(st, withAuto) {
    const f = st.fight; if (!f || f.phase !== 'after' || over(st)) return [];
    return st.line.filter(e => !e.tapped && e.at <= f.result && unmetFor(st, e) === null && !pointless(st, e) && (withAuto || !autoOnly(e))).sort((a, b) => a.at - b.at || st.line.indexOf(a) - st.line.indexOf(b));
  }
  // Effects that need to know which OTHER cards were used ("for each other card that triggers", "if no other card triggers") wait until you have chosen.
  const needsFinal = effs => effs.some(e => (e.op === 'gainPer' && e.per === 'otherTriggers') || (e.op === 'if' && e.cond && e.cond.noOther) || (e.op === 'seq' && needsFinal(e.list)));
  // Use a card: it does its thing (twice with a Cloning Machine under it) and lies down until the battle is over.
  function trigger(st, entry, hold) {
    const f = st.fight; if (!f || over(st) || !eligible(st, true).includes(entry)) return false;
    const effs = compile(entry.card).effects;
    entry.tapped = true; f.fired.push(entry); f.rollFired.push(entry);
    log(st, 'roll', `You use ${entry.card.name} (${entry.at})${needsFinal(effs) ? ' — it counts the other cards once you have chosen' : ''}`, { card: entry.card.uid });
    if (needsFinal(effs)) f.deferred.push(entry);
    else doing(st, entry.card, () => { for (let k = 0; k < timesE(entry) && !over(st) && st.fight === f; k++) run(st, effs, { src: entry.card, depth: 0, pet: !!entry.pet }); });
    if (!over(st) && st.fight === f) fire(st, 'triggers', { n: f.rollFired.length }, 1);
    if (!hold && st.fight === f && !over(st) && f.deferred.length && !eligible(st).length) runDeferred(st);          // no other card can be used any more: "if no other card triggers" is settled
    if (st.fight === f && !over(st) && f.finisher && f.defeat) { discardCons(st, f.finisher); f.finisher = null; }
    return true;
  }
  const triggerFully = trigger;
  function triggerAll(st) {                                // the order a hurried player would use: your Pet first, then lowest number first, again and again while a card raises the result
    const f = st.fight;
    const pet0 = eligible(st).find(e => e.pet); if (pet0) trigger(st, pet0, true);
    for (let n = 0; n < 6 && st.fight && !over(st); n++) { const m = mayUse(st); if (!m.length) break; useMod(st, m[0]); }          // (what you may change comes first: a changed result can reach more cards)
    for (let n = 0; n < 60 && st.fight === f && !over(st); n++) { const el = eligible(st); if (!el.length) break; trigger(st, el.find(e => e.pet) || el[0], true); }
    if (st.fight === f && f && f.deferred.length && !over(st)) runDeferred(st);
    if (st.fight === f && f && f.defeat) useAllDefeat(st);          // a defeated Monster: the cards that react to it are used too
  }
  // "Whenever you defeat a Monster, ...": these Ongoing cards glow once the Monster is defeated and you tap them (or Use all), so you can follow what happens. Unused ones are skipped when you dig on.
  function defeatReady(st) {
    const f = st.fight; if (!f || !f.defeat || f.phase !== 'after' || over(st)) return [];
    const used = f.defeatUsed || [], out = [];
    for (const o of st.ongoing) for (const w of compile(o).ongoing.watchers) if (w.ev === 'defeat' && !used.includes(o.uid)) out.push({ card: o, w });
    return out;
  }
  function useDefeat(st, card) {
    const r = defeatReady(st).find(x => x.card === card); if (!r) return false;
    const f = st.fight; (f.defeatUsed = f.defeatUsed || []).push(card.uid);
    log(st, 'effect', `${card.name}: you defeated the Monster`); run(st, [r.w.react], { src: card, depth: 1 }); return true;
  }
  function useAllDefeat(st) { let n = 0; for (const r of defeatReady(st)) if (useDefeat(st, r.card)) n++; return n; }
  function runDeferred(st) {
    const f = st.fight; const list = f.deferred.splice(0);
    for (const e of list) { if (over(st)) return; doing(st, e.card, () => { for (let k = 0; k < timesE(e); k++) run(st, compile(e.card).effects, { src: e.card, depth: 0 }); }); }
  }

  // ---------------- Consumables ----------------
  function discardCons(st, c) {
    const i = st.cons.indexOf(c); if (i >= 0) st.cons.splice(i, 1);
    st.discard.push(c); log(st, 'effect', `${c.name} is discarded`);
    fire(st, 'discardConsumable', {}, 1);
  }
  const dmgNow = st => previewDamage(st);
  const inFight = st => !!st.fight && !over(st);
  const after = st => inFight(st) && st.fight.phase === 'after';
  const before = st => inFight(st) && st.fight.phase === 'before';
  const idleOK = st => !over(st) && !st.pending;
  // Can this ability be used right now? Returns true, or false. (`ab`: one entry of the card's abilities)
  function abilityOK(st, c, ab) {
    const f = st.fight;
    if (over(st) || st.pending) return false;
    switch (ab.op) {
      case 'shoo': return false;                                  // it works when you dig a card (see chooseDug)
      case 'gain': case 'gainBottom': case 'gainPerCard': case 'scanner': case 'refresh': return true;
      case 'ifHeartIs': return st.heart === ab.a;
      case 'gainHalfRoll': return after(st);
      case 'preSet': return before(st) && !f.pre.set && !f.pre.twice;
      case 'preDouble': return before(st);
      case 'preTwice': return before(st) && !f.pre.set && !f.pre.twice;
      case 'prePlusVs': return before(st) && f.damage >= ab.a;
      case 'prePlusBooster': case 'confidence': return before(st);
      case 'dire': return after(st) && f.result <= st.heart && f.fixed === null;
      case 'beating': return after(st) && f.result >= ab.min && dmgNow(st) >= st.heart && f.surviveAt === null;
      case 'blast': return after(st) && dmgNow(st) > 0;
      case 'digMonsterGain': return inFight(st) && f.damage >= ab.a;
      case 'ductTape': return true;
      case 'generator': return true;
      case 'finisher': return after(st) && !f.defeat && !f.finisherUsed && !f.byPet && f.fixed === null;
      case 'damageGain': return !!st.hit && !st.fight && st.hit.result >= ab.min;          // after the damage is taken, until you dig on
      case 'goodFortune': return st.discard.some(x => x.type === 'Immediate');
      case 'luck': return after(st) && f.fixed === null;
      case 'coin': return after(st) && f.lastDie !== null && f.lastDie <= 2;
      case 'inverter': return after(st);
      case 'putDamage': return inFight(st);
      case 'vial': return after(st);
      case 'rollGain': return after(st) && f.result >= ab.min;
      case 'timeTurner': return st.discard.some(x => x.type === 'Immediate');
      case 'unstable': return after(st) && f.fixed === null && f.result <= 2;
      case 'petDefeatGain': return inFight(st) && st.fight.defeat && st.fight.byPet;
      case 'defeatGain': return inFight(st) && st.fight.defeat;
      case 'untapAll': return inFight(st) && st.line.some(e => e.tapped);
      case 'refresh': return inFight(st) && (st.line.some(e => e.tapped) || st.heart < R.caps.heart);
    }
    return false;
  }
  // The Consumables you could use now: [{ card, ab }]
  function usable(st) {
    const out = [];
    for (const c of st.cons) for (const ab of compile(c).cons.abilities) if (abilityOK(st, c, ab)) out.push({ card: c, ab });
    return out;
  }
  function useConsumable(st, c, opt = {}) {
    const found = usable(st).find(x => x.card === c && (opt.op === undefined || x.ab.op === opt.op)); if (!found) return false;
    const ab = found.ab, f = st.fight, src = c.name, ctx = { src: c, depth: 0 };
    let keep = false, discard = true;
    switch (ab.op) {
      case 'gain': case 'digMonsterGain': case 'damageGain': case 'rollGain': case 'petDefeatGain': case 'defeatGain': case 'ifHeartIs':
        if (ab.op === 'ifHeartIs') gain(st, 'heart', ab.b, src); else run(st, [{ op: 'list', items: ab.items }], ctx); break;
      case 'gainBottom': run(st, [{ op: 'list', items: ab.items }], ctx); st.cons.splice(st.cons.indexOf(c), 1); st.mine.push(c); st.known = Math.max(0, Math.min(st.known, st.mine.length - 1)); log(st, 'effect', `${src} goes on the bottom of your Mine`); discard = false; fire(st, 'discardConsumable', {}, 1); break;
      case 'gainHalfRoll': gain(st, 'heart', Math.ceil(f.result / 2), src); break;
      case 'gainPerCard': gain(st, 'heart', ab.a * (ab.b === 'Single-Use card' ? st.discard.filter(x => x.type === 'Consumable').length + (ab.c ? 1 : 0) : st.discard.filter(x => x.deck === DDB.run.boosterDeck).length), src); break;
      case 'preSet': f.pre.set = ab.a; log(st, 'effect', `${src}: your next roll's die will be a ${ab.a}`); break;
      case 'preDouble': f.pre.double = (f.pre.double || 0) + 1; log(st, 'effect', `${src}: your next roll will be doubled`); break;
      case 'preTwice': f.pre.twice = true; log(st, 'effect', `${src}: you will roll twice and add the dice`); break;
      case 'prePlusVs': f.pre.plus = (f.pre.plus || 0) + ab.b; log(st, 'effect', `${src}: +${ab.b} to your next roll`); break;
      case 'prePlusBooster': { const n = st.discard.filter(x => x.deck === DDB.run.boosterDeck).length; f.pre.plus = (f.pre.plus || 0) + n; log(st, 'effect', `${src}: +${n} to your next roll`); break; }
      case 'confidence': f.confidenceGain = (f.confidenceGain || 0) + ab.a; log(st, 'effect', `${src}: if your Pet defeats this Monster, +${ab.a} {extraroll}`); break;
      case 'dire': f.pre.plus = (f.pre.plus || 0) + ab.a; f.phase = 'before'; f.again = true; log(st, 'effect', `${src}: roll again with +${ab.a}`); break;
      case 'beating': f.surviveAt = ab.a; log(st, 'effect', `${src}: if this would BOOM you, you survive with ${ab.a} {heart}`); break;
      case 'blast': putMarkers(st, ab.a, src); break;
      case 'ductTape': case 'generator': {
        const pick = opt.pick !== undefined && opt.pick !== null ? fetchable(st, ab).find(x => x.uid === opt.pick) : null;
        if (pick) { st.discard.splice(st.discard.indexOf(pick), 1); log(st, 'effect', `${src}: takes ${pick.name} from your discard pile`); st.cons.splice(st.cons.indexOf(c), 1); st.discard.push(c); fire(st, 'discardConsumable', {}, 1); log(st, 'effect', `${c.name} is discarded`); discard = false; if (pick.type === 'Consumable') st.cons.push(pick); else place(st, pick, 0); }
        else gain(st, 'grit', ab.a, src);
        break;
      }
      case 'finisher': { f.finisherUsed = true; f.finisher = c; f.phase = 'before'; f.again = true; discard = false; keep = true; log(st, 'effect', `${src}: you roll once more`); break; }
      case 'goodFortune': { const moved = [], take = opt.pick && opt.pick.length ? opt.pick.slice(0, ab.a) : null; for (let k = 0; k < (take ? take.length : ab.a); k++) { const i = take ? st.discard.findIndex(x => x.uid === take[k] && x.type === 'Immediate') : lastIndex(st.discard, x => x.type === 'Immediate'); if (i < 0) break; moved.push(st.discard.splice(i, 1)[0]); } st.mine.push(...moved); shuffle(st, st.mine); st.known = 0; log(st, 'effect', `${src}: ${moved.map(x => x.name).join(', ')} shuffled into your Mine`); break; }
      case 'luck': {
        if (f.result >= ab.min) {
          const want = opt.die === undefined ? R.die : clamp(Math.round(opt.die), 1, R.die), rv = rollValue(st, f, want, 0, {}, false);
          log(st, 'effect', `${src}: you set the die to ${want} → ${rv.total}`); f.die = want; f.lastDie = want;
          f.result = rv.total; f.parts = rv.parts;
        } else gain(st, 'grit', ab.items[0].n, src);
        break;
      }
      case 'coin': run(st, [{ op: 'list', items: ab.items }], ctx); break;
      case 'inverter': { st.heart = clamp(f.result, 0, R.caps.heart); log(st, 'effect', `${src}: {heart} set to ${st.heart}`); if (f.result >= 1 && f.result <= 4) gain(st, 'heart', ab.a, src); if (st.heart === 0) boom(st, `${src} set your {heart} to 0`); break; }
      case 'putDamage': putMarkers(st, ab.a, src); break;
      case 'vial': putMarkers(st, Math.ceil(f.result / 2), src); break;
      case 'scanner': gain(st, 'grit', ab.a, src); apply(st, { op: 'look', n: ab.b }, ctx); break;
      case 'timeTurner': { const i = opt.pick !== undefined ? st.discard.findIndex(x => x.uid === opt.pick && x.type === 'Immediate') : lastIndex(st.discard, x => x.type === 'Immediate'); if (i >= 0) { const [x] = st.discard.splice(i, 1); st.mine.unshift(x); st.known = Math.min(st.mine.length, st.known + 1); log(st, 'effect', `${src}: ${x.name} goes on top of your Mine`); } break; }
      case 'untapAll': untapAll(st, src); break;
      case 'refresh': untapAll(st, src); gain(st, 'heart', ab.a, src); break;
      case 'unstable': f.result = ab.a; f.parts = [...f.parts, { label: 'Made a', v: ab.a, set: true }]; log(st, 'effect', `${src}: your power becomes ${ab.a}`); break;
    }
    if (discard && st.cons.includes(c)) discardCons(st, c);
    refreshPet(st);
    return true;
  }
  function untapAll(st, src) { let n = 0; for (const e of st.line) if (e.tapped) { e.tapped = false; n++; } log(st, 'effect', `${src}: ${n} card${n === 1 ? '' : 's'} stand${n === 1 ? 's' : ''} up again`); }
  // ---- Ongoing cards with an "any time" ability ----
  function actions(st) {
    const out = [];
    if (over(st) || st.pending) return out;
    for (const o of st.ongoing) for (const ab of compile(o).ongoing.actions) {
      if (ab.op === 'workbench') { if (st.grit >= ab.g && st.reroll < R.caps.reroll) out.push({ card: o, ab, dir: 'g2e' }); if (st.reroll >= ab.e2 && st.grit < R.caps.grit) out.push({ card: o, ab, dir: 'e2g' }); }
      else if (ab.op === 'scrap') out.push({ card: o, ab });
      else if (ab.op === 'compactor') { if (st.cons.length) out.push({ card: o, ab }); }
      else if (ab.op === 'discardSelf') out.push({ card: o, ab });
      else if (ab.op === 'risk') { const f = st.fight; if (f && f.phase === 'before' && f.damage >= ab.vs && !(f.risked || []).includes(o.uid)) out.push({ card: o, ab }); }          // (once for each roll)
      else if (ab.op === 'untapAll') { const f = st.fight; if (f && st.line.some(e => e.tapped) && !(f.untapUsed || []).includes(o.uid)) out.push({ card: o, ab }); }
      else if (ab.op === 'tapFor') { if (st.fight && st.line.some(e => !e.tapped) && st[ab.res] < R.caps[ab.res]) out.push({ card: o, ab }); }          // (only while there is room on the track for what it gives)
      else if (ab.op === 'untapTwo') { const f = st.fight; if (f && st.line.some(e => e.tapped) && !(f.untapUsed || []).includes(o.uid)) out.push({ card: o, ab }); }
    }
    return out;
  }
  // opt: { dir } for the Workbench; { pick: [uids] } for the cards a Scrap Dealer / Last Stand / Trash Compactor discards.
  function useAction(st, c, opt = {}) {
    const found = actions(st).filter(x => x.card === c && (opt.dir === undefined || x.dir === opt.dir)); if (!found.length) return false;
    const a = found[0], ab = a.ab, src = c.name;
    if (ab.op === 'workbench') { if (a.dir === 'g2e') { st.grit -= ab.g; gain(st, 'reroll', ab.e, src); } else { st.reroll -= ab.e2; gain(st, 'grit', ab.g2, src); } return true; }
    if (ab.op === 'discardSelf') { removeOngoing(st, c); gain(st, ab.res, ab.n, src); return true; }
    if (ab.op === 'risk') {          // +n to the roll you are about to make; a die of its own says whether the card stays. f.risk is that throw, for the table
      const f = st.fight, d = rollDie(st), gone = d <= ab.low;
      f.pre.plus = (f.pre.plus || 0) + ab.n; (f.risked || (f.risked = [])).push(c.uid); f.riskN = (f.riskN || 0) + 1; f.risk = { uid: c.uid, at: st.ongoing.indexOf(c), name: src, die: d, low: ab.low, gone, plus: ab.n };
      log(st, 'effect', `${src}: +${ab.n} to your next roll. Its die is a ${d}${gone ? '' : ', so it stays'}`); if (gone) removeOngoing(st, c);
      return true;
    }
    if (ab.op === 'untapAll') { (st.fight.untapUsed || (st.fight.untapUsed = [])).push(c.uid); untapAll(st, src); return true; }
    if (ab.op === 'tapFor') {          // tap Power cards you choose (they lie down: they cannot be used this battle), +n for each
      const room = R.caps[ab.res] - st[ab.res], mine = (opt.pick || []).map(u => st.line.find(e => e.card.uid === u && !e.tapped)).filter(Boolean).slice(0, Math.max(0, Math.ceil(room / ab.n)));
      if (!mine.length) return false;
      for (const e of mine) { e.tapped = true; gain(st, ab.res, ab.n, src); }
      log(st, 'effect', `${src}: ${mine.length} card${mine.length === 1 ? '' : 's'} tapped`); return true;
    }
    if (ab.op === 'untapTwo') {          // the card lies down for the rest of the battle; up to n tapped cards you choose stand up
      const mine = (opt.pick || []).map(u => st.line.find(e => e.card.uid === u && e.tapped)).filter(Boolean).slice(0, ab.n);
      if (!mine.length) return false;
      (st.fight.untapUsed || (st.fight.untapUsed = [])).push(c.uid);
      for (const e of mine) e.tapped = false;
      log(st, 'effect', `${src}: ${mine.map(e => e.card.name).join(' and ')} stand${mine.length === 1 ? 's' : ''} up again`); return true;
    }
    if (ab.op === 'scrap') {
      const mine = (opt.pick || []).map(u => st.ongoing.find(x => x.uid === u)).filter(Boolean);          // (Ongoing cards only, so never the Pet)
      if (!mine.length) return false;
      for (const x of mine) { removeOngoing(st, x); gain(st, ab.res, ab.n, src); }
      return true;
    }
    if (ab.op === 'compactor') {
      const mine = (opt.pick || []).map(u => st.cons.find(x => x.uid === u)).filter(Boolean);
      if (!mine.length) return false;
      for (const x of mine) { discardCons(st, x); gain(st, 'heart', ab.n, src); }
      return true;
    }
    return false;
  }
  function removeOngoing(st, c) {
    const e = entryOf(st, c); if (e) st.line.splice(st.line.indexOf(e), 1);
    const i = st.ongoing.indexOf(c); if (i >= 0) st.ongoing.splice(i, 1);
    st.discard.push(c); log(st, 'effect', `${c.name} is discarded`);
    for (const k of Object.keys(st.under)) st.under[k] = st.under[k].filter(x => x !== c);
    st.cloned = st.cloned.filter(u => u !== c.uid);
  }

  // ---------------- facing the Monster: damage, the last thing that happens ----------------
  // Ongoing cards that change your result only if you choose to ("If your result is 1, you may make it a 10"): the ones that could be used right now.
  function mayUse(st) {
    const f = st.fight; if (!f || f.phase !== 'after' || over(st) || f.fixed !== null) return [];
    return st.ongoing.filter(o => !(f.used || []).includes(o.uid) && compile(o).ongoing.transforms.some(t => t.may && f.result === t.from));
  }
  function useMod(st, o) {
    const f = st.fight; if (!f || !mayUse(st).includes(o)) return false;
    const t = compile(o).ongoing.transforms.find(x => x.may); f.used.push(o.uid);
    f.result = t.to; f.parts = [...f.parts, { label: o.name, v: t.to, set: true }];
    log(st, 'roll', `You use ${o.name}: your power is now ${f.result}`); return true;
  }
  // The most the next card you dig could do to you: the next Monster of each set you still have in the Mine; with the Mine known on top, only that card; at the bottom, the gauntlet.
  function maxNextDamage(st) {
    if (!st.mine.length) return peekBonus(st).damageNow;
    let d = 0;
    for (const c of (st.known > 0 ? [st.mine[0]] : st.mine)) {
      if (c.type !== 'Monster') continue;
      const lad = compile(c).ladder; if (!lad) continue;
      d = Math.max(d, lad[Math.min((st.setCount[c.id] || 0) + 1, lad.length) - 1]);
    }
    return d;
  }
  function previewDamage(st) {
    const f = st.fight; if (!f || f.defeat || f.noDamage) return 0;
    let d = f.damage;
    if (RL.damageOrder !== 'markersThenHalve') { if (f.halve) d = Math.floor(d / 2); d = Math.max(0, d - f.markers); }
    else { d = Math.max(0, d - f.markers); if (f.halve) d = Math.floor(d / 2); }
    return d;
  }
  // Take the damage: whatever you chose not to do does not happen.
  function face(st) {
    if (!can(st).face) return false;
    const f = st.fight;
    runDeferred(st); if (over(st)) return true;
    if (!f.faced && !f.defeat) f.faced = true;
    let dmg = previewDamage(st);
    if (!f.defeat && dmg >= st.heart && f.surviveAt === null && anyFlag(st, 'panic') && !st.panicUsed && f.fixed === null) {
      const o = flagCard(st, 'panic'); st.panicUsed = true;
      log(st, 'effect', `${o.name}: this would BOOM you — a free Extra Roll, and the card is discarded`);
      removeOngoing(st, o); f.phase = 'before'; f.again = true; return true;          // roll it: the new result may reach upright cards; then face it again
    }
    finishFight(st, false, dmg); return true;
  }
  // The most Monsters a Dig can have: it ends there with its number kept, in any round. Nobody should get that far, so the table says that something is busted.
  function finishFight(st, auto, dmg, within) {
    endFight(st, auto, dmg, within); if (over(st) || st.survived < R.mostMonsters) return;
    const s = score(st); st.pending = null; st.over = { kind: 'bank', capped: true, ...s, seq: ++overSeq }; log(st, 'sys', `${s.survived} Monsters is as far as a Dig goes: you keep your number. Something in this build is busted.`);
  }
  function endFight(st, auto, dmg = 0, within = false) {          // within: a Monster that Sneak Attack defeats in the middle of another battle (Magpie does Sneak Attack): that battle goes on, so the cards used in it stay down
    const f = st.fight, m = f.monster;
    st.flags.lastOutcome = f.defeat ? 'defeated' : 'survived';        // for the table: the Monster card says how it ended
    st.monsterPile.push(m);                                  // a Monster you are done with, defeated or not, goes in the Monster pile: you can count how many of each you have met
    const loot = m.bonus ? R.beyond.gems : Engine.lootOf(m.text);
    const endBattle = () => { if (within) { st.fight = null; return; } for (const e of st.line) e.tapped = false; delete st.flags.petTreat; refreshPet(st); st.fight = null; };
    if (f.defeat) {
      st.defeated++; st.survived++;
      const bounty = flag(st, 'bounty') || 0, g = m.bonus ? 0 : Math.max(bounty, loot);
      st.monsterGems += g; log(st, 'effect', `${m.name} is defeated${g ? ` — Loot: ${g} {gem}` : ''}`);
      if (f.confidenceGain && f.byPet) gain(st, 'reroll', f.confidenceGain, 'Confidence Booster');
      const left = auto ? [] : defeatReady(st);
      endBattle();
      if (auto) fire(st, 'defeat', {}, 1); else for (const r of left) log(st, 'sys', `${r.card.name} was not used`);
      return;
    }
    let take = 0;
    if (dmg >= st.heart && dmg > 0 && f.surviveAt === null) { const lc = eligible(st, true).find(autoOnly); if (lc) trigger(st, lc, true); }          // Lucky Cricket: it would have been BOOM, so it works (no tap from you)
    if (dmg > 0) {
      take = dmg;
      if (take >= st.heart && f.surviveAt !== null) { take = st.heart - f.surviveAt; log(st, 'effect', `Lucky save: you survive with ${f.surviveAt} {heart}`); }
      st.hit = { n: take, result: f.result };          // "When you take damage" cards can be used now (see abilityOK)
    st.heart -= take; log(st, 'damage', `You take ${take} {damage} (${f.damage}${f.halve ? ', halved' : ''}${f.markers ? ', minus ' + f.markers + ' marker' + (f.markers === 1 ? '' : 's') : ''})`);
      if (st.heart <= 0) { st.heart = 0; endBattle(); boom(st, `${m.name} took your last {heart}`); return; }
    } else log(st, 'damage', `You take no damage`);
    st.survived++; st.monsterGems += m.bonus ? 0 : loot;
    log(st, 'effect', `You survive ${m.name}${!m.bonus && loot ? ` — Loot: ${loot} {gem}` : ''}. Monsters survived: ${st.survived}`);
    endBattle();
    if (take > 0) fire(st, 'takeDamage', { n: take }, 1);
  }

  // ---------------- other actions ----------------
  // The Cloning Machine goes under one of your cards with a number: it fires twice.
  function chooseClone(st, target) {
    if (!st.pending || st.pending.kind !== 'clone') return false;
    const e = st.line.find(x => x === target || x.card === target); if (!e) return false;
    e.cloned = true; st.under[e.card.uid] = [...(st.under[e.card.uid] || []), st.pending.card];
    log(st, 'effect', `${st.pending.card.name} is placed under ${e.card.name}: it triggers twice`); st.pending = null; return true;
  }
  const cloneTargets = st => st.line.slice();
  // ---------------- saving and resuming (iPad Safari may reload the page; a Dig must survive that) ----------------
  const refOf = c => (c ? (c.id === 'BONUS' ? { ...c } : { id: c.id, uid: c.uid }) : c);
  function save(st) {
    const f = st.fight, eu = es => (es || []).map(e => e.card.uid);
    return { v: 2, seed: st.seed, rng: st.rng.state(), dice: st.dice, log: st.log, over: st.over, flags: st.flags, known: st.known, peek: st.peek || null, peekN: st.peekN || 0,
      mine: st.mine.map(refOf), discard: st.discard.map(refOf), monsterPile: st.monsterPile.map(refOf), ongoing: st.ongoing.map(refOf), cons: st.cons.map(refOf), cloned: st.cloned, under: Object.fromEntries(Object.entries(st.under).map(([k, cs]) => [k, cs.map(refOf)])), kit: st.kit.map(refOf), pet: refOf(st.pet), last: refOf(st.last),
      line: st.line.map(e => ({ card: refOf(e.card), at: e.at, base: e.base, pet: !!e.pet, cloned: !!e.cloned, tapped: !!e.tapped })),
      pending: st.pending && { kind: st.pending.kind, card: refOf(st.pending.card), options: (st.pending.options || []).map(o => ({ kind: o.kind, name: o.name, card: refOf(o.card) })) },
      fight: f && { ...f, monster: refOf(f.monster), finisher: refOf(f.finisher), fired: eu(f.fired), rollFired: eu(f.rollFired), deferred: eu(f.deferred) },
      setCount: st.setCount, beyond: st.beyond, digs: st.digs, monstersDug: st.monstersDug, survived: st.survived, defeated: st.defeated,
      geodeGems: st.geodeGems, monsterGems: st.monsterGems, panicUsed: st.panicUsed, heart: st.heart, reroll: st.reroll, grit: st.grit, rules: st.rules, board: st.board, pledge: st.pledge, best: st.best, hit: st.hit, boardApplied: !!st.boardApplied, ...(st.idle ? { idle: st.idle } : {}) };
  }
  // Rebuild a Dig from save(). Cards are looked up in `all` by id, so one card is one object everywhere it appears.
  function load(all, d) {
    if (d.v !== 2) throw new Error('an older save');
    const memo = new Map();
    const deref = r => {
      if (!r) return r;
      if (memo.has(r.uid)) return memo.get(r.uid);
      let c; if (r.id === 'BONUS') c = { ...r }; else { const base = all.find(x => x.id === r.id); if (!base) throw new Error('the game no longer has card ' + r.id); c = { ...base, uid: r.uid }; }
      memo.set(r.uid, c); return c;
    };
    const rng = makeRng(d.seed); rng.restore(d.rng);
    const st = { seed: d.seed, rng, dice: d.dice, log: d.log, over: d.over, flags: d.flags, known: d.known, peek: d.peek || null, peekN: d.peekN || 0,
      mine: d.mine.map(deref), discard: d.discard.map(deref), monsterPile: (d.monsterPile || []).map(deref), ongoing: d.ongoing.map(deref), cons: (d.cons || []).map(deref), cloned: d.cloned || [], under: Object.fromEntries(Object.entries(d.under || {}).map(([k, cs]) => [k, cs.map(deref)])), kit: d.kit.map(deref), pet: deref(d.pet), last: deref(d.last),
      line: d.line.map(e => ({ card: deref(e.card), at: e.at, base: e.base, tapped: !!e.tapped, ...(e.pet ? { pet: true } : {}), ...(e.cloned ? { cloned: true } : {}) })),
      pending: d.pending && { kind: d.pending.kind, card: deref(d.pending.card), ...(d.pending.options ? { options: d.pending.options.map(o => ({ kind: o.kind, name: o.name, card: deref(o.card) })) } : {}) },
      fight: null,
      setCount: d.setCount, beyond: d.beyond, digs: d.digs, monstersDug: d.monstersDug, survived: d.survived, defeated: d.defeated,
      geodeGems: d.geodeGems, monsterGems: d.monsterGems, panicUsed: d.panicUsed, heart: d.heart, reroll: d.reroll, grit: d.grit, rules: d.rules, board: d.board, pledge: d.pledge, best: d.best, hit: d.hit || null, boardApplied: !!d.boardApplied, ...(d.idle ? { idle: { ...d.idle } } : {}) };
    if (d.fight) { const byUid = u => st.line.find(e => e.card.uid === u); const f = d.fight; st.fight = { ...f, monster: deref(f.monster), finisher: deref(f.finisher), fired: (f.fired || []).map(byUid).filter(Boolean), rollFired: (f.rollFired || []).map(byUid).filter(Boolean), deferred: (f.deferred || []).map(byUid).filter(Boolean) }; }
    for (const k of memo.keys()) uid = Math.max(uid, k + 1);
    return st;
  }
  // A copy of a Dig to try things on (the AI thinks ahead on copies). Cards never change, so they are shared; everything that does change is copied. Its own random numbers (a seed), and no log.
  function clone(st, seed) {
    const lineMap = new Map(), line = st.line.map(e => { const n = { ...e }; lineMap.set(e, n); return n; }), remap = list => (list || []).map(e => lineMap.get(e) || e);
    return { ...st, seed: null, rng: makeRng(seed === undefined ? 1 : seed), dice: null, log: [], quiet: true, over: st.over && { ...st.over }, flags: { ...st.flags },
      mine: st.mine.slice(), discard: st.discard.slice(), monsterPile: st.monsterPile.slice(), ongoing: st.ongoing.slice(), cons: st.cons.slice(), cloned: st.cloned.slice(), under: Object.fromEntries(Object.entries(st.under).map(([k, cs]) => [k, cs.slice()])), kit: st.kit, line,
      pending: st.pending && { ...st.pending }, fight: st.fight && { ...st.fight, fired: remap(st.fight.fired), rollFired: remap(st.fight.rollFired), deferred: remap(st.fight.deferred), used: (st.fight.used || []).slice(), defeatUsed: (st.fight.defeatUsed || []).slice(), pre: { ...st.fight.pre }, risked: st.fight.risked && st.fight.risked.slice(), parts: st.fight.parts.slice(), caddy: st.fight.caddy && { ...st.fight.caddy } },
      setCount: { ...st.setCount }, board: st.board && { ...st.board }, rules: st.rules };
  }
  // What a card is worth RIGHT NOW, for the cards whose number depends on the game: a short line for the zoomed card, or null when the card does not depend on anything.
  function dynamic(st, card) {
    const b = compile(card), imm = st.discard.filter(c => c.type === 'Immediate').length;
    const count = key => key === 'ongoing' ? st.ongoing.length : key === 'immediateInDiscard' ? imm : key === 'immediateInDiscardThis' ? imm + 1 : key === 'consumableInDiscard' ? st.discard.filter(c => c.type === 'Consumable').length : key === 'survivedDig' ? st.survived : null;
    const find = effs => { for (const e of effs || []) { if (e.op === 'gainPer') { const c = count(e.per); if (c !== null) return `+${e.n * c + (effs.length > 1 ? flatOps(effs) : []).reduce((n, x) => n + (x.op === 'list' ? x.items.reduce((m, it) => m + (it.res === e.res && !it.lose ? it.n : 0), 0) : 0), 0)} {${e.res === 'reroll' ? 'extraroll' : e.res}}`; } if (e.op === 'markPer') { const c = count(e.per); if (c !== null) return `${e.n * c} damage`; } if (e.op === 'seq') { const r = find(e.list); if (r) return r; } if (e.op === 'if') { const r = find([e.then]); if (r) return r; } } return null; };
    const fromEffects = find(b.effects) || find(b.dug);
    if (fromEffects) return fromEffects;
    for (const m of (b.ongoing ? b.ongoing.mods : [])) {
      if (m.perSurvived) return `+${Math.min(m.cap, m.plus * Math.floor(st.survived / m.perSurvived))} to your rolls`;
      if (m.perImmediate) return `+${Math.min(m.cap, m.plus * imm)} to your rolls`;
    }
    return null;
  }
  function score(st) { return { geodes: st.geodeGems, monsters: st.monsterGems, total: st.geodeGems + st.monsterGems, survived: st.survived }; }
  // The Leaderboard (v2.7): once you have survived as many Monsters as the Crown tracker, you may pledge your current number or 1 more.
  function canPledge(st, n) {
    const b = st.board; if (!b || !R.pledges || st.over || st.fight || st.pending) return false;
    return st.survived >= b.crown && (n === st.survived || n === st.survived + 1) && (st.pledge === null || n > st.pledge);
  }
  function pledge(st, n) { if (!canPledge(st, n)) return false; st.pledge = n; log(st, 'sys', `You pledge ${n}.`); return true; }
  function bank(st) {
    if (!can(st).bank) return false;
    const s = score(st); st.over = { kind: 'bank', ...s, seq: ++overSeq }; log(st, 'sys', `You bank: ${s.total} {gem}, ${s.survived} Monster${s.survived === 1 ? '' : 's'} survived.`); return true;
  }
  // The final round: whoever is in the lead when everyone else has gone BOOM stands (nothing to bank; the Dig simply ends with their score).
  function hold(st) {
    if (st.over || st.pending || !(st.board && st.board.final)) return false;
    if (st.fight && st.fight.defeat && st.fight.phase === 'after') face(st);          // a Monster you have defeated is done with: standing here finishes it
    if (st.fight || st.over) return false;
    const s = score(st); st.over = { kind: 'bank', held: true, ...s, seq: ++overSeq }; log(st, 'sys', `You won: you stand with ${s.survived} Monster${s.survived === 1 ? '' : 's'} survived.`); return true;
  }
  function can(st) {
    const f = st.fight, idle = !st.over && !f && !st.pending;
    return {
      dig: idle,
      bank: idle && !(st.board && st.board.final) && (RL.bankWhen === 'anytime' || st.survived >= 1) && (st.pledge === null || st.survived >= st.pledge),       // the final round is a race: nobody banks
      roll: !!f && !st.over && f.phase === 'before',
      reroll: !!f && !st.over && f.phase === 'after' && f.fixed === null && !st.pending && (st.reroll >= 1 || (!!flag(st, 'thorned') && st.heart > flag(st, 'thorned'))),
      face: !!f && !st.over && f.phase === 'after',
      gritBefore: !!f && !st.over && f.phase === 'before' && gritLeft(st, f) > 0,
      gritAfter: canSpendGrit(st),
      choose: !!st.pending && !st.over,
    };
  }
  // For the AI and tests: carry a battle through with a plain, sensible policy. It spends Grit before the roll when the Monster could be bad, takes Extra Rolls when the damage would hurt,
  // uses a Consumable that saves you, then faces the Monster. `o`: { grit: 'smart'|'none'|N, rolls: max Extra Rolls, risk: 'smart'|true|false }
  // risk: the cards that may be lost for a bonus (Giant Slayer, Monster Scope). Smart: only against a Monster that could put you out or nearly, and never when the roll cannot fail anyway.
  const sureOf = (st, f) => planBoost(st, f) + modsTotal(st, f) + (f.pre.plus || 0) + (st.flags.nextRoll || 0);          // what the next roll gets on top of its die
  function autoBattle(st, o = {}) { for (let guard = 0; guard < 80 && st.fight && !over(st); guard++) battleStep(st, o); return true; }
  // One step of it.
  function battleStep(st, o = {}) {
    const g = o.grit === undefined ? 'smart' : o.grit, f = st.fight;
    if (f.phase === 'before') {
      const want = typeof g === 'number' ? g : g === 'none' ? 0 : (f.damage >= st.heart - 2 || f.damage >= 4 ? gritLeft(st, f) : 0);
      planGrit(st, want);
      if (o.risk !== false && !f.noDamage && (o.risk === true || f.damage >= st.heart - 2)) for (const a of actions(st).filter(a => a.ab.op === 'risk')) { if (1 + sureOf(st, f) >= R.die) break; useAction(st, a.card); }
      roll(st); return;
    }
    if (eligible(st).length || mayUse(st).length) { triggerAll(st); return; }          // the cards the roll powers up are used
    const dmg = previewDamage(st);
    if (dmg > 0 && dmg >= st.heart && can(st).gritAfter) { const need = Math.min(Math.floor(gritLeft(st, f) / gritAfterCost(st)), 3); if (need > 0 && spendGrit(st, need)) return; }
    if (dmg > 0 && (dmg >= 4 || st.heart - dmg <= 3) && can(st).reroll && (o.rolls === undefined || f.rolls <= o.rolls)) { if (reroll(st)) return; }          // the damage would hurt: another roll
    const heal = st.heart <= 4 && usable(st).find(x => ['gain', 'gainPerCard', 'gainHalfRoll', 'ifHeartIs'].includes(x.ab.op) && (x.ab.op !== 'gain' || x.ab.items.every(i => i.res === 'heart')));
    if (heal && useConsumable(st, heal.card)) return;
    if (f.defeat && useAllDefeat(st)) return;
    face(st);
  }
  // ---- the computer players' Single-Use cards, and their Ongoing cards that work when you say so ----
  // They try every card they could use now on copies of the Dig, play the battle out with the plain policy, and use the best one if it leaves them better off than keeping it.
  // `tries`: how many copies for each choice (the better the player, the more). They judge only by what they can see: the dice of a copy are its own, and a card is only dug in a copy when it lies face up.
  const AC = DDB.ai.cards;
  const keepOf = ab => AC.keep[ab.op] !== undefined ? AC.keep[ab.op] : ab.items ? Math.min(AC.keep.other, .6 * ab.items.reduce((n, i) => n + i.n * AC.gain[i.res], 0)) : AC.keep.other;
  function standing(st) {          // how well off a player is between two battles
    if (st.over && st.over.kind === 'boom') return AC.boom;
    const h = Math.max(0, st.heart), low = Math.min(h, AC.low), few = (n, k) => Math.min(n, k) + .6 * Math.max(0, n - k);
    return low * AC.lowHeart + (h - low) * AC.gain.heart + few(st.grit, 3) * AC.gain.grit + few(st.reroll, 3) * AC.gain.reroll + st.ongoing.length * AC.ongoing
      + st.cons.reduce((n, c) => n + Math.max(0, ...compile(c).cons.abilities.map(keepOf)), 0) + st.mine.reduce((n, c) => n + (c.type === 'Immediate' ? AC.immediate : 0), 0);
  }
  function choices(st) {
    const out = [], f = st.fight, cons = (c, opt) => out.push(x => useConsumable(x, c, opt)), act = (c, opt) => out.push(x => useAction(x, c, opt));
    for (const { card: c, ab } of usable(st)) {
      if (ab.op === 'ductTape' || ab.op === 'generator') { cons(c, { op: ab.op, pick: null }); for (const x of fetchable(st, ab).slice(-AC.look)) cons(c, { op: ab.op, pick: x.uid }); }
      else if (ab.op === 'luck' && f.result >= ab.min) cons(c, { op: ab.op, die: R.die });
      else if (ab.op === 'timeTurner') for (const x of immediates(st).slice(-AC.look)) cons(c, { op: ab.op, pick: x.uid });
      else cons(c, { op: ab.op });
    }
    for (const { card: c, ab, dir } of actions(st)) {
      if (ab.op === 'risk') continue;          // (the battle policy decides about these)
      if (ab.op === 'workbench') act(c, { dir });
      else if (ab.op === 'untapTwo') for (const e of st.line.filter(e => e.tapped)) act(c, { pick: [e.card.uid] });
      else if (ab.op === 'tapFor') act(c, { pick: st.line.filter(e => !e.tapped && !(f.phase === 'before' && e.pet)).map(e => e.card.uid) });
      else if (ab.op === 'compactor') for (const x of st.cons) act(c, { pick: [x.uid] });
      else if (ab.op === 'scrap') for (const x of st.ongoing) act(c, { pick: [x.uid] });
      else act(c, { pick: [] });
    }
    return out;
  }
  function outlook(st, tries, o, use) {
    let sum = 0;
    for (let k = 0; k < tries; k++) {
      const x = clone(st, 7 + st.digs * 131 + k * 977); if (use && !use(x)) return -Infinity;
      if (x.fight && !over(x)) autoBattle(x, o);
      else if (!x.fight && !x.pending && x.known > 0 && x.mine.length && x.mine[0].type === 'Immediate') dig(x);          // (a card face up on top is as good as done)
      sum += standing(x);
    }
    return sum / tries;
  }
  // Uses one card if that is better than going on without; says whether it did.
  function useBest(st, tries, o = {}) {
    if (over(st) || st.pending) return false;
    const all = choices(st); if (!all.length) return false;
    let best = null, bv = outlook(st, st.fight ? tries : 1, o) + AC.margin;
    for (const use of all) { const v = outlook(st, st.fight ? tries : 1, o, use); if (v > bv) { bv = v; best = use; } }
    return !!best && !!best(st);
  }
  // Between two battles: every card worth using now.
  function useIdle(st) { let n = 0; while (n < 20 && useBest(st, 1)) n++; return n; }
  // A whole battle, with the cards.
  function cardBattle(st, o = {}, tries = 1) { for (let guard = 0; guard < 120 && st.fight && !over(st); guard++) if (guard > 60 || !useBest(st, tries, o)) battleStep(st, o); return true; }
  // You dug a card and may put it on the bottom of your Mine (Shoo Spray): worth it for a Monster that would cost too much.
  function chooseDugBest(st, tries) {
    const p = st.pending, shoo = p && p.kind === 'dug' && p.card.type === 'Monster' && p.options.find(x => x.kind === 'shoo'); if (!shoo) return chooseDug(st, 'resolve');
    let sum = 0; for (let k = 0; k < tries; k++) { const x = clone(st, 7 + st.digs * 131 + k * 977); chooseDug(x, 'resolve'); if (x.fight && !over(x)) autoBattle(x); sum += standing(x); }
    return chooseDug(st, sum / tries < standing(st) - AC.shoo ? shoo.card.uid : 'resolve');
  }
  const autoFace = autoBattle;
  return { autoStep: battleStep, useIdle, cardBattle, chooseDugBest, standing, immediates, fetchable, save, load, compile, supported, parseEffects, parseOngoing, parseConsumable, start, clone, can, pledge, canPledge, dig, chooseDug, roll, reroll, rerollNow, planGrit, spendGrit, gritUseful, defeatReady, useDefeat, useAllDefeat, gritLeft, gritAfterCost, eligible, trigger, triggerFully, triggerAll, unmetFor, face, autoFace, autoBattle, usable, useConsumable, actions, useAction, mayUse, planBoost: st => (st.fight ? planBoost(st, st.fight) : 0), useMod, bank, chooseClone, cloneTargets, peekBonus, maxNextDamage, dynamic, hold, score, result, makeRng, shuffle, flag, previewDamage, isNumbered, refreshPet };
})();

;
/* ==== games/dig-dig-boom/board.js ==== */
/* Dig Dig BOOM!: the Leaderboard and the Crown. It started as the original game's script and is this game's own file now, so change it here. */
/* =====================================================================
   BOARD — the Leaderboard and the Crown (v2.7 Rules tab), for any number of players. No DOM, no Dig.
   Positions are Monsters survived. Under each number there are spots, best spot first. Every player has two markers: the best locked-in
   Dig (stays between rounds) and a live Pledge (this Dig only). Saying a number gets you the best open spot under it, so ties go to
   whoever said it first. The leader (highest locked-in number; ties to the better spot) holds the Crown; the Crown tracker is their number.
   ===================================================================== */
const Board = (() => {
  const RN = DDB.run;
  const maxN = 99;
  // players: [{ id, name, color }]
  function create(players, crownStart = RN.crownStart) {
    return { players: players.map(p => ({ ...p })), crownStart, spots: {}, clock: 0 };
  }
  // Round 1: every player's best marker starts on the starred space, the Crown tracker's 2 (a best of 2 or less is nothing).
  const row = (b, n) => b.spots[n] || (b.spots[n] = Array(Math.max(2, b.players.length * 2)).fill(null));
  // where a player's marker of this kind is: { n, rank (1 = best spot) } or null
  function marker(b, id, kind) {
    for (const n of Object.keys(b.spots)) { const i = b.spots[n].findIndex(s => s && s.pid === id && s.kind === kind); if (i >= 0) return { n: Number(n), rank: i + 1, t: b.spots[n][i].t }; }
    return null;
  }
  function remove(b, id, kind) {
    for (const n of Object.keys(b.spots)) { const r = b.spots[n], i = r.findIndex(s => s && s.pid === id && s.kind === kind); if (i >= 0) { r[i] = null; return; } }
  }
  function claim(b, id, kind, n) {                         // "Move your marker to the best open spot under that number."
    remove(b, id, kind);
    const r = row(b, n), i = r.findIndex(s => !s);
    r[i] = { pid: id, kind, t: ++b.clock };
    return i + 1;
  }
  // The leader: the highest locked-in best; ties go to the better spot. null while nobody has locked in a score.
  function leader(b) {
    let best = null;
    for (const p of b.players) { const m = marker(b, p.id, 'best'); if (m && m.n > b.crownStart && (!best || m.n > best.n || (m.n === best.n && m.rank < best.rank))) best = { pid: p.id, n: m.n, rank: m.rank }; }
    return best;
  }
  const tracker = b => { const l = leader(b); return l ? l.n : b.crownStart; };
  const holder = b => { const l = leader(b); return l ? l.pid : null; };
  // "When you reach it, you may pledge 1 more": the Crown's number reached, and only your current number or 1 more.
  function canPledge(b, id, survived, n) {
    const pl = marker(b, id, 'pledge');
    return survived >= tracker(b) && (n === survived || n === survived + 1) && !(pl && n <= pl.n);       // once said, a pledge can only go up
  }
  function pledge(b, id, survived, n) { if (!canPledge(b, id, survived, n)) return false; claim(b, id, 'pledge', n); return true; }
  const clearPledge = (b, id) => remove(b, id, 'pledge');
  // What happened in each round, in the order it happened (a marker moved, a Dig ended): the Leaderboard plays it back when the round is over, and the end of the game can look at any round again.
  function note(b, ev) { (b.log || (b.log = [])).push(ev); }
  // The digital board moves your live marker for you: each Monster encountered puts it on the best open spot under your new number
  // (a pledge puts it ahead of you; it stays there until you catch up).
  // Undo: put the live marker back on a lower number (or take it off the board at 0).
  function setLive(b, id, n) { if (n < 1) remove(b, id, 'pledge'); else claim(b, id, 'pledge', n); }
  function track(b, id, survived) {
    if (survived < 1) return false;
    const m = marker(b, id, 'pledge');
    if (m && m.n >= survived) return false;
    claim(b, id, 'pledge', survived); return true;
  }
  // The final round is a race. Everyone's score is the better of their locked-in best and their live marker (a player who went BOOM keeps only their best).
  // Whoever is highest (ties to the better spot, and past the Crown's starting number) is in the lead and may wait; everyone else has to keep digging.
  function finalLeader(b) {
    let lead = null;
    for (const p of b.players) {
      let m = null; for (const k of ['best', 'pledge']) { const x = marker(b, p.id, k); if (x && (!m || x.n > m.n || (x.n === m.n && x.rank < m.rank))) m = x; }
      if (m && m.n > b.crownStart && (!lead || m.n > lead.n || (m.n === lead.n && m.rank < lead.rank))) lead = { pid: p.id, n: m.n, rank: m.rank };
    }
    return lead;
  }
  // Alone at the table there is nobody to race: you are in the lead once your live number is past the Crown tracker (matching it does not count).
  function inLead(b, id) {
    if (b.players.length === 1) { const m = marker(b, id, 'pledge'); return !!m && m.n > tracker(b); }
    const l = finalLeader(b); return !!l && l.pid === id;
  }
  // The spot a player would hold if they locked in n now (their pledge's spot if it is under n, else the best open one).
  function rankIf(b, id, n) {
    const pl = marker(b, id, 'pledge'); if (pl && pl.n === n) return pl.rank;
    const r = row(b, n), i = r.findIndex(s => !s || (s.pid === id && s.kind === 'best')); return i + 1;
  }
  // Would locking in n put this player in the lead (past the Crown tracker, or level with it on a better spot)?
  function wouldLead(b, id, n) {
    const l = leader(b), cur = marker(b, id, 'best');
    if (l && l.pid === id) return n >= l.n;                   // the leader stays the leader at their own number (and above)
    if (cur && n < cur.n) return false;                       // a lower score than your best changes nothing
    if (!l) return n > b.crownStart;
    return n > l.n || (n === l.n && rankIf(b, id, n) < l.rank);
  }
  function leadN(b, id) { for (let n = 0; n <= maxN; n++) if (wouldLead(b, id, n)) return n; return maxN; }
  // Bank: your best marker moves to n if it is a new best; the Pledge marker goes. Returns { rank, tookLead, newBest }.
  function lockIn(b, id, n) {
    const before = holder(b), cur = marker(b, id, 'best'), pl = marker(b, id, 'pledge');
    let newBest = false, rank = cur ? cur.rank : null;
    if (cur && n === cur.n) {                               // locking in the number you already hold: a better spot (your pledge's, or one left open) moves the marker
      const target = rankIf(b, id, n);
      if (target < cur.rank) {
        remove(b, id, 'best');
        if (pl && pl.n === n && pl.rank === target) { row(b, n)[target - 1] = { pid: id, kind: 'best', t: pl.t }; rank = target; return { rank, tookLead: before !== id && holder(b) === id, newBest: false }; }
        rank = claim(b, id, 'best', n);
      }
      remove(b, id, 'pledge');
      return { rank, tookLead: before !== id && holder(b) === id, newBest: false };
    }
    if (!cur || n > cur.n) {
      newBest = true; remove(b, id, 'best');
      if (pl && pl.n === n) { const r = row(b, n); r[pl.rank - 1] = { pid: id, kind: 'best', t: pl.t }; rank = pl.rank; return { rank, tookLead: before !== id && holder(b) === id, newBest }; }
      rank = claim(b, id, 'best', n);
    }
    remove(b, id, 'pledge');
    return { rank, tookLead: before !== id && holder(b) === id, newBest };
  }
  return { create, setLive, marker, leader, tracker, holder, canPledge, pledge, clearPledge, note, track, wouldLead, leadN, lockIn, rankIf, finalLeader, inLead };
})();

;
/* ==== games/dig-dig-boom/run.js ==== */
/* Dig Dig BOOM!: rounds, Prep, the Match against the computer opponents and the two-player game. It started as the original game's script and is this game's own file now, so change it here. */
/* =====================================================================
   RUN — rounds of Dig + Prep for one player: Escape Bonus, gem count, Booster Pack, Starter Kit, reset; the Leaderboard and Crown.
   No DOM. Numbers come from DDB.run and DDB.rules. A Dig itself is the Dig engine; this keeps what carries between rounds.
   ===================================================================== */
const Run = (() => {
  const RN = DDB.run, R = DDB.rules;
  const ME = 'me';
  let uid = 500000;
  const copy = card => ({ ...card, uid: uid++ });
  const kitSize = (run, round) => R.kitSizes[Math.min(round, R.kitSizes.length) - 1];
  const rollDie = run => (run.dice && run.dice.length ? run.dice.shift() : 1 + run.rng.int(R.die));
  const packFor = (name) => RN.ladder.find(p => p.name === name);
  const ladderFor = gems => { let best = RN.ladder[0]; for (const p of RN.ladder) if (gems >= p.at) best = p; return best; };
  const log = (run, text) => run.log.push(text);

  // crown and best are read off the Board after every change, so the rest of the game can ask run.crown / run.best.
  function sync(run) {
    run.crown = { tracker: Board.tracker(run.board), holder: Board.holder(run.board) === run.me };
    const m = Board.marker(run.board, run.me, 'best'); run.best = m ? m.n : 0;
  }
  // all: every card of the sheet. opts: { rounds, seed, dice }
  // The Booster Deck: every Booster card by its count, shuffled.
  const boosted = c => RN.boosterBan.some(re => new RegExp(re).test(c.text));          // a card that boosts gems
  function makeDeck(all, rng) {
    const deck = []; for (const c of all) if (c.deck === RN.boosterDeck && Dig.supported(c) && !boosted(c)) for (let i = 0; i < (c.count || 1); i++) deck.push(copy(c));          // cards whose text the game cannot play wait outside the deck
    return Dig.shuffle({ rng }, deck);
  }
  // opts.shared = { board, deck, trash }: several players (see Match) share one Leaderboard, one Booster Deck and one Trash.
  function start(all, opts = {}) {
    const seed = opts.seed === undefined || opts.seed === null ? null : opts.seed >>> 0;
    const me = opts.me || ME, sh = opts.shared;
    const run = { seed, rng: Dig.makeRng(seed), dice: opts.dice ? opts.dice.slice() : null, all, rounds: opts.rounds || RN.rounds, round: 1, phase: 'prep',
      owned: [], kit: [], trash: sh ? sh.trash : [], deck: sh ? sh.deck : [], me, shared: !!sh, board: sh ? sh.board : Board.create([{ id: me, name: 'You', color: DDB.table.playerColors[0] }]), crown: { tracker: RN.crownStart, holder: false }, best: 0, history: [], dig: null, prep: null, log: [], result: null };
    if (!sh) run.deck = makeDeck(all, run.rng);
    sync(run);
    run.prep = newPrep(run, null); setPack(run);
    log(run, `A new game: ${run.rounds} rounds. Crown tracker at ${run.crown.tracker}. Before round 1, open a ${RN.firstPack} Pack.`);
    return run;
  }
  // A Prep: the Escape Bonus step only exists after a banked Dig.
  function newPrep(run, over) {
    const banked = !!over && over.kind === 'bank';
    const base = over ? { geodes: over.kind === 'bank' ? over.geodes : 0, monsters: over.kind === 'bank' ? over.monsters : 0 } : { geodes: 0, monsters: 0 };
    return { step: banked ? 'escape' : 'pack', banked, boom: !!over && over.kind === 'boom', first: !over, geodes: base.geodes, monsters: base.monsters, escape: null, gems: null, pack: null,
      offer: [], picked: [], extra: [], gained: [], kitPick: [], kitMax: kitSize(run, run.round) };
  }
  function setPack(run) {
    const pr = run.prep;
    pr.gems = pr.banked ? pr.geodes + pr.monsters + (pr.escape || 0) : 0;
    pr.pack = pr.first ? packFor(RN.firstPack) : pr.boom ? packFor(RN.boomPack) : ladderFor(pr.gems);
  }
  // 1. Escape Bonus: one roll of the die for the table; everyone who banked adds that many gems.
  function rollEscape(run) {
    const pr = run.prep; if (!pr || pr.step !== 'escape') return false;
    pr.escape = rollDie(run); pr.step = 'pack'; setPack(run);
    log(run, `Escape Bonus: ${pr.escape} gems. ${pr.geodes} + ${pr.monsters} + ${pr.escape} = ${pr.gems} gems.`); return true;
  }
  // The Escape Bonus is one roll for the whole table; every player who banked adds it.
  function setEscape(run, v) {
    const pr = run.prep; if (!pr || pr.step !== 'escape') return false;
    pr.escape = v; pr.step = 'pack'; setPack(run);
    log(run, `Escape Bonus: ${pr.escape} gems. ${pr.geodes} + ${pr.monsters} + ${pr.escape} = ${pr.gems} gems.`); return true;
  }
  function packInfo(run) { const pr = run.prep; if (!pr.pack) setPack(run); return { name: pr.pack.name, draw: pr.pack.draw, keep: pr.pack.keep }; }
  // 3. Booster Pack: draw, then keep some.
  function openPack(run) {
    const pr = run.prep; if (!pr || pr.step !== 'pack') return false;
    if (!pr.pack) setPack(run);
    const n = pr.pack.draw; pr.offer = run.deck.splice(0, n); pr.picked = []; pr.step = 'keep';
    log(run, `${pr.pack.name} Pack: drew ${pr.offer.length}${pr.offer.length ? ': ' + pr.offer.map(c => c.name).join(', ') : ''}; keep ${Math.min(pr.pack.keep, pr.offer.length)}.`);
    return true;
  }
  const keepCount = run => Math.min(run.prep.pack.keep, run.prep.offer.length);
  function toggleKeep(run, id) {
    const pr = run.prep; if (!pr || pr.step !== 'keep') return false;
    const i = pr.picked.indexOf(id);
    if (i >= 0) pr.picked.splice(i, 1);
    else if (pr.picked.length < keepCount(run) && pr.offer.some(c => c.uid === id)) pr.picked.push(id); else return false;
    return true;
  }
  // Drag a card onto a Keep place: from the pack it takes that place (what was there goes back among the cards), or it swaps with another chosen card.
  function moveKeep(run, id, to) {
    const pr = run.prep; if (!pr || pr.step !== 'keep' || !pr.offer.some(c => c.uid === id) || to < 0 || to >= keepCount(run)) return false;
    const k = pr.picked, from = k.indexOf(id);
    if (from >= 0) { const j = Math.min(to, k.length - 1); [k[from], k[j]] = [k[j], k[from]]; return true; }
    if (to < k.length) k[to] = id; else k.push(id);
    return true;
  }
  function confirmKeep(run) {
    const pr = run.prep; if (!pr || pr.step !== 'keep' || pr.picked.length !== keepCount(run)) return false;
    const kept = pr.offer.filter(c => pr.picked.includes(c.uid)), rest = pr.offer.filter(c => !pr.picked.includes(c.uid));
    run.trash.push(...rest); run.owned.push(...kept);
    const queue = kept.slice();          // a Mystery Box that comes as another one's extra card keeps one more, in its turn (the cards of the deck run out long before this goes on for ever)
    for (let q = 0; q < queue.length; q++) for (const e of Dig.compile(queue[q]).effects) if (e.op === 'whenKept' && (e.kept === 'alsoKeepTop' || e.kept === 'alsoKeepImmediate')) {
      const c = queue[q];
      const i = e.kept === 'alsoKeepTop' ? 0 : run.deck.findIndex(x => x.type === 'Immediate'), top = i >= 0 ? run.deck.splice(i, 1)[0] : null;          // the top card, or the next Immediate card down the deck (the cards above it stay where they are)
      if (top) { run.owned.push(top); pr.extra.push(top); queue.push(top); log(run, `${c.name}: also keep the ${e.kept === 'alsoKeepTop' ? 'top card' : 'next Immediate card'} of the Booster Deck — ${top.name}.`); }
    }
    log(run, `Kept: ${kept.map(c => c.name).join(', ')}.`);
    pr.gained = [...kept, ...pr.extra].map(c => c.uid);
    pr.kitPick = (run.kit || []).map(c => c.uid).filter(id => run.owned.some(c => c.uid === id && !c.cantStart)).slice(0, pr.kitMax);          // last round's Starter Kit is already in: your default is to keep it, or swap some of it out
    pr.step = pr.extra.length ? 'reveal' : 'kit'; return true;          // a Mystery Box shows you the extra card before you go on
  }
  function continueReveal(run) { const pr = run.prep; if (!pr || pr.step !== 'reveal') return false; pr.step = 'kit'; return true; }
  // 4. Starter Kit: choose cards you own to start the next Dig with (up to the Round tracker).
  function toggleKit(run, id) {
    const pr = run.prep; if (!pr || pr.step !== 'kit') return false;
    const i = pr.kitPick.indexOf(id);
    if (i >= 0) pr.kitPick.splice(i, 1);
    else if (pr.kitPick.length < pr.kitMax && run.owned.some(c => c.uid === id && !c.cantStart)) pr.kitPick.push(id); else return false;          // (a "Can't Start" card is never in a Starter Kit)
    return true;
  }
  // Drag a card onto a Kit place: a card from your hand takes that place (the card that was there goes back to your hand, or the place is simply filled); a card already in the Kit swaps places.
  function moveKit(run, id, to) {
    const pr = run.prep; if (!pr || pr.step !== 'kit' || !run.owned.some(c => c.uid === id && !c.cantStart) || to < 0 || to >= pr.kitMax) return false;
    const from = pr.kitPick.indexOf(id), k = pr.kitPick;
    if (from >= 0) { const j = Math.min(to, k.length - 1); [k[from], k[j]] = [k[j], k[from]]; return true; }
    if (to < k.length) k[to] = id; else k.push(id);
    return true;
  }
  // 5-6. Reset and ready: a fresh Drill, a Mine of the 30 starting cards plus every card you own that is not in the kit.
  function beginDig(run, opts = {}) {
    const pr = run.prep; if (!pr || pr.step !== 'kit') return false;
    run.kit = pr.kitPick.map(id => run.owned.find(c => c.uid === id)).filter(Boolean);       // in the order you chose
    const rest = run.owned.filter(c => !pr.kitPick.includes(c.uid));
    run.dig = Dig.start(run.all, run.kit, { seed: opts.seed !== undefined ? opts.seed : run.seed === null ? undefined : (run.rng() * 4294967296) >>> 0, dice: opts.dice, extra: rest, gems: Math.max(0, pr.kitMax - run.kit.length) * RN.startGems,          // places you did not fill with a card are gems, face up on top
      board: { crown: Board.tracker(run.board), final: run.round === run.rounds, leadN: Board.leadN(run.board, run.me) } });
    run.phase = 'dig'; run.prep = null;
    log(run, `Round ${run.round}${run.round === run.rounds ? ' (the final round: a race, nobody banks; whoever is in the lead may wait)' : ''}. Kit: ${run.kit.map(c => c.name).join(', ') || 'none'}.`);
    return true;
  }
  // The Dig is over (banked or BOOM): update the Leaderboard, then Prep (or the end of the run).
  function finishDig(run) {
    const st = run.dig; if (!st || !st.over || run.phase !== 'dig') return false;
    const o = st.over, final = run.round === run.rounds, rec = { round: run.round, kind: o.kind, survived: st.survived, geodes: st.geodeGems, monsters: st.monsterGems, seq: o.seq };
    checkOver(run);
    const ei = run.endInfo || { stoleCrown: false, newBest: false, rank: null }; rec.stoleCrown = ei.stoleCrown; rec.newBest = ei.newBest; rec.rank = ei.rank;
    run.history.push(rec);
    log(run, o.kind === 'bank' ? `Round ${run.round}: banked with ${st.survived} Monsters survived${rec.stoleCrown ? ' — you take the Crown' : ''}.` : `Round ${run.round}: BOOM after ${st.survived} Monsters survived.`);
    if (final) { run.phase = 'done'; run.result = { crown: run.crown.holder, best: run.best, tracker: run.crown.tracker }; return true; }
    const over = o;
    run.round++; run.phase = 'prep'; run.prep = newPrep(run, over);
    if (!run.prep.banked) setPack(run);
    return true;
  }

  // ---------------- saving and resuming ----------------
  const refOf = c => ({ id: c.id, uid: c.uid });
  function save(run) {
    const pr = run.prep;
    return { v: 3, shared: run.shared, ...(run.shared ? {} : { board: run.board, deck: run.deck.map(refOf), trash: run.trash.map(refOf) }), me: run.me, seed: run.seed, rng: run.rng.state(), dice: run.dice, rounds: run.rounds, round: run.round, phase: run.phase,
      owned: run.owned.map(refOf), kit: run.kit.map(refOf), history: run.history, log: run.log, result: run.result, endInfo: run.endInfo,
      prep: pr && { ...pr, pack: pr.pack && pr.pack.name, offer: pr.offer.map(refOf), extra: pr.extra.map(refOf) },
      dig: run.dig && Dig.save(run.dig) };
  }
  function load(all, d, shared) {
    if (d.v !== 3) throw new Error('an older save');
    const memo = new Map();
    const deref = r => { if (memo.has(r.uid)) return memo.get(r.uid); const base = all.find(x => x.id === r.id); if (!base) throw new Error('the sheet no longer has card ' + r.id); const c = { ...base, uid: r.uid }; memo.set(r.uid, c); return c; };
    const rng = Dig.makeRng(d.seed); rng.restore(d.rng);
    const run = { seed: d.seed, rng, dice: d.dice, all, rounds: d.rounds, round: d.round, phase: d.phase,
      me: d.me, shared: !!d.shared, board: d.shared ? shared.board : d.board, crown: null, best: 0, owned: d.owned.map(deref), kit: d.kit.map(deref), trash: d.shared ? shared.trash : d.trash.map(deref), deck: d.shared ? shared.deck : d.deck.map(deref), history: d.history, log: d.log, result: d.result, endInfo: d.endInfo,
      prep: d.prep && { ...d.prep, pack: d.prep.pack ? packFor(d.prep.pack) : null, offer: d.prep.offer.map(deref), extra: d.prep.extra.map(deref) },
      dig: d.dig ? Dig.load(all, d.dig) : null };
    for (const k of memo.keys()) uid = Math.max(uid, k + 1);
    sync(run);
    return run;
  }
  // Pledge (needs the Crown's number reached): say your number, or 1 more, aloud — the best open spot under it is yours.
  // The Dig keeps a copy of the Leaderboard's numbers (tracker, what it takes to lead). Other players can change them, so refresh before asking the Dig.
  function refresh(run) {
    const st = run.dig; if (!st || !st.board) return;
    if (!st.over && !st.boardApplied) { const n = Math.max(st.monstersDug, st.survived); if (Board.track(run.board, run.me, n)) Board.note(run.board, { r: run.round, id: run.me, k: 'move', n }); }      // the live marker moves the moment you ENCOUNTER a Monster (owner), before you have faced it
    st.board.crown = Board.tracker(run.board); st.board.leadN = Board.leadN(run.board, run.me); st.board.lead = Board.inLead(run.board, run.me); st.board.leader = Board.finalLeader(run.board);
  }
  // The moment a Dig ends (bank or BOOM) the Board changes: a BOOM removes the Pledge marker, a bank locks the score in and may take the Crown right away.
  function checkOver(run) {
    const st = run.dig; if (!st || !st.over || st.boardApplied || run.phase !== 'dig') return false;
    st.boardApplied = true;
    if (st.over.kind === 'bank') { const lock = Board.lockIn(run.board, run.me, st.survived); run.endInfo = { stoleCrown: lock.tookLead, newBest: lock.newBest, rank: lock.rank }; Board.note(run.board, { r: run.round, id: run.me, k: 'bank', n: st.survived, gems: st.over.total, crown: lock.tookLead, newBest: lock.newBest, final: !!(st.board && st.board.final) }); }
    else { Board.clearPledge(run.board, run.me); run.endInfo = { stoleCrown: false, newBest: false, rank: null }; Board.note(run.board, { r: run.round, id: run.me, k: 'boom', n: Math.max(st.monstersDug, st.survived) }); }
    sync(run); return true;
  }
  function bank(run) { refresh(run); const st = run.dig; if (!st || !Dig.bank(st)) return false; checkOver(run); return true; }
  function pledge(run, n) {
    const st = run.dig; if (!st || st.over || run.phase !== 'dig') return false;
    refresh(run);
    if (!Dig.canPledge(st, n) || !Board.canPledge(run.board, run.me, st.survived, n)) return false;
    Board.pledge(run.board, run.me, st.survived, n); Dig.pledge(st, n);
    st.board.leadN = Board.leadN(run.board, run.me);          // your spot may now be good enough to lead at the Crown's own number
    return true;
  }
  // The final round ends when nobody still digging has to: the players left standing are all out (BOOM) but one, and that one is in the lead.
  // runs: every player's Run. Returns true if it ended someone's Dig.
  function finalCheck(runs) {
    const alive = runs.filter(r => r.phase === 'dig' && r.dig && !r.dig.over);
    if (alive.length !== 1 || !alive[0].dig.board || !alive[0].dig.board.final) return false;
    const r = alive[0]; refresh(r);
    if (!r.dig.board.lead) return false;
    const person = runs.length > 1 && !((r.board.players.find(p => p.id === r.me) || {}).ai);
    if (person) { r.dig.board.allOut = true; return false; }          // you, at a table with opponents: you have won the round, but you may keep digging or go and see the result (the 'hold' tap)
    if (!Dig.hold(r.dig)) return false;
    checkOver(r); return true;
  }
  const reserve = n => { uid = Math.max(uid, n + 1); };
  return { makeDeck, setEscape, reserve, pledge, bank, finalCheck, refresh, checkOver, sync, save, load, start, rollEscape, packInfo, openPack, keepCount, toggleKeep, moveKeep, confirmKeep, continueReveal, toggleKit, moveKit, beginDig, finishDig, ladderFor, kitSize };
})();

/* =====================================================================
   OPPONENT — the most basic AI, and the Match that runs you against it. The AI is another Run on the same Leaderboard, Booster Deck and Trash.
   It plays only from what a player can see: its own Dig and the Leaderboard. It digs at its own pace (you watch it climb the Leaderboard); once you
   are done, Fast forward speeds it up.
   ===================================================================== */
const Basic = (() => {
  const R = DDB.rules, A = DDB.ai;
  // One action of the AI's Dig. Returns false when there is nothing to do.
  // It plays a Monster with the plain battle policy (Grit before the roll when the Monster is big, Extra Rolls when the damage would hurt), and does not bank
  // for the lead while it is confident it can go further.
  function act(run) {
    const st = run.dig; if (!st || st.over) return false;
    Run.refresh(run);
    const c = Dig.can(st), f = st.fight;
    if (c.choose) { if (st.pending.kind === 'clone') Dig.chooseClone(st, st.line.find(e => !e.pet) || st.line[0]); else Dig.chooseDugBest(st, 1); return true; }
    if (f) { Dig.cardBattle(st); return true; }
    if (Dig.useIdle(st)) Run.refresh(run);          // a Single-Use card between two battles
    if (st.board.final && st.board.lead) return false;                       // in the final round the leader waits; everyone else has to keep digging
    const confident = st.heart >= A.confidentHealth;
    if (c.bank && st.digs >= A.giveUpDigs) { Run.bank(run); return true; }          // a loop of cards (Echo and Rewind Tape) that never reaches a Monster: it stops digging
    if (c.bank && st.survived >= 1 && (st.heart <= A.bankAtHealth || st.mine.length === 0 || (!confident && st.survived >= st.board.leadN))) { Run.bank(run); return true; }          // (an empty Mine means only gauntlet Monsters are left: it stops there)
    if (c.dig) { Dig.dig(st); return true; }
    return false;
  }
  // Prep: open the pack, keep the first cards offered, choose a kit at random.
  function prep(run) {
    const pr = run.prep; if (!pr) return;
    if (pr.step === 'pack') Run.openPack(run);
    if (run.prep.step === 'keep') { for (const c of run.prep.offer.slice().sort((x, y) => (x.cantStart ? 1 : 0) - (y.cantStart ? 1 : 0)).slice(0, Run.keepCount(run))) Run.toggleKeep(run, c.uid); Run.confirmKeep(run); }          // (the first cards offered, a card that cannot start last)
    if (run.prep.step === 'reveal') Run.continueReveal(run);
    if (run.prep.step === 'kit' && !run.prep.kitPick.length) {
      const pool = Dig.shuffle({ rng: run.rng }, run.owned.filter(c => !c.cantStart));
      for (const c of pool.slice(0, run.prep.kitMax)) Run.toggleKit(run, c.uid);
    }
  }
  return { act, prep };
})();

const Match = (() => {
  const HUMAN = 'me', BOT = 'ai';
  const rollDie = m => (m.dice && m.dice.length ? m.dice.shift() : 1 + m.rng.int(R_.die));
  const R_ = DDB.rules;
  // You, and one or more computer opponents (m.bots: their seats; a plain Match has one, 'ai'; the game has one of each level, all at the same table).
  const human = m => m.runs[HUMAN], botIds = m => m.bots || [BOT], bots = m => botIds(m).map(id => m.runs[id]), bot = m => m.runs[botIds(m)[0]];
  const levelBrains = {};
  // The AI's decisions for a seat: its level's brain (a simulation can give every computer seat another brain, m.brain).
  const brainOf = (m, id) => { if (m.brain) return m.brain; const p = m.board.players.find(x => x.id === id); return p && p.level ? (levelBrains[p.level] || (levelBrains[p.level] = AI.level(p.level))) : AI; };
  // A name is what the players typed (trimmed, one line, at most 12 letters), or the default when they left it empty.
  const cleanName = (n, dflt) => String(n || '').replace(/\s+/g, ' ').trim().slice(0, 12) || dflt;
  function start(all, opts = {}) {
    const seed = opts.seed === undefined || opts.seed === null ? null : opts.seed >>> 0, rng = Dig.makeRng(seed), colors = DDB.table.playerColors;
    const opp = opts.bots && opts.bots.length ? opts.bots : [{ id: BOT, name: 'AI', color: colors[1] }];
    const board = Board.create([{ id: HUMAN, name: 'You', color: colors[0] }, ...opp.map(o => ({ id: o.id, name: o.name, color: o.color, ai: true, ...(o.tag ? { tag: o.tag } : {}), ...(o.level ? { level: o.level } : {}), ...(o.speed ? { speed: o.speed } : {}) }))]);
    const shared = { board, deck: Run.makeDeck(all, rng), trash: [] };
    const m = { seed, rng, dice: opts.dice ? opts.dice.slice() : null, all, board, deck: shared.deck, trash: shared.trash, rounds: opts.rounds || DDB.run.rounds, runs: {}, bots: opp.map(o => o.id), result: null, aiDug: 0 };
    m.runs[HUMAN] = Run.start(all, { ...opts, seed, me: HUMAN, shared });
    opp.forEach((o, i) => { m.runs[o.id] = Run.start(all, { ...opts, seed: seed === null ? null : seed + 1 + i, me: o.id, shared }); });
    return m;
  }
  // A computer seat digs one card (and plays out any Monster it finds). It does this on its own clock (see the game screen), not when you tap.
  function aiStep(m, id = botIds(m)[0]) {
    const ai = m.runs[id]; if (!ai || !ai.dig || ai.dig.over || ai.phase !== 'dig') return false;
    const st = ai.dig, before = st.digs, mon0 = st.monstersDug; let acts = 0;
    for (let n = 0; n < 80 && !st.over; n++) {
      if (!brainOf(m, id).act(ai)) break;
      acts++;
      Run.checkOver(ai);
      if (st.digs > before && !st.fight && !st.pending) break;
    }
    if (!st.over) Run.refresh(ai);
    m.aiLast = (m.last || (m.last = {}))[id] = { cards: st.digs - before, monsters: st.monstersDug - mon0, acts, banked: !!st.over && st.over.kind === 'bank' };          // what it just did: the game screen waits as long as a person would
    finalCheck(m); m.aiDug++; return true;
  }
  // The final round: when everyone but the leader is out, the leader's Dig simply ends.
  function finalCheck(m) { return Run.finalCheck([human(m), ...bots(m)]); }
  // Finish the computer seats' Digs at once (when you move on, and tests). They move in the order their clocks would have had them move (the quicker one first), so the Leaderboard can tell it as it happened;
  // in the last round a waiting leader can only be ended by what the others do, so the loop also watches for that.
  function settle(m) {
    const me = human(m); if (!me.dig || !me.dig.over) return;
    const ids = botIds(m).filter(id => m.runs[id].dig), speed = id => ((m.board.players.find(p => p.id === id) || {}).speed) || 1, clock = Object.fromEntries(ids.map(id => [id, 0]));
    for (let n = 0; n < 6000; n++) {
      const live = ids.filter(id => !m.runs[id].dig.over); if (!live.length) break;
      live.sort((a, b) => clock[a] - clock[b]);
      let moved = false;
      for (const id of live) {
        const ai = m.runs[id];
        if (brainOf(m, id).act(ai, { quick: true })) { moved = true; clock[id] += speed(id); Run.checkOver(ai); if (!ai.dig.over) Run.refresh(ai); finalCheck(m); break; }          // one move, then the clocks are looked at again
        clock[id] += speed(id);
      }
      if (!moved && !finalCheck(m)) break;
    }
    for (const id of ids) { const ai = m.runs[id]; if (!ai.dig.over) throw new Error('the AI could not finish its Dig'); Run.checkOver(ai); }
  }
  // Everyone reads the Escape Bonus from one roll of the die.
  function rollEscape(m) {
    const v = rollDie(m);
    for (const r of Object.values(m.runs)) Run.setEscape(r, v);
    m.escape = v; return v;
  }
  // Prep happens at the same time: when you open your Booster Pack, so does each opponent (yours is drawn first), and they make their choices without seeing yours.
  // opts.defer: do not make their Prep decisions now (the screen is busy opening your pack); call prepAI a moment later (beginRound does it anyway if you have not).
  function openPack(m, opts = {}) {
    const me = human(m); if (!Run.openPack(me)) return false;
    if (!opts.defer) for (const id of botIds(m)) brainOf(m, id).prep(m.runs[id]);
    return true;
  }
  function prepAI(m) { let all = true; for (const id of botIds(m)) { const ai = m.runs[id]; if (ai.prep && ai.prep.step !== 'kit') brainOf(m, id).prep(ai); if (!ai.prep || ai.prep.step !== 'kit') all = false; } return all; }
  // The same, but in small slices (about `sliceMs` of thinking, then a breath for the screen), so an animation that is playing never stalls. done() is called when they have chosen.
  // beginRound finishes whatever is left at once, should you be quicker than they are.
  function prepAIAsync(m, done, sliceMs = 8) {
    if (m.aiJob) return;
    const todo = botIds(m).map(id => ({ run: m.runs[id], b: brainOf(m, id) })).filter(x => x.run.prep);
    if (!todo.length) return;
    if (!todo.some(x => x.b.prepSteps)) { prepAI(m); if (done) done(); return; }
    const job = m.aiJob = { k: 0, g: null, next() {                    // one small step of the next opponent's choosing; true when all have chosen
      for (;;) {
        if (this.k >= todo.length) return true;
        const x = todo[this.k];
        if (!x.b.prepSteps) { if (x.run.prep && x.run.prep.step !== 'kit') x.b.prep(x.run); this.k++; this.g = null; continue; }
        if (!this.g) this.g = x.b.prepSteps(x.run);
        if (this.g.next().done) { this.k++; this.g = null; continue; }
        return false;
      }
    } };
    const slice = () => {
      if (m.aiJob !== job) return;                                    // finished early by beginRound
      const t = Date.now(); let r;
      do { r = job.next(); } while (!r && Date.now() - t < sliceMs);
      if (r) { m.aiJob = null; if (done) done(); } else setTimeout(slice, 0);
    };
    setTimeout(slice, 0);
  }
  // Everyone begins the round (the opponents finish their Prep if they have not).
  function beginRound(m) {
    const me = human(m);
    if (!me.prep || me.prep.step !== 'kit') return false;
    if (!Run.beginDig(me)) return false;                         // yours first: before round 1 the card you chose leaves the deck, so nobody else can take it
    if (m.aiJob) { const j = m.aiJob; m.aiJob = null; while (!j.next()); }          // they are still thinking: let them finish now
    let ok = true;
    for (const id of botIds(m)) { brainOf(m, id).prep(m.runs[id]); if (!Run.beginDig(m.runs[id])) ok = false; }          // (prep does nothing if they have already chosen)
    return ok;
  }
  // Tap "To Prep": the round is over for everyone. The Board has already changed; now the Preps (or the end of the run).
  function finishRound(m) {
    const me = human(m), ids = botIds(m), first = bot(m);
    settle(m);
    if (!Run.finishDig(me)) return false;
    for (const r of bots(m)) Run.finishDig(r);
    if (me.phase === 'done') {
      const w = Board.holder(m.board);
      m.result = { winner: w, human: w === HUMAN, rounds: me.history.map((h, i) => ({ round: h.round, me: h, ai: first.history[i], bots: Object.fromEntries(ids.map(id => [id, m.runs[id].history[i]])) })), bests: { me: me.best, ai: first.best, ...Object.fromEntries(ids.map(id => [id, m.runs[id].best])) } };
      return true;
    }
    if (me.prep.step !== 'escape' && bots(m).some(r => r.prep && r.prep.step === 'escape')) rollEscape(m);     // you went BOOM, but someone banked: someone still rolls
    return true;
  }
  function save(m) {
    const refOf = c => ({ id: c.id, uid: c.uid });
    return { v: 1, seed: m.seed, rng: m.rng.state(), dice: m.dice, rounds: m.rounds, escape: m.escape, aiDug: m.aiDug, result: m.result, board: m.board, deck: m.deck.map(refOf), trash: m.trash.map(refOf), bots: botIds(m),
      runs: Object.fromEntries([HUMAN, ...botIds(m)].map(id => [id, Run.save(m.runs[id])])) };
  }
  function load(all, d) {
    if (d.v !== 1) throw new Error('an older save');
    const memo = new Map();
    const deref = r => { if (memo.has(r.uid)) return memo.get(r.uid); const base = all.find(x => x.id === r.id); if (!base) throw new Error('the sheet no longer has card ' + r.id); const c = { ...base, uid: r.uid }; memo.set(r.uid, c); return c; };
    const rng = Dig.makeRng(d.seed); rng.restore(d.rng);
    const shared = { board: d.board, deck: d.deck.map(deref), trash: d.trash.map(deref) };
    const ids = d.bots || [BOT];
    const m = { seed: d.seed, rng, dice: d.dice, all, board: shared.board, deck: shared.deck, trash: shared.trash, rounds: d.rounds, escape: d.escape, aiDug: d.aiDug, result: d.result, runs: {}, bots: ids };
    for (const k of memo.keys()) Run.reserve(k);
    for (const id of [HUMAN, ...ids]) m.runs[id] = Run.load(all, d.runs[id], shared);
    return m;
  }
  return { start, aiStep, settle, finalCheck, rollEscape, openPack, prepAI, prepAIAsync, beginRound, finishRound, save, load, human, bot, bots, botIds, brainOf, HUMAN, BOT };
})();

/* =====================================================================
   DUEL — two people at one iPad, one on each side. No computer opponents. Both play at the same time and share one Leaderboard, one Booster Deck and one Trash.
   They dig together (each waits when finished), the Escape Bonus is ONE roll of the die for both, then each does their Prep (pack, Starter Kit) at their own pace;
   a round begins when both are Ready. Like Match, it only knows the rules: the screen (two seats and the middle) is elsewhere.
   ===================================================================== */
const Duel = (() => {
  const IDS = ['p1', 'p2'];
  const rollDie = d => (d.dice && d.dice.length ? d.dice.shift() : 1 + d.rng.int(DDB.rules.die));
  const runs = d => IDS.map(id => d.runs[id]);
  const other = id => IDS.find(x => x !== id);
  // A name is what the players typed (trimmed, one line, at most 12 letters), or the default when they left it empty.
  const cleanName = (n, dflt) => String(n || '').replace(/\s+/g, ' ').trim().slice(0, 12) || dflt;
  function start(all, opts = {}) {
    const seed = opts.seed === undefined || opts.seed === null ? null : opts.seed >>> 0, rng = Dig.makeRng(seed), colors = DDB.table.playerColors;
    const names = Object.fromEntries(IDS.map((id, i) => [id, cleanName(opts.names && opts.names[id], `Player ${i + 1}`)]));
    const board = Board.create(IDS.map((id, i) => ({ id, name: names[id], tag: names[id], color: colors[i] })));
    const shared = { board, deck: Run.makeDeck(all, rng), trash: [] };
    const d = { kind: 'duel', seed, rng, dice: opts.dice ? opts.dice.slice() : null, all, board, deck: shared.deck, trash: shared.trash, rounds: opts.rounds || DDB.run.rounds, runs: {}, bots: [], ids: IDS, names,
      result: null, stage: 'prep', ready: { p1: false, p2: false }, moved: { p1: false, p2: false }, escape: null };
    IDS.forEach((id, i) => { d.runs[id] = Run.start(all, { ...opts, seed: seed === null ? null : seed + 1 + i, me: id, shared }); });
    return d;
  }
  // Booster Pack: whoever opens first draws first (one shared deck).
  const openPack = (d, id) => Run.openPack(d.runs[id]);
  // You are Ready once your Starter Kit is chosen. When both are, the round begins for both.
  function ready(d, id) {
    const run = d.runs[id];
    if (d.stage !== 'prep' || !run.prep || run.prep.step !== 'kit' || run.phase !== 'prep') return false;
    d.ready[id] = true;
    if (IDS.every(x => d.ready[x])) return begin(d);
    return true;
  }
  function begin(d) {
    if (!IDS.every(id => d.runs[id].prep && d.runs[id].prep.step === 'kit')) return false;
    for (const id of IDS) if (!Run.beginDig(d.runs[id])) return false;
    d.stage = 'dig'; d.ready = { p1: false, p2: false }; d.moved = { p1: false, p2: false }; d.escape = null;
    return true;
  }
  // The final round: the leader's Dig ends when the other is out.
  const finalCheck = d => Run.finalCheck(runs(d));
  const bothOver = d => d.stage === 'dig' && IDS.every(id => d.runs[id].dig && d.runs[id].dig.over);
  // "Continue" after your Dig is over. When both have, the round ends for both: the Escape Bonus is rolled once (if anybody banked), the Preps (or the end of the game) follow.
  function proceed(d, id) {
    if (!bothOver(d) || d.moved[id]) return false;
    d.moved[id] = true;
    if (IDS.every(x => d.moved[x])) finishRound(d);
    return true;
  }
  function finishRound(d) {
    for (const r of runs(d)) Run.finishDig(r);
    const a = d.runs.p1;
    if (a.phase === 'done') {
      const w = Board.holder(d.board);
      d.result = { duel: true, winner: w, rounds: a.history.map((h, i) => ({ round: h.round, runs: { p1: d.runs.p1.history[i], p2: d.runs.p2.history[i] } })), bests: { p1: d.runs.p1.best, p2: d.runs.p2.best } };
      d.stage = 'prep'; return true;
    }
    if (runs(d).some(r => r.prep && r.prep.step === 'escape')) { d.escape = rollDie(d); for (const r of runs(d)) Run.setEscape(r, d.escape); d.stage = 'roll'; }
    else d.stage = 'prep';
    return true;
  }
  // The middle die has been shown: everyone goes on to their own Leaderboard and Prep.
  const afterRoll = d => { if (d.stage === 'roll') d.stage = 'prep'; };
  // Saving and resuming (a reload, or leaving to the main menu and tapping Continue): the same shape as a Match's.
  function save(d) {
    const refOf = c => ({ id: c.id, uid: c.uid });
    return { v: 1, seed: d.seed, rng: d.rng.state(), dice: d.dice, rounds: d.rounds, escape: d.escape, result: d.result, stage: d.stage, ready: d.ready, moved: d.moved, names: d.names, board: d.board, deck: d.deck.map(refOf), trash: d.trash.map(refOf),
      runs: Object.fromEntries(IDS.map(id => [id, Run.save(d.runs[id])])) };
  }
  function load(all, x) {
    if (x.v !== 1) throw new Error('an older save');
    const memo = new Map();
    const deref = r => { if (memo.has(r.uid)) return memo.get(r.uid); const base = all.find(c => c.id === r.id); if (!base) throw new Error('the sheet no longer has card ' + r.id); const c = { ...base, uid: r.uid }; memo.set(r.uid, c); return c; };
    const rng = Dig.makeRng(x.seed); rng.restore(x.rng);
    const shared = { board: x.board, deck: x.deck.map(deref), trash: x.trash.map(deref) };
    const d = { kind: 'duel', seed: x.seed, rng, dice: x.dice, all, board: shared.board, deck: shared.deck, trash: shared.trash, rounds: x.rounds, runs: {}, bots: [], ids: IDS, names: x.names, result: x.result, stage: x.stage, ready: x.ready, moved: x.moved, escape: x.escape };
    for (const k of memo.keys()) Run.reserve(k);
    for (const id of IDS) d.runs[id] = Run.load(all, x.runs[id], shared);
    return d;
  }
  return { start, save, load, openPack, ready, begin, finalCheck, bothOver, proceed, finishRound, afterRoll, other, runs, IDS };
})();

;
/* ==== games/dig-dig-boom/ai.js ==== */
/* Dig Dig BOOM!: the computer players. It started as the original game's script and is this game's own file now, so change it here. */
/* =====================================================================
   THE AI — it thinks ahead. It plays only from what a player can see: its own Dig (the cards in its Mine, but their ORDER only as far as it has seen it)
   and the Leaderboard. It never looks at the opponent's Dig.
   · Every decision is tried on copies of the Dig (Dig.clone) with the unseen part of the Mine shuffled, then played out to the end with a quick, sensible
     policy; the option with the best average value wins. Options: dig or bank (or "play on until N Monsters"), reroll or not, which Power cards to trigger and in
     which order, where to put a Cloning Machine.
   · A finished Dig is worth a chance of winning: DDB.ai.phi (measured in self-play with tools/gather.js) says how likely you are to win from "my best, their best,
     rounds left, who holds the better spot"; in the last round it is simply "did I get ahead".
   · Prep: a deck is as good as the Digs it makes (same value); the AI keeps the cards, and builds the Starter Kit, that make the coming Dig worth most to it
     — aimed at the opponent's best, so it is trying to get AHEAD of it.
   · Single-Use cards, and Ongoing cards that work when you say so: `useBest` in dig.js, for all three levels (`cardTries` copies per choice; Casual and Prep take one). The numbers it judges by are DDB.ai.cards.
   AI.basic is the old, simple AI (kept for comparison and for playing worse on purpose later).
   ===================================================================== */
const AI = (() => {
  const A = DDB.ai, RN = DDB.run, RU = DDB.rules;
  const eff = (b, crown) => (b > crown ? b : 0);                          // a best at or under the Crown's starting number is nothing
  const ladderValue = G => { const tv = p => p.keep; let t = 0; for (let e = 1; e <= RU.die; e++) t += tv(Run.ladderFor(G + e)); return t / RU.die; };
  const boomValue = RN.ladder.find(p => p.name === RN.boomPack).keep;

  function make(over = {}) {
    const P = { ...A.think, ...over };
    const PHI = over.phi || A.phi;
    // P(win) by (rounds left after this one, my best, their best, who holds the better spot when level)
    function phi(left, a, b, t) {
      const L = Math.min(left, P.phiLeft), X = Math.min(a, P.phiBest), Y = Math.min(b, P.phiBest), cell = PHI[L + '|' + X + '|' + Y + '|' + (X === Y && X ? t : 0)];
      const guess = 0.5 + Math.max(-0.4, Math.min(0.4, (X - Y) * 0.2 * Math.pow(0.85, L - 1))) + (X === Y && X ? 0.1 * t : 0);           // where there is no data
      return ((cell ? cell[0] : 0) + guess * P.phiPrior) / ((cell ? cell[1] : 0) + P.phiPrior);
    }
    // What the table looks like to the AI: the Leaderboard, and the coming/current round.
    function context(run, extra = {}) {
      const st = run.dig, b = run.board, me = run.me, mark = (id, k) => { const m = Board.marker(b, id, k); return m ? m.n : 0; };
      const others = b.players.filter(p => p.id !== me), bo = Math.max(0, ...others.map(p => mark(p.id, 'best')));
      const mr = Board.marker(b, me, 'best'), orank = Math.min(99, ...others.map(p => { const m = Board.marker(b, p.id, 'best'); return m && m.n === bo ? m.rank : 99; }));
      return { final: !!(st.board && st.board.final), left: run.rounds - run.round, bm: mark(me, 'best'), bo, crown: b.crownStart, leadN: st.board ? st.board.leadN : 99, tBase: mr && mr.n === bo && bo ? (mr.rank < orank ? 1 : -1) : 0, ...extra };
    }
    // The value of a Dig that has ended (or been cut off: that counts as BOOM).
    function valueOf(st, ctx) {
      const o = st.over, boom = !o || o.kind === 'boom';
      if (ctx.final) return !(o && o.kind === 'boom') && st.survived >= ctx.leadN ? 1 : 0;           // the last round: did I get ahead, and stay alive?
      const best = boom ? ctx.bm : Math.max(ctx.bm, st.survived), a = eff(best, ctx.crown), b = eff(ctx.bo, ctx.crown);
      return phi(ctx.left, a, b, a && a === b ? (best > ctx.bm ? -1 : ctx.tBase) : 0) + P.lambda * (boom ? boomValue : ladderValue(st.geodeGems + st.monsterGems));
    }
    // ---- the quick policy used inside playouts ----
    const chooseFor = st => { if (st.pending.kind === 'clone') Dig.chooseClone(st, st.line.find(e => !e.pet) || st.line[0]); else Dig.chooseDug(st, 'resolve'); };
    function baseAct(st, ctx, T, cards) {          // cards: it also uses Single-Use cards (to judge a deck in Prep)
      if (st.over) return false;
      const c = Dig.can(st), f = st.fight;
      if (c.choose) { chooseFor(st); return true; }
      if (f) { if (cards) Dig.cardBattle(st); else Dig.autoBattle(st); return true; }
      if (cards) Dig.useIdle(st);
      if (ctx.final) { if (st.survived >= ctx.leadN) return false; Dig.dig(st); return true; }
      if (c.bank && st.survived >= T) { Dig.bank(st); return true; }
      if (!c.dig) return false;
      Dig.dig(st); return true;
    }
    function playout(st, ctx, T) {
      for (let i = 0; i < 500 && !st.over; i++) { if (st.digs > P.digCap) { st.over = { kind: 'boom' }; break; } if (!baseAct(st, ctx, T)) break; }
      return valueOf(st, ctx);
    }
    // A copy of the Dig with the unseen part of the Mine shuffled. (It is put in a fixed order first, so what the AI decides cannot depend on an order it has not seen.)
    function sample(st, seed) {
      const c = Dig.clone(st, seed), known = Math.min(c.known, c.mine.length), rest = c.mine.slice(known).sort((x, y) => x.uid - y.uid);
      c.mine = c.mine.slice(0, known).concat(Dig.shuffle(c, rest)); return c;
    }
    function evaluate(st, ctx, apply, n, T) {
      let sum = 0;
      for (let j = 0; j < n; j++) { const c = sample(st, 1000 + j * 7919); apply(c); sum += playout(c, ctx, T); }
      return sum / n;
    }
    // ---- battle policies: how much Grit goes into the first roll, how readily it takes Extra Rolls ----
    const POLICIES = [{ grit: 'smart' }, { grit: 'none' }, { grit: 'all' }], RISKS = POLICIES.flatMap(p => [p, { ...p, risk: true }, { ...p, risk: false }]);          // (RISKS: with a card in play that may be lost for a bonus, using it and saving it are tried too)
    function argmax(opts, score) { let best = null, bv = -Infinity; for (const o of opts) { const v = score(o); if (v > bv + 1e-9) { bv = v; best = o; } } return best; }

    // One action of the AI's Dig. Returns false when there is nothing to do. opts.quick: fewer playouts (Fast forward).
    function act(run, opts = {}) {
      const st = run.dig; if (!st || st.over) return false;
      Run.refresh(run);
      const q = opts.quick, rolls = q ? P.quickRolls : P.rolls, idleRolls = q ? P.quickIdleRolls : P.idleRolls;
      const ctx = context(run), c = Dig.can(st), f = st.fight;
      if ((P.basicFight && f) || (P.basicIdle && !f && !c.choose)) return Basic.act(run);          // (for experiments: use the old rules of thumb for part of the Dig)
      if (c.choose) {
        if (st.pending.kind === 'clone') { const k = argmax(Dig.cloneTargets(st).map((t, i) => i), i => evaluate(st, ctx, x => Dig.chooseClone(x, Dig.cloneTargets(x)[i]), rolls, 99)); Dig.chooseClone(st, Dig.cloneTargets(st)[k]); }
        else Dig.chooseDugBest(st, P.cardTries);
        return true;
      }
      if (f) {
        // before the roll: try each battle policy on copies of the Dig and play the best; once the roll is made, carry on with the plain policy
        let pick = POLICIES[0];
        const risky = f.phase === 'before' && Dig.actions(st).some(a => a.ab.op === 'risk');
        if (f.phase === 'before' && f.rolls === 0 && !f.again && (st.grit > 0 || st.reroll > 0 || risky)) {
          const T = ctx.final ? 99 : P.fightBankAt; let bv = -Infinity;
          for (const o of risky ? RISKS : POLICIES) { const v = evaluate(st, ctx, k => Dig.autoBattle(k, o), rolls, T) + (o === POLICIES[0] ? P.fightMargin : 0); if (v > bv) { bv = v; pick = o; } }
        }
        Dig.cardBattle(st, pick, q ? Math.ceil(P.cardTries / 2) : P.cardTries); return true;
      }
      if (Dig.useIdle(st)) Run.refresh(run);          // a Single-Use card between two battles
      if (ctx.final) { if (st.board.lead) return false; Dig.dig(st); return true; }          // the final round: the leader waits, everyone else has to keep digging
      if (c.bank && st.digs >= A.giveUpDigs) { Run.bank(run); return true; }          // a loop of cards (Echo and Rewind Tape) that never reaches a Monster
      if (!c.dig) return false;
      if (!c.bank) { Dig.dig(st); return true; }
      // dig on, or bank: the best of "bank now" and "play on until N Monsters have been survived"
      const pick = argmax(idleArms(st, ctx, idleRolls), a => a.value);
      if (pick.bank) Run.bank(run); else Dig.dig(st);
      return true;
    }
    // What each choice at "dig on or bank?" is worth (also for looking at what the AI is thinking: tools/).
    function idleArms(st, ctx, idleRolls) {
      return [{ bank: true, value: valueOf(Object.assign(Dig.clone(st, 1), { over: { kind: 'bank' } }), ctx) }].concat(P.bankAt.concat(99).filter(t => t > st.survived).map(t => ({ T: t, value: evaluate(st, ctx, () => {}, idleRolls, t) })));
    }

    // ---- Prep ----
    // What is a deck worth? The value (as above) of the coming Dig, played with a plain policy: bank at the number that puts me ahead (never, in the last round).
    function prepContext(run) {
      const final = run.round === run.rounds, fake = { dig: { board: { final, leadN: final ? Board.leadN(run.board, run.me) : 99 } }, board: run.board, me: run.me, rounds: run.rounds, round: run.round };
      const ctx = context(fake); ctx.T = Math.max(ctx.crown, ctx.bo) + 1; return ctx;
    }
    function* evalDeck(run, ctx, kit, rest, n, seed0, kitMax) {
      let sum = 0; const empty = kitMax - kit.length;
      for (let j = 0; j < n; j++) {
        yield;                                          // (a breath for the screen after every Dig: with the cards to think about, each takes a while)
        const st = Dig.start(run.all, kit, { seed: seed0 + j * 104729, extra: rest, gems: empty * RN.startGems, board: { crown: ctx.crown, final: ctx.final, leadN: ctx.leadN } });
        for (let i = 0; i < 500 && !st.over; i++) { if (st.digs > P.digCap) { st.over = { kind: 'boom' }; break; } if (!baseAct(st, ctx, ctx.T, true)) break; }
        sum += valueOf(st, ctx);
      }
      return sum / n;
    }
    const perms = a => a.length <= 1 ? [a] : a.flatMap((x, i) => perms(a.slice(0, i).concat(a.slice(i + 1))).map(r => [x].concat(r)));
    const combos = (a, k) => k === 0 ? [[]] : a.length < k ? [] : combos(a.slice(1), k - 1).map(r => [a[0]].concat(r)).concat(combos(a.slice(1), k));
    // The best Starter Kit from the cards you own: add the card that helps most, again and again, then try every order.
    // (These are generators: after each deck they have judged they hand control back, so the game screen can keep moving while the AI thinks. `prep` just runs one to the end.)
    function* chooseKit(run, owned, kitMax, n, seed0) {
      const ctx = prepContext(run), val = kit => evalDeck(run, ctx, kit, owned.filter(c => !kit.includes(c)), n, seed0, kitMax);
      let kit = [], best = yield* val(kit);
      for (let step = 0; step < kitMax; step++) {
        let pick = null, pv = best + P.kitMargin;
        for (const c of owned) { if (kit.includes(c) || c.cantStart) continue; const v = yield* val(kit.concat(c)); if (v > pv) { pv = v; pick = c; } }
        if (!pick) break; kit = kit.concat(pick); best = pv;
      }
      if (kit.length > 1 && kit.length <= 3) { let bo = kit, bv = best; for (const o of perms(kit)) { const v = yield* val(o); if (v > bv + 1e-9) { bv = v; bo = o; } } kit = bo; best = bv; }
      return { kit, value: best };
    }
    // A quick look at a set of kept cards: the best of a few ways of putting them into your current best Kit.
    function* screen(run, ctx, owned, set, kit0, kitMax, n, seed0) {
      const all = owned.concat(set), tries = [kit0];
      for (const c of set) { if (c.cantStart) continue; if (kit0.length < kitMax) tries.push(kit0.concat(c)); else for (let j = 0; j < kit0.length; j++) tries.push(kit0.map((x, i) => (i === j ? c : x))); }
      let best = -Infinity;
      for (const kit of tries) best = Math.max(best, yield* evalDeck(run, ctx, kit, all.filter(c => !kit.includes(c)), n, seed0, kitMax));
      return best;
    }
    function* prepSteps(run) {
      const pr = run.prep; if (!pr || pr.aiDone) return;                       // (once it has chosen, asking again changes nothing)
      if (pr.step === 'pack') Run.openPack(run);
      const n = P.prepSims, seed0 = P.prepSeed;
      if (run.prep.step === 'keep') {
        const k = Run.keepCount(run), sets = combos(run.prep.offer, k);
        let bestSet = sets[0];
        if (sets.length > 1) {
          const kitMax = run.prep.kitMax, ctx = prepContext(run), kit0 = (yield* chooseKit(run, run.owned, kitMax, n, seed0)).kit, scored = [];
          for (const set of sets) scored.push({ set, v: yield* screen(run, ctx, run.owned, set, kit0, kitMax, P.screenSims, seed0) });
          scored.sort((x, y) => y.v - x.v);
          let bv = -Infinity;
          for (const f of scored.slice(0, P.finalists)) { const v = (yield* chooseKit(run, run.owned.concat(f.set), kitMax, n, seed0)).value; if (v > bv + 1e-9) { bv = v; bestSet = f.set; } }
        }
        for (const c of bestSet) Run.toggleKeep(run, c.uid);
        Run.confirmKeep(run);
      }
      if (run.prep.step === 'reveal') Run.continueReveal(run);
      if (run.prep.step === 'kit') {
        const { kit } = yield* chooseKit(run, run.owned, run.prep.kitMax, n * 2, seed0);
        run.prep.kitPick = []; for (const c of kit) Run.toggleKit(run, c.uid);
        run.prep.aiDone = true;
      }
    }
    function prep(run) { const g = prepSteps(run); while (!g.next().done); }
    return { act, prep, prepSteps, P, phi, valueOf, context, idleArms, baseAct };
  }
  // The library's levels (DDB.ai.levels): the lowest plays by the old rules of thumb, the others are the thinking AI on a small budget (quick to compute); "best" is the strongest we can build (for testing, not for play).
  const Rivals = TL.rivals.make({ levels: 3, dials: A.levels });
  const level = name => { const d = name === 'best' ? A.best : Rivals.dials(name); return d.plain ? Basic : make(d); };
  return { ...level(A.level), make, level, Rivals, basic: Basic, levelName: A.level };
})();

;
/* ==== games/dig-dig-boom/pieces.js ==== */
/* =====================================================================
   Dig Dig BOOM!: the physical pieces in the box, the way Tabletop Simulator sees them (SPEC 3.8).
   Made from the game's own card list (DDB.cards), so the pieces always match the rules. Nothing here changes play.
   Each player digs their own Mine, built from their own Starting deck, so the box holds one Starting deck for every seat
   the app plays (you and the computer opponents); the Booster Deck is shared. Copy numbers: seat k's Starting cards of a
   kind are copies k*n+1 .. (k+1)*n (n = that card's count in DDB.cards); startingCopies(id, seat) lists them.
   The Gauntlet Monsters (the Monsters beyond the Mine, damage 8 and up) are the four the Cards page shows.
   pieces.csv is the same list as a sheet (id, deck, count, name, back + type, number, text); a test fails if they ever differ.
   The other pieces (each player's Drill with its markers, damage markers, the Leaderboard and its markers, the Crown and
   its tracker, the Round tracker, gems) are the engine's parts (TL.parts, SPEC 3.9) in this game's colours, with counts
   and track lengths taken from the rules (DDB.rules, DDB.run).
   ===================================================================== */
const DigDigBoomPieces = (() => {
  const D = DDB, C = TL.components, R = D.rules;
  const SEATS = 1 + D.ai.opponents.length;
  const lower = id => String(id).toLowerCase();
  const deckId = c => lower(c.deck);
  // a card is drawn at its trimmed size: 2.5 x 3.5 inches (DDB.card counts in hundredths of an inch)
  const SIZE = [D.card.trimW, D.card.trimH].map(v => Math.round(v / 100 * 25.4 * 10) / 10);
  const gauntlet = Array.from({ length: 4 }, (_, i) => R.beyond.firstDamage + i);

  // ---- the sheet (CSV, the required columns first) ----
  const csv = TL.csv.format([['id', 'deck', 'count', 'name', 'back', 'type', 'number', 'text']]
    .concat(D.cards.map(c => [lower(c.id), deckId(c), c.deck === R.startingDeck ? c.count * SEATS : c.count, c.name, 'card-back', c.type, c.number === null ? '' : c.number, c.text]))
    .concat(gauntlet.map(n => ['gauntlet-' + n, 'gauntlet', 1, 'Gauntlet Monster', 'card-back', 'Monster', '', '{damage} ' + n])));
  const components = C.fromRows(TL.csv.components(csv, { name: 'dig-dig-boom/pieces.csv', columns: { number: 'text', type: Object.keys(D.types) } }), {
    kind: 'card', size: SIZE, face: 'card',
    extra: r => ({ type: r.type, number: r.number === '' ? null : Number(r.number), text: r.text, perSeat: r.deck === lower(R.startingDeck) ? r.count / SEATS : undefined }),
  }).concat([{ id: 'die', kind: 'die', sides: R.die, count: 1, name: 'Die' }]);

  // ---- the other pieces, made by the engine's parts (SPEC 3.9) in this game's colours; counts follow the rules ----
  const P = TL.parts, RN = D.run;
  const seatColour = k => (k === 0 ? D.table.playerColors[0] : (D.ai.opponents[k - 1] || {}).color || D.table.playerColors[k]);   // the colours the app gives you and each opponent
  const bySeat = per => copy => ({ fill: seatColour(Math.floor((copy - 1) / per)) });                                              // copies per seat, seat by seat
  const damages = D.cards.filter(c => c.type === 'Monster').flatMap(c => ((/\{damage\}\s*([\d →]+)/.exec(c.text) || [])[1] || '').split('→').map(Number).filter(Boolean)).concat(gauntlet);
  const TRACKS = [
    { id: 'heart', name: 'Health', icon: 'heart' }, { id: 'reroll', name: 'Extra Rolls', icon: 'plus' }, { id: 'grit', name: 'Grit', icon: 'flame' },
  ].map(t => Object.assign(t, { from: 0, to: R.caps[t.id], start: R.start[t.id] }));
  const kits = R.kitSizes;                                         // the Round tracker's Starter Kit size for each round
  const parts = P.combine(
    // each player's Drill: Health, Extra Rolls and Grit, from 0 to their caps, the starred space where each Dig starts
    P.make('track', { id: 'drill', name: 'Drill', count: SEATS, look: 'strip', tracks: TRACKS, fill: '#e8d9b8', byCopy: k => ({ edge: seatColour(k - 1) }) }),
    P.make('token', { id: 'track-marker', name: 'Track marker', count: TRACKS.length * SEATS, look: 'cube', size: [10, 10], byCopy: bySeat(TRACKS.length) }),
    // damage markers lie on a Monster: never more useful than the biggest damage a Monster deals (the gauntlet's last), for each player at once
    P.make('token', { id: 'damage', name: 'Damage marker', count: Math.max(...damages) * SEATS, look: 'chip', icon: 'burst', fill: '#cf2f2f', size: [14, 14] }),
    // the Leaderboard: 0 to boardNumbers, plus the one place it grows beyond whoever is furthest
    P.make('track', { id: 'leaderboard', name: 'Leaderboard', look: 'ladder', space: 14, tracks: [{ id: 'monsters', name: 'Monsters', from: 0, to: RN.boardNumbers + 1, start: RN.crownStart }], fill: '#f0d68e' }),
    P.make('token', { id: 'best-marker', name: 'Best dig chip', count: SEATS, look: 'chip', size: [12, 12], byCopy: bySeat(1) }),   // each player's best dig, in their colour
    P.make('token', { id: 'live-marker', name: 'Live marker', count: SEATS, look: 'disc', size: [12, 12], byCopy: bySeat(1) }),     // where they are in this Dig
    P.make('token', { id: 'crown', name: 'Crown', look: 'disc', icon: 'crown', fill: '#ffd45e', size: [20, 20] }),
    P.make('token', { id: 'crown-tracker', name: 'Crown tracker', look: 'cube', icon: 'crown', fill: '#c9a227', size: [12, 12] }),
    // the Round tracker: rounds 1 to the last, each with its Starter Kit size
    P.make('track', { id: 'rounds', name: 'Round tracker', look: 'strip', tracks: [{ id: 'round', name: 'Round', from: 1, to: RN.rounds, start: 1, labels: Array.from({ length: RN.rounds }, (_, i) => 'Kit ' + kits[i]) }], fill: '#e8d9b8' }),
    P.make('token', { id: 'round-marker', name: 'Round marker', look: 'cube', fill: '#1d1712', size: [10, 10] }),
    // gems fill the Starter Kit places a player leaves empty (startGems each): enough for every place of the biggest Kit, for each player
    P.make('token', { id: 'gem', name: 'Gem', count: Math.max(...kits.slice(0, RN.rounds)) * RN.startGems * SEATS, look: 'tag', icon: 'gem', fill: D.gems[0].color, size: [12, 12] }),
  );
  components.push(...parts.components);

  // ---- the drawings: the Top Tab design's colours and layout, with plain text (the screen fits its text in the browser) ----
  const x = C.xml, [W, H] = SIZE;
  const font = 'font-family="Arial, Helvetica, sans-serif"';
  const words = t => String(t).replace(/\{(\w+)\}/g, (m, k) => { const g = D.glossary.find(e => e.key === k); return g ? g.name : k; });
  function wrap(t, n) {
    const out = []; let line = '';
    for (const w of String(t).split(/\s+/).filter(Boolean)) { if (line && (line + ' ' + w).length > n) { out.push(line); line = w; } else line = line ? line + ' ' + w : w; }
    return line ? out.concat(line) : out;
  }
  const tile = (X, Y, w, h, fill, text, size, ink = '#ffffff') => `<rect x="${X}" y="${Y}" width="${w}" height="${h}" rx="2" fill="${fill}" stroke="#1d1712" stroke-width=".7"/>` +
    `<text x="${X + w / 2}" y="${Y + h / 2 + size * .36}" ${font} font-weight="900" font-size="${size}" text-anchor="middle" fill="${ink}">${x(text)}</text>`;
  const r1 = v => Math.round(v * 10) / 10;
  const faces = {
    card: (c, copy) => {
      const t = D.types[c.type], gem = c.type === 'Treasure' ? D.gems[(copy - 1) % D.gems.length] : null, colour = gem ? gem.color : t.color, on = gem ? gem.on : t.on;
      let g = `<rect width="${W}" height="${H}" rx="3.2" fill="#14110e"/><rect x="2.5" y="2.5" width="${r1(W - 5)}" height="${r1(H - 5)}" rx="2.5" fill="${colour}"/>` +
        `<rect x="4" y="4" width="${r1(W - 8)}" height="14" rx="1.6" fill="${colour}" stroke="#14110e" stroke-opacity=".7" stroke-width=".6"/>` +
        `<text x="6" y="11" ${font} font-weight="800" font-size="${c.name.length > 16 ? 4 : 5}" fill="${on}">${x(c.name)}</text>` +
        `<text x="6" y="15.6" ${font} font-weight="700" font-size="2.6" letter-spacing=".3" fill="${on}">${x(((t.label || c.type) + '').toUpperCase())}</text>`;
      if (c.number !== null) g += `<circle cx="${r1(W - 10.5)}" cy="11" r="5.2" fill="#fffaf0" stroke="#1d1712" stroke-width=".7"/><text x="${r1(W - 10.5)}" y="13.4" ${font} font-weight="900" font-size="6.5" text-anchor="middle" fill="#1d1712">${c.number}</text>`;
      const body = [4, 20, r1(W - 8), r1(H - 24)];
      if (c.type === 'Treasure') {
        const worth = (/(\d+)\s*\{gem\}/.exec(c.text) || [])[1] || '';
        g += `<rect x="${body[0]}" y="${body[1]}" width="${body[2]}" height="${body[3]}" rx="2.5" fill="${gem.light}" stroke="${gem.dark}" stroke-width=".8"/>` +
          `<text x="${r1(W / 2 - 9)}" y="${r1(H / 2 + 12)}" ${font} font-weight="900" font-size="32" text-anchor="middle" fill="#1d1712">${worth}</text>` +
          `<polygon points="${r1(W / 2 + 4)},${r1(H / 2 - 2)} ${r1(W / 2 + 9)},${r1(H / 2 - 8)} ${r1(W / 2 + 19)},${r1(H / 2 - 8)} ${r1(W / 2 + 24)},${r1(H / 2 - 2)} ${r1(W / 2 + 14)},${r1(H / 2 + 12)}" fill="${gem.color}" stroke="${gem.dark}" stroke-width="1" stroke-linejoin="round"/>` +
          `<text x="${r1(W / 2)}" y="${r1(H - 8)}" ${font} font-weight="800" font-size="3.4" text-anchor="middle" fill="#1d1712">${x(gem.name)}</text>`;
      } else if (c.type === 'Monster') {
        const text = /^gauntlet-/.test(c.id) && copy > 11 ? '{damage} ' + copy : c.text;          // (a Gauntlet Monster past 11 is the last one, its damage as the copy)
        const steps = (/\{damage\}\s*([\d →]+)/.exec(text) || [])[1], list = steps ? steps.split('→').map(s => s.trim()).filter(Boolean) : [];
        const loot = (/Loot:\s*(\d+)/.exec(c.text) || [])[1];
        g += `<rect x="${body[0]}" y="${body[1]}" width="${body[2]}" height="30" rx="2" fill="#cf2f2f" fill-opacity=".35" stroke="#7a1d1d" stroke-width=".6"/>` +
          `<text x="${r1(W / 2)}" y="${body[1] + 18}" ${font} font-weight="900" font-size="7" text-anchor="middle" fill="#7a1d1d">MONSTER</text>` +
          `<text x="6" y="56" ${font} font-weight="800" font-size="3" fill="#ffffff">DAMAGE, IN ORDER</text>`;
        const n = Math.max(list.length, 1), tw = (W - 8 - 2 * (n - 1)) / n;
        list.forEach((v, i) => { g += tile(r1(4 + i * (tw + 2)), 59, r1(tw), 16, '#cf2f2f', v, list.length > 3 ? 9 : 11); });
        if (loot) g += `<text x="${r1(W / 2)}" y="${r1(H - 6)}" ${font} font-weight="800" font-size="3.6" text-anchor="middle" fill="#ffffff">Loot: ${loot} Gem</text>`;
      } else {
        g += `<rect x="${body[0]}" y="${body[1]}" width="${body[2]}" height="${body[3]}" rx="2" fill="#fffaf0" stroke="#14110e" stroke-opacity=".55" stroke-width=".5"/>`;
        const lines = wrap(words(c.text), 24), size = lines.length > 8 ? 3.2 : 4, top = body[1] + body[3] / 2 - (lines.length * size * 1.2) / 2 + size;
        lines.forEach((l, i) => { g += `<text x="${r1(W / 2)}" y="${r1(top + i * size * 1.2)}" ${font} font-weight="600" font-size="${size}" text-anchor="middle" fill="#1d1712">${x(l)}</text>`; });
      }
      return C.svg(c, g);
    },
    'card-back': c => C.svg(c, `<rect width="${W}" height="${H}" rx="3.2" fill="#14110e"/><rect x="2.5" y="2.5" width="${r1(W - 5)}" height="${r1(H - 5)}" rx="2.5" fill="#46301f"/>` +
      `<circle cx="${r1(W / 2)}" cy="${r1(H / 2 - 4)}" r="15" fill="#171029" stroke="#e8c27a" stroke-width="1.2"/><path d="M${r1(W / 2 + 9)},${r1(H / 2 - 16)} q6,-4 5,-10" stroke="#e8c27a" stroke-width="1.6" fill="none" stroke-linecap="round"/>` +
      `<text x="${r1(W / 2)}" y="${r1(H - 14)}" ${font} font-weight="900" font-size="6.5" text-anchor="middle" fill="#ffd84a" stroke="#14110e" stroke-width=".6" paint-order="stroke">${x(D.title)}</text>`),
  };

  Object.assign(faces, parts.faces);

  // ---- the table: everyone digs their own Mine at once ----
  const layout = {
    table: [900, 700],
    zones: {
      booster: { kind: 'pile', at: [-60, 0], label: 'Booster Deck', order: 3 },                         // the Booster Deck, face down
      gauntlet: { kind: 'pile', at: [60, 0] },                         // the Monsters beyond the Mine
      die: { kind: 'area', at: [0, 60] },
      mine: { kind: 'pile', owner: 'seat', at: [-80, 70], label: 'Mine', order: 5 },            // each player's Mine, face down
      play: { kind: 'row', owner: 'seat', at: [40, 70] },              // what a player has dug and kept in play
      discard: { kind: 'pile', owner: 'seat', at: [160, 70], label: 'Discard', order: 6 },
      drill: { kind: 'area', owner: 'seat', at: [40, 150] },          // the player's Drill, its markers on the starred spaces
      leaderboard: { kind: 'area', at: [-300, 0] },                   // the Leaderboard, the Crown tracker on its starred space
      rounds: { kind: 'area', at: [250, -40] },                       // the Round tracker, its marker on round 1
      supply: { kind: 'area', at: [250, 40] },                        // damage markers, gems and the Crown
      board: { kind: 'track', track: 'board', at: [-300, -120], label: 'Leaderboard', order: 0 },
      round: { kind: 'track', track: 'round', at: [250, -100], label: 'Round', order: 1 },
      fight: { kind: 'area', at: [40, 10], label: 'Monster', order: 2 },
      roll: { kind: 'tray', at: [120, 10], label: 'Die', order: 3 },
      offer: { kind: 'row', owner: 'seat', at: [40, -40], label: 'Booster Pack', order: 4 },
      keep: { kind: 'row', owner: 'seat', at: [40, 40], label: 'Keep', order: 5 },
      line: { kind: 'row', owner: 'seat', at: [40, 110], label: 'Power cards', region: 'me', order: 10 },
      gear: { kind: 'row', owner: 'seat', at: [40, 190], label: 'Ongoing cards', region: 'me', order: 11 },
      cons: { kind: 'row', owner: 'seat', at: [160, 190], label: 'Single-Use cards', region: 'me', order: 12 },
      kit: { kind: 'row', owner: 'seat', at: [40, 230], label: 'Starter Kit', region: 'me', order: 13 },
      heart: { kind: 'track', track: 'heart', owner: 'seat', at: [-100, 150], label: 'Health', region: 'me', order: 14 },
      reroll: { kind: 'track', track: 'reroll', owner: 'seat', at: [-100, 170], label: 'Extra Rolls', region: 'me', order: 15 },
      grit: { kind: 'track', track: 'grit', owner: 'seat', at: [-100, 190], label: 'Grit', region: 'me', order: 16 },
      owned: { kind: 'hand', owner: 'seat', at: [40, 260], label: 'Your cards' },
      survived: { kind: 'pile', owner: 'seat', at: [240, 70], label: 'Survived', order: 7 },
    },
    // the screen's zones (the engine's table draws these; in Tabletop Simulator they are more snap areas): the Leaderboard and the
    // Round tracker; the Monster you face, your die, your Mine, discard pile and the Monsters you survived; your cards in play
    // (Power, Ongoing, Single-Use) and your Drill's three tracks; in Prep the Booster Pack, the cards you keep, your Starter Kit
    // and the cards you own
    // (order: where each sits on the screen, top to bottom)
    setup: [
      { deck: lower(R.startingDeck), zone: 'mine', faceDown: true, perSeat: true },
      { deck: lower(D.run.boosterDeck), zone: 'booster', faceDown: true },
      { deck: 'gauntlet', zone: 'gauntlet', faceDown: true },
      { component: 'die', zone: 'die' },
      { component: 'drill', zone: 'drill', perSeat: true },
      { component: 'track-marker', zone: 'drill', perSeat: true, onStart: 'drill' },          // on the starred space of each track
      { component: 'leaderboard', zone: 'leaderboard' }, { component: 'crown-tracker', zone: 'leaderboard', onStart: 'leaderboard' },
      { component: 'best-marker', zone: 'leaderboard' }, { component: 'live-marker', zone: 'leaderboard' },
      { component: 'rounds', zone: 'rounds' }, { component: 'round-marker', zone: 'rounds', onStart: 'rounds' },
      { component: 'damage', zone: 'supply' }, { component: 'gem', zone: 'supply' }, { component: 'crown', zone: 'supply' },
    ],
  };

  // The copies of one Starting card that make up seat k's Mine.
  function startingCopies(cardId, seat) {
    const c = components.find(x => x.id === lower(cardId));
    if (!c || !c.perSeat || seat < 0 || seat >= SEATS) return [];
    return Array.from({ length: c.perSeat }, (_, i) => C.uid(c.id, seat * c.perSeat + i + 1));
  }
  return { csv, components, faces, layout, seats: SEATS, startingCopies };
})();

;
/* ==== games/dig-dig-boom/art.js ==== */
/* =====================================================================
   Dig Dig BOOM!: what its table shows. The drawings (icons, gems, creatures, the ten-sided die, the pack's gem) for the engine's t.art,
   and a card of the game as the engine's parts: the Top Tab design, laid out in hundredths of an inch (--u is one of them on the screen).
   ===================================================================== */
const DigDigBoomArt = (() => {
  'use strict';
  const D = DDB, E = Engine, R = D.rules, ALL = E.cards();
  // ---------------- drawings, each 24 x 24 ----------------
  const SYM = {
    'i-heart': '<path d="M12 21.2S3.4 15.9 2.4 9.9C1.8 6.2 4.2 3.6 7.2 3.6c2 0 3.7 1 4.8 2.6 1.1-1.6 2.8-2.6 4.8-2.6 3 0 5.4 2.6 4.8 6.3-1 6-9.6 11.3-9.6 11.3z" fill="#e8344e" stroke="#5c0c1a" stroke-width="1.6" stroke-linejoin="round"/><path d="M6.4 8.2c.3-1.3 1.2-2 2.4-2" fill="none" stroke="#ffd0d6" stroke-width="1.6" stroke-linecap="round"/>',
    'i-extraroll': '<rect x="3" y="3" width="18" height="18" rx="4.5" fill="#2eaf68" stroke="#0b4727" stroke-width="1.6"/><g fill="#fff"><circle cx="8" cy="8" r="1.7"/><circle cx="16" cy="8" r="1.7"/><circle cx="12" cy="12" r="1.7"/><circle cx="8" cy="16" r="1.7"/><circle cx="16" cy="16" r="1.7"/></g>',
    'i-grit': '<g fill="#e8731a" stroke="#6a2a05" stroke-width="1.3" stroke-linejoin="round" stroke-linecap="round"><path d="M4.6 10.4V8.6a2.1 2.1 0 0 1 4.2 0 2.1 2.1 0 0 1 4.2 0 2.1 2.1 0 0 1 4.2 0 2.1 2.1 0 0 1 2.6 2v4.6c0 3.4-2.7 6.2-6.1 6.2h-2.6c-3.4 0-6.5-2.7-6.5-6.2z"/><path d="M8.8 8.6v3.6M13 8.6v3.6M17.2 8.6v3.6" fill="none"/><path d="M4.6 12.4c1.6 1.6 4.1 2.2 6.6 1.6" fill="none"/></g>',
    'i-damage': '<path d="M12 1.5l2.6 5.6 5.7-2.6-1.9 6 5.7 2.4-5.9 1.9 1.8 6-5.4-3.2L12 22.5l-1.5-5.4-5.4 3.2 1.8-6-5.9-1.9 5.7-2.4-1.9-6 5.7 2.6z" fill="#d6141f" stroke="#4a0509" stroke-width="1.5" stroke-linejoin="round"/><circle cx="12" cy="12" r="3.2" fill="#ffd0a8"/>',
    'i-gem': '<path d="M6 3.5h12l4 5.5-10 12L2 9z" fill="#2fb7e6" stroke="#0a3f66" stroke-width="1.6" stroke-linejoin="round"/><path d="M2 9h20M9 3.5L7.5 9 12 21M15 3.5L16.5 9 12 21" fill="none" stroke="#e8fbff" stroke-width="1.2" stroke-linejoin="round" opacity=".85"/>',
    'gem-kite': '<path d="M6 3.5h12l4 5.5-10 12L2 9z" fill="var(--g)" stroke="var(--gd)" stroke-width="1.6" stroke-linejoin="round"/><path d="M6 3.5L9 9h6l3-5.5M2 9h20M9 9l3 12 3-12" fill="var(--gl)" fill-opacity=".35" stroke="var(--gl)" stroke-width="1" stroke-linejoin="round"/><path d="M7.4 5.2l1.4 2.6" stroke="#fff" stroke-width="1.6" stroke-linecap="round"/>',
    'gem-octagon': '<path d="M8 2.8h8L21.2 8v8L16 21.2H8L2.8 16V8z" fill="var(--g)" stroke="var(--gd)" stroke-width="1.6" stroke-linejoin="round"/><path d="M8.6 7h6.8l1.6 1.6v6.8L15.4 17H8.6L7 15.4V8.6z" fill="var(--gl)" fill-opacity=".4" stroke="var(--gl)" stroke-width="1"/><path d="M8 2.8L8.6 7M16 2.8l-.6 4.2M21.2 8L17 8.6M21.2 16L17 15.4M16 21.2l-.6-4.2M8 21.2l.6-4.2M2.8 16L7 15.4M2.8 8L7 8.6" stroke="var(--gl)" stroke-width=".9"/><path d="M5.6 6.2l1.6-1.6" stroke="#fff" stroke-width="1.6" stroke-linecap="round"/>',
    'gem-triangle': '<path d="M12 2.8l9.6 17H2.4z" fill="var(--g)" stroke="var(--gd)" stroke-width="1.7" stroke-linejoin="round"/><path d="M12 8.6l4.8 8.4H7.2z" fill="var(--gl)" fill-opacity=".45" stroke="var(--gl)" stroke-width="1" stroke-linejoin="round"/><path d="M12 2.8v5.8M2.4 19.8l4.8-2.8M21.6 19.8L16.8 17" stroke="var(--gl)" stroke-width=".9"/><path d="M9.2 9.4l1.2-2" stroke="#fff" stroke-width="1.6" stroke-linecap="round"/>',
    'gem-round': '<circle cx="12" cy="12" r="9.6" fill="var(--g)" stroke="var(--gd)" stroke-width="1.7"/><circle cx="12" cy="12" r="5.3" fill="var(--gl)" fill-opacity=".4" stroke="var(--gl)" stroke-width="1"/><path d="M12 2.4v4.3M12 17.3v4.3M2.4 12h4.3M17.3 12h4.3M5.2 5.2l3.1 3.1M15.7 15.7l3.1 3.1M18.8 5.2l-3.1 3.1M8.3 15.7l-3.1 3.1" stroke="var(--gl)" stroke-width=".9"/><path d="M6.4 8.4a6.4 6.4 0 0 1 3-3" fill="none" stroke="#fff" stroke-width="1.6" stroke-linecap="round"/>',
    'gem-hexagon': '<path d="M12 2.2l8.6 5v9.6l-8.6 5-8.6-5V7.2z" fill="var(--g)" stroke="var(--gd)" stroke-width="1.7" stroke-linejoin="round"/><path d="M12 7l4.3 2.5v5L12 17l-4.3-2.5v-5z" fill="var(--gl)" fill-opacity=".4" stroke="var(--gl)" stroke-width="1"/><path d="M12 2.2V7M20.6 7.2l-4.3 2.3M20.6 16.8l-4.3-2.3M12 21.8V17M3.4 16.8l4.3-2.3M3.4 7.2l4.3 2.3" stroke="var(--gl)" stroke-width=".9"/><path d="M6.4 7.8l2-1.2" stroke="#fff" stroke-width="1.6" stroke-linecap="round"/>',
    'gem-drop': '<path d="M12 2.2C12.9 5.3 20 10.4 20 15.3a8 8 0 0 1-16 0C4 10.4 11.1 5.3 12 2.2z" fill="var(--g)" stroke="var(--gd)" stroke-width="1.7" stroke-linejoin="round"/><path d="M12 8c3 2.5 4.8 4.4 4.8 7.1a4.8 4.8 0 0 1-9.6 0C7.2 12.4 9 10.5 12 8z" fill="var(--gl)" fill-opacity=".4" stroke="var(--gl)" stroke-width="1"/><path d="M12 2.2V8M4.6 17.6l3.2-1.8M19.4 17.6l-3.2-1.8" stroke="var(--gl)" stroke-width=".9"/><path d="M7.4 14.6a4.8 4.8 0 0 1 1.2-3" fill="none" stroke="#fff" stroke-width="1.6" stroke-linecap="round"/>',
    'm-slime': '<path d="M3.5 19.5C2.6 12.8 5.4 6 12 6s9.4 6.8 8.5 13.5c-1.1 1.3-2.2 2-3.4 1.3-1-.6-1.7-.6-2.6 0-1.1.7-1.8.7-2.5 0-.8-.6-1.5-.6-2.3 0-.8.7-1.5.7-2.5 0-.9-.6-1.6-.6-2.6 0-1.2.7-2.3 0-3.5-1.3z" fill="currentColor"/><path d="M12 6V3.2M9.5 3.4h5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><circle cx="12" cy="3" r="1.5" fill="currentColor"/><circle cx="12" cy="12.6" r="4.4" fill="#fffaf0"/><circle cx="12.8" cy="13.2" r="2.2" fill="#1d1712"/><circle cx="13.5" cy="12.4" r=".7" fill="#fff"/>',
    'm-shroom': '<path d="M2.8 12.6C2.8 7 6.9 3 12 3s9.2 4 9.2 9.6c0 .8-.6 1.4-1.4 1.4H4.2c-.8 0-1.4-.6-1.4-1.4z" fill="currentColor"/><path d="M8.2 14h7.6v4.9c0 1.4-1.7 2.5-3.8 2.5s-3.8-1.1-3.8-2.5z" fill="currentColor"/><circle cx="8" cy="8.4" r="1.7" fill="#fffaf0" opacity=".9"/><circle cx="14.8" cy="6.6" r="1.3" fill="#fffaf0" opacity=".9"/><circle cx="17.6" cy="10.6" r="1.1" fill="#fffaf0" opacity=".9"/><circle cx="10.3" cy="17" r="1.1" fill="#fffaf0"/><circle cx="13.7" cy="17" r="1.1" fill="#fffaf0"/><path d="M9.7 18.6c1.4.9 3.2.9 4.6 0" fill="none" stroke="#fffaf0" stroke-width="1" stroke-linecap="round"/>',
    'm-skull': '<path d="M12 2.6c-4.7 0-8.3 3.3-8.3 7.8 0 2.6 1.3 4.6 3.1 5.7V21h2.3v-2.2h1.3V21h2.3v-2.2h1.3V21h2.3v-4.9c1.8-1.1 3.1-3.1 3.1-5.7 0-4.5-3.6-7.8-8.4-7.8z" fill="currentColor"/><circle cx="8.4" cy="10.6" r="2.4" fill="#fffaf0"/><circle cx="15.6" cy="10.6" r="2.4" fill="#fffaf0"/><path d="M12 12.6l-1.3 2.4h2.6z" fill="#fffaf0"/>',
    't-treasure': '<path d="M3 11V8a6 6 0 0 1 6-6h6a6 6 0 0 1 6 6v3z" fill="currentColor"/><rect x="3" y="11" width="18" height="10" rx="1.5" fill="currentColor" opacity=".78"/><rect x="10" y="9" width="4" height="6" rx="1" fill="#fffaf0" stroke="#1d1712" stroke-width="1.2"/>',
    't-immediate': '<path d="M13.5 1.5L4 13.5h6l-1.6 9L20 9.8h-6.4z" fill="currentColor" stroke="#1d1712" stroke-width="1" stroke-linejoin="round"/>',
    't-power': '<g fill="currentColor" stroke="#1d1712" stroke-width="1.1" stroke-linejoin="round"><rect x="3.2" y="9" width="17.6" height="9.2" rx="3.2"/><rect x="3.8" y="4.6" width="4" height="7" rx="2"/><rect x="8.2" y="3.6" width="4" height="8" rx="2"/><rect x="12.6" y="3.6" width="4" height="8" rx="2"/><rect x="17" y="4.6" width="3.6" height="7" rx="1.8"/><rect x="6" y="12" width="8.6" height="3.8" rx="1.9"/><rect x="6.2" y="18.2" width="11.6" height="3.6" rx="1"/></g>',
    't-consumable': '<g fill="currentColor" stroke="#1d1712" stroke-width="1.2" stroke-linejoin="round"><path d="M9.3 2h5.4v3.4l4 7.2a4.7 4.7 0 0 1-4.1 7H9.4a4.7 4.7 0 0 1-4.1-7l4-7.2z"/></g><path d="M7.4 12h9.2M10 2h4" stroke="#1d1712" stroke-width="1.3" fill="none" stroke-linecap="round"/>',
    't-ongoing': '<path d="M12 12c-1.6-2.8-3.2-4.6-5.4-4.6-2.4 0-4.2 1.9-4.2 4.6s1.8 4.6 4.2 4.6c2.2 0 3.8-1.8 5.4-4.6s3.2-4.6 5.4-4.6c2.4 0 4.2 1.9 4.2 4.6s-1.8 4.6-4.2 4.6c-2.2 0-3.8-1.8-5.4-4.6z" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linejoin="round"/>',
    't-monster': '<path d="M3 4l4 3.2h10L21 4l-1.2 6.4c.5 1.2.7 2.4.7 3.6 0 4.4-3.8 8-8.5 8S3.5 18.4 3.5 14c0-1.2.2-2.4.7-3.6z" fill="currentColor"/><circle cx="8.6" cy="12" r="1.8" fill="#fffaf0"/><circle cx="15.4" cy="12" r="1.8" fill="#fffaf0"/><path d="M8 17.5l1.4 2.4 1.3-2.4 1.3 2.4 1.3-2.4 1.4 2.4L16 17.5" fill="#fffaf0" stroke="#1d1712" stroke-width=".8" stroke-linejoin="round"/>',
  };
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const u = n => `calc(var(--u) * ${n})`;
  const sym = (id, style = '', cls = '') => `<svg${cls ? ` class="${cls}"` : ''} viewBox="0 0 24 24"${style ? ` style="${style}"` : ''} aria-hidden="true">${SYM[id]}</svg>`;
  const art = {
    ic: (code, style) => `<svg class="ic" viewBox="0 0 24 24" aria-label="${esc(code)}"${style ? ` style="${style}"` : ''}>${SYM[D.iconCodes[code] || 'i-' + code]}</svg>`,
    sym,
    gem: (i, size, style = '') => { const g = D.gems[i % D.gems.length]; return `<svg viewBox="0 0 24 24" style="--g:${g.color};--gl:${g.light};--gd:${g.dark};width:${size};height:${size};flex:none;${style}">${SYM['gem-' + g.cut]}</svg>`; },
    // a ten-sided die, as you see it looking down at one: n, the number it shows ('' for a blank one); word: D10 on a blank one that waits
    // the roll a card needs, in the same die
    power: n => `<svg viewBox="0 0 100 100" style="width:100%;height:100%;filter:drop-shadow(0 ${u(2)} 0 rgba(0,0,0,.35))" aria-hidden="true"><path d="M50 4 L91 27 L91 73 L50 96 L9 73 L9 27 Z" fill="#fffaf0" stroke="#14110e" stroke-width="7" stroke-linejoin="round"/><path d="M50 14 L82 33 L82 67 L50 86 L18 67 L18 33 Z" fill="none" stroke="#14110e" stroke-width="2.5" opacity=".3"/><text x="50" y="${n > 9 ? 63 : 66}" text-anchor="middle" font-size="${n > 9 ? 44 : 58}" font-weight="900" fill="#14110e" font-family="inherit">${n}</text></svg>`,
  };

  // ---------------- parts ----------------
  const box = (look, kids, more) => Object.assign({ is: 'box', look, kids }, more);
  const pic = (name, ...args) => ({ is: 'art', name, args });
  const ic = (code, style) => pic('ic', code, style);
  // the words of a card, {codes} as their icons: an icon stays with the word before it, and what stands right after it stays with the icon
  function words(text) {
    const list = E.tokens(text, D.iconCodes), out = [];
    list.forEach((x, i) => {
      const next = list[i + 1], last = list[i - 1];
      if (x.t !== 'icon') { let v = x.v; if (last && last.t === 'icon' && /^[,.;:]/.test(v)) v = v.slice(1); if (next && next.t === 'icon') v = v.replace(/ $/, '\u00a0'); v = v.replace(/(\d)-(\d)/g, '$1\u2060-\u2060$2'); if (v) out.push(v); return; }          // ("1-4" stays on one line)
      const after = next && next.t === 'text' && /^[,.;:]/.exec(next.v); out.push(after ? box('nw', [ic(x.v), after[0]]) : ic(x.v));
    });
    return out;
  }
  const typeName = t => (D.types[t] && D.types[t].label) || t;          // the word on a card: Consumable cards are called Single-Use

  // ---------------- a card (every number here is in hundredths of an inch) ----------------
  const at = (x, y, w, h, look, style, kids) => box('abs ' + look, kids, { style: Object.assign({ left: u(x), top: u(y), width: u(w), height: u(h) }, style) });
  const gemAt = n => Math.abs(Math.floor(Number(n) || 0)) % D.gems.length;          // the gem a Geode shows: by its copy number
  const STARTERS = ALL.filter(c => c.type === 'Monster' && c.deck === R.startingDeck);
  // each Monster set is its own creature on its own colour of sunburst, so A and B are different at a glance
  const monsterLook = c => { const L = D.monsterLooks, i = STARTERS.findIndex(x => x.id === c.id); return i >= 0 ? L[i % (L.length - 1)] : L[L.length - 1]; };
  const TEXT = { w: 197, h: 232 }, own = new Map(); let all = null;          // (the size of a card's text, and the one size that fits them all)
  function sizes(t) {
    const r = t.ruler('meas'), bold = t.ruler('meas heavy');
    const fits = (text, to) => r.largest(words(text), { w: TEXT.w, h: TEXT.h, from: 10, to });
    // a name on one line: the largest size at which it is no wider than its box
    const line = (text, most, w, least = 11) => { let s = most; while (s > least && bold.width(text, s) > w) s -= .5; return s; };
    const deck = () => { if (all === null) { all = 44; for (const c of ALL) if (c.type !== 'Monster' && c.type !== 'Treasure' && Dig.supported(c)) all = Math.min(all, fits(c.text, 44)); } return all; };
    // a card's effect is as large as fits its box, up to card.textMax; bigger is better only while lines stay readable: about 2 to 3 words a line at the very least
    function text(c) {
      if (c.type === 'Monster' || c.type === 'Treasure') return 0;
      if (own.has(c.text)) return own.get(c.text);
      const fit = fits(c.text, 64), n = c.text.replace(/\{[a-z]+\}/g, 'x').split(/\s+/).filter(Boolean).length, most = n <= 2 ? 1 : Math.max(2, Math.floor(n / 2)), least = Math.min(fit, D.card.textKeep);
      let v = Math.min(fit, D.card.textMax); while (v > least && Math.round(r.height(words(c.text), TEXT.w, v) / (v * 1.13)) > most) v -= .5;
      own.set(c.text, v); return v;
    }
    return { deck, line, text };
  }
  let S = null;
  // a name in its box: one line when it fits at a good size, otherwise two lines split near the middle
  function name(text, x, y, w, h, most, one) {
    const s1 = S.line(text, most, w);
    if (s1 >= one || !/ /.test(text)) return at(x, y, w, h, 'name band', { fontSize: u(s1), display: 'flex', alignItems: 'center' }, box('', text));
    const ws = text.split(' '); let best = 1, d0 = 1e9;
    for (let i = 1; i < ws.length; i++) { const d = Math.abs(ws.slice(0, i).join(' ').length - ws.slice(i).join(' ').length); if (d < d0) { d0 = d; best = i; } }
    const a = ws.slice(0, best).join(' '), b = ws.slice(best).join(' '), size = Math.min(S.line(a, most * .82, w), S.line(b, most * .82, w), h / 2 / .98 * .9);
    return at(x, y, w, h, 'name band', { fontSize: u(size), display: 'flex', flexDirection: 'column', justifyContent: 'center', lineHeight: '.98' }, [box('', a), box('', b)]);
  }
  // the gem in the corner of a card that pays gems (a Geode, or the Loot of a Monster), with how many
  const gemBadge = (x, y, d, n) => at(x, y, d, d, 'gembadge', { borderRadius: '50%', background: '#fffaf0', border: u(3.5) + ' solid #1d1712', display: 'flex', alignItems: 'center', justifyContent: 'center' },
    [pic('sym', 'i-gem', `width:${u(26)};height:${u(26)};flex:none`), box('', String(n), { style: { position: 'absolute', right: u(-7), bottom: u(-7), minWidth: u(19), height: u(19), borderRadius: u(10), background: '#1d1712', color: '#fff', textAlign: 'center', font: `900 ${u(13)}/${u(19)} sans-serif` } })]);
  function head(c) {
    const t = D.types[c.type], W = 275, loot = c.type === 'Monster' && !c.bonus ? E.lootOf(c.text) : 0, pays = c.type === 'Treasure', nw = c.number === null && !pays && !loot ? W - 118 : W - 168;
    return [
      at(0, 0, W, 375, '', { background: '#14110e' }), at(21, 21, W - 42, 333, '', { background: t.color, borderRadius: u(13) }),          // the same black trim on every card, the type's colour inside it
      at(28, 28, W - 56, 64, 'band', { background: t.color, '--on': t.on, borderRadius: u(7), border: u(2.5) + ' solid rgba(20,17,14,.7)' }),
      at(33, 36, 46, 46, 'disc', {}, pic('sym', t.icon, 'width:78%;height:78%;color:#1d1712')),
      c.type === 'Monster' ? name(c.name, 86, 33, nw, 52, 32, 17.5) : [name(c.name, 86, 34, nw, 38, 30, 17.5), at(86, 72, nw, 15, 'typeword band', { fontSize: u(14) }, typeName(c.type))],
      c.number !== null && at(W - 81, 32, 50, 50, 'num', { background: 'none', border: '0', borderRadius: '0' }, pic('power', c.number)),
      pays && gemBadge(W - 78, 35, 44, E.gemWorth(c.text)), loot ? gemBadge(W - 74, 36, 40, loot) : null,
    ];
  }
  // the damage of a Monster, in order, in big tiles; cur: the step this one is on
  function tiles(steps, x, y, w, h, fs, cur) {
    const n = steps.length, gap = 8, tw = (w - gap * (n - 1)) / n;
    return steps.map((v, i) => at(x + i * (tw + gap), y, tw, h, '', Object.assign({ background: cur === undefined || cur === i + 1 ? '#cf2f2f' : '#8a6b68', color: '#fff', borderRadius: u(10), border: u(3) + ' solid #1d1712', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 900, fontSize: u(fs) },
      cur === i + 1 && { boxShadow: `0 0 0 ${u(4)} #fff,0 0 0 ${u(8)} #1d1712`, zIndex: 2 }), String(v)));
  }
  function creature(c) {
    const k = monsterLook(c), li = STARTERS.findIndex(x => x.id === c.id);
    return at(28, 100, 219, 118, 'art vivid', { fontSize: u(11), background: `radial-gradient(circle at 50% 60%, ${k.hot} 0 20%, rgba(255,255,255,0) 48%), repeating-conic-gradient(from 0deg at 50% 60%, ${k.c1} 0 9deg, ${k.c2} 9deg 18deg)`, borderColor: k.border },
      [pic('sym', k.sym, 'color:' + k.ink), li >= 0 && box('', 'ABCD'[li], { style: { position: 'absolute', left: u(8), top: u(6), width: u(30), height: u(30), borderRadius: '50%', background: '#fffaf0', border: `${u(2.5)} solid ${k.border}`, color: k.ink, fontWeight: 900, fontSize: u(20), lineHeight: u(25), textAlign: 'center', letterSpacing: 0 } })]);
  }
  function face(c, tw, step, gem) {
    const out = [head(c)], paper = () => at(28, 98, 219, 250, 'paper', { borderRadius: u(8), border: u(2) + ' solid rgba(20,17,14,.55)' });
    if (c.type === 'Treasure') {          // a Geode is one giant section: the count and the gem are the picture, on the gem's own colour
      const g = D.gems[gem], star = (style, size) => box('sp', '✦', { style: Object.assign({ fontSize: u(size) }, style) });
      return out.concat(at(28, 100, 219, 244, 'gemtile', { background: `radial-gradient(circle at 70% 36%, #fff 0, ${g.light} 38%, ${g.color} 100%)`, border: `${u(3)} solid ${g.dark}`, borderRadius: u(10), display: 'flex', alignItems: 'center', justifyContent: 'center', gap: u(4), fontWeight: 900, fontSize: u(130), lineHeight: 1, color: '#1d1712', overflow: 'hidden' },
        [box('', String(E.gemWorth(c.text)), { style: { flex: 'none' } }), pic('gem', gem, u(108), `filter:drop-shadow(0 ${u(4)} ${u(4)} rgba(0,0,0,.35))`), star({ left: u(12), top: u(10) }, 22), star({ right: u(14), top: u(26) }, 14), star({ right: u(22), bottom: u(14) }, 20), star({ left: u(20), bottom: u(24) }, 12)]));
    }
    const steps = c.type === 'Monster' ? E.damageSteps(c.text) : null; out.push(paper());
    if (!steps) return out.concat(at(39, 104, TEXT.w, TEXT.h, 'text', { fontSize: u(tw), display: 'flex', alignItems: 'center' }, box('', words(c.text), { style: { width: '100%' } })));
    out.push(creature(c));
    if (c.bonus) return out.concat(tiles(steps, 31, 232, 213, 108, 84, step));          // one number, no order to speak of and no gems to talk about: the number fills the card
    return out.concat(at(31, 226, 213, 22, 'typeword', { fontSize: u(13), color: '#7a1d1d', display: 'flex', alignItems: 'center', gap: u(6) }, [pic('sym', 'i-damage', `width:${u(18)};height:${u(18)};flex:none`), ' DAMAGE, IN ORDER']),
      tiles(steps, 31, 250, 213, 92, steps.length > 3 ? 46 : 62, step));
  }
  // One card as cut (2.5 x 3.5 in, rounded), `scale` px for each hundredth of an inch. The design has an eighth of an inch around it that is trimmed away here.
  // o: { step: which of its damages a Monster is on, gem: which gem a Geode shows, even: every card's text at one size (the cards page) }
  const made = new Map();
  function card(t, c, scale, o = {}) {
    if (!S || S.of !== t) S = Object.assign(sizes(t), { of: t });          // (each table has its own ruler; what was measured stays known)
    const gem = c.type === 'Treasure' ? (o.gem !== undefined ? o.gem % D.gems.length : gemAt(c.uid)) : null, tw = o.even ? S.deck() : S.text(c), key = [c.id, c.text, c.number, scale, o.step, gem, tw].join('|');
    if (made.has(key)) return made.get(key);
    const p = box('', box('', box('card', face(c, tw, o.step, gem), { style: { '--u': scale + 'px', '--on': c.type === 'Treasure' ? D.gems[gem].on : D.types[c.type].on, width: u(275), height: u(375) }, label: `${c.name}, ${typeName(c.type)}${c.number !== null ? ', ' + c.number : ''}. ${c.text}` }),
      { style: { position: 'absolute', left: u(-12.5), top: u(-12.5) } }), { style: { position: 'relative', '--u': scale + 'px', width: u(250), height: u(350), overflow: 'hidden', borderRadius: u(12.5), flex: 'none' } });
    if (made.size > 3000) made.clear(); made.set(key, p); return p;
  }
  // a card laid out at full size and drawn at the size the table has worked out: size, a number or one of the theme's (var(--ca))
  const sized = (kids, size, look, more) => box('cw ' + (look || ''), box('cs', kids), Object.assign({ style: { '--s': String(size) } }, more));
  const back = () => box('cardback');
  return { art, box, pic, ic, words, typeName, card, sized, back, monsterLook, STARTERS, ALL, gemAt };
})();
if (typeof window !== 'undefined') window.DigDigBoomArt = DigDigBoomArt;

;
/* ==== games/dig-dig-boom/show.js ==== */
/* =====================================================================
   Dig Dig BOOM!: the Leaderboard, told. What a round looked like after each thing that happened in it (the Board's own log), and
   the words for a thing on it. Nothing here draws: table.js does.
   ===================================================================== */
const DigDigBoomShow = (() => {
  'use strict';
  const D = DDB, RN = D.run;
  const nth = i => ['1st', '2nd', '3rd', '4th', '5th', '6th', '7th', '8th'][i] || (i + 1) + 'th', mons = n => `${n} Monster${n === 1 ? '' : 's'}`, gems = n => `${n} gem${n === 1 ? '' : 's'}`;
  const best = (bd, p) => (Board.marker(bd, p.id, 'best') || { n: 0 }).n, spot = (bd, p) => (Board.marker(bd, p.id, 'best') || { rank: 99 }).rank;
  // the Digs that have ended this round: a piece whose Dig is over stays on the board (a gem or a starburst), so nobody vanishes
  const ended = run => { const out = {}; for (const e of run.board.log || []) if (e.r === run.round && (e.k === 'bank' || e.k === 'boom')) out[e.id] = e; return out; };
  // one round played back: k of its events have been shown. hist: a round looked back at; without it, the end is the board as it stands
  function round(run, r, k, hist) {
    const log = run.board.log || [], events = log.filter(e => e.r === r), from = Object.fromEntries(run.board.players.map(p => [p.id, 0]));
    for (const e of log) if (e.r < r && e.k === 'bank') from[e.id] = Math.max(from[e.id] || 0, e.n);
    return { round: r, events, from, k: k === undefined ? events.length : Math.min(k, events.length), hist: !!hist };
  }
  // where everyone stands after those events
  function after(run, an) {
    const bd = run.board, ps = bd.players, top0 = bd.crownStart, top = Object.fromEntries(ps.map(p => [p.id, an.from[p.id] || 0])), pos = {}, at = { 0: ps.map(p => p.id) }, over = {};
    const put = (id, n) => { for (const q of Object.keys(at)) at[q] = at[q].filter(x => x !== id); (at[n] || (at[n] = [])).push(id); };
    let high = top0, holder = null; for (const p of ps) if (top[p.id] > high) { high = top[p.id]; holder = p.id; }          // (who held the Crown before the round)
    for (const e of an.events.slice(0, an.k)) {
      if (e.k === 'move') { pos[e.id] = e.n; put(e.id, e.n); continue; }
      over[e.id] = e; if (e.k === 'bank') { if (e.n > top[e.id]) top[e.id] = e.n; if (e.crown) holder = e.id; }
    }
    if (an.k >= an.events.length && !an.hist) { for (const p of ps) top[p.id] = best(bd, p); holder = Board.holder(bd); }
    return { best: top, pos, at, holder, ended: over };
  }
  // the board to draw: who holds the Crown, how far it is out, every chip (best Dig) and every piece (this round)
  function board(run, m, an) {
    const bd = run.board, ps = bd.players, rs = an && an.events.length ? after(run, an) : null, top = p => (rs ? rs.best[p.id] : best(bd, p)), over = rs ? rs.ended : ended(run);
    const free = rs ? Math.max(bd.crownStart, ...ps.map(p => rs.best[p.id])) : Board.tracker(bd), holder = rs ? rs.holder : Board.holder(bd);
    let live;
    if (rs) live = ps.map(p => { const n = rs.pos[p.id] || 0; return { p, n, rank: rs.at[n].indexOf(p.id) + 1 }; });
    else {
      live = ps.map(p => { const r = m ? m.runs[p.id] : p.id === run.me ? run : null; if (!r || r.phase !== 'dig' || !r.dig || r.dig.over) return null; const q = Board.marker(bd, p.id, 'pledge'); return { p, n: q ? q.n : 0, rank: q ? q.rank : 1 + ps.indexOf(p) }; }).filter(Boolean);
      for (const p of ps) if (over[p.id] && !live.some(x => x.p === p)) live.push({ p, n: over[p.id].n, rank: 100 + ps.indexOf(p) });
    }
    const rank = p => { const q = Board.marker(bd, p.id, 'best'); return q ? q.rank : 0; };
    return { players: ps, over, free, holder, live, top, crownAt: bd.crownStart + 1, max: Math.max(RN.boardNumbers, free + 1, ...ps.map(p => top(p) + 1), ...live.map(x => x.n + 1)), stack: ps.slice().reverse().sort((a, b) => rank(b) - rank(a)) };          // (in a stack the better spot lies on top; before anyone has banked, you do)
  }
  // what one event was
  function says(run, e) {
    const you = e.id === run.me, who = you ? 'You' : run.board.players.find(p => p.id === e.id).name;
    if (e.k === 'move') return `${who} ${you ? 'reach' : 'reaches'} ${e.n}.`;
    if (e.k === 'boom') return `${who} went BOOM${e.n ? ` at ${e.n}` : ''}.`;
    if (e.final) return `${who} ${you ? 'win' : 'wins'}.`;
    return `${who} banked at ${e.n} with ${gems(e.gems || 0)}${e.crown ? ' and took the Crown' : ''}${you && e.newBest ? '. New Best!' : '.'}`;
  }
  // a tap on a chip (a best Dig) or a piece (this round): what it is
  function explain(run, m, an, what, pid) {
    const bd = run.board, ps = bd.players, rs = an && an.events.length ? after(run, an) : null, over = rs ? rs.ended : ended(run), me = p => p.id === run.me, nm = p => (me(p) ? 'You' : p.name), is = p => (me(p) ? 'are' : 'is'), top = p => (rs ? rs.best[p.id] : best(bd, p)), p = ps.find(x => x.id === pid);
    if (what === 'chip') {          // tied players share a place, and the one who got there first has the better spot
      const b = top(p), title = `**${nm(p)}'s best Dig**\n`; if (!b) return `${title}${nm(p)} ${me(p) ? 'have' : 'has'} not banked yet, so ${me(p) ? 'your' : 'their'} best is 0.`;
      const above = ps.filter(q => top(q) > b).length, tied = ps.filter(q => top(q) === b).sort((x, y) => spot(bd, x) - spot(bd, y));
      return title + (tied.length === 1 ? `${nm(p)} ${is(p)} in ${nth(above)} place with ${mons(b)} banked.` : `${tied.map(nm).join(' and ')} are tied for ${nth(above)} place with ${mons(b)} banked. ${nm(tied[0])} got there first, so ${me(tied[0]) ? 'you hold' : 'they hold'} the better spot.`);
    }
    const e = over[pid];
    if (e && e.k === 'boom') return `**${nm(p)} went BOOM**\nThe Dig ended on Monster ${e.n} and earned nothing.`;
    if (e) return `**${nm(p)} ${e.final ? 'finished ahead' : 'banked'}**\n${nm(p)} ${e.final ? 'ended the last round with' : 'banked after surviving'} ${mons(e.n)}${e.final ? '' : `, with ${gems(e.gems || 0)}`}.${e.crown ? ' That took the Crown.' : ''}`;
    const r = m ? m.runs[p.id] : me(p) ? run : null, d = r && r.dig, n = rs ? rs.pos[p.id] || 0 : d ? Math.max(d.monstersDug, d.survived) : 0;
    return `**${nm(p)}**\n${nm(p)} ${is(p)} on Monster ${n} this round and ${me(p) ? 'have' : 'has'} not banked yet.`;
  }
  return { nth, mons, gems, ended, round, after, board, says, explain };
})();
if (typeof window !== 'undefined') window.DigDigBoomShow = DigDigBoomShow;

;
/* ==== games/dig-dig-boom/theme.js ==== */
/* Dig Dig BOOM!: the theme of its table: sizes, colours and fonts for the engine's parts (table.js says what stands where).
   Plain CSS between the two backticks: no backtick and no dollar-brace inside. */
const DigDigBoomTheme = String.raw`
.t-root { color: var(--text); background: radial-gradient(130% 75% at 50% -10%, #74401e 0%, #3a2211 36%, #1b120c 80%); font-family: var(--font); }
.camera { position: absolute; inset: 0; } .play { position: absolute; left: 0; top: 0; transform-origin: 0 0; } .t-art { display: contents; }
.b { font-weight: bolder; } .h1, .h2, .h3, .h4 { font-weight: 700; } .para { margin: 1em 0; } .sm { font-size: smaller; } .in, .b, .sm, .nw { display: inline; unicode-bidi: normal; }
.ul, .ol { padding-left: 40px; margin: 1em 0; } .li { display: list-item; list-style: disc; }
.t-root { --font: -apple-system, BlinkMacSystemFont, "SF Pro Text", system-ui, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif; --bg: #1c1410; --panel: #2a1f18; --line: #4b3a2c; --text: #f4ead8; --dim: #c4b49c; --accent: #ffb13b; --good: #52d28a; }
.h1 { margin: 6px 0 2px; font-size: clamp(26px, 5vw, 40px); }
.h2 { margin: 0 0 4px; font-size: 22px; }
.sub { color: var(--dim); margin: 0 0 12px; font-size: 15px; line-height: 1.4; }
.filters { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; margin: 12px 0 18px; }
.chip { min-height: 44px; padding: 8px 14px; border-radius: 99px; border: 2px solid var(--line); font-weight: 700; font-size: 15px; }
.chip.on { border-color: var(--accent); background: #4a3418; }
.back { display: inline-flex; align-items: center; gap: 8px; min-height: 44px; padding: 8px 16px 8px 12px; border-radius: 99px; background: var(--panel); border: 2px solid var(--accent); font-weight: 800; text-decoration: none; color: var(--text); }
.dir { margin: 0 0 34px; padding: 16px; border-radius: 18px; background: var(--panel); border: 2px solid var(--line); }
.h3 { margin: 18px 0 6px; font-size: 17px; }
.cells { display: flex; flex-wrap: wrap; gap: 16px; align-items: flex-start; }
.cell { display: flex; flex-direction: column; gap: 4px; align-items: center; }
.cardshead { display: flex; align-items: center; gap: 14px; flex-wrap: wrap; margin-bottom: 4px; }
.cardshead .h1 { margin: 0; }
.cardshead .back { min-height: 44px; }
.t-fold { margin: 10px 0; }
summary { cursor: pointer; font-weight: 700; padding: 8px 0; }
.card { position: relative; overflow: hidden; border-radius: 0; background: var(--ink-bg, #fff); color: #1d1712; font-family: var(--font); flex: none; }
:where(.card) .abs { position: absolute; }
:where(.card) .paper { background: #fff; }
:where(.card) .band { color: var(--on, #fff); }
:where(.card) .name { font-weight: 800; line-height: 1; white-space: nowrap; letter-spacing: -.01em; }
:where(.card) .name, :where(.card) .typeword { text-align: left; }
:where(.card) .band .name, :where(.card) .band.typeword { text-shadow: none; }
:where(.card) .typeword { opacity: 1; font-weight: 900; letter-spacing: .12em; text-transform: uppercase; line-height: 1; white-space: nowrap; }
:where(.card) .text { font-weight: 700; line-height: 1.13; color: #0d0b09; overflow: hidden; text-wrap: balance; }
.nw { white-space: nowrap; }
:where(.card) .text .ic, .meas .ic { display: inline-block; width: 1.12em; height: 1.12em; vertical-align: -.2em; margin: 0 .04em; }
:where(.card) .stat { font-weight: 900; line-height: 1.05; }
:where(.card) .art { border-radius: calc(var(--u) * 7); background: repeating-linear-gradient(135deg, #e9dfc9 0 calc(var(--u)*6), #f6efdf calc(var(--u)*6) calc(var(--u)*12)); border: calc(var(--u) * 1.5) solid rgba(0,0,0,.28); display: flex; align-items: center; justify-content: center; color: rgba(0,0,0,.35); font-weight: 800; letter-spacing: .2em; }
:where(.card) .art svg { width: 62%; height: 62%; opacity: .55; }
:where(.card) .art.vivid { position: absolute; overflow: hidden; }
:where(.card) .art.vivid svg { opacity: 1; }
:where(.card) .gemtile .sp { position: absolute; color: #fff; line-height: 1; letter-spacing: 0; text-shadow: 0 0 calc(var(--u) * 4) rgba(255,255,255,.9); opacity: .9; }
:where(.card) .art .sp { position: absolute; color: #fff; font-size: calc(var(--u) * 16); line-height: 1; letter-spacing: 0; text-shadow: 0 0 calc(var(--u) * 4) rgba(255,255,255,.9); opacity: .9; }
:where(.card) .num { display: flex; align-items: center; justify-content: center; border-radius: 50%; background: #fffaf0; color: #1d1712; font-weight: 900; border-style: solid; }
:where(.card) .disc { display: flex; align-items: center; justify-content: center; border-radius: 50%; background: #fffaf0; }
:where(.card) .disc svg { width: 72%; height: 72%; }
.meas { position: absolute; left: -9999px; top: 0; visibility: hidden; font-weight: 700; line-height: 1.13; font-family: var(--font); }
.play { height: 100%; display: flex; flex-direction: column; user-select: none; -webkit-user-select: none; -webkit-touch-callout: none; padding: calc(env(safe-area-inset-top) / var(--k, 1)) calc(env(safe-area-inset-right) / var(--k, 1)) calc(env(safe-area-inset-bottom) / var(--k, 1)) calc(env(safe-area-inset-left) / var(--k, 1)); }
.pbar { display: flex; align-items: center; padding: 6px 10px; flex: none; }
.pbar .chip { padding: 6px 12px; font-size: 14px; }
.pbar { --menu: min(76px, calc(clamp(56px, 8.8vmin, 76px) / var(--k, 1))); }          /* (a seat is drawn smaller on a small screen; ☰ as little as it allows beside the Leaderboard) */
.pbar .pausebtn { font-weight: 900; border-radius: 30%; }
.pbar .back { min-height: 44px; padding: 6px 12px 6px 8px; font-size: 14px; }
.pmain { flex: 1; min-height: 0; display: grid; grid-template-columns: minmax(0, 1fr); gap: 10px; }
.ptable { min-height: 0; display: flex; flex-direction: column; position: relative; }
.drill { display: flex; flex: none; background: var(--panel); }
.tracks { flex: 1; display: flex; flex-direction: column; gap: 6px; min-width: 0; }
.trow { display: flex; align-items: center; gap: 8px; }
.tlab { width: 44px; height: 44px; margin: -5px; flex: none; display: flex; align-items: center; justify-content: center; background: none; border: 0; padding: 0; }
.tlab svg { width: 30px; height: 30px; }
.tbody { flex: 1; min-width: 0; display: flex; align-items: center; gap: 8px; --col: calc((100% - 40px) / 11); }
.track { flex: none; display: grid; grid-template-columns: repeat(var(--n), minmax(0, 1fr)); border-radius: 10px; min-width: 0; }
.track.live { border-color: var(--accent); }
@keyframes pulse { 50% { box-shadow: 0 0 0 3px rgba(255,177,59,.35); } }
.tc { display: flex; align-items: center; justify-content: center; }
.tc.now { color: #fff; }
.piece { position: relative; border-radius: 9px; border: 3px solid var(--c); background: #fffaf0; color: #1d1712; text-align: left; overflow: hidden; display: flex; flex-direction: column; justify-content: flex-start; align-items: stretch; width: 100%; }
.piece .h { color: var(--on); font-weight: 800; font-size: 13px; line-height: 1.1; padding: 3px 6px; display: flex; align-items: center; gap: 5px; }
.piece .h svg { width: 15px; height: 15px; flex: none; }
.piece .h .n { margin-left: auto; background: #fffaf0; color: #1d1712; border-radius: 99px; min-width: 22px; text-align: center; padding: 0 4px; font-size: 13px; }
.piece .tx { display: block; font-size: 13px; font-weight: 600; line-height: 1.2; padding: 3px 6px 4px; }
.piece .ic { display: inline-block; width: 1.15em; height: 1.15em; vertical-align: -.2em; }
.piece.pick { outline: 4px solid var(--accent); animation: pulse 1.2s ease-in-out infinite; }
.piece.trig { box-shadow: 0 0 0 3px #fff, 0 0 12px 4px var(--accent); }
.piece.elig { box-shadow: 0 0 0 3px #fff, 0 0 12px 4px var(--accent); animation: pulse 1.2s ease-in-out infinite; }
.piece.done { opacity: .6; }
.piece .h .tg { margin-left: auto; font-size: 12px; font-weight: 800; background: #1d1712; color: #fff; border-radius: 6px; padding: 1px 5px; white-space: nowrap; }
.stack { display: flex; flex-direction: column; gap: 8px; min-width: 0; }
.gemline { display: flex; align-items: center; gap: 4px; font-size: 24px; color: #fff; }
.gemline svg { width: 26px; height: 26px; }
.mcard { display: block; border-radius: 12px; flex: none; position: relative; }
.mcard.live { outline: 4px solid var(--accent); outline-offset: 3px; animation: pulse 1.2s ease-in-out infinite; }
.calc { line-height: 1.35; }
.calc :is(b, .b) { line-height: 1; }
.hint { text-align: center; line-height: 1.3; }
.over { flex-direction: column; justify-content: center; text-align: center; }
.over .ic, .calc .ic, .hint .ic { display: inline-block; width: 1.15em; height: 1.15em; vertical-align: -.2em; }
.over .row2 { display: flex; gap: 10px; flex-wrap: wrap; justify-content: center; margin-top: 6px; }
.btn { min-height: 56px; padding: 12px 22px; border-radius: 14px; color: #1c1410; font-weight: 900; font-size: 18px; }
.btn.alt { color: var(--text); border: 2px solid var(--line); }
.zoom { position: absolute; inset: 0; z-index: 36; background: rgba(0,0,0,.72); display: flex; align-items: center; justify-content: center; flex-direction: column; gap: 12px; }
.skipnote { text-align: center; font-size: 15px; font-weight: 800; color: var(--dim); max-width: 300px; }
.skipnote.ask { color: #ffd45e; font-size: 17px; }
.zoom .gchips { display: flex; flex-wrap: wrap; gap: 8px; justify-content: center; max-width: 520px; }
.zoom .gchip { min-height: 46px; padding: 6px 16px; border-radius: 99px; background: #2a1f18; border: 2px solid #6a4e34; color: var(--text); font-size: 17px; font-weight: 800; display: inline-flex; align-items: center; gap: 6px; }
.zoom .gchip.on { background: #ffd45e; color: #2a1700; border-color: #fff0b8; }
.zoom .gchip .ic { width: 1.2em; height: 1.2em; }
.zoom .gtext { max-width: 460px; min-height: 56px; padding: 10px 16px; border-radius: 14px; background: #2a1f18; border: 2px solid #6a4e34; color: var(--text); font-size: 17px; line-height: 1.3; text-align: center; }
.zoom .gtext.dim { color: var(--dim); border-style: dashed; }
.zoom .gtap { outline: 2px dashed rgba(255,212,94,.0); border-radius: 6px; cursor: pointer; }
.zoom .monhow { max-width: 440px; padding: 12px 18px 12px 14px; border-radius: 16px; background: #2a1f18; border: 2px solid #6a4e34; color: var(--text); font-size: 16px; line-height: 1.3; }
.zoom .monhow .h3 { margin: 0 0 4px; font-size: 18px; }
.zoom .monhow .ol { margin: 0; padding-left: 22px; }
.zoom .monhow .li { margin: 3px 0; }
.zoom .monhow .ic { width: 1.1em; height: 1.1em; vertical-align: -.2em; }
.zoom .warn { color: #ffb4a8; font-size: 14px; max-width: 340px; text-align: center; }
.panel { position: absolute; inset: 0; z-index: 15; background: var(--bg); display: flex; flex-direction: column; padding: max(10px, env(safe-area-inset-top)) 14px 10px; }
.panel.setup { position: static; flex: 1; min-height: 0; z-index: auto; padding: 0 14px 10px; }
.panel .h2 { margin: 4px 0; font-size: 24px; }
.panel .scroll { flex: 1; overflow-y: auto; min-height: 0; -webkit-overflow-scrolling: touch; overscroll-behavior: contain; padding: 4px 0 12px; }
.tabs { display: flex; gap: 8px; margin: 8px 0; flex-wrap: wrap; align-items: center; }
.grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(190px, 1fr)); gap: 8px; }
.grid .piece { min-height: 70px; }
.piece.off { opacity: .45; }
.grid .piece.sel { outline: 4px solid var(--accent); background: #fff0c8; }
.grid .piece .tx { font-size: 14px; }
.grid .piece .h { font-size: 15px; }
.steps { display: inline-flex; align-items: center; gap: 4px; background: var(--panel); border: 2px solid var(--line); border-radius: 99px; padding: 2px; }
.steps > .t-button { width: 44px; height: 44px; border-radius: 99px; font-size: 22px; font-weight: 900; background: #3a2b20; }
.steps > :is(b, .b) { min-width: 34px; text-align: center; font-weight: 800; }
.foot { display: flex; gap: 10px; align-items: center; flex-wrap: wrap; padding-top: 8px; border-top: 1px solid var(--line); }
.note { font-size: 13px; color: var(--dim); line-height: 1.4; }
.btn:disabled { opacity: .4; }
.menu { display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 14px; margin: 10px 0; max-width: 900px; }
.lb { flex: none; background: var(--panel); border: 2px solid var(--line); border-radius: 14px; padding: 5px 8px 6px; }
.lbhead { display: flex; justify-content: space-between; gap: 10px; font-size: 13px; letter-spacing: .04em; text-transform: uppercase; color: var(--dim); padding: 0 2px 3px; flex-wrap: wrap; }
.lbcells { display: grid; gap: 3px; }
.lbc { min-height: 48px; border-radius: 8px; border: 2px solid transparent; display: flex; flex-direction: column; align-items: center; justify-content: space-between; padding: 2px 0; color: var(--dim); min-width: 0; }
.lbc.here { border-color: #fff; background: rgba(255,255,255,.2); color: #fff; }
.lbc .ln { font-weight: 800; font-size: 14px; }
.lbc .lm { display: flex; align-items: center; justify-content: center; gap: 3px; min-height: 22px; }
.mk { display: inline-flex; align-items: center; justify-content: center; width: 16px; height: 16px; border-radius: 50%; font-size: 10px; font-style: normal; font-weight: 900; color: #1d1712; }
.mk.best { background: var(--pc, var(--accent)); border: 2px solid rgba(0,0,0,.45); }
.mk.here { width: 0; height: 0; border-radius: 0; border-left: 8px solid transparent; border-right: 8px solid transparent; border-bottom: 14px solid #fff; }
.mk.pledge { border: 3px solid var(--pc, #fff); background: transparent; color: #fff; }
.mk.boom { background: #cf2f2f; border: 2px solid var(--pc, #fff); color: #fff; font-size: 12px; line-height: 1; border-radius: 4px; display: inline-flex; align-items: center; justify-content: center; }
.lbc .lm { flex-wrap: wrap; }
.crownmk { font-size: 22px; line-height: 1; color: #c9a227; font-weight: 400; }
.crownmk.mine { color: #ffd54a; text-shadow: 0 0 8px #ffb13b; }
.ladder { display: flex; flex-wrap: wrap; gap: 4px 14px; font-size: 13px; color: var(--dim); margin: 6px 0; }
.ladder .cur { color: var(--accent); font-weight: 800; }
@media (max-aspect-ratio: 1/1) { .ongoing { width: 180px; } }
.menu .armed { background: #a8201f; color: #fff; }
@media (max-height: 780px) { .over { gap: 5px; padding: 6px 12px; overflow-y: auto; } .over .h2 { font-size: 30px; } .over .big { font-size: 16px; line-height: 1.3; } .over .btn { min-height: 46px; padding: 8px 18px; font-size: 16px; } }
@media (max-height: 640px) { .tc { height: 28px; } .lbc { min-height: 42px; } .cardback { width: 64px; height: 90px; } }
.drill, .line, .lb, .dig { position: relative; background: radial-gradient(90% 110% at 50% 0%, rgba(255,177,59,.13), rgba(255,255,255,.02) 70%); border-color: #5d4631; }
.pile.bankp.live { background: linear-gradient(180deg, rgba(255,177,59,.32), rgba(47,134,192,.12)); }
.piece:not(.elig):not(.trig) { box-shadow: 0 2px 0 rgba(0,0,0,.4), 0 5px 8px rgba(0,0,0,.25); }
.piece .h { background: linear-gradient(180deg, color-mix(in srgb, var(--c) 72%, #fff), var(--c) 70%); text-shadow: 0 1px 0 rgba(0,0,0,.18); }
.tc.now { box-shadow: 0 0 12px var(--tc), inset 0 1px 0 rgba(255,255,255,.35); }
.lbc { background: linear-gradient(180deg, rgba(255,255,255,.09), rgba(255,255,255,.03)); }
.lbc.free { background: linear-gradient(180deg, rgba(255,205,110,.22), rgba(255,177,59,.08)); }
.lbc.here { box-shadow: 0 0 12px rgba(255,255,255,.35); }
.btn { background: linear-gradient(180deg, #ffd06b, #ffa526); box-shadow: 0 4px 0 #b5690d, 0 8px 14px rgba(0,0,0,.4); }
.btn:active { transform: translateY(2px); box-shadow: 0 2px 0 #b5690d; }
.btn.alt { background: linear-gradient(180deg, #3d2c1f, #2a1e15); box-shadow: 0 4px 0 #120c08; }
.chip { background: linear-gradient(180deg, #3d2c1f, #2a1e15); }
.cardback::after { position: absolute; top: 4px; left: 7px; font-size: 14px; color: #ffe29a; text-shadow: none; }
.gemline.fx-bump { animation: bump .45s ease-out; }
.flipwrap { display: block; position: relative; }
.mcard { overflow: visible; }
.burst { position: absolute; inset: 0; pointer-events: none; z-index: 4; }
.burst .bit { position: absolute; left: 50%; top: 46%; width: 22px; height: 22px; margin: -11px 0 0 -11px; animation: burst .8s cubic-bezier(.15,.7,.3,1) both; }
.burst svg { width: 22px; height: 22px; }
.over.fx.boom::before { content: ""; position: absolute; inset: 0; background: radial-gradient(70% 70% at 50% 50%, rgba(255,60,40,.55), rgba(255,60,40,0) 70%); animation: flash .7s ease-out both; pointer-events: none; }
.confetti { position: absolute; inset: 0; pointer-events: none; overflow: hidden; }
.confetti .bit { position: absolute; top: -26px; width: 22px; height: 22px; animation: fall 2.2s ease-in both; }
.confetti svg { width: 22px; height: 22px; }
.d10 { display: block; width: 100%; height: 100%; overflow: visible; }
.mpile { flex: none; display: flex; flex-direction: column; min-height: 0; }
.mpile .h4 { margin: 0; letter-spacing: .08em; text-transform: uppercase; }
.mset { display: flex; align-items: center; gap: 6px; }
.mset .mb { flex: none; border-radius: 50%; border: 2px solid var(--bd); background: radial-gradient(circle, var(--hot), var(--c1)); display: flex; align-items: center; justify-content: center; font-weight: 900; color: var(--ink); }
.mset .lad { display: flex; }
.mset .lad > .t-box { font-style: normal; padding: 0 3px; font-weight: 900; display: flex; align-items: center; justify-content: center; }
.prep .scroll { display: flex; flex-direction: column; gap: 12px; }
.prepstage { flex: 1; min-height: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 14px; padding: 6px 0; }
.eq { display: flex; align-items: center; justify-content: center; gap: 10px; flex-wrap: wrap; }
.eq .t { min-width: 64px; height: 64px; padding: 0 10px; border-radius: 14px; background: linear-gradient(180deg, #4a3523, #2f2218); border: 2px solid #6a4e34; display: flex; align-items: center; justify-content: center; gap: 6px; font-weight: 900; font-size: 28px; }
.eq .t svg { width: 30px; height: 30px; flex: none; }
.eq .t.die { background: none; border: 0; padding: 0; min-width: 0; width: 80px; height: 80px; }
.eq .t.die svg { width: 100%; height: 100%; filter: drop-shadow(0 4px 0 rgba(0,0,0,.45)); }
.eq .t.sum { background: linear-gradient(180deg, #2f86c0, #1c5a86); border-color: #7cc4f0; font-size: 34px; }
.eq .op { font-size: 26px; font-weight: 900; color: var(--dim); }
.pack { position: relative; display: block; width: 190px; height: 260px; padding: 0; border: 0; background: none; color: #2b1b10; filter: drop-shadow(0 12px 12px rgba(0,0,0,.5)); touch-action: manipulation; }
.pack::before { content: ""; position: absolute; inset: -6px; border-radius: 20px; box-shadow: 0 0 26px 8px rgba(255,214,110,.85); opacity: 0; pointer-events: none; animation: ringpulse 1.8s ease-in-out infinite; }
.pkart { position: absolute; left: 0; top: 0; width: 190px; height: 260px; box-sizing: border-box; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 6px; overflow: hidden; border-radius: 14px; border: 3px solid rgba(255,255,255,.7); color: #2b1b10; background: radial-gradient(ellipse 70% 38% at 50% 44%, color-mix(in srgb, var(--pc) 35%, #fff) 0, rgba(255,255,255,0) 100%), linear-gradient(165deg, color-mix(in srgb, var(--pc) 42%, #fff) 0%, var(--pc) 40%, color-mix(in srgb, var(--pc) 72%, #000) 100%); clip-path: polygon(0 3%, 6% 0, 12% 3%, 18% 0, 24% 3%, 30% 0, 36% 3%, 42% 0, 48% 3%, 54% 0, 60% 3%, 66% 0, 72% 3%, 78% 0, 84% 3%, 90% 0, 96% 3%, 100% 0, 100% 97%, 94% 100%, 88% 97%, 82% 100%, 76% 97%, 70% 100%, 64% 97%, 58% 100%, 52% 97%, 46% 100%, 40% 97%, 34% 100%, 28% 97%, 22% 100%, 16% 97%, 10% 100%, 4% 97%, 0 100%); }
.pkc { position: absolute; left: 0; right: 0; height: 26px; display: flex; align-items: center; justify-content: center; background: repeating-linear-gradient(90deg, rgba(0,0,0,.07) 0 2px, rgba(255,255,255,.1) 2px 5px), linear-gradient(180deg, rgba(255,255,255,.3), rgba(0,0,0,.08)); }
.pkc.top { top: 0; }
.pkc.bot { bottom: 0; transform: scaleY(-1); }
.pkc i { font: italic 900 10px/1 system-ui, -apple-system, sans-serif; letter-spacing: .22em; color: rgba(45,25,8,.7); text-shadow: 0 1px 0 rgba(255,255,255,.45); margin-top: 6px; }
.pkmedal { position: relative; width: 88px; height: 88px; border-radius: 50%; display: flex; align-items: center; justify-content: center; margin-top: 8px; background: radial-gradient(circle at 36% 30%, #fffdf0, #f6e3a6 55%, #d9b04a); border: 4px solid #e3b93b; box-shadow: 0 4px 0 rgba(70,40,5,.55), inset 0 0 0 3px rgba(255,255,255,.55), 0 0 18px color-mix(in srgb, var(--pc) 60%, #fff); }
.pkmedal::before { content: ""; position: absolute; inset: 6px; border-radius: 50%; border: 2px dashed rgba(120,80,10,.5); }
.pkmedal svg { width: 50px; height: 50px; filter: drop-shadow(0 3px 2px rgba(0,0,0,.35)); }
.pkart :is(b, .b) { font-size: 30px; font-weight: 900; letter-spacing: .02em; text-shadow: 0 2px 0 rgba(255,255,255,.55); margin-top: 2px; }
.pkart :is(b, .b).plus { font-size: 23px; white-space: nowrap; }
.pkinfo { font-size: 15px; font-weight: 800; padding: 3px 12px; border-radius: 99px; background: rgba(35,18,6,.72); color: #fff3d6; margin-bottom: 18px; }
.pksheen { position: absolute; top: 0; bottom: 0; left: -100%; width: 300%; pointer-events: none; background: linear-gradient(115deg, rgba(255,255,255,0) 42%, rgba(255,255,255,.4) 50%, rgba(255,255,255,0) 58%); animation: pksheen 2.8s ease-in-out infinite; }
@keyframes pksheen { 0%, 20% { transform: translateX(-20%); } 70%, 100% { transform: translateX(20%); } }
.pool .pack, .pool .tear .tpack { zoom: var(--pks, 1); }
.pack:active { transform: scale(.97); }
.tpack { position: relative; width: 190px; height: 260px; filter: drop-shadow(0 12px 14px rgba(0,0,0,.5)); animation: tpack 1.5s ease-in both; }
.tpack .pk { position: absolute; left: 0; width: 190px; overflow: hidden; }
.tpack .pk .pkart { animation: none; clip-path: none; }
.tpack .tseg { top: 0; height: 60px; transform-origin: 100% 100%; animation: tseg 1.5s cubic-bezier(.5,0,.8,.6) both; animation-delay: calc(var(--k) * .08s); }
.tpack .tseg .sa { position: absolute; top: 0; }
.tpack .tbody { top: 36px; height: 224px; border-radius: 0 0 14px 14px; animation: tbody 1.5s ease-in both; }
.tpack .tbody::before { content: ""; position: absolute; left: 0; right: 0; top: 0; height: 24px; pointer-events: none; opacity: 0; background: linear-gradient(180deg, rgba(255,246,200,.95), rgba(255,246,200,0)); animation: tedge 1.5s ease-out both; }
.tpack .tbody .pkart { top: -36px; }
.tpack .tbody .pksheen, .tpack .tseg .pksheen { animation: none; opacity: 0; }
.tflash { position: absolute; left: -30px; right: -30px; top: 10px; height: 60px; border-radius: 50%; background: radial-gradient(closest-side, #fff, rgba(255,230,150,0)); opacity: 0; animation: tflash 1.5s ease-out both; }
.tear .seam { position: absolute; left: -4px; right: -4px; top: 42px; height: 12px; border-radius: 6px; background: linear-gradient(90deg, rgba(255,240,170,0), #fff7d0 20%, #fff 50%, #fff7d0 80%, rgba(255,240,170,0)); box-shadow: 0 0 16px 6px rgba(255,214,110,.85); opacity: 0; animation: seam 1.5s ease-out both; }
.tear .beam { position: absolute; left: 50%; bottom: 100%; width: 150px; height: 420px; margin: 0 0 -52px -75px; background: linear-gradient(to top, rgba(255,246,200,.95), rgba(255,226,140,.45) 45%, rgba(255,226,140,0)); clip-path: polygon(30% 100%, 0 0, 100% 0, 70% 100%); transform-origin: 50% 100%; opacity: 0; animation: beam 1.5s ease-out both; }
.tear .shreds > .t-box { position: absolute; left: 50%; top: -6px; width: var(--w); height: var(--h); margin-left: -6px; background: linear-gradient(135deg, color-mix(in srgb, var(--pc) 40%, #fff), color-mix(in srgb, var(--pc) 80%, #000)); clip-path: polygon(0 0, 100% 30%, 40% 100%); opacity: 0; animation: shred 1.1s cubic-bezier(.2,.7,.4,1) .52s both; }
@keyframes tpack { 0% { transform: scale(.9) rotate(0); opacity: 0; } 8% { opacity: 1; transform: scale(1); } 11% { transform: scale(1.01) rotate(-1.5deg); } 15% { transform: scale(1.02) rotate(2deg); } 19% { transform: scale(1.03) rotate(-2.6deg); } 23% { transform: scale(1.035) rotate(3.2deg); } 27% { transform: scale(1.04) rotate(-3.6deg); } 31% { transform: scale(1.05) rotate(2.4deg); } 36% { transform: scale(1.03) rotate(0); } 44% { transform: scale(1.02); } 100% { transform: translateY(40px) scale(.96); opacity: 0; } }
@keyframes tseg { 0%, 24% { transform: none; opacity: 1; } 36% { transform: translateY(-3px) rotate(-6deg); opacity: 1; } 56% { transform: translate(10px, -40px) rotate(-26deg); opacity: 1; } 100% { transform: translate(150px, -300px) rotate(-150deg); opacity: 0; } }
@keyframes tedge { 0%, 33% { opacity: 0; } 42% { opacity: 1; } 70%, 100% { opacity: 0; } }
@keyframes tbody { 0%, 40% { transform: none; opacity: 1; } 52% { transform: translateY(-2px); } 70% { transform: translateY(24px); opacity: .8; } 100% { transform: translateY(90px); opacity: 0; } }
@keyframes tflash { 0%, 34% { opacity: 0; transform: scale(.4); } 42% { opacity: .95; transform: scale(1.1); } 70%, 100% { opacity: 0; transform: scale(1.5); } }
@keyframes seam { 0%, 8% { opacity: 0; } 30% { opacity: .55; } 36% { opacity: 1; } 60%, 100% { opacity: 0; } }
@keyframes beam { 0%, 33% { opacity: 0; transform: scaleY(.15); } 42% { opacity: .95; transform: scaleY(.7); } 70% { opacity: .55; transform: scaleY(1); } 100% { opacity: 0; transform: scaleY(1.05); } }
@keyframes shred { 0% { opacity: 0; transform: translate(0, 0) rotate(0) scale(.6); } 12% { opacity: 1; } 100% { opacity: 0; transform: translate(var(--dx), var(--dy)) rotate(var(--r)) scale(1); } }
.cards { display: flex; flex-wrap: wrap; justify-content: center; gap: 14px; }
.pcard { position: relative; border-radius: 12px; flex: none; transition: transform .12s; }
.pcard:active { transform: scale(.97); }
.pcard.sel { box-shadow: 0 0 0 3px #fff, 0 0 0 8px #e5261f, 0 0 26px 10px rgba(229,38,31,.6); transform: translateY(-6px); }
.pcard .badge { position: absolute; left: -6px; top: -8px; z-index: 3; min-width: 32px; height: 32px; border-radius: 99px; background: #e5261f; color: #fff; font-weight: 900; font-size: 18px; display: flex; align-items: center; justify-content: center; border: 3px solid #fffaf0; box-shadow: 0 2px 0 rgba(0,0,0,.4); }
.kitbar { display: flex; align-items: center; justify-content: center; gap: 10px; flex-wrap: wrap; }
.foot .btn { min-width: 200px; }
.enddone .foot .btn { min-height: 72px; font-size: 24px; min-width: 190px; padding: 14px 26px; }
.enddone .foot { gap: 14px; }
.gmenu-back { position: absolute; inset: 0; z-index: 18; background: rgba(0,0,0,.45); }
.gmenu { position: absolute; z-index: 19; right: max(10px, env(safe-area-inset-right)); width: 240px; display: flex; flex-direction: column; gap: 6px; padding: 10px; border-radius: 16px; background: linear-gradient(180deg, #3d2c1f, #2a1e15); border: 2px solid #6a4e34; box-shadow: 0 14px 30px rgba(0,0,0,.55); }
.gmenu .t-button { min-height: 50px; border-radius: 12px; background: rgba(255,255,255,.07); font-weight: 800; font-size: 17px; text-align: left; padding: 0 14px; }
.gmenu .t-button:disabled { opacity: .35; }
.gmenu .t-button:active { background: rgba(255,255,255,.16); }
@keyframes slam { 0% { transform: translateY(-46px) scale(1.25) rotate(-3deg); opacity: 0; } 50% { transform: translateY(5px) scale(.97) rotate(1deg); opacity: 1; } 68% { transform: translateX(-5px); } 82% { transform: translateX(4px); } 100% { transform: none; } }
@keyframes burst { 0% { transform: translate(0, 0) scale(.2) rotate(0); opacity: 1; } 70% { opacity: 1; } 100% { transform: translate(var(--dx), var(--dy)) scale(1.1) rotate(200deg); opacity: 0; } }
@keyframes bump { 40% { transform: scale(1.3); } }
@keyframes boomin { 0% { transform: scale(.5); opacity: 0; } 60% { transform: scale(1.12); opacity: 1; } 100% { transform: scale(1); } }
@keyframes flash { 0% { opacity: 1; } 100% { opacity: 0; } }
@keyframes fall { 0% { transform: translateY(0) rotate(0); opacity: 1; } 100% { transform: translateY(330px) rotate(400deg); opacity: .9; } }
@media (prefers-reduced-motion: reduce) { .play *, .play *::before { animation: none !important; } }
.home { flex: 1; min-height: 0; position: relative; overflow: hidden; touch-action: manipulation; background: radial-gradient(ellipse at 30% 28%, #7a431d 0%, #3a2110 42%, #170f0a 80%); padding: max(14px, env(safe-area-inset-top)) max(18px, env(safe-area-inset-right)) max(14px, env(safe-area-inset-bottom)) max(18px, env(safe-area-inset-left)); }
.homegrid { max-width: 1080px; height: 100%; margin: 0 auto; display: grid; gap: 10px; align-items: center; grid-template-columns: minmax(0, 1fr); grid-template-rows: minmax(0, 1fr) auto; }
@media (min-aspect-ratio: 5/4) { .homegrid { grid-template-columns: minmax(0, 1.12fr) minmax(0, 1fr); grid-template-rows: minmax(0, 1fr); gap: 26px; } }
.hero-art { position: relative; min-height: 0; height: 100%; display: flex; align-items: center; justify-content: center; }
.hero-art::before { content: ""; position: absolute; inset: 6% 4%; background: radial-gradient(circle, rgba(255,160,50,.5), rgba(255,160,50,0) 66%); filter: blur(26px); }
.hero-stage { position: relative; width: 560px; height: 620px; flex: none; transform: scale(var(--k, .8)); transform-origin: center; }
.homemenu { position: relative; display: flex; flex-direction: column; align-items: stretch; min-height: 0; }
.logo { margin: 0 0 4px; text-align: left; font-weight: 900; letter-spacing: -2px; filter: drop-shadow(0 4px 0 rgba(0,0,0,.45)); animation: logoin .7s ease-out .15s backwards; }
.logo .l1 { display: block; font-size: clamp(38px, min(calc(var(--vw, 1vw) * 9), calc(var(--vh, 1vh) * 9)), 84px); background: linear-gradient(180deg, #ffe9a8 10%, #ffb62e 60%, #d9731a 100%); -webkit-background-clip: text; background-clip: text; color: transparent; }
.logo .l2 { display: block; font-size: clamp(58px, min(calc(var(--vw, 1vw) * 15), calc(var(--vh, 1vh) * 15)), 140px); letter-spacing: -3px; background: linear-gradient(180deg, #fff3b0 0%, #ffa42b 38%, #ee4a1c 78%, #b81d12 100%); -webkit-background-clip: text; background-clip: text; color: transparent; transform: rotate(-2.5deg); transform-origin: left center; animation: boompulse 4.5s ease-in-out infinite; }
.logo .l2 > .t-box { font-style: normal; display: inline-block; font-size: .5em; color: #ffe08a; -webkit-text-fill-color: #ffe08a; vertical-align: top; margin-left: 4px; filter: drop-shadow(0 0 8px #ffb13b); }
@keyframes logoin { 0% { transform: translateY(14px); opacity: 0; } 100% { transform: none; opacity: 1; } }
.tagline { margin: 4px 0 2px; font-size: clamp(14px, calc(var(--vh, 1vh) * 2.3), 18px); color: #e9cfa6; font-weight: 700; }
.mode { display: flex; flex-direction: column; gap: 2px; width: 100%; margin-top: clamp(8px, calc(var(--vh, 1vh) * 1.6), 14px); padding: clamp(10px, calc(var(--vh, 1vh) * 2), 18px) 20px; border-radius: 16px; background: linear-gradient(180deg, #4a3523, #2f2218); border: 2px solid #6a4e34; box-shadow: 0 5px 0 #130c07, 0 12px 20px rgba(0,0,0,.35); color: var(--text); }
.mode :is(b, .b) { font-weight: 900; }
.mode :is(.cmode, .pips) { font-size: 14px; color: var(--dim); }
.mode:active { transform: translateY(2px); box-shadow: 0 2px 0 #130c07; }
.mode.primary { background: linear-gradient(180deg, #ffc349, #e57f17); border-color: #ffe08a; color: #2b1b10; box-shadow: 0 6px 0 #8a4a0e, 0 14px 24px rgba(0,0,0,.4); }
.mode.primary :is(.cmode, .pips) { color: #4a2a10; }
.mode.primary:active { box-shadow: 0 2px 0 #8a4a0e; }
.mode.armed { background: linear-gradient(180deg, #d04a3c, #9c2a22); border-color: #ff9a8a; color: #fff; }
.mode.row { flex-direction: row; align-items: center; justify-content: space-between; gap: 16px; }
.mode:disabled { opacity: .5; }
.mode .pips { display: flex; gap: 7px; flex: none; }
.mode .pip { width: 16px; height: 16px; border-radius: 50%; border: 2px solid rgba(43,27,16,.55); }
.mode .pip.on { background: #2b1b10; border-color: #2b1b10; }
.mode .pip.now { box-shadow: inset 0 0 0 3px #ffc349, inset 0 0 0 6px #2b1b10; }
.mode .stack { display: flex; flex-direction: column; gap: 2px; align-items: flex-start; }
.ghostrow { display: flex; gap: 10px; margin-top: clamp(8px, calc(var(--vh, 1vh) * 1.4), 12px); }
.ghost { flex: 1; min-height: 48px; border-radius: 14px; background: rgba(255,255,255,.06); border: 2px solid rgba(255,255,255,.1); font-weight: 800; font-size: 16px; }
.ghost:active { background: rgba(255,255,255,.12); }
.libback { background: #2a1f18; border-color: var(--accent); color: var(--text); }
@media (max-height: 560px) { .mode :is(.cmode, .pips), .tagline { display: none; } .mode.primary .pips { display: flex; } }
.ptable { --ca: .7; --cb: .6; --ov: 0px; padding-top: 2px; }
.pmain { background: radial-gradient(120% 90% at 50% 30%, #4a2d18 0%, #2a1a0f 60%, #1b110a 100%); }
.cw { display: block; position: relative; flex: none; width: calc(250px * var(--s)); height: calc(350px * var(--s)); }
.cs { display: block; position: absolute; left: 0; top: 0; width: 250px; height: 350px; transform: scale(var(--s)); transform-origin: 0 0; }
.cw .cs > .t-box:not(.cardback) { filter: drop-shadow(0 6px 8px rgba(0,0,0,.55)); }
.mat { position: relative; flex: none; display: flex; align-items: flex-start; gap: 10px; }
.stack { flex: none; }
.deck { position: relative; display: block; flex: none; width: calc(250px * var(--ca)); height: calc(350px * var(--ca)); border-radius: 12px; }
.deck::before, .deck::after { content: ""; position: absolute; inset: 0; border-radius: calc(12px * var(--ca)); background: #6e4829; border: 2px solid #a6753f; z-index: 0; }
.deck::before { transform: translate(5px, 6px); }
.deck::after { transform: translate(10px, 12px); background: #4b3019; }
.deck .cw { z-index: 1; }
.deck.live { outline: 4px solid var(--accent); outline-offset: 5px; animation: pulse 1.4s ease-in-out infinite; }
.deck:disabled { opacity: 1; }
.cardback { display: block; width: 250px; height: 350px; border-radius: 22px; border: 8px solid #e7b866; box-shadow: 0 6px 10px rgba(0,0,0,.5); }
.cardback.none { opacity: .25; }
.deck .cnt { position: absolute; z-index: 2; right: -12px; top: -12px; min-width: 38px; height: 38px; padding: 0 8px; border-radius: 99px; background: #1d1712; border: 3px solid #e7b866; color: #fff; font-weight: 900; font-size: 18px; display: flex; align-items: center; justify-content: center; }
.dieb { margin: 0 auto; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 2px; filter: drop-shadow(0 5px 0 rgba(0,0,0,.45)); }
.dugz { flex: none; }
.slot { width: calc(250px * var(--ca)); height: calc(350px * var(--ca)); border-radius: calc(22px * var(--ca)); border: 3px dashed rgba(255,255,255,.16); background: rgba(0,0,0,.16); display: flex; align-items: center; justify-content: center; position: relative; }
.slot .mcard { position: absolute; inset: -3px; display: block; }
.hint { display: flex; gap: 6px; align-items: center; }
.pile { border-radius: 14px; border: 3px dashed rgba(255,255,255,.16); background: rgba(0,0,0,.16); display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 4px; padding: 6px; color: var(--dim); font-weight: 800; font-size: 13px; text-align: center; min-width: 0; }
.pile.discard { flex: none; border-style: dashed; padding: 8px 6px; }
.pile.discard .cw { min-height: 24px; }
.pile.bankp { flex: 1; }
.pile.live { border-color: var(--accent); animation: pulse 1.4s ease-in-out infinite; color: #fff; }
.tableau { flex: 1; min-height: 0; display: flex; justify-content: center; }
.tcard { display: block; flex: none; border-radius: 12px; transition: transform .12s; }
.tableau > * + .tcard { margin-left: var(--ov); }
.tcard.off::before { content: ""; position: absolute; inset: 0; z-index: 6; border-radius: 12px; background: rgba(24,14,8,.4); pointer-events: none; }
.tcard.done { opacity: .8; transform: rotate(90deg) scale(.8); margin: 0 calc(var(--cb) * 15px); }
.tcard.elig { outline: 4px solid var(--accent); outline-offset: 3px; transform: translateY(-8px); }
.tcard.pick { outline: 4px solid var(--accent); outline-offset: 3px; }
.tcard.elig::after, .tcard.pick::after { content: ""; position: absolute; inset: -7px; border-radius: 16px; box-shadow: 0 0 0 3px rgba(255,177,59,.55); opacity: 0; pointer-events: none; animation: ringpulse 1.2s ease-in-out infinite; }
@keyframes ringpulse { 50% { opacity: 1; } }
.tcard .tg { position: absolute; left: 6px; bottom: 6px; z-index: 3; font-size: 12px; font-weight: 800; background: #1d1712; color: #fff; border-radius: 6px; padding: 2px 7px; }
.tsep { flex: none; width: 22px; }
.pbar { gap: 12px; }
.pbar .lb { flex: 1; min-width: 0; padding: 3px 8px 4px; }
.pbar .lbhead { font-size: 12px; padding: 0 1px 2px; flex-wrap: nowrap; white-space: nowrap; overflow: hidden; gap: 8px; }
.pbar .lbhead > .lbl { overflow: hidden; text-overflow: ellipsis; }
.pbar .lbcells { gap: 2px; }
.pbar .lbc { min-height: 34px; border-radius: 6px; padding: 1px 0; }
.pbar .lbc .ln { font-size: 13px; line-height: 1; font-weight: 800; }
.pbar .lbc .lm { min-height: 14px; }
.pbar .mk { width: 14px; height: 14px; font-size: 9px; }
.pbar .crownmk { font-size: 14px; }
.kitbar :is(b, .b), .kitbar .count { font-weight: 900; }
.kitbar .count { color: var(--accent); }
.panel.prep { position: relative; }
.panel.prep .foot { justify-content: flex-end; }
.panel.prep .foot .btn { min-width: 220px; min-height: 60px; font-size: 22px; }
.panel.prep .scroll { display: flex; flex-direction: column; justify-content: center; gap: 12px; }
.tear { position: absolute; inset: 0; z-index: 6; pointer-events: none; display: flex; align-items: center; justify-content: center; }
@keyframes dealin { 0% { transform: translate(var(--dx), 20px) scale(.2) rotate(-8deg); opacity: 0; } 70% { opacity: 1; } 100% { transform: none; opacity: 1; } }
.t-root { --top: calc(max(env(safe-area-inset-top, 0px), 24px) + 8px); }
.play.scaled { --top: calc(max(env(safe-area-inset-top, 0px) / var(--k, 1), 4px) + 6px); }
.play { padding-top: 0; }
.home { padding-top: var(--top); }
.gmenu { top: calc(var(--top) + 64px); }
.panel { padding-top: var(--top); }
.panel.setup { padding-top: var(--top); }
.logo { line-height: 1.02; }
.logo .l1 { padding-bottom: .05em; }
.logo .l2 { margin-top: -.06em; line-height: 1.02; }
.mode { align-items: center; justify-content: center; text-align: center; }
.mode :is(b, .b) { font-size: 26px; }
.hero2 .htrack { position: absolute; left: 23px; top: 10px; display: flex; gap: 3px; }
.hero2 .hc { font-style: normal; width: 44px; height: 42px; border-radius: 8px; background: #fffaf0; color: #1d1712; font-weight: 800; font-size: 18px; display: flex; align-items: center; justify-content: center; border: 3px solid #e8344e; opacity: .5; transition: background .25s, opacity .25s; }
.hero2 .hc.lit { opacity: 1; background: #f9d6dc; }
.hero2 .hc.now { opacity: 1; background: #e8344e; color: #fff; font-size: 22px; box-shadow: 0 0 14px rgba(232,52,78,.8); }
.hero2 .hdeck { position: absolute; left: 40px; top: 120px; width: 200px; height: 280px; }
.hero2 .hlayers > .t-box { position: absolute; left: 0; top: 0; width: 200px; height: 280px; border-radius: 12px; background: #6e4829; border: 2px solid #a6753f; box-shadow: 0 2px 3px rgba(0,0,0,.35); }
.hero2 .hdeck .cardback { position: absolute; left: 0; top: 0; transform: scale(.8); transform-origin: 0 0; z-index: 1; }
.hero2 .hcnt { position: absolute; z-index: 2; right: -14px; top: -14px; min-width: 38px; height: 38px; padding: 0 8px; border-radius: 99px; background: #1d1712; border: 3px solid #e7b866; color: #fff; font-weight: 900; font-size: 18px; display: flex; align-items: center; justify-content: center; }
.hero2 .hslot { position: absolute; left: 310px; top: 120px; width: 200px; height: 280px; border-radius: 18px; border: 3px dashed rgba(255,255,255,.22); background: rgba(0,0,0,.16); }
.hero2 .hslot > .t-box { display: block; }
.hero2 .hbank { position: absolute; left: 40px; top: 450px; width: 470px; height: 74px; border-radius: 16px; border: 3px solid #2b6f9c; background: rgba(43,111,156,.16); display: flex; align-items: center; justify-content: center; gap: 10px; font-weight: 900; font-size: 40px; color: #fff; }
.hero2 .hbank .ic { width: 42px; height: 42px; }
.hero2 .hbank .sm { font-size: 18px; color: var(--dim); font-weight: 800; letter-spacing: .08em; text-transform: uppercase; margin-left: 8px; }
.hero2 .hgems.bump { animation: bump .35s ease-out; display: inline-block; }
.hero2 .hbanner { position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; opacity: 0; pointer-events: none; z-index: 5; background: radial-gradient(ellipse 48% 34% at 50% 48%, rgba(14,8,5,.82), rgba(14,8,5,.5) 65%, rgba(14,8,5,0) 100%); }
.hero2 .hbanner > .t-box { display: block; padding: 10px 40px 14px; border-radius: 26px; background: #1a0f09; border: 5px solid currentColor; font-size: 92px; font-weight: 900; letter-spacing: -2px; line-height: 1; box-shadow: 0 10px 0 rgba(0,0,0,.5), 0 0 40px currentColor; }
.hero2 .hbanner .ic { width: .8em; height: .8em; vertical-align: -.1em; }
.hero2 .hbanner.show { animation: hbin .5s cubic-bezier(.2,.8,.3,1) both; }
.hero2 .hbanner.boom { color: #ff6a56; }
.hero2 .hbanner.bank { color: #ffd54a; }
.hero2 .hbanner.bank > .t-box { font-size: 78px; }
@keyframes hbin { 0% { opacity: 0; } 100% { opacity: 1; } }
.hero2 .hbanner.show > .t-box { animation: boomin .5s cubic-bezier(.2,.8,.3,1) both; }
.hero2 .hdmg { position: absolute; left: 0; top: 0; z-index: 6; display: inline-flex; align-items: center; gap: 6px; padding: 6px 18px 6px 10px; border-radius: 99px; background: #cf2f2f; color: #fff; border: 4px solid #fff; font-weight: 900; font-size: 46px; line-height: 1; box-shadow: 0 6px 0 rgba(0,0,0,.45), 0 0 26px rgba(255,70,50,.9); pointer-events: none; opacity: 0; }
.hero2 .hdmg .ic { width: 44px; height: 44px; }
.hero2 .htrack.hurt { animation: hurt .5s ease-out; }
@keyframes hurt { 0% { transform: translateX(0); } 15% { transform: translateX(-10px); } 35% { transform: translateX(9px); } 55% { transform: translateX(-6px); } 75% { transform: translateX(3px); } 100% { transform: none; } }
.shead { display: flex; align-items: center; gap: 14px; padding: 4px 0 8px; flex: none; }
.shead .h2 { margin: 0; font-size: 28px; }
.shead .back { min-height: 44px; padding: 8px 16px; font-size: 16px; font-weight: 800; }
.slist { display: flex; flex-direction: column; gap: 10px; max-width: 720px; margin: 8px auto 0; }
.srow { display: flex; align-items: center; justify-content: space-between; gap: 16px; padding: 14px 18px; border-radius: 16px; background: var(--panel); border: 2px solid var(--line); }
.srow .stext { display: flex; flex-direction: column; gap: 2px; min-width: 0; }
.srow .stext :is(b, .b) { font-size: 20px; }
.srow .stext > .t-box:not(.b) { font-size: 14px; color: var(--dim); }
.srow .btn { flex: none; min-width: 150px; }

.how { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 14px; max-width: 1000px; margin: 8px auto; }
@media (max-aspect-ratio: 1/1) { .how { grid-template-columns: 1fr; } }
.hcard { background: var(--panel); border: 2px solid var(--line); border-radius: 16px; padding: 12px 14px 16px; display: flex; flex-direction: column; align-items: center; gap: 6px; text-align: center; }
.hcard :is(b, .b) { font-size: 21px; }
.hcard .para { margin: 0; font-size: 16px; line-height: 1.35; color: var(--text); }
.hpic { height: 160px; display: flex; align-items: center; justify-content: center; gap: 10px; }
.hmini.glow { filter: drop-shadow(0 0 8px var(--accent)); outline: 3px solid var(--accent); outline-offset: 2px; border-radius: 8px; }
.hmini .cardback { border-width: 8px; }
.harrow { font-size: 34px; color: var(--dim); font-weight: 900; }
.hdie { width: 70px; height: 70px; }
.hbankpic, .hsafe { display: inline-flex; align-items: center; gap: 6px; font-weight: 900; font-size: 30px; padding: 10px 16px; border-radius: 14px; border: 3px solid #2b6f9c; background: rgba(43,111,156,.16); }
.hbankpic .ic { width: 32px; height: 32px; }
.hsafe { border-color: var(--good); color: var(--good); }
.helppanel { position: absolute; inset: 0; z-index: 15; background: var(--bg); display: flex; flex-direction: column; padding: var(--top) 20px 10px; }
.hline { max-width: 1000px; margin: 14px auto 6px; font-size: 18px; text-align: center; }
.hline .ic { width: 1.1em; height: 1.1em; vertical-align: -.2em; }
.slot.stacked::before, .slot.stacked::after { content: ""; position: absolute; inset: 0; border-radius: calc(22px * var(--ca)); background: #e9dfc9; border: 2px solid rgba(0,0,0,.35); z-index: -1; }
.slot.stacked::before { transform: translate(5px, 6px); }
.slot.stacked::after { transform: translate(10px, 12px); background: #cbbf9f; z-index: -2; }
.slot.stacked { isolation: isolate; border-style: solid; border-color: transparent; background: transparent; }
.tableau { align-items: center; }
.pbar.slim { position: absolute; z-index: 12; top: calc(var(--top) + 10px); right: max(10px, env(safe-area-inset-right)); padding: 0; }
.pbar .pgrow { flex: 1; }
.tcard.arrive { animation: arrive .5s cubic-bezier(.2,.8,.3,1) backwards; }
@keyframes arrive { 0% { transform: translateY(170px) scale(.5); opacity: 0; } 100% { transform: none; opacity: 1; } }
.dieb { height: auto; aspect-ratio: 1; }
.dieb .d10 { width: 100%; height: 100%; }
.calc { font-size: 26px; font-weight: 800; color: var(--dim); text-align: center; }
.calc :is(b, .b) { display: inline; font-size: 44px; color: #fff; }
.hint { flex-direction: row; flex-wrap: wrap; justify-content: center; font-size: 15px; font-weight: 800; color: var(--accent); }
.dieb.live { position: relative; filter: drop-shadow(0 0 20px rgba(255,177,59,.85)) drop-shadow(0 6px 0 rgba(0,0,0,.45)); }
.dieb.live::after { content: ""; position: absolute; inset: -4px; border-radius: 24px; box-shadow: 0 0 34px 10px rgba(255,200,90,.95); opacity: 0; pointer-events: none; animation: ringpulse 1.3s ease-in-out infinite; }
.dieb.live .d10 { animation: dbounce 1.3s ease-in-out infinite; }
@keyframes glowpulse { 0%, 100% { filter: drop-shadow(0 0 14px rgba(255,177,59,.7)) drop-shadow(0 6px 0 rgba(0,0,0,.45)); } 50% { filter: drop-shadow(0 0 34px rgba(255,200,90,1)) drop-shadow(0 6px 0 rgba(0,0,0,.45)); } }
@keyframes dbounce { 0%, 100% { transform: translateY(0) rotate(0); } 25% { transform: translateY(-8px) rotate(-4deg); } 55% { transform: translateY(0) rotate(3deg); } }
.pile.bankp { height: 100%; }
.dicez { flex: 1; min-width: 0; align-self: stretch; display: flex; align-items: center; justify-content: center; }
.action { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 12px; width: 100%; }
.aprompt { display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: 8px 12px; font-size: 21px; font-weight: 800; color: var(--text); text-align: center; line-height: 1.25; }
.astack { display: flex; flex-direction: column; align-items: center; gap: 10px; }
.takedmg { min-height: 64px; padding: 10px 22px; border-radius: 18px; background: linear-gradient(180deg, #ff8a4a, #e0481c); border: 3px solid #ffd2b0; color: #fff; font-size: 24px; font-weight: 900; box-shadow: 0 6px 0 #7a2a0c, 0 12px 20px rgba(0,0,0,.4); position: relative; }
.takedmg::after { content: ""; position: absolute; inset: -5px; border-radius: 22px; box-shadow: 0 0 0 4px rgba(255,177,59,.6); opacity: 0; pointer-events: none; animation: ringpulse 1.4s ease-in-out infinite; }
.takedmg.sure::after { display: none; }
.takedmg .ic { display: inline-block; width: 1.15em; height: 1.15em; vertical-align: -.2em; }
.takedmg.lethal { background: linear-gradient(180deg, #ff5b4a, #b81d12); border-color: #fff; }
.takedmg:active { transform: translateY(3px); box-shadow: 0 2px 0 #7a2a0c; }
.dieb { width: clamp(96px, calc(350px * var(--ca) * .5), 170px); }
.deck:disabled, .pile:disabled { opacity: .38; filter: saturate(.5); }
.stamp { position: absolute; left: 50%; top: 40%; z-index: 5; transform: translate(-50%, -50%) rotate(-14deg); padding: 4px 16px; border: 5px solid currentColor; border-radius: 10px; font-size: 32px; font-weight: 900; letter-spacing: .06em; text-transform: uppercase; background: rgba(255,255,255,.9); box-shadow: 0 6px 0 rgba(0,0,0,.35); animation: stampin .35s cubic-bezier(.2,.8,.3,1) both; pointer-events: none; }
.noeffect { position: absolute; left: 50%; bottom: calc(100% + 5px); z-index: 5; transform: translateX(-50%); padding: 4px 12px; border-radius: 9px; background: #1d1712; color: #ffc83d; font-size: 14px; font-weight: 800; white-space: nowrap; pointer-events: none; animation: noeffin .25s .55s both; }          /* the card just dug did nothing (why is said beside it) */
@keyframes noeffin { from { opacity: 0; } to { opacity: 1; } }
.stamp.survived { color: #168a4a; }
.stamp.defeated { color: #7a3fb8; }
@keyframes stampin { 0% { transform: translate(-50%, -50%) rotate(-14deg) scale(2.2); opacity: 0; } 70% { transform: translate(-50%, -50%) rotate(-14deg) scale(.94); opacity: 1; } 100% { transform: translate(-50%, -50%) rotate(-14deg) scale(1); opacity: 1; } }
.aprompt .useall { min-height: 52px; padding: 8px 22px; border-radius: 16px; border: 3px solid #e9d4ff; background: linear-gradient(180deg, #a15be0, #6d2fb0); color: #fff; font-size: 20px; font-weight: 900; box-shadow: 0 5px 0 #3b1766, 0 10px 18px rgba(0,0,0,.4); }
.aprompt .useall:active { transform: translateY(3px); box-shadow: 0 2px 0 #3b1766; }
.dieb { position: relative; }
.rerollbtn { display: inline-flex; align-items: center; gap: 10px; min-height: 52px; padding: 6px 18px; border-radius: 16px; border: 3px solid #bff0d3; background: linear-gradient(180deg, #3cc97a, #1c8a4d); color: #fff; font-size: 20px; font-weight: 900; box-shadow: 0 5px 0 #0b4727, 0 10px 18px rgba(0,0,0,.4); }
.rerollbtn .ic { width: 28px; height: 28px; }
.rerollbtn .sm { font-size: 13px; font-weight: 800; opacity: .85; }
.rerollbtn:active { transform: translateY(3px); box-shadow: 0 2px 0 #0b4727; }
.flipcard { display: block; position: relative; flex: none; }
.t-sides > .t-leaves > .t-side.back > .cardback { width: 100%; height: 100%; border-radius: 12px; transform: none; }
.flipcard { animation: dealin .5s cubic-bezier(.2,.8,.3,1) calc(.9s + var(--i) * .15s) backwards; }
@keyframes ghostaway { 0% { transform: none; opacity: 1; } 100% { transform: translateY(160px) rotate(10deg) scale(.6); opacity: 0; } }
@keyframes keptmove { 0% { transform: translateX(calc(var(--gx, 0px) * 0)); } 100% { transform: none; } }
.pmain { position: relative; border-radius: 22px; border: 12px solid #7a4d28; border-image: none; background-color: #46301f; background-image: url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='160' height='160'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='3' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 1 0 0 0 0 .86 0 0 0 0 .66 0 0 0 .16 0'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>"), radial-gradient(120% 95% at 50% 30%, rgba(255,214,160,.12) 0%, rgba(0,0,0,0) 55%, rgba(0,0,0,.5) 100%); box-shadow: 0 0 0 3px #2b180a, inset 0 0 0 3px #2b180a, inset 0 0 60px rgba(0,0,0,.7), 0 16px 30px rgba(0,0,0,.6); }
.pmain::before { content: ""; position: absolute; border: 2px dashed rgba(255,226,170,.22); border-radius: 14px; pointer-events: none; }
.drill { position: relative; border: 4px solid #6b4a27; border-radius: 16px; color: #3a2a18; background-color: #cdb58a; background-image: url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='140' height='140'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 .25 0 0 0 0 .15 0 0 0 0 .05 0 0 0 .22 0'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>"), linear-gradient(135deg, rgba(255,255,255,.28), rgba(0,0,0,.1)); box-shadow: 0 8px 0 #3f2a14, 0 16px 24px rgba(0,0,0,.55), inset 0 0 0 3px rgba(255,255,255,.28); }
.drill::after { content: ""; position: absolute; inset: 5px; border: 2px solid rgba(90,60,28,.45); border-radius: 11px; pointer-events: none; }
.tlab svg { filter: drop-shadow(0 1px 0 rgba(255,255,255,.4)); }
.track { border: 0; padding: 0; gap: 4px; width: calc(var(--col) * var(--n) + 4px * (var(--n) - 1)); }
.track.live { animation: none; outline: 3px solid #1c8a4d; outline-offset: 4px; border-radius: 12px; }
.tc { height: 44px; border-radius: 10px; border: 2px solid #8a6c3c; background: #ead9b7; color: #4a3520; opacity: 1; font-family: var(--font); font-weight: 800; font-size: 20px; box-shadow: inset 0 3px 6px rgba(70,42,12,.45), 0 1px 0 rgba(255,255,255,.55); position: relative; }
.tc :is(b, .b) { font-weight: inherit; }
.tc.lit { background: #ead9b7; opacity: 1; }
.tc:not(.lit):not(.now) { opacity: 1; background: #ead9b7; }
.tc.now { background: #ead9b7; border-color: #8a6c3c; font-size: inherit; text-shadow: none; opacity: 1; }
.tc.now :is(b, .b) { position: absolute; left: 50%; top: 50%; width: 46px; height: 46px; margin: -26px 0 0 -23px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 24px; font-weight: 900; color: #fff; text-shadow: 0 1px 2px rgba(0,0,0,.6); background: radial-gradient(circle at 34% 28%, color-mix(in srgb, var(--tc) 55%, #fff), var(--tc) 58%, color-mix(in srgb, var(--tc) 55%, #000)); border: 3px solid color-mix(in srgb, var(--tc) 60%, #000); box-shadow: 0 6px 0 color-mix(in srgb, var(--tc) 45%, #000), 0 10px 12px rgba(0,0,0,.5); }
.mpile .h4 { color: #5a4426; }
.mset .lad > .t-box { background: #ead9b7; color: #7a1d1d; border: 2px solid #8a6c3c; box-shadow: inset 0 2px 4px rgba(70,42,12,.4); font-family: var(--font); }
.mset .lad > .t-box.next { position: relative; background: radial-gradient(circle at 34% 28%, #ff8a7a, #cf2f2f 60%, #8c1414); color: #fff; border-color: #6b0f0f; box-shadow: 0 4px 0 #5e0b0b, 0 8px 10px rgba(0,0,0,.45); transform: translateY(-3px); }
.mset .lad > .t-box.met { background: #bda57a; color: #6a5636; border-color: #8a6c3c; box-shadow: inset 0 2px 4px rgba(70,42,12,.4); text-decoration: line-through; opacity: .85; }
.pbar .lb { color: #3a2a18; border: 3px solid #6b4a27; border-radius: 10px; background-color: #cdb58a; background-image: url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='140' height='140'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 .25 0 0 0 0 .15 0 0 0 0 .05 0 0 0 .22 0'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>"), linear-gradient(135deg, rgba(255,255,255,.28), rgba(0,0,0,.1)); box-shadow: 0 5px 0 #3f2a14, 0 10px 14px rgba(0,0,0,.5); }
.pbar .lbhead { color: #4a3520; font-weight: 800; }
.pbar .lbc { background: #ead9b7; border: 2px solid #8a6c3c; color: #4a3520; box-shadow: inset 0 2px 4px rgba(70,42,12,.4); }
.pbar .lbc.free { background: #f0d68e; }
.pbar .lbc.here { border-color: #1d1712; box-shadow: 0 0 0 2px #fff, inset 0 2px 4px rgba(70,42,12,.4); background: #fff3d4; color: #1d1712; }
.pbar .mk { box-shadow: 0 2px 0 rgba(0,0,0,.45), 0 4px 5px rgba(0,0,0,.35); background-image: radial-gradient(circle at 34% 28%, rgba(255,255,255,.55), rgba(255,255,255,0) 60%); }
.pbar .mk.pledge { background-color: transparent; }
.pbar .crownmk { color: #8a6a10; text-shadow: 0 1px 0 rgba(255,255,255,.5); }
.pbar .crownmk.mine { color: #c98a00; text-shadow: 0 0 8px rgba(255,190,60,.8); }
.pile.bankp { position: relative; overflow: hidden; background: linear-gradient(180deg, #5a3a1d, #3a2310); border: 4px solid #8a5a2c; box-shadow: inset 0 6px 14px rgba(0,0,0,.6), 0 4px 0 #24140a; }
.pile.bankp .gemline, .pile.bankp .gemline { position: relative; z-index: 1; }
.eq .t { font: inherit; color: inherit; cursor: pointer; touch-action: manipulation; }
.eq .t.asked { box-shadow: 0 0 0 3px var(--accent); }
.tnote { margin: 0; min-height: 56px; max-width: 420px; text-align: center; font-size: 22px; font-weight: 800; line-height: 1.25; color: var(--text); }
.tallytop { position: absolute; top: max(16px, env(safe-area-inset-top)); left: 0; right: 0; margin: 0; text-align: center; pointer-events: none; z-index: 2; }
.tallyrow { display: flex; align-items: center; justify-content: center; gap: 56px; width: 100%; }
.tallymain { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 22px; min-width: 330px; min-height: 360px; }
.pop { animation: popin .45s cubic-bezier(.2,.8,.3,1) backwards; }
@keyframes popin { 0% { transform: scale(.4); opacity: 0; } 70% { transform: scale(1.12); opacity: 1; } 100% { transform: none; } }
.gchart { position: relative; width: 380px; height: min(calc(var(--vh, 1vh) * 58), 520px); flex: none; }
.gtube { position: absolute; left: 70px; top: 0; bottom: 0; width: 34px; border-radius: 17px; background: #1b110a; border: 4px solid #6b4a27; box-shadow: inset 0 4px 10px rgba(0,0,0,.7); overflow: hidden; }
.gfill { position: absolute; left: 0; right: 0; bottom: 0; height: var(--lv); background: linear-gradient(180deg, #ffe08a, #ff9a2b 45%, #e5481c); transition: height 1.3s cubic-bezier(.3,.8,.3,1); box-shadow: 0 0 18px rgba(255,160,50,.8); }
.gbubble { position: absolute; left: 112px; bottom: calc(var(--lv) - 22px); height: 44px; padding: 0 14px; border-radius: 99px; background: #fffaf0; color: #1d1712; font-weight: 900; font-size: 24px; display: flex; align-items: center; gap: 4px; box-shadow: 0 4px 0 rgba(0,0,0,.4); transition: bottom 1.3s cubic-bezier(.3,.8,.3,1); z-index: 2; }
.gbubble .ic { width: 24px; height: 24px; }
.grow { position: absolute; left: 0; right: 0; height: 0; display: flex; align-items: center; }
.gat { position: absolute; left: 0; width: 56px; text-align: right; transform: translateY(-50%); font-size: 18px; font-weight: 800; color: var(--dim); }
.gtick { position: absolute; left: 62px; width: 148px; height: 3px; transform: translateY(-50%); background: #6b4a27; border-radius: 2px; }
.gname { position: absolute; left: 216px; transform: translateY(-50%); font-size: 18px; font-weight: 800; color: #8a7a64; white-space: nowrap; }
.gname :is(b, .b) { display: inline-block; min-width: 40px; }
.grow.reached .gname { color: var(--text); }
.grow.reached .gtick { background: var(--pc); }
.grow.reached .gat { color: var(--text); }
.grow.got .gname { color: #1c1410; background: var(--pc); padding: 4px 12px; border-radius: 99px; margin-left: -12px; animation: pulse 1.4s ease-in-out infinite; font-size: 20px; }
.pcard.deal { animation: dealin .45s cubic-bezier(.2,.8,.3,1) backwards; animation-delay: calc(.62s + var(--i) * .2s); }
.pcard .t-side.back > .cardback { width: 100%; height: 100%; border-radius: 12px; transform: none; border-width: 6px; }
.pcard.deal::after { content: ""; position: absolute; inset: -6px; border-radius: 16px; border: 4px solid var(--tc); opacity: 0; pointer-events: none; animation: glowring .8s ease-out both; animation-delay: calc(1.3s + var(--i) * .2s); }
@keyframes glowring { 0% { opacity: .95; transform: scale(.96); box-shadow: 0 0 0 0 var(--tc); } 100% { opacity: 0; transform: scale(1.06); box-shadow: 0 0 40px 10px var(--tc); } }
.tear .rays { position: absolute; left: 50%; top: 50%; width: 900px; height: 900px; margin: -450px 0 0 -450px; border-radius: 50%; background: repeating-conic-gradient(from 0deg, rgba(255,240,190,.55) 0 6deg, rgba(255,240,190,0) 6deg 18deg); -webkit-mask: radial-gradient(closest-side, #000 10%, transparent 78%); mask: radial-gradient(closest-side, #000 10%, transparent 78%); opacity: 0; animation: raysin 1.5s ease-out both; }
.tear .shock { position: absolute; left: 50%; top: 50%; width: 220px; height: 220px; margin: -110px 0 0 -110px; border-radius: 50%; border: 8px solid #fff3c4; opacity: 0; animation: shockin 1.2s ease-out .45s both; }
.tear .sparks > .t-box { position: absolute; left: 50%; top: 50%; font-style: normal; font-size: var(--s); color: #ffe9a0; text-shadow: 0 0 12px #ffb62e; opacity: 0; animation: sparkout 1.1s ease-out .5s both; }
@keyframes raysin { 0%, 25% { opacity: 0; transform: rotate(0) scale(.4); } 40% { opacity: 1; } 100% { opacity: 0; transform: rotate(40deg) scale(1.15); } }
@keyframes shockin { 0% { opacity: 1; transform: scale(.3); } 100% { opacity: 0; transform: scale(3.2); } }
@keyframes sparkout { 0% { opacity: 0; transform: translate(-50%, -50%) scale(.3); } 20% { opacity: 1; } 100% { opacity: 0; transform: translate(calc(-50% + var(--dx)), calc(-50% + var(--dy))) scale(1.2) rotate(120deg); } }
.slot .mcard, .hero2 .hslot { perspective: 1400px; }
.draw { display: block; --mine: calc(-250px * var(--ca, .7) - 10px); }
.hero2 .draw { --mine: -270px; }
.landing { display: block; animation: shakeland .35s ease-out .5s both; }
@keyframes shakeland { 0% { transform: translate(0, -6px); } 30% { transform: translate(-6px, 0); } 55% { transform: translate(5px, 0); } 80% { transform: translate(-2px, 0); } 100% { transform: none; } }
.kitbar :is(b, .b), .kitbar .count { font-size: 42px; line-height: 1.1; }
.kslots { display: flex; justify-content: center; gap: 14px; margin: 6px 0 4px; }
.kslot { position: relative; flex: none; border-radius: 14px; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 4px; }
.kslot.empty { border: 3px dashed rgba(255,255,255,.28); background: rgba(255,255,255,.04); color: var(--dim); font-weight: 800; font-size: 16px; }
.kslot > .t-art > svg { width: 44px; height: 44px; opacity: .8; }
.kslot.t-over { outline: 4px solid var(--accent); outline-offset: 4px; background: rgba(255,177,59,.12); }
.kslot .pcard { margin: 0; }
.poolhead { text-align: center; color: var(--dim); font-weight: 800; letter-spacing: .1em; text-transform: uppercase; font-size: 14px; margin: 6px 0 2px; }
.cards.pool { gap: 12px; }
.pcard.tokit { touch-action: none; margin-bottom: 24px; }
.pcard.topick { touch-action: none; }
.kslot .kplus { font-size: 20px; font-weight: 800; color: var(--dim); text-transform: uppercase; letter-spacing: .1em; }
.kslot { margin-bottom: 0; }
.pcard .ctag { position: absolute; z-index: 3; left: 50%; bottom: -24px; transform: translateX(-50%); padding: 2px 10px; border-radius: 0 0 8px 8px; font-size: 13px; font-weight: 900; letter-spacing: .06em; text-transform: uppercase; background: #1d1712; color: #fff; white-space: nowrap; }
.pcard .ctag.new { background: var(--accent); color: #1c1410; }
.pcard .ctag.last { background: #2b6f9c; }
.sweep { position: absolute; inset: 0; z-index: 7; pointer-events: none; overflow: hidden; }
.sweepcard { position: absolute; left: 50%; top: 34%; width: 125px; height: 175px; display: block; }
@keyframes sweepaway { 0% { transform: translate(var(--sx), 0) scale(1) rotate(0); opacity: 1; } 100% { transform: translate(calc(-calc(var(--vw, 1vw) * 50) + 80px - 63px), calc(-calc(var(--vh, 1vh) * 34) + 10px)) scale(.28) rotate(-18deg); opacity: .1; } }
.under { position: absolute; left: 0; top: 0; display: block; z-index: 0; }
.draw { z-index: 1; }
.hero2 .hslot .cw { position: relative; left: 0; top: 0; }
.hero2 .hslot > .draw, .hero2 .hslot > .under, .hero2 .hslot > .landing { position: absolute; left: -3px; top: -3px; width: 200px; height: 280px; display: block; }
.hero2 .hslot .landing > .draw { position: absolute; left: 0; top: 0; width: 100%; height: 100%; }
.sweepcard { margin-left: 0; animation: flyaway .8s cubic-bezier(.5,0,.8,.4) both; animation-delay: calc(.05s + var(--i) * .07s); }
@keyframes flyaway { 0% { transform: none; opacity: 1; } 100% { transform: translate(var(--tx), var(--ty)) scale(.7) rotate(-14deg); opacity: 0; } }
.bigboard .steptitle { text-align: center; }
.bbwrap { max-width: 1020px; margin: 0 auto; padding: 14px 18px 16px; border: 4px solid #6b4a27; border-radius: 16px; background-color: #cdb58a; box-shadow: 0 8px 0 #3f2a14, 0 16px 24px rgba(0,0,0,.5); display: flex; flex-direction: column; gap: 10px; color: #3a2a18; }
.bn { font-weight: 800; font-size: 18px; color: #6b5636; font-family: var(--font); }
.bcrown { position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; font-size: 38px; font-weight: 400; color: #b58a00; background: rgba(240,214,142,.85); border-radius: 8px; }
.bcrown.held { color: #d99a00; text-shadow: 0 0 10px rgba(255,190,60,.8); }
.bdisc { width: 46px; height: 46px; border-radius: 50%; background: radial-gradient(circle at 34% 28%, color-mix(in srgb, var(--pc) 55%, #fff), var(--pc) 58%, color-mix(in srgb, var(--pc) 55%, #000)); border: 3px solid color-mix(in srgb, var(--pc) 60%, #000); box-shadow: 0 6px 0 color-mix(in srgb, var(--pc) 45%, #000), 0 10px 12px rgba(0,0,0,.5); animation: discdrop .6s cubic-bezier(.3,.9,.3,1) var(--d) backwards; }
@keyframes discdrop { 0% { transform: translateY(-120px) scale(1.4); opacity: 0; } 70% { opacity: 1; } 100% { transform: none; } }
.eq .unseen { visibility: hidden; }
.eq .t.sum { min-width: 118px; }
.krow { display: flex; align-items: center; justify-content: center; gap: 30px; }
.kdef .sm { display: block; margin-top: 8px; font-size: 15px; font-weight: 600; line-height: 1.3; color: var(--dim); }
.kdef .sm .ic { width: 1.05em; height: 1.05em; vertical-align: -.2em; }
.kdef { margin: 0; max-width: 240px; font-size: 22px; font-weight: 800; line-height: 1.25; color: var(--text); }
.mode.waiting { opacity: .7; }
.cards.pool { position: relative; }
.cards.pool.closedpack { display: flex; align-items: center; justify-content: center; }
.cards.pool .tear { inset: 0; }
.tcard { position: relative; isolation: isolate; }
.tcard .underc { position: absolute; left: 0; top: 0; z-index: -1; transform: translate(-12px, calc(-40px - var(--k) * 14px)) rotate(-2deg); filter: brightness(.82) drop-shadow(0 3px 4px rgba(0,0,0,.5)); pointer-events: none; }
.tableau:has(.hasunder) { padding-top: 44px; }
.takedmg.sure { font-size: 20px; line-height: 1.2; background: linear-gradient(180deg, #ffd45e, #e8920f); border-color: #fff0b8; color: #2a1700; animation: none; }
.pack.ghostpack { visibility: hidden; pointer-events: none; }
.flypack { position: absolute; left: 50%; top: 50%; margin: -130px 0 0 -95px; z-index: 7; pointer-events: none; animation: packfly .48s cubic-bezier(.3,.7,.3,1) both; }
@keyframes packfly { 0% { transform: translate(var(--fx, 0), var(--fy, 0)); opacity: 1; } 92% { transform: none; opacity: 1; } 100% { transform: none; opacity: 0; } }
.pool.fly .tear .tpack, .pool.fly .tear .pk, .pool.fly .tear .tflash, .pool.fly .tear .rays, .pool.fly .tear .seam, .pool.fly .tear .beam { animation-delay: .46s; }
.pool.fly .tear .shreds > .t-box { animation-delay: .98s; }
.pool.fly .tear .shock { animation-delay: .91s; }
.pool.fly .tear .sparks > .t-box { animation-delay: .96s; }
.pool.fly .pcard.deal { --deal: 1.44s; animation-delay: calc(1.08s + var(--i) * .2s); }
.pool.fly .pcard.deal::after { animation-delay: calc(1.76s + var(--i) * .2s); }
.mnote-back { position: absolute; inset: 0; z-index: 30; display: flex; align-items: center; justify-content: center; background: rgba(10,6,3,.62); }
.mnote { width: min(560px, calc(calc(var(--vw, 1vw) * 100) - 48px)); padding: 26px 30px 24px; border-radius: 22px; background: linear-gradient(180deg, #3a2a1d, #2a1f18); border: 3px solid #e7b866; box-shadow: 0 18px 50px rgba(0,0,0,.6); text-align: center; }
.mnote .h3 { margin: 0 0 12px; font-size: 28px; font-weight: 900; color: #ffd45e; }
.mnote .para { margin: 0 0 20px; font-size: 21px; line-height: 1.35; color: var(--text); }
.mnote .para :is(b, .b) { color: #fff; }
.mnote .btn.bigok { min-width: 170px; min-height: 76px; padding: 0 30px; font-size: 28px; border-radius: 16px; }
.bigboard .foot { display: flex; justify-content: flex-end; gap: 14px; }
.bstack .bgrid { display: grid; gap: 5px; }
.bstack .bcol { display: flex; flex-direction: column; gap: 5px; }
.bstack .bhead { border-radius: 10px; background: #ead9b7; border: 2px solid #8a6c3c; display: flex; align-items: center; gap: 4px; font-family: var(--font); font-weight: 700; font-size: 22px; color: #5a3d17; position: relative; }
.bstack .bcol.free .bhead { background: #f0d68e; }
.bstack .blabels .bhead { background: transparent; border: 0; align-items: flex-end; justify-content: flex-start; padding: 6px 8px 0 0; text-align: right; }
.bstack .blabels .bhead .blab { font: 900 20px/1 system-ui, -apple-system, sans-serif; letter-spacing: .06em; text-transform: uppercase; color: #5a3d17; }
.bstack .blabels .bhead .sm { font: 800 12px/1.1 system-ui, -apple-system, sans-serif; letter-spacing: .04em; text-transform: uppercase; color: #7a5a2a; }
.bstack .bband { position: relative; }
.bstack .bandtext { position: absolute; left: 0; top: 2px; z-index: 3; white-space: nowrap; font: 900 13px/16px system-ui, -apple-system, sans-serif; letter-spacing: .08em; text-transform: uppercase; color: #5a3d17; }
.bstack .bband::after { content: ""; position: absolute; left: 0; right: 0; bottom: 3px; border-top: 2px dashed rgba(90,61,23,.45); }
.bstack .blabels .bband::after { display: none; }
.bfx { position: absolute; z-index: 60; pointer-events: none; display: flex; align-items: center; justify-content: center; }
.bfx.ghost { border-radius: 50%; animation: bghost .55s ease-in forwards; }
@keyframes bghost { 0% { opacity: 1; transform: scale(1); } 100% { opacity: 0; transform: scale(.2); } }
.bfx.boom > .t-box { position: absolute; left: 50%; top: 50%; border-radius: 50%; opacity: 0; }
.bfx.boom .sp { width: var(--s); height: var(--s); margin: calc(var(--s) / -2) 0 0 calc(var(--s) / -2); background: radial-gradient(circle, #fff 0, #ffd45e 45%, #ff6a1f 100%); animation: bpspark .75s ease-out forwards; }
.bfx.boom .core { width: 110px; height: 110px; margin: -55px 0 0 -55px; background: radial-gradient(circle, #fff 0, #ffe27a 30%, #ff7a1a 65%, rgba(255,60,20,0) 100%); animation: bcoreb .6s ease-out forwards; }
.bfx.boom .ring { width: 60px; height: 60px; margin: -30px 0 0 -30px; border: 5px solid #fff3c4; animation: bringb .7s ease-out forwards; }
.bfx.boom .flash { width: 260px; height: 260px; margin: -130px 0 0 -130px; background: radial-gradient(circle, rgba(255,255,255,.95), rgba(255,255,255,0) 70%); animation: bflash .35s ease-out forwards; }
@keyframes bpspark { 0% { opacity: 1; transform: translate(0, 0) scale(1); } 100% { opacity: 0; transform: translate(var(--dx), var(--dy)) scale(.25); } }
@keyframes bcoreb { 0% { opacity: 1; transform: scale(.3); } 55% { opacity: 1; transform: scale(1.4); } 100% { opacity: 0; transform: scale(2); } }
@keyframes bringb { 0% { opacity: 1; transform: scale(.4); } 100% { opacity: 0; transform: scale(4.2); } }
.bgrid.bshake { animation: bshake .45s linear; }
@keyframes bshake { 0%, 100% { transform: none; } 15% { transform: translate(-6px, 3px); } 30% { transform: translate(5px, -4px); } 45% { transform: translate(-4px, -3px); } 60% { transform: translate(4px, 3px); } 80% { transform: translate(-2px, 1px); } }
.bstack .bboom { position: absolute; left: 50%; top: 50%; width: calc(92px * var(--bv, 1)); height: calc(92px * var(--bv, 1)); margin: calc(-46px * var(--bv, 1)) 0 0 calc(-46px * var(--bv, 1)); z-index: 6; pointer-events: none; background: radial-gradient(circle, rgba(255,240,170,.85) 0, rgba(255,150,30,.8) 40%, rgba(230,50,20,.75) 100%); clip-path: polygon(50% 0, 60% 22%, 82% 8%, 76% 32%, 100% 36%, 80% 52%, 98% 74%, 72% 70%, 70% 96%, 52% 78%, 34% 98%, 32% 72%, 4% 80%, 24% 54%, 0 36%, 26% 32%, 18% 6%, 40% 22%); }
@keyframes bboomf { 0% { transform: scale(.92) rotate(-4deg); opacity: .8; } 100% { transform: scale(1.08) rotate(4deg); opacity: .95; } }
.bstack .bdisc.blown { z-index: 8; position: relative; filter: saturate(1.15) brightness(.85); }
.bstack .bspot { border-radius: 10px; background: #ead9b7; border: 2px solid #8a6c3c; box-shadow: inset 0 3px 6px rgba(70,42,12,.45); display: flex; align-items: center; justify-content: center; }
.bstack .bcol.free .bspot { background: #f0d68e; }
.bstack .bspot.top { box-shadow: inset 0 3px 6px rgba(70,42,12,.45), 0 0 0 3px rgba(255,200,70,.55); }
.bstack .bspot.lab { background: transparent; border: 0; box-shadow: none; color: #5a3d17; font-weight: 800; font-size: 17px; justify-content: flex-end; padding-right: 8px; }
.bstack .bcrown { position: static; background: none; inset: auto; font-size: 28px; color: #b27d10; width: auto; }
.bstack .bdisc :is(b, .b) { color: #fff; font-weight: 900; text-shadow: 0 1px 2px rgba(0,0,0,.6); }
.bstack .bdisc { display: flex; align-items: center; justify-content: center; }
.revealpool { display: flex; justify-content: center; align-items: center; gap: 14px; }
.flipcard.still { animation: none; }
.cardback { background: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 234 334' preserveAspectRatio='none'%3E%0A%3Cdefs%3E%0A%3ClinearGradient id='g' x1='0' y1='0' x2='0' y2='1'%3E%3Cstop offset='0' stop-color='%2394603a'/%3E%3Cstop offset='.2' stop-color='%2374492a'/%3E%3Cstop offset='.4' stop-color='%2355403a'/%3E%3Cstop offset='.64' stop-color='%2334303f'/%3E%3Cstop offset='1' stop-color='%2316111e'/%3E%3C/linearGradient%3E%0A%3CradialGradient id='w' cx='.5' cy='.5' r='.5'%3E%3Cstop offset='0' stop-color='%23ffd98a' stop-opacity='.7'/%3E%3Cstop offset='1' stop-color='%23ffd98a' stop-opacity='0'/%3E%3C/radialGradient%3E%0A%3ClinearGradient id='m' x1='0' y1='0' x2='1' y2='0'%3E%3Cstop offset='0' stop-color='%238d96a3'/%3E%3Cstop offset='.5' stop-color='%23e5ebf2'/%3E%3Cstop offset='1' stop-color='%2379828f'/%3E%3C/linearGradient%3E%0A%3CclipPath id='c'%3E%3Cpolygon points='91,134 143,134 117,214'/%3E%3C/clipPath%3E%0A%3C/defs%3E%0A%3Crect width='234' height='334' fill='url(%23g)'/%3E%0A%3Cg fill='none' stroke-linecap='round'%3E%0A%3Cpath d='M0 62 Q40 52 80 64 T160 60 T234 66' stroke='%23000' stroke-opacity='.28' stroke-width='3'/%3E%0A%3Cpath d='M0 66 Q40 56 80 68 T160 64 T234 70' stroke='%23ffd9a0' stroke-opacity='.12' stroke-width='2'/%3E%0A%3Cpath d='M0 116 Q50 106 100 120 T234 112' stroke='%23000' stroke-opacity='.3' stroke-width='3'/%3E%0A%3Cpath d='M0 120 Q50 110 100 124 T234 116' stroke='%23ffd9a0' stroke-opacity='.1' stroke-width='2'/%3E%0A%3Cpath d='M0 214 Q60 204 120 218 T234 210' stroke='%23000' stroke-opacity='.34' stroke-width='3'/%3E%0A%3Cpath d='M0 262 Q70 252 130 266 T234 258' stroke='%23000' stroke-opacity='.4' stroke-width='3'/%3E%0A%3Cpath d='M30 0 L26 24 L34 40 M196 20 L204 46 L196 70' stroke='%23000' stroke-opacity='.3' stroke-width='2'/%3E%0A%3C/g%3E%0A%3Cg%3E%0A%3Cellipse cx='30' cy='36' rx='9' ry='6' fill='%23b88a57'/%3E%3Cellipse cx='198' cy='30' rx='7' ry='5' fill='%23a07848'/%3E%3Cellipse cx='52' cy='92' rx='6' ry='4' fill='%238d6a45'/%3E%3Cellipse cx='190' cy='96' rx='10' ry='6' fill='%23a8845a'/%3E%0A%3Cellipse cx='24' cy='152' rx='8' ry='5' fill='%236d6460'/%3E%3Cellipse cx='206' cy='160' rx='9' ry='6' fill='%237a706c'/%3E%3Cellipse cx='40' cy='196' rx='6' ry='4' fill='%235c5552'/%3E%3Cellipse cx='196' cy='200' rx='7' ry='5' fill='%236a625f'/%3E%0A%3Cg transform='translate(30 232) rotate(-18)' fill='%23e8dcc0' opacity='.85'%3E%3Crect x='0' y='0' width='34' height='7' rx='3.5'/%3E%3Ccircle cx='0' cy='3.5' r='6'/%3E%3Ccircle cx='34' cy='3.5' r='6'/%3E%3C/g%3E%0A%3Cg transform='translate(178 80) rotate(24)' fill='%23e8dcc0' opacity='.7'%3E%3Crect x='0' y='0' width='26' height='6' rx='3'/%3E%3Ccircle cx='0' cy='3' r='5'/%3E%3Ccircle cx='26' cy='3' r='5'/%3E%3C/g%3E%0A%3C/g%3E%0A%3Ccircle cx='117' cy='168' r='96' fill='url(%23w)'/%3E%0A%3Ccircle cx='117' cy='168' r='66' fill='%231d1712' stroke='%23e7b866' stroke-width='5'/%3E%0A%3Ccircle cx='117' cy='168' r='58' fill='none' stroke='%23e7b866' stroke-opacity='.45' stroke-width='1.5' stroke-dasharray='3 5'/%3E%0A%3Crect x='108' y='104' width='18' height='30' rx='3' fill='url(%23m)'/%3E%3Crect x='102' y='128' width='30' height='8' rx='3' fill='%23c9a24a'/%3E%0A%3Cpolygon points='91,134 143,134 117,214' fill='url(%23m)'/%3E%0A%3Cg clip-path='url(%23c)' stroke='%234a525e' stroke-width='5'%3E%3Cpath d='M84 148 L150 136'/%3E%3Cpath d='M84 166 L150 154'/%3E%3Cpath d='M84 184 L150 172'/%3E%3Cpath d='M84 202 L150 190'/%3E%3C/g%3E%0A%3Cpolygon points='91,134 143,134 117,214' fill='none' stroke='%232a2f38' stroke-width='2' stroke-linejoin='round'/%3E%0A%3Cg fill='%23e7b866'%3E%3Cpolygon points='78,214 88,206 86,218'/%3E%3Cpolygon points='156,210 148,203 147,216'/%3E%3Cpolygon points='106,226 112,220 113,230'/%3E%3Cpolygon points='128,228 134,222 136,231'/%3E%3Ccircle cx='96' cy='228' r='2.5'/%3E%3Ccircle cx='142' cy='226' r='2.5'/%3E%3C/g%3E%0A%3Cg%3E%3Cpolygon points='14,334 20,290 32,300 38,334' fill='%238a4fe0'/%3E%3Cpolygon points='26,334 34,304 44,334' fill='%23b88aff'/%3E%3Cpolygon points='196,334 204,296 216,308 222,334' fill='%2326b5c9'/%3E%3Cpolygon points='208,334 214,310 226,334' fill='%237ee8f5'/%3E%3Cpolygon points='118,334 124,312 134,334' fill='%23e0a43a'/%3E%3C/g%3E%0A%3C/svg%3E") center / 100% 100% no-repeat, #2e2a38; border-color: #e7b866; }
.cardback::after { content: none; }
.fnote-back { position: absolute; inset: 0; z-index: 31; display: flex; align-items: center; justify-content: center; background: rgba(10,6,3,.78); }
.fnote { width: min(700px, calc(calc(var(--vw, 1vw) * 100) - 40px)); padding: 30px 34px 28px; border-radius: 26px; background: linear-gradient(180deg, #4a2a1d, #2a1712); border: 4px solid #ffb13b; box-shadow: 0 0 0 6px rgba(255,177,59,.18), 0 24px 70px rgba(0,0,0,.7); text-align: center; }
.fnote .fbig { font-size: 76px; line-height: 1; font-weight: 900; letter-spacing: .04em; color: #ffd45e; text-shadow: 0 4px 0 #8a3a0c, 0 10px 24px rgba(255,140,40,.5); }
.fnote .fwhere { margin: 10px 0 0; font-size: 24px; font-weight: 800; color: #fff; }
.fnote .frules { max-height: 0; overflow: hidden; transition: max-height .3s ease; text-align: left; }
.fnote .frules.open { max-height: 520px; margin-top: 14px; }
.fnote .frules .ul { margin: 8px 0 0; padding: 0 0 0 26px; font-size: 19px; line-height: 1.35; color: var(--text); }
.fnote .frules .li { margin: 6px 0; }
.fnote .fbtns { display: flex; gap: 14px; justify-content: center; margin-top: 22px; }
.piles { display: flex; flex-direction: column; align-items: flex-end; }
.piles .rollbtn { margin: 0; align-self: flex-end; width: 104px; height: auto; gap: 0; }
.piles { gap: 8px; }
.piles .takedmg { width: fit-content; min-width: 150px; min-height: 60px; padding: 8px 20px; font-size: 26px; line-height: 1.15; align-self: flex-end; }
.piles .takedmg.sure { font-size: 16px; width: 210px; padding: 8px 12px; }
.bstack .bdisc { position: relative; }
.bstack .bdisc :is(b, .b) { font-size: 17px; letter-spacing: .02em; }
.bstack .bdisc .cjewel { position: absolute; left: 50%; top: -22px; transform: translateX(-50%); font-size: 30px; line-height: 1; color: #ffd13a; text-shadow: 0 2px 0 #8a5a00, 0 0 12px rgba(255,200,60,.9); animation: cjdrop .5s cubic-bezier(.3,1.4,.4,1) 1.2s backwards; }
@keyframes cjdrop { 0% { transform: translate(-50%, -40px) scale(.5); opacity: 0; } 100% { transform: translate(-50%, 0) scale(1); opacity: 1; } }
.foot .ownedbtn { margin-right: auto; min-width: 0; padding-left: 22px; padding-right: 22px; }
.ownedback { position: absolute; inset: 0; z-index: 32; display: flex; align-items: center; justify-content: center; background: rgba(10,6,3,.82); }
.ownedpanel { max-width: calc(calc(var(--vw, 1vw) * 100) - 24px); max-height: calc(calc(var(--vh, 1vh) * 100) - 24px); overflow: hidden; padding: 16px 18px 12px; border-radius: 22px; background: #241a14; border: 3px solid #e7b866; text-align: center; }
.ownedpanel .h3 { margin: 0 0 12px; font-size: 26px; font-weight: 900; color: #ffd45e; }
.ownedpanel .cards { display: flex; flex-wrap: wrap; gap: 10px; justify-content: center; }
.ownedpanel .ocard { position: relative; display: block; flex: none; }
.stack { position: relative; }
.deckdie { position: absolute; z-index: 4; left: 0; top: 0; width: calc(250px * var(--ca)); height: calc(350px * var(--ca)); display: flex; flex-direction: column; align-items: center; justify-content: center; pointer-events: none; }
.deckdie .d10 { width: calc(250px * var(--ca) * .74); height: calc(250px * var(--ca) * .74); }
.deckdie .dieb { width: auto; height: auto; filter: none; }
.deck.rolling { opacity: 1; }
.deck.rolling .cw { opacity: .45; }
.action .astack .takedmg { width: fit-content; min-width: 150px; min-height: 60px; padding: 8px 20px; font-size: 26px; line-height: 1.15; }
.action .astack .takedmg.sure { font-size: 16px; width: 210px; padding: 8px 12px; }
.panel.prep #setupScroll, .panel.prep .scroll { overflow: hidden; overscroll-behavior: none; }
.kitbar + .kslots, .kitbar + .krow { margin-top: 20px; }
.enddone .endtitle { text-align: center; font-size: 58px; margin: 8px 0 18px; font-weight: 900; color: var(--text); }
.enddone .endtitle.won { color: #ffd45e; text-shadow: 0 4px 0 #8a3a0c, 0 10px 24px rgba(255,160,40,.5); }
.enddone .endtitle.won::before { content: "♛ "; }
.enddone .foot { justify-content: space-between; }
.dtabs { position: absolute; left: 12px; top: var(--top); z-index: 3; display: flex; gap: 6px; }
.dtab { min-width: 44px; min-height: 44px; padding: 6px 14px; border-radius: 12px; border: 2px solid #5c4128; background: rgba(60,36,18,.7); color: var(--dim); font-size: 20px; font-weight: 900; }
.dtab.on { background: #ffb13b; border-color: #fff0b8; color: #2a1700; }
.enddone .foot .endbtns { display: flex; gap: 12px; }
.ffbtn { margin-top: 6px; }
.zoom .zdyn { margin-top: 14px; padding: 10px 24px; border-radius: 99px; background: #2a1f18; border: 3px solid #ffb13b; font-size: 26px; font-weight: 800; color: var(--text); text-align: center; }
.zoom .zdyn :is(b, .b) { color: #ffd45e; }
.bstack .bhead { flex-direction: column; justify-content: flex-start; padding-top: 6px; overflow: visible; }
.bstack .bhead .bn { display: flex; align-items: center; gap: 2px; line-height: 1; }
.bstack .bhead .bn .bcrown { font-size: 26px; }
.bchips { position: absolute; left: 0; right: 0; bottom: 6px; }
.pchip { position: absolute; left: 50%; bottom: calc(var(--k, 0) * 11px); width: 46px; height: 46px; margin-left: -23px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-style: normal; background: radial-gradient(circle at 34% 28%, color-mix(in srgb, var(--pc) 60%, #fff), var(--pc) 62%, color-mix(in srgb, var(--pc) 70%, #000)); border: 4px solid #e3b93b; box-shadow: 0 3px 0 rgba(60,35,5,.7), 0 5px 6px rgba(0,0,0,.35); color: #fff; }
.pchip::before { content: ""; position: absolute; inset: 3px; border-radius: 50%; border: 2px dashed rgba(255,255,255,.8); }
.pchip :is(b, .b) { position: relative; font: 900 12px/1 system-ui, -apple-system, sans-serif; text-shadow: 0 1px 2px rgba(0,0,0,.65); }
.pchip.me { box-shadow: 0 3px 0 rgba(60,35,5,.7), 0 0 0 3px rgba(255,255,255,.8), 0 5px 8px rgba(0,0,0,.4); }
.pchip.mini { position: relative; left: auto; bottom: auto; margin: 0; width: 22px; height: 22px; border-width: 3px; flex: none; box-shadow: 0 2px 0 rgba(60,35,5,.6); }
.pchip.mini::before { inset: 1px; border-width: 1px; }
.bstack .bdisc { width: 34px; height: 34px; border-width: 2px; box-shadow: 0 3px 0 color-mix(in srgb, var(--pc) 45%, #000), 0 5px 5px rgba(0,0,0,.3); animation: none; }
.bplayers { display: flex; justify-content: center; gap: 30px; font-weight: 900; flex-wrap: wrap; }
.bpl { display: inline-flex; align-items: center; gap: 9px; color: var(--pc); position: relative; }
.bpl :is(b, .b) { color: inherit; text-shadow: 0 2px 0 rgba(0,0,0,.45); position: relative; }
.bpl .cjewel { position: absolute; left: 0; right: 0; bottom: 100%; margin-bottom: -4px; text-align: center; font-size: 30px; line-height: 1; color: #ffd13a; text-shadow: 0 2px 0 #8a5a00, 0 0 12px rgba(255,200,60,.8); }
.bpl .cjewel.new { animation: crownpop .6s ease-out both; }
@keyframes crownpop { 0% { transform: translateY(-20px) scale(.4); opacity: 0; } 100% { transform: none; opacity: 1; } }
.bcap { text-align: center; font-size: 28px; font-weight: 800; margin: 22px 0 0; color: var(--text); min-height: 74px; }
.bigboard .scroll { overflow: hidden; overscroll-behavior: none; }
.lbfull { position: absolute; inset: 0; z-index: 35; background: radial-gradient(ellipse at 50% -10%, #3a2616, #1b130e 65%); padding: max(18px, env(safe-area-inset-top)) 16px 18px; display: flex; flex-direction: column; justify-content: center; overflow: hidden; }
.lbfull > * { width: 100%; max-width: 1020px; align-self: center; }
.lbfull .bcap { min-height: 0; }
.bigboard .steptitle { font-size: calc(42px * var(--bv, 1)); margin: calc(6px * var(--bv, 1)) 0 calc(10px * var(--bv, 1)); }
.bigboard .bbwrap { padding: calc(14px * var(--bv, 1)) 18px calc(16px * var(--bv, 1)); gap: calc(10px * var(--bv, 1)); }
.bstack .bhead { height: calc(118px * var(--bv, 1)); }
.bstack .bhead .bn { font-size: calc(22px * var(--bv, 1)); }
.bchips { height: calc(84px * var(--bv, 1)); }
.bstack .bspot { height: calc(64px * var(--bv, 1)); }
.bstack .bband { height: calc(20px * var(--bv, 1)); }
.bstack .bspot { position: relative; }
.bstack .bgem { position: absolute; left: 50%; bottom: calc(100% - 20px * var(--bv, 1)); width: calc(58px * var(--bv, 1)); height: calc(58px * var(--bv, 1)); margin-left: calc(-29px * var(--bv, 1)); z-index: 7; display: flex; align-items: center; justify-content: center; pointer-events: none; }
.bstack .bgem.bwin { font: 900 calc(54px * var(--bv, 1))/1 system-ui, -apple-system, sans-serif; color: #ffd45e; text-shadow: 0 0 calc(10px * var(--bv, 1)) rgba(255,200,60,.9), 0 3px 0 #7a4a00, 1px 1px 0 #7a4a00, -1px 1px 0 #7a4a00; }
.bstack .bgem svg { position: absolute; inset: 0; width: 100%; height: 100%; filter: drop-shadow(0 3px 2px rgba(0,0,0,.45)); }
.bstack .bgem :is(b, .b) { position: relative; margin-top: calc(3px * var(--bv, 1)); font: 900 calc(24px * var(--bv, 1))/1 system-ui, -apple-system, sans-serif; color: #fff; text-shadow: 0 1px 0 #0a3f66, 0 0 3px #0a3f66, 1px 1px 0 #0a3f66, -1px 1px 0 #0a3f66; }
@keyframes bgempop { 0% { opacity: 0; transform: translateY(10px) scale(.3); } 100% { opacity: 1; transform: none; } }
.bstack .bdisc.me :is(b, .b) { font-size: 11px; letter-spacing: 0; }
.bplayers { margin: calc(40px * var(--bv, 1)) 0 0; font-size: calc(24px * var(--bv, 1)); }
.bigboard .bcap { margin: calc(16px * var(--bv, 1)) 0 0; font-size: calc(28px * var(--bv, 1)); min-height: calc(74px * var(--bv, 1)); }
@keyframes bcapblink { 50% { opacity: .45; } }
.newbest { font-style: normal; font-size: 22px; font-weight: 900; padding: 3px 14px; margin-left: 6px; border-radius: 99px; background: linear-gradient(180deg, #ffe27a, #f0a81c); color: #3a2200; border: 2px solid #fff3c4; box-shadow: 0 3px 0 #8a5a00; animation: newbest .7s cubic-bezier(.3,1.6,.5,1) both; white-space: nowrap; display: inline-block; }
@keyframes newbest { 0% { transform: scale(.2) rotate(-12deg); opacity: 0; } 100% { transform: scale(1) rotate(-3deg); opacity: 1; } }
.pbar .mk.best { border: 2px solid #e3b93b; }
.mpile .h4 { font-size: 11px; line-height: 1; }
.mset .lad > .t-box { border-radius: 6px; }
.mset .lad { gap: 3px; }
.mnote .ic { width: 1.15em; height: 1.15em; vertical-align: -.22em; }
.over { position: absolute; inset: 0; z-index: 12; border-radius: 0; overflow: visible; background: rgba(14,8,4,.7); pointer-events: none; padding: 0 16px; gap: 0; display: grid; grid-template-rows: 1fr auto 1fr; justify-items: center; align-items: center; }
.over .obody { grid-row: 3; align-self: start; display: flex; flex-direction: column; align-items: center; gap: 12px; padding-top: 36px; }
.over .h2 { grid-row: 2; }
.over > * { pointer-events: auto; }
.over .confetti { pointer-events: none; z-index: 0; }
.over .h2 { position: relative; z-index: 1; width: min(900px, calc(var(--vw, 1vw) * 84)); margin: 0; padding: 12px 0 14px; font-size: 64px; line-height: 1; font-weight: 900; letter-spacing: .08em; text-transform: uppercase; color: #3d2200; background: linear-gradient(180deg, #fff0a8 0%, #ffd24a 22%, #f4a91c 62%, #cf7d0a 100%); border-top: 4px solid #fff7d0; border-bottom: 4px solid #8a5200; text-shadow: 0 2px 0 rgba(255,255,255,.6), 0 -1px 0 rgba(120,70,0,.4); box-shadow: 0 12px 0 rgba(0,0,0,.3), 0 22px 34px rgba(0,0,0,.55), inset 0 3px 0 rgba(255,255,255,.55), inset 0 -4px 0 rgba(150,85,0,.35); }
.over .h2::before, .over .h2::after { content: ""; position: absolute; top: 20px; width: 120px; height: 100%; z-index: -1; background: linear-gradient(180deg, #e0961a, #a85f06); border-top: 4px solid #f4c85a; border-bottom: 4px solid #6b3d00; }
.over .h2::before { left: -84px; clip-path: polygon(0 0, 100% 0, 100% 100%, 0 100%, 26% 50%); }
.over .h2::after { right: -84px; clip-path: polygon(0 0, 100% 0, 74% 50%, 100% 100%, 0 100%); }
.over.boom .h2 { border-top-color: #ffd0c4; border-bottom-color: #5a0a04; }
.over.boom .h2::before, .over.boom .h2::after { background: linear-gradient(180deg, #a81c10, #6e0d06); border-top-color: #e97a68; border-bottom-color: #3d0602; }
.over .big { position: relative; z-index: 1; font-size: 44px; line-height: 1.25; font-weight: 800; color: #fff3d6; text-shadow: 0 2px 6px rgba(0,0,0,.8); }
.over .note { position: relative; z-index: 1; }
.over .row2 .btn { min-height: 84px; min-width: 320px; font-size: 32px; padding: 16px 34px; border-radius: 22px; }
.over .row2 { position: relative; z-index: 1; }
.over.fx .h2 { animation: ribbonin .7s cubic-bezier(.2,.9,.3,1.1) both; }
@keyframes ribbonin { 0% { transform: scaleX(.15) translateY(-20px); opacity: 0; } 55% { transform: scaleX(1.06); opacity: 1; } 100% { transform: scaleX(1); } }
@media (max-height: 780px) { .over .h2 { font-size: 48px; padding: 8px 0 10px; } .over .h2::before, .over .h2::after { top: 14px; } .over .big { font-size: 30px; } .over .row2 .btn { min-height: 64px; font-size: 24px; min-width: 240px; } }
.mat { height: calc(350px * var(--ca) + 74px); }
.mat .piles { position: absolute; left: 50%; bottom: 0; transform: translateX(-50%); width: auto; height: auto; margin: 0; z-index: 2; }
.mat .dicez { order: 3; flex: 1; align-self: flex-start; height: calc(350px * var(--ca)); justify-content: flex-end; }
.mat .action { align-items: flex-end; } .mat .action > .aprompt { align-self: center; }          /* (a short line stands in the middle, like a long one) */
.mat .astack, .mat .abtns { align-items: flex-end; justify-content: flex-end; }
.mat .pile.bankp, .mat .pile.bankp.live { width: 250px; min-height: 64px; padding: 6px 20px; flex-direction: row; gap: 14px; font-size: 30px; border-radius: 22px; }
.mat .pile.bankp .gemline { font-size: 30px; }
.mat .pile.bankp .gemline svg { width: 32px; height: 32px; }
@media (max-width: 520px) { .mat { height: auto; flex-wrap: wrap; row-gap: 6px; } .mat .dicez { order: 3; flex: 1 1 100%; align-self: auto; min-height: 120px; } .mat .piles { position: static; transform: none; order: 2; align-self: flex-end; } .mat .dicez { height: auto; } .mat .pile.bankp, .mat .pile.bankp.live { width: 92px; min-height: 80px; padding: 6px; font-size: 20px; border-radius: 16px; flex-direction: column; gap: 4px; } .mat .pile.bankp .gemline { font-size: 22px; } .mat .pile.bankp .gemline svg { width: 22px; height: 22px; } .mat .stack { margin-bottom: 36px; } }
.aprompt, .skipnote, .gnote, .bcap { text-wrap: balance; }
.bcap, .bigboard .bcap { max-width: 640px; margin-left: auto; margin-right: auto; }
.pilestrip { position: absolute; left: 0; top: calc(350px * var(--ca) + 16px); width: calc(250px * var(--ca)); height: 58px; border-radius: 10px; background: #2a1e15; border: 2px solid #6a4e34; color: var(--text); font-size: 15px; font-weight: 800; display: flex; align-items: center; justify-content: center; }
.pilestrip:active { background: #3d2c1f; }
.mnote-back.top { z-index: 60; }
.lbtip { max-width: 440px; font-size: 20px; line-height: 1.4; text-align: center; }
.lbtip .para { margin: 0 0 8px; }
.lbtip .dim, .lbhelp .dim { color: var(--dim); font-size: 16px; }
.lbhelp { max-width: 560px; max-height: calc(var(--vh, 1vh) * 86); overflow-y: auto; text-align: left; }
.lbhelp .ul { margin: 6px 0 12px; padding-left: 20px; font-size: 18px; line-height: 1.35; }
.lbhelp .li { margin: 6px 0; }
.bigboard { position: relative; }
.lbhelpbtn { position: absolute; left: 16px; z-index: 3; min-height: 60px; min-width: 0; padding: 8px 20px; font-size: 18px; }
.whatbtn { display: inline-flex; align-items: center; min-height: 44px; margin-left: 8px; padding: 4px 16px; border-radius: 14px; font: inherit; font-size: 18px; font-weight: 800; color: var(--text); background: rgba(255,255,255,.1); border: 2px solid var(--accent); vertical-align: middle; }
.bgrid .bcol.t-button, .bgrid .bdisc.t-button, .bgrid .pchip.t-button, .bpl.t-button { cursor: pointer; }
.pilebox { min-width: 300px; }
.pilebox .prow { display: flex; justify-content: space-between; align-items: center; gap: 24px; font-size: 24px; font-weight: 800; padding: 6px 4px; border-bottom: 1px solid var(--line); }
.pilebox .prow :is(b, .b) { font-size: 34px; color: #ffd45e; }
.pilebox .prow .ic { width: 1em; height: 1em; vertical-align: -.15em; }
.dmarks { position: absolute; left: 6px; right: 6px; bottom: 8px; z-index: 6; display: flex; flex-wrap: wrap; gap: 4px; justify-content: center; pointer-events: none; }
.dmarks .mark { width: 30px; height: 30px; border-radius: 50%; background: #fffaf0; border: 3px solid #7a120a; display: flex; align-items: center; justify-content: center; box-shadow: 0 2px 0 rgba(0,0,0,.5); animation: markdrop .35s cubic-bezier(.3,1.5,.5,1) backwards; }
.dmarks .mark svg { width: 22px; height: 22px; }
.dmarks :is(b, .b) { font-size: 14px; color: #fff; text-shadow: 0 1px 2px #000; align-self: center; }
@keyframes markdrop { 0% { transform: translateY(-26px) scale(1.5); opacity: 0; } 100% { transform: none; opacity: 1; } }
.over.boom { background: radial-gradient(70% 70% at 50% 50%, rgba(120,24,10,.72), rgba(20,6,3,.9)); }
.over.boom .h2 { grid-row: 2; width: auto; padding: 0; background: none; border: 0; box-shadow: none; font-size: 128px; letter-spacing: .01em; color: #fff7d6; text-transform: none; z-index: 3; margin-top: -10px; text-shadow: 0 5px 0 #b3200c, 0 -3px 0 #b3200c, 4px 0 0 #b3200c, -4px 0 0 #b3200c, 4px 4px 0 #7a0a00, -4px 4px 0 #7a0a00, 0 12px 22px rgba(0,0,0,.6); transform-origin: 50% 55%; animation: boomslam .6s cubic-bezier(.2,1.7,.3,1) .1s both, boompulse .7s ease-in-out .8s infinite; }
.over.boom .h2::before, .over.boom .h2::after { display: none; }
.over.boom .obody { z-index: 3; padding-top: 150px; }
.over.boom .bx { position: absolute; inset: 0; z-index: 1; pointer-events: none; overflow: hidden; display: block; }
.over.boom .bx > .t-box { position: absolute; left: 50%; top: 50%; display: block; opacity: 0; }
.over.boom .bstar, .over.boom .bstar2 { opacity: 1; width: 640px; height: 400px; margin: -200px 0 0 -320px; z-index: 2; }
.over.boom .bstar { clip-path: polygon(50.0% 0.0%, 56.9% 19.8%, 71.7% 5.0%, 69.3% 25.8%, 89.1% 18.8%, 77.9% 36.5%, 98.7% 38.9%, 81.0% 50.0%, 98.7% 61.1%, 77.9% 63.5%, 89.1% 81.2%, 69.3% 74.2%, 71.7% 95.0%, 56.9% 80.2%, 50.0% 100.0%, 43.1% 80.2%, 28.3% 95.0%, 30.7% 74.2%, 10.9% 81.2%, 22.1% 63.5%, 1.3% 61.1%, 19.0% 50.0%, 1.3% 38.9%, 22.1% 36.5%, 10.9% 18.8%, 30.7% 25.8%, 28.3% 5.0%, 43.1% 19.8%); background: radial-gradient(circle at 50% 45%, #fff9c4 0, #ffd93a 38%, #ff9a1c 70%, #ec4a12 100%); animation: boomslam .5s cubic-bezier(.2,1.6,.3,1) both, boomspin 9s linear .5s infinite; }
.over.boom .bstar2 { clip-path: polygon(50.0% 0.0%, 57.6% 16.9%, 71.7% 5.0%, 71.2% 23.4%, 89.1% 18.8%, 80.6% 35.2%, 98.7% 38.9%, 84.0% 50.0%, 98.7% 61.1%, 80.6% 64.8%, 89.1% 81.2%, 71.2% 76.6%, 71.7% 95.0%, 57.6% 83.1%, 50.0% 100.0%, 42.4% 83.1%, 28.3% 95.0%, 28.8% 76.6%, 10.9% 81.2%, 19.4% 64.8%, 1.3% 61.1%, 16.0% 50.0%, 1.3% 38.9%, 19.4% 35.2%, 10.9% 18.8%, 28.8% 23.4%, 28.3% 5.0%, 42.4% 16.9%); width: 700px; height: 436px; margin: -218px 0 0 -350px; background: #a81c0a; z-index: 1; animation: boomslam .55s cubic-bezier(.2,1.6,.3,1) both, boomspin 9s linear .5s infinite reverse; }
.over.boom .bflash { width: 200vmax; height: 200vmax; margin: -100vmax 0 0 -100vmax; background: #fff; animation: bflash .5s ease-out both; }
.over.boom .bcore { width: 420px; height: 420px; margin: -210px 0 0 -210px; border-radius: 50%; background: radial-gradient(circle, #fff 0, #fff3a0 18%, #ffb52e 42%, #f2561a 66%, rgba(200,30,10,.0) 72%); animation: bcore .9s ease-out both; }
.over.boom .bray { width: 1400px; height: 1400px; margin: -700px 0 0 -700px; border-radius: 50%; background: repeating-conic-gradient(from 0deg, rgba(255,226,120,.75) 0 5deg, rgba(255,226,120,0) 5deg 15deg); -webkit-mask: radial-gradient(closest-side, #000 8%, transparent 70%); mask: radial-gradient(closest-side, #000 8%, transparent 70%); animation: bray 1.1s ease-out both; }
.over.boom .bring { width: 300px; height: 300px; margin: -150px 0 0 -150px; border-radius: 50%; border: 10px solid rgba(255,238,170,.95); box-shadow: 0 0 30px rgba(255,170,40,.8); animation: bring 1s cubic-bezier(.1,.7,.3,1) both; }
.over.boom .bring.r2 { animation-delay: .12s; border-color: rgba(255,170,60,.9); }
.over.boom .bring.r3 { animation-delay: .26s; border-color: rgba(255,90,40,.8); }
.over.boom .bspark { width: var(--s); height: calc(var(--s) * 3); margin: calc(var(--s) * -1.5) 0 0 calc(var(--s) * -.5); border-radius: 50% 50% 50% 50% / 80% 80% 20% 20%; background: linear-gradient(180deg, #fff, #ffd84a 45%, #ff7a1c); box-shadow: 0 0 10px 2px rgba(255,170,40,.9); animation: bspark 1.1s cubic-bezier(.1,.8,.3,1) var(--d) both; }
.over.boom .bdeb { width: var(--s); height: var(--s); margin: calc(var(--s) * -.5) 0 0 calc(var(--s) * -.5); background: linear-gradient(135deg, #5a463a, #2a1d16); clip-path: polygon(10% 0, 100% 30%, 70% 100%, 0 70%); animation: bdeb 1.5s cubic-bezier(.2,.7,.4,1) var(--d) both; }
.over.boom .bsmoke { width: var(--s); height: var(--s); margin: calc(var(--s) * -.5) 0 0 calc(var(--s) * -.5); border-radius: 50%; background: radial-gradient(circle, rgba(70,56,50,.85), rgba(40,30,26,.0) 70%); animation: bsmoke 2.2s ease-out var(--d) both; }
@keyframes boomslam { 0% { transform: scale(4) rotate(-12deg); opacity: 0; } 55% { transform: scale(.9) rotate(3deg); opacity: 1; } 100% { transform: scale(1) rotate(0); opacity: 1; } }
@keyframes boompulse { 50% { transform: scale(1.045); } }
@keyframes boomspin { to { rotate: 360deg; } }
@keyframes bflash { 0% { opacity: 1; } 100% { opacity: 0; } }
@keyframes bcore { 0% { transform: scale(.1); opacity: 1; } 35% { transform: scale(1.5); opacity: 1; } 100% { transform: scale(2.3); opacity: 0; } }
@keyframes bray { 0% { transform: scale(.2) rotate(0); opacity: 0; } 15% { opacity: 1; } 100% { transform: scale(1.1) rotate(30deg); opacity: 0; } }
@keyframes bring { 0% { transform: scale(.2); opacity: 1; border-width: 24px; } 100% { transform: scale(6); opacity: 0; border-width: 2px; } }
@keyframes bspark { 0% { transform: translate(0, 0) rotate(var(--r)) scale(.4); opacity: 1; } 70% { opacity: 1; } 100% { transform: translate(var(--dx), var(--dy)) rotate(var(--r)) scale(1); opacity: 0; } }
@keyframes bdeb { 0% { transform: translate(0, 0) rotate(0); opacity: 1; } 100% { transform: translate(var(--dx), var(--dy)) rotate(var(--r)); opacity: 0; } }
@keyframes bsmoke { 0% { transform: translate(0, 0) scale(.2); opacity: .9; } 100% { transform: translate(var(--dx), var(--dy)) scale(1.6); opacity: 0; } }
@keyframes boomshake { 0%, 100% { transform: none; } 8% { transform: translate(-14px, 9px) rotate(-.6deg); } 16% { transform: translate(13px, -10px) rotate(.5deg); } 24% { transform: translate(-11px, -7px); } 32% { transform: translate(10px, 8px); } 42% { transform: translate(-7px, 5px); } 54% { transform: translate(6px, -4px); } 68% { transform: translate(-3px, 2px); } }
.ptable.shaking { animation: boomshake .75s linear both; }
.piles { width: auto; height: auto; align-self: flex-end; margin-left: 0; flex: none; }
.pile.bankp, .pile.bankp.live { flex: none; width: 210px; height: auto; min-height: 96px; padding: 10px 24px; flex-direction: row; gap: 14px; border-radius: 24px; border: 3px solid #fff0b8; color: #2a1700; font-size: 34px; font-weight: 900; letter-spacing: .02em; background: linear-gradient(180deg, #ffd45e, #e8920f); box-shadow: 0 8px 0 #8a4f06, 0 16px 24px rgba(0,0,0,.45), inset 0 2px 0 rgba(255,255,255,.55); overflow: visible; transition: transform .08s, box-shadow .08s; }
.pile.bankp .gemline { display: inline-flex; align-items: center; gap: 6px; font-size: 34px; color: inherit; }
.pile.bankp .gemline svg { width: 36px; height: 36px; }
.pile.bankp .bword { text-transform: uppercase; }
.pile.bankp:active:not(:disabled) { transform: translateY(5px); box-shadow: 0 3px 0 #8a4f06, 0 6px 12px rgba(0,0,0,.4), inset 0 2px 0 rgba(255,255,255,.4); }
.pile.bankp.live { animation: none; }
.pile.bankp:disabled, .pile.bankp.live:disabled { opacity: 1; filter: none; color: #cdbb8e; border-color: #8f7a4c; background: linear-gradient(180deg, #6f5d3a, #4d3f26); box-shadow: 0 5px 0 #2a2012, 0 10px 16px rgba(0,0,0,.35); }
.tc.spend { background: #ffe0b8; border-color: #e8731a; opacity: 1; box-shadow: 0 0 0 3px rgba(232,115,26,.45); }
.gritplan { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 6px; }
.gritplan .gbtns { display: flex; gap: 12px; }
.gritplan .gbtn { width: 56px; height: 56px; border-radius: 16px; border: 3px solid #ffd2a0; background: linear-gradient(180deg, #f08a3a, #c85a12); color: #fff; font-size: 34px; font-weight: 900; line-height: 1; box-shadow: 0 5px 0 #6a2a05; }
.gritplan .gbtn:disabled { opacity: .35; box-shadow: none; }
.gritplan .gbtn:active:not(:disabled) { transform: translateY(3px); box-shadow: 0 2px 0 #6a2a05; }
.gritplan .gval { display: inline-flex; align-items: center; gap: 6px; font-size: 40px; font-weight: 900; color: #fff; justify-content: center; line-height: 1; }
.gritplan .gval .ic { width: 38px; height: 38px; }
.gnote { text-align: center; font-size: 16px; font-weight: 800; color: var(--dim); max-width: 100%; }
.action.prea .risknote { flex: 1 1 100%; white-space: pre-line; }
.gnote .ic { display: inline-block; width: 1.1em; height: 1.1em; vertical-align: -.2em; }
.fired { display: flex; flex-wrap: nowrap; gap: 4px; justify-content: flex-start; max-width: 100%; overflow: hidden; max-height: 20px; -webkit-mask-image: linear-gradient(90deg, #000 82%, transparent); mask-image: linear-gradient(90deg, #000 82%, transparent); }
.fired i { font-style: normal; font-size: 12px; font-weight: 800; background: rgba(255,255,255,.14); color: var(--text); border-radius: 6px; padding: 1px 7px; white-space: nowrap; flex: none; }
.abtns { display: flex; gap: 8px; justify-content: center; }
.gritbtn { display: inline-flex; align-items: center; gap: 8px; min-height: 52px; padding: 6px 16px; border-radius: 16px; border: 3px solid #ffd2a0; background: linear-gradient(180deg, #f08a3a, #c85a12); color: #fff; font-size: 20px; font-weight: 900; box-shadow: 0 5px 0 #6a2a05, 0 10px 18px rgba(0,0,0,.4); }
.gritbtn .ic { width: 28px; height: 28px; }
.gritbtn .sm { font-size: 13px; font-weight: 800; opacity: .85; }
.gritbtn:active { transform: translateY(3px); box-shadow: 0 2px 0 #6a2a05; }
.tcard.cons::before { content: ""; position: absolute; inset: -3px; border-radius: 14px; border: 3px solid #7a3fb8; pointer-events: none; z-index: 0; opacity: .0; }
.mcard.elig { outline: 4px solid var(--accent); outline-offset: 3px; border-radius: 12px; }
.dugopt { min-height: 52px; font-size: 18px; font-weight: 800; padding: 6px 16px; }
.dugopt .sm { opacity: .75; font-weight: 700; }
.mnote.pick { max-width: min(calc(var(--vw, 1vw) * 92), 760px); }
.pickrow { display: flex; flex-wrap: wrap; gap: 10px; justify-content: center; margin: 10px 0; max-height: calc(var(--vh, 1vh) * 52); overflow: auto; }
.pickcard { position: relative; width: 100px; height: 140px; padding: 0; border: 3px solid transparent; border-radius: 12px; background: none; }
.pickcard.sel { border-color: var(--accent); box-shadow: 0 0 0 3px rgba(255,177,59,.55); }
.pickbtns { display: flex; flex-wrap: wrap; gap: 10px; justify-content: center; margin-top: 8px; }
.pickbtns.nums .btn { min-width: 64px; }
.pickbtns.col { flex-direction: column; align-items: stretch; }
.pickbtns .btn .ic { width: 1.1em; height: 1.1em; vertical-align: -.2em; }
.rerollbtn, .gritbtn { flex-direction: column; gap: 0; justify-content: center; min-height: 56px; width: 92px; padding: 4px 6px; font-size: 14px; line-height: 1.1; border-radius: 14px; }
.rerollbtn .ic, .gritbtn .ic { width: 22px; height: 22px; }
.rerollbtn .sm, .gritbtn .sm { font-size: 11px; }
.abtns { flex-wrap: nowrap; }
.tableau > * + .tcard.done { margin-left: calc(var(--cb) * 15px + var(--ov)); }
@keyframes firecard { 0% { transform: none; box-shadow: none; } 28% { transform: translateY(-18px) scale(1.07); box-shadow: 0 0 0 4px var(--accent), 0 0 26px 8px rgba(255,177,59,.75); } 62% { transform: translateY(-18px) scale(1.07); box-shadow: 0 0 0 4px var(--accent), 0 0 26px 8px rgba(255,177,59,.75); } 100% { transform: rotate(90deg) scale(.8); box-shadow: none; } }
.tcard.firenow { animation: firecard .7s ease-in-out backwards; animation-delay: calc(var(--k, 0) * .5s); z-index: 3; }
.chip.useall { min-height: 48px; padding: 6px 20px; border-radius: 16px; border: 3px solid #e9d4ff; background: linear-gradient(180deg, #a15be0, #6d2fb0); color: #fff; font-size: 18px; font-weight: 900; box-shadow: 0 5px 0 #3b1766, 0 10px 18px rgba(0,0,0,.4); }
.action .astack .chip.useall, .action .astack .takedmg:not(.sure) { width: 200px; min-height: 64px; padding: 8px 12px; font-size: 24px; line-height: 1.15; border-radius: 18px; display: flex; align-items: center; justify-content: center; }
.chip.useall:active { transform: translateY(3px); box-shadow: 0 2px 0 #3b1766; }
.modelist { display: flex; flex-direction: column; gap: 18px; max-width: 620px; margin: 24px auto; }
.modebtn { display: flex; flex-direction: column; align-items: flex-start; gap: 6px; padding: 26px 30px; min-height: 130px; border-radius: 22px; background: linear-gradient(180deg, #4a3624, #2f2217); border: 3px solid #e7b866; box-shadow: 0 6px 0 #120c08; text-align: left; }
.modebtn :is(b, .b) { font-size: 34px; font-weight: 900; color: #ffd45e; }
.modebtn > .t-box:not(.b) { font-size: 20px; font-weight: 700; color: var(--text); }
.modebtn:active { transform: translateY(3px); box-shadow: 0 2px 0 #120c08; }
.duel { position: absolute; inset: 0; z-index: 50; display: flex; flex-direction: column; background: #120b07; padding-top: env(safe-area-inset-top); }
.duel .seatbox { position: relative; flex: 1; min-height: 0; overflow: hidden; background: radial-gradient(130% 75% at 50% -10%, #74401e 0%, #3a2211 36%, #1b120c 80%); }
.duel .seatbox.top { transform: rotate(180deg); }
.duel .duelseat { position: absolute; inset: 0; height: auto; padding: 0; --top: 8px; }
.duel .duelband { flex: none; height: auto; padding: 0; display: block; background: #120b07; border-top: 3px solid #6b4a27; border-bottom: 3px solid #6b4a27; z-index: 3; }
:where(.duel .duelband .pbar) { padding: 6px 10px; }
.duel .duelroll { position: absolute; left: 50%; top: 50%; transform: translate(-50%, -50%); z-index: 80; width: auto; height: auto; padding: 14px 28px 16px; border-radius: 28px; background: rgba(20,12,8,.94); border: 4px solid #ffd45e; box-shadow: 0 14px 40px rgba(0,0,0,.6); display: flex; flex-direction: column; align-items: center; gap: 8px; pointer-events: none; }
.duel .duelroll .d10 { width: 150px; height: 150px; }
.duel .duelroll .rolltxt { font-size: 22px; font-weight: 800; color: #fff3d6; text-align: center; max-width: 320px; }
.duel .duelroll .rolltxt :is(b, .b) { color: #ffd45e; font-size: 30px; }
.duelmenuback { position: absolute; inset: 0; z-index: 90; background: rgba(0,0,0,.55); }
.duelmenu { position: absolute; z-index: 91; left: 50%; top: 50%; transform: translate(-50%, -50%); width: 300px; display: flex; flex-direction: column; gap: 10px; padding: 14px; border-radius: 18px; background: linear-gradient(180deg, #3d2c1f, #2a1e15); border: 2px solid #6a4e34; box-shadow: 0 14px 30px rgba(0,0,0,.55); }
.duelmenu .t-button { min-height: 60px; border-radius: 14px; background: rgba(255,255,255,.08); font-weight: 800; font-size: 20px; color: #fff3d6; }
.duelmenu .t-button.armed { background: #e0481c; }
.duel .play .pbar.slim { top: auto; bottom: 14px; right: 14px; }
.duel .duelband.slim .pbar, .duel .duelband.full .pbar { padding: 6px 10px; }
.duel .duelband .pbar.mid { justify-content: center; }
.duel .duelname { position: absolute; left: 12px; top: 6px; z-index: 6; display: flex; align-items: center; gap: 7px; font-size: 15px; font-weight: 800; color: #fff3d6; opacity: .72; pointer-events: none; text-shadow: 0 1px 2px rgba(0,0,0,.6); }
.duel .duelname .dot { width: 12px; height: 12px; border-radius: 50%; border: 2px solid rgba(255,255,255,.75); }
.duel .digging .duelname { top: 1px; padding: 1px 9px 1px 6px; border-radius: 9px; background: #1d1712; opacity: 1; font-size: 13px; }          /* (over the edge of the Drill: whole, on a label of its own) */
.duelmenu .sm { text-align: center; color: #d9c7a5; font-size: 14px; font-weight: 600; }
.cmode { font-size: 17px; font-weight: 800; opacity: .75; }
.namepick { display: flex; flex-direction: column; padding: 0; height: 100%; }
.namepick .nhalf { flex: 1; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 14px; position: relative; background: radial-gradient(130% 75% at 50% -10%, #74401e 0%, #3a2211 36%, #1b120c 80%); }
.namepick .nhalf.top { transform: rotate(180deg); }
.namepick .ndot { width: 30px; height: 30px; border-radius: 50%; border: 3px solid #fff3d6; }
.namepick .ncap { font-size: 22px; font-weight: 800; color: #fff3d6; }
.namepick .ninput { width: 72%; max-width: 480px; font: inherit; font-size: 36px; font-weight: 800; padding: 14px 20px; text-align: center; border-radius: 18px; border: 3px solid #e7b866; background: #24180f; color: #fff3d6; user-select: text; -webkit-user-select: text; }
.namepick .nmid { flex: none; display: flex; align-items: center; justify-content: center; gap: 18px; padding: 14px; background: #120b07; border-top: 3px solid #6b4a27; border-bottom: 3px solid #6b4a27; }
.namepick .nmid .btn { min-width: 260px; min-height: 64px; font-size: 24px; }
.duelseat .panel.prep .scroll, .duel .duelseat .panel.prep .scroll { gap: 6px; }
.duel .play .kitbar :is(b, .b), .duel .play .kitbar .count { font-size: 30px; }
.duel .play .kitbar + .kslots, .duel .play .kitbar + .krow { margin-top: 10px; }
.duel .play .poolhead { margin: 2px 0 0; }
.duel .play .panel.prep { position: relative; }
.duel .play .panel.prep .foot { position: absolute; top: 8px; right: 12px; padding: 0; border: 0; z-index: 5; }
.duel .play .panel.prep .foot .btn { min-width: 0; min-height: 56px; padding: 8px 22px; font-size: 20px; }
.duel .play .panel.prep .foot .ownedbtn { display: none; }
.pcard .pinfo { position: absolute; right: -8px; top: -8px; z-index: 6; width: 40px; height: 40px; border-radius: 50%; display: flex; align-items: center; justify-content: center; background: #fff3d6; color: #1c1410; border: 3px solid #1c1410; font: italic 900 24px/1 Georgia, serif; box-shadow: 0 2px 6px rgba(0,0,0,.5); }
.foot .whatprep { margin-right: auto; min-width: 0; padding-left: 22px; padding-right: 22px; }
.grow { cursor: pointer; }
.grow.asked .gname { color: var(--accent); animation: gaskedpop .35s ease-out; }
@keyframes gaskedpop { 40% { transform: translateY(-50%) scale(1.12); } }
.grow .gname { padding: 8px 10px; margin-left: -10px; }
.wordtap { font: inherit; font-weight: 800; color: var(--accent); text-decoration: underline dotted; background: none; border: 0; padding: 6px 4px; min-height: 44px; }
.three { display: flex; gap: 10px; align-items: stretch; margin: 6px 0 10px; }
.t3 { flex: 1; min-width: 0; display: flex; flex-direction: column; align-items: center; gap: 6px; padding: 8px 6px; border-radius: 14px; background: rgba(255,255,255,.07); text-align: center; }
.t3 .n { width: 30px; height: 30px; border-radius: 50%; display: flex; align-items: center; justify-content: center; background: var(--accent); color: #1c1410; font-weight: 900; font-size: 18px; }
.t3 .pic { min-height: 74px; display: flex; align-items: center; justify-content: center; gap: 8px; flex-wrap: wrap; }
.t3 .para { margin: 0; font-size: 17px; line-height: 1.25; font-weight: 700; }
.t3 .pic svg { width: 34px; height: 34px; }
.vcells { display: flex; gap: 3px; }
.vc { width: 28px; height: 40px; border-radius: 6px; background: #ead9b7; color: #4a3520; border: 2px solid #8a6c3c; font: 800 14px/1 system-ui, sans-serif; display: flex; align-items: center; justify-content: center; font-style: normal; }
.vc.on { background: #cdb58a; }
.vpiece { width: 26px; height: 26px; border-radius: 50%; display: inline-flex; align-items: center; justify-content: center; font-style: normal; font-size: 14px; font-weight: 900; color: #fff; background: radial-gradient(circle at 34% 28%, color-mix(in srgb, var(--pc) 55%, #fff), var(--pc) 58%, color-mix(in srgb, var(--pc) 55%, #000)); border: 2px solid color-mix(in srgb, var(--pc) 60%, #000); }
.vsay { font-size: 15px; font-weight: 800; opacity: .8; }
.varrow { font-size: 26px; font-weight: 900; }
.vboom svg { width: 38px; height: 38px; }
.vcrown { font-size: 38px; color: #ffd45e; }
.vbank { position: relative; padding: 8px 16px; border-radius: 14px; font-size: 20px; font-weight: 900; background: #f2c21b; color: #1c1410; }
.vx { position: absolute; width: 96px; height: 5px; border-radius: 3px; background: #e8344e; transform: rotate(-20deg); }
.t3 .pic { position: relative; }
.drill .mpile { width: 262px; gap: 8px; justify-content: center; }
.drill .mpile .h4 { font-size: 16px; line-height: 1; }
.drill .mset { gap: 10px; }
.drill .mset .mb { width: 38px; height: 38px; font-size: 22px; }
.drill .mset .lad { gap: 5px; }
.drill .mset .lad > .t-box { min-width: 44px; height: 40px; font-size: 24px; border-radius: 9px; }
.pbar:not(.slim) .pausebtn { position: relative; top: -4px; }
.duel .play .pbar .pausebtn { top: 0; }
.panel.setup { padding-bottom: 0; }
.panel.setup .foot { padding: 12px 0; margin-bottom: calc(-1 * env(safe-area-inset-bottom, 0px) / var(--k, 1)); }
.lbhelpbtn { bottom: calc(12px - env(safe-area-inset-bottom, 0px) / var(--k, 1)); }
.action.prea { flex: none; display: flex; }
.action.prea .gwrap { display: flex; align-items: center; gap: 10px; min-width: 0; } .action.prea .gwrap { flex-wrap: wrap; row-gap: 4px; } .action.prea .gwrap .aprompt { flex: 1 1 100%; flex-wrap: nowrap; gap: 8px; font-size: 18px; } .aprompt .ic { width: 1.25em; height: 1.25em; }
.rollgo { display: flex; align-items: center; gap: 12px; padding: 8px 18px 8px 10px; border-radius: 20px; background: linear-gradient(180deg, #ffd45e, #f0a21b); color: #1c1410; border: 3px solid #fff3d6; box-shadow: 0 5px 0 #6a4a05; font-size: 22px; font-weight: 900; letter-spacing: .03em; text-transform: uppercase; }
.rollgo .d10 { width: 74px; height: 74px; }
.rollgo:active { transform: translateY(3px); box-shadow: 0 2px 0 #6a4a05; }
.lbfull > .lbhelpbtn { width: auto; max-width: none; position: absolute; left: 16px; bottom: max(12px, env(safe-area-inset-bottom)); align-self: auto; }
.lbfull.bigboard { position: absolute; inset: 0; }
.enddone .lbhelpbtn { left: auto; right: 16px; top: 12px; bottom: auto; min-height: 52px; }
.over.boom .boomwhat { margin: 0 auto 12px; display: flex; min-height: 52px; font-size: 20px; }
.panel .foot .btn.t-button, .panel .lbhelpbtn.t-button, .lbfull .lbhelpbtn.t-button { min-height: 60px; height: 60px; padding: 0 26px; min-width: 0; font-size: 22px; font-weight: 800; border-radius: 16px; letter-spacing: 0; }
.play.digging { padding-bottom: 0; }
.pmain { margin: 0 4px 3px; padding: 8px; border-width: 9px; }
.drill { gap: 14px; }
.mpile { width: 176px; gap: 2px; }
.mset .mb { width: 26px; height: 26px; font-size: 14px; }
.mset .lad > .t-box { min-width: 24px; height: 26px; font-size: 14px; }
@media (min-width: 521px) { .mat { height: calc(350px * var(--ca) + 48px); } .mat .stack, .mat .dugz { margin-top: 36px; } .mat .pilestrip { top: -36px; height: 30px; font-size: 14px; border-radius: 8px; } .mat .piles { bottom: 0; } }
.tableau.two { flex-wrap: wrap; align-content: center; }
.tableau.two > .tsep { display: none; }
.tableau.two > * + .tcard { margin-left: var(--ov); }
.pbar { padding-top: max(env(safe-area-inset-top, 0px) / var(--k, 1), 6px); padding-bottom: 0; }
.play.digging .pmain { margin: 0 3px 0; padding: 4px 5px 3px; border-width: 7px; border-radius: 18px; }
.pmain::before { inset: 3px; }
.ptable { gap: 6px; }
.tableau { padding: 2px 4px 0; gap: 6px; row-gap: 6px; }
.tableau.two { row-gap: 6px; }
.drill { padding: 12px 16px 5px; }
@media (min-width: 521px) { .mat { height: calc(350px * var(--ca) + 12px); } .mat .stack, .mat .dugz { margin-top: 0; } .mat .pilestrip { top: -34px; left: 6px; z-index: 6; height: 40px; width: auto; min-width: 118px; padding: 0 16px; font-size: 18px; border-radius: 12px; box-shadow: 0 4px 10px rgba(0,0,0,.55); } }
.teachbox { margin: 18px auto 0; display: flex; align-items: center; gap: 14px; min-height: 56px; padding: 8px 20px 8px 12px; border-radius: 16px; background: rgba(255,255,255,.06); border: 2px solid var(--line); font-size: 20px; font-weight: 800; color: var(--text); }
.teachbox .tick { width: 36px; height: 36px; border-radius: 9px; border: 3px solid #e7b866; display: flex; align-items: center; justify-content: center; font-style: normal; font-size: 26px; color: #1c1410; background: transparent; }
.teachbox.on .tick { background: #ffd45e; }
.tipcatch { position: absolute; inset: 0; z-index: 30; background: rgba(0,0,0,.12); }
.tipfloat { position: absolute; z-index: 31; width: min(440px, calc(calc(var(--vw, 1vw) * 100) - 24px)); padding: 16px 20px 16px; border-radius: 20px; background: linear-gradient(180deg, #3a2a1d, #2a1f18); border: 3px solid #e7b866; box-shadow: 0 14px 34px rgba(0,0,0,.6); color: var(--text); visibility: hidden; }
.tipfloat.above, .tipfloat.below, .tipfloat.mid { visibility: visible; }
.tipfloat.mid { left: 50%; top: 50%; transform: translate(-50%, -50%); }
.tipfloat .tipt { display: block; color: #ffd45e; font-size: 22px; margin-bottom: 4px; }
.tipfloat .para { font-size: 19px; line-height: 1.35; margin: 0 0 12px; }
.tipfloat .btn { min-height: 52px; }
.tipfloat .tiparrow { position: absolute; left: var(--ax, 50%); width: 26px; height: 26px; margin-left: -13px; background: #2e2218; border: 3px solid #e7b866; transform: rotate(45deg); }
.tipfloat.below .tiparrow { top: -15px; border-right: 0; border-bottom: 0; }
.tipfloat.above .tiparrow { bottom: -15px; border-left: 0; border-top: 0; }
.tipfloat.mid .tiparrow { display: none; }
.tipglow { outline: 4px solid #ffd45e; outline-offset: 4px; border-radius: 12px; z-index: 32; position: relative; animation: pulse 1.2s ease-in-out infinite; }
.tipnote { max-width: 460px; }
.peekrow .peekc { position: relative; display: inline-block; }
.peekrow .peekc :is(b, .b) { position: absolute; left: 50%; bottom: -14px; transform: translateX(-50%); min-width: 34px; height: 34px; border-radius: 99px; background: #ffd45e; color: #1c1410; font-size: 22px; line-height: 34px; text-align: center; border: 3px solid #1c1410; z-index: 2; }
.nextup { position: absolute; left: 6px; right: 6px; bottom: 8px; z-index: 3; display: flex; flex-direction: column; gap: 3px; pointer-events: none; }
.nextup > .t-box { font-style: normal; font-size: 13px; font-weight: 800; color: #fff; background: rgba(20,12,6,.88); border-radius: 8px; padding: 2px 8px; border-left: 6px solid var(--c); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.tipnote .h3 { margin: 0 0 8px; }
.tipnote .para { font-size: 20px; line-height: 1.4; margin: 0 0 14px; }
.peeknote { width: min(820px, calc(calc(var(--vw, 1vw) * 100) - 32px)); text-align: center; }
.peekrow { display: flex; flex-wrap: wrap; gap: 8px 10px; padding-bottom: 14px; justify-content: center; margin: 6px 0 12px; }
.peekrow .peekmon { filter: drop-shadow(0 0 8px #ff5a4a); }
.peeknote .para { font-size: 22px; font-weight: 800; margin: 0 0 14px; }
.action.prea { flex-direction: column; justify-content: flex-end; align-items: center; gap: 10px; }
.action.prea .gwrap { justify-content: center; }
.action.prea .gritplan { flex-direction: row; gap: 14px; }
@media (min-width: 941px) { .mat .action.prea { position: absolute; right: 0; bottom: 0; width: calc(50% - 141px); align-items: flex-end; } }
@media (min-width: 521px) and (max-width: 940px) { .mat .piles { left: auto; right: 6px; transform: none; } .mat .pile.bankp, .mat .pile.bankp.live { width: 220px; } .mat .dicez { height: calc(350px * var(--ca) - 78px); } }
.duel.side { flex-direction: row; padding-top: 0; }
.duel.side .seatbox.top { transform: none; }
.duel.side .duelseat { inset: auto; left: 50%; top: 50%; transform: translate(-50%, -50%) rotate(90deg); }
.duel.side .seatbox.bottom .duelseat { transform: translate(-50%, -50%) rotate(-90deg); }
.duel.side .duelband { width: 88px; border: 0; border-left: 3px solid #6b4a27; border-right: 3px solid #6b4a27; position: relative; overflow: hidden; }
.duel.side .duelband .pbar { position: absolute; left: 50%; top: 50%; transform: translate(-50%, -50%) rotate(90deg); }
/* the parts of the table that the old page wrote by hand */
.meas { font-weight: 700; line-height: 1.13; font-family: var(--font); } .meas.heavy { font-weight: 800; }
.allcards { position: absolute; inset: 0; overflow: auto; background: #1c1410; padding: max(14px, env(safe-area-inset-top)) max(14px, env(safe-area-inset-right)) 40px max(14px, env(safe-area-inset-left)); }
.t-art > svg { display: inline; }
.steps b { font-weight: 800; min-width: 34px; text-align: center; } .kitsize { margin-left: auto; } .testing { margin-top: 12px; } .testing .t-art > svg { width: 26px; height: 26px; vertical-align: middle; } .seed { width: 130px; min-height: 40px; border-radius: 10px; border: 2px solid var(--line); background: var(--panel); color: var(--text); padding: 0 10px; font-size: 16px; font-family: inherit; }
.hot { color: var(--accent); }
.duel .pbar .pausebtn { top: 0; }
.gemsbig .ic { width: 54px; height: 54px; vertical-align: -12px; }
.gemsmid .ic { width: 30px; height: 30px; vertical-align: -6px; }
.duel .duelroll .d10 { width: 100%; height: 100%; }

.duelroll > .d10 { display: block; width: 100%; }
.pcard.t-ghost { --lift: 1.05; filter: drop-shadow(0 16px 20px rgba(0,0,0,.6)); }
.pcard.t-ghost:not([style*="--gr"]) { transform-origin: 0 0; }
.chip.on { background: linear-gradient(180deg, #3d2c1f, #2a1e15); }
.ol { counter-reset: list-item; } .ol > .li { list-style: decimal; }
/* sizes for an iPad: buttons as big and as square as the room allows (Patrick, December 27, 2026) */
.chip { min-height: 52px; font-size: 17px; padding: 0 20px; } .less, .more { min-width: 52px; min-height: 52px; }
.ghost { min-height: 62px; font-size: 19px; } .homemenu .mode { min-height: 86px; font-size: 26px; }
.menu .t-menu > .t-button, .duelmenu .t-button { min-height: 58px; font-size: 18px; }
@media (min-width: 700px) { .modelist { display: grid; grid-template-columns: repeat(3, 1fr); gap: 20px; width: min(1080px, 100%); max-width: none; margin: 6vh auto 24px; } .modebtn { min-height: min(36vh, 300px); padding: 20px 14px; display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; gap: 10px; font-size: 21px; } .modebtn :is(b, .b) { font-size: clamp(26px, 3.4vw, 34px); } .teachbox { min-height: 72px; font-size: 21px; padding: 0 28px; } }
.shead .back, .cardshead .back, .chip.back { min-height: 52px; font-size: 17px; padding: 0 20px; }
.gmenu { width: min(460px, 94%); } .gmenu > .t-button { min-height: 58px; font-size: 19px; } .duelmenu { width: min(460px, 90%); }
/* an iPhone held upright (Claude's overnight review, December 31, 2026): the Drill's tracks run the full width with the Monsters' damage in one row under them, and nothing runs off the edge */
@media (max-width: 520px) {
  .play.digging .drill { flex-direction: column; gap: 6px; padding: 9px 10px 9px; }
  .drill .tracks { flex: none; gap: 5px; } .drill .trow { gap: 4px; } .drill .tlab { width: 32px; height: 40px; } .drill .tlab svg { width: 24px; height: 24px; }
  .drill .track { gap: 3px; width: calc(var(--col) * var(--n) + 3px * (var(--n) - 1)); } .drill .tbody { --col: calc((100% - 30px) / 11); }
  .drill .tc { height: 31px; font-size: 16px; border-radius: 7px; } .drill .tc.now :is(b, .b) { width: 36px; height: 36px; margin: -20px 0 0 -18px; font-size: 19px; border-width: 2px; }
  .drill .mpile { width: auto; flex-direction: row; justify-content: space-between; gap: 6px; } .drill .mpile .h4 { display: none; }
  .drill .mset { gap: 4px; } .drill .mset .mb { width: 24px; height: 24px; font-size: 14px; } .drill .mset .lad { gap: 2px; } .drill .mset .lad > .t-box { min-width: 25px; height: 30px; font-size: 17px; border-radius: 6px; padding: 0; }
  .mat .piles { margin-left: auto; }
  .mat .stack { margin-bottom: 46px; } .pilestrip { top: calc(350px * var(--ca) + 8px); height: 34px; font-size: 14px; border-radius: 8px; }
  .mat .dicez .action { width: 100%; } .mat .action .astack { flex-direction: row; flex-wrap: wrap; width: 100%; gap: 8px 10px; }
  .action .astack .chip.useall, .action .astack .takedmg:not(.sure), .action .astack .takedmg.sure { width: calc(50% - 5px); min-width: 0; min-height: 60px; font-size: 21px; } .action .astack .takedmg.sure { font-size: 14px; padding: 6px 8px; } .mat .astack .abtns { width: 100%; }
  .three { flex-direction: column; gap: 6px; } .t3 { flex-direction: row; padding: 8px 10px; gap: 10px; text-align: left; } .t3 .n { flex: none; width: 24px; height: 24px; font-size: 15px; } .t3 .pic { flex: none; width: 104px; min-height: 0; gap: 4px; } .t3 .para { font-size: 15px; } .t3 .vcells { transform: scale(.72); } .t3 .vbank { font-size: 17px; padding: 6px 12px; } .t3 .vcrown, .t3 .varrow { font-size: 24px; }
  .fnote { padding: 20px 18px 18px; } .fnote .fbig { font-size: 46px; } .fnote .fwhere { font-size: 20px; } .fnote .frules .ul { font-size: 16px; padding-left: 20px; }
  .over.boom .h2 { font-size: 92px; } .over .h2 { font-size: 44px; } .over .big { font-size: 34px; } .over .row2 .btn { min-width: 0; font-size: 26px; min-height: 72px; }
  .panel.playback .foot { flex-wrap: nowrap; gap: 8px; padding-left: 92px; } .panel.playback .lbhelpbtn.t-button { left: 10px; width: 84px; padding: 0 6px; font-size: 15px; } .panel.playback .foot .btn.t-button { flex: 1; padding: 0 4px; font-size: 16px; white-space: nowrap; }
  .dtabs { gap: 5px; left: 10px; } .panel.enddone .lbhelpbtn.t-button { right: 10px; min-height: 44px; height: 44px; padding: 0 12px; font-size: 15px; } .enddone .endtitle { font-size: 44px; margin: 34px 0 10px; }
  .panel.enddone .foot, .enddone .foot .endbtns { gap: 8px; flex-wrap: nowrap; } .panel.enddone .foot .btn.t-button { padding: 0 10px; font-size: 16px; flex: 1 1 auto; white-space: nowrap; } .over .h2 { letter-spacing: .03em; }
  /* the tally: the sum on one line, then the pack beside the ladder (it ran off both sides, and the pack could not be tapped) */
  .tallyrow { display: grid; grid-template-columns: 130px 214px; justify-content: center; align-items: center; gap: 14px 12px; } .tallymain { display: contents; } .tallyrow .eq, .tallyrow .tnote { grid-column: 1 / -1; } .tallyrow .tnote { justify-self: center; font-size: 19px; min-height: 48px; } .tallyrow .pack { zoom: .68; }
  .eq { gap: 5px; flex-wrap: nowrap; } .eq .t { min-width: 50px; height: 54px; padding: 0 6px; gap: 4px; font-size: 23px; } .eq .t svg { width: 22px; height: 22px; } .eq .t.die { width: 62px; height: 62px; } .eq .t.sum { min-width: 90px; font-size: 27px; } .eq .op { font-size: 20px; }
  .gchart { width: 214px; height: min(calc(var(--vh, 1vh) * 50), 420px); } .gtube { left: 30px; width: 28px; } .gat { width: 24px; font-size: 15px; } .gtick { left: 26px; width: 88px; } .gbubble { left: 60px; height: 36px; padding: 0 8px; font-size: 18px; bottom: calc(var(--lv) - 18px); } .gbubble .ic { width: 18px; height: 18px; }
  .gname { left: 122px; font-size: 14px; } .gname :is(b, .b) { min-width: 27px; } .grow.got .gname { font-size: 14px; padding: 4px 8px; margin-left: -8px; }
  .bigboard .bplayers { gap: 24px 16px; } .bigboard .bcap { margin-top: 8px; font-size: 21px; min-height: 0; }
}
`;

;
/* ==== games/dig-dig-boom/table.js ==== */
/* =====================================================================
   Dig Dig BOOM! on the engine's table (engine/scene.js; how to: spec/table-layouts.md): which parts stand where. The main menu with the
   drill digging beside the title, New game, More (the cards, your best game, Playtest), the tally after a bank with the Escape Bonus die and
   the thermometer, the Booster Pack torn open, the cards to keep and the Starter Kit (tap or drag), the Dig (Drill, cards in play, the Mine,
   the card you dug, the die, the Bank), the little Leaderboard and the big one that plays each round back, the end with a tab for each round,
   and two players across from each other. art.js draws, show.js tells the Leaderboard, theme.js is sizes and colours, game.js the rules.
   A seat is drawn from what its player's run says (view.old, read back into the rules' own objects) and from its own values (t.v.s[seat]).
   ===================================================================== */
const DigDigBoomTable = (() => {
  'use strict';
  const D = DDB, R = D.rules, RN = D.run, A = DigDigBoomArt, W = DigDigBoomShow, { box, pic, ic, words, card, sized, back } = A, { mons } = W;
  const btn = (look, kids, more) => Object.assign({ is: 'button', look, kids }, more), inl = (look, kids, more) => box('in ' + look, kids, more), b = (kids, look = '') => box('b ' + look, kids), small = kids => box('sm', kids);
  const px = n => n + 'px', round = Math.round, clamp = (v, a, z) => Math.max(a, Math.min(z, v)), plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;
  const fill = (text, from, more) => String(text).replace(/\[\[([\w.]+)\]\]/g, (_, k) => k.split('.').reduce((o, x) => (o || {})[x], from)).replace(/\{(\w+)\}/g, (m, k) => (more && more[k] !== undefined ? more[k] : m));
  const d10 = (n, look = '', more) => Object.assign({ is: 'die', solid: true, sides: 10, value: n === '' ? null : n, colour: '#fffaf0', ink: '#1d1712', look: 'd10 ' + look }, more);
  // a die that has just been rolled: it is thrown the first time it is drawn with this id (engine/scene-dice.js)
  const rolls = (key, id, n) => d10(n, '', { key, rolls: { id } });

  // ---------------- a seat: whose run it is, how much room it has ----------------
  const blank = () => ({ fx: null, is: null, board: false, anim: null, held: null, tally: null, tipQ: [] });
  const vars = () => ({ s: [blank(), blank()], at: null, play: null, menu: false, ask: false, roll: null, sure: null });
  const read = new WeakMap();          // (a view's game, read back into the rules' objects once)
  function gameOf(view) { const old = view && view.old; if (!old) return null; if (!read.has(old)) read.set(old, old.mode === 'duel' ? Duel.load(A.ALL, old.m) : Match.load(A.ALL, old.m)); return read.get(old); }
  const isDuel = view => !!(view && view.old && view.old.mode === 'duel');
  const idOf = (view, i) => (isDuel(view) ? Duel.IDS[i] : Match.HUMAN);
  // the seats shown on this device: both, across from each other, or the one that is yours
  function here(t) { if (t.front) return [0]; if (!isDuel(t.view)) return [0]; const mine = (t.mine || []).filter(i => i === 0 || i === 1); return mine.length >= 2 ? [0, 1] : [mine.length ? mine[0] : t.viewer === 1 ? 1 : 0]; }
  const aside = t => t.W > t.H;          // (a sideways iPad: two seats side by side, each turned to its own short end)
  const digOf = st => (st ? st.seed : null), fightOf = st => (st && st.fight ? st.seed + ':' + st.digs : null);
  function seat(t, i) {
    const S = t.v.s[i], x = { t, i, S, front: !!t.front, key: k => k + ':' + i };
    if (t.front) { x.play = t.v.play; x.st = x.play && x.play.st; x.run = null; x.m = null; if (t.v.best) { x.m = t.v.best; x.run = Match.human(x.m); x.st = x.run.dig; } }
    else { x.m = gameOf(t.view); x.duel = isDuel(t.view); x.both = x.duel && here(t).length > 1; x.id = idOf(t.view, i); x.run = x.m.runs[x.id]; x.old = t.view.old.x || {}; x.st = S.held || x.run.dig; }
    const room = x.both ? t.measure('room' + i) || { w: t.W, h: t.H / 2 - 30 } : { w: t.W, h: t.H }, turned = x.both && aside(t);
    x.w = turned ? room.h : room.w; x.h = turned ? room.w : room.h;
    x.K = Math.min(1, x.h / D.screen.designHeight); x.vw = x.w / x.K; x.vh = x.h / x.K;          // (a short screen gets the layout of a taller one, drawn smaller)
    x.panel = t.front ? t.v.at : S.board ? 'board' : S.held || x.run.phase === 'dig' ? 'dig' : x.run.phase === 'done' ? 'done' : 'prep';
    return x;
  }
  const at = (x, key) => { const q = x.t.measure(x.key(key), x.key('seat')); return q && { x: q.x - q.w / 2, y: q.y - q.h / 2, w: q.w, h: q.h }; };          // (a part's top left corner and size, in its seat)

  // ---------------- what is new: each flourish plays once, on the thing that just happened ----------------
  const rollOf = st => (st.fight && st.fight.phase === 'after' ? `${st.digs}:${st.fight.rolls}:${st.fight.die}` : null);
  const dieId = (x, st) => x.key('roll' + digOf(st) + ':' + rollOf(st)), isFresh = ({ S }, st) => !!rollOf(st) && !!S.fx && S.fx.dig === digOf(st) && S.fx.roll !== rollOf(st), inAir = (x, st) => isFresh(x, st) && !x.t.still() && !x.t.rolled(dieId(x, st));          // (the die is still rolling)
  // a card that may be lost for a bonus (Giant Slayer): the throw that says whether it stays, and whether that die still rolls
  const riskOf = st => (st.fight && st.fight.risk ? `${st.digs}:${st.fight.riskN}:${st.fight.risk.die}` : null), riskId = (x, st) => x.key('risk' + digOf(st) + ':' + riskOf(st));
  const riskFresh = ({ S }, st) => !!riskOf(st) && !!S.fx && S.fx.dig === digOf(st) && S.fx.risk !== riskOf(st), riskAir = (x, st) => riskFresh(x, st) && !x.t.still() && !x.t.rolled(riskId(x, st));
  const firedOf = st => (st.fight ? st.fight.fired.filter(e => e.tapped).map(e => e.card.uid + ':' + st.monstersDug) : []);
  const heldOf = st => (st.last && !st.over && !st.fight && (st.last.type === 'Power' || st.last.type === 'Ongoing' || st.last.type === 'Consumable') ? st.last : null);          // (still lying where it was dug: it moves up when you dig the next card)
  const rowOf = st => { const h = heldOf(st); return [...st.line.map(e => e.card), ...st.ongoing, ...st.cons].filter(c => c !== h).map(c => c.uid); };
  const seen = st => (st ? { dig: digOf(st), last: st.last ? st.last.uid : null, mon: st.fight ? st.fight.monster.uid : null, dug: st.fight ? st.fight.monster : st.last || null, roll: rollOf(st), risk: riskOf(st), gems: st.geodeGems + st.monsterGems, over: !!st.over, row: rowOf(st), fired: firedOf(st) } : null);
  const sign = (view, id) => JSON.stringify(view.old.m.runs[id], (k, v) => (k === 'board' ? undefined : v));          // (an opponent's step moves the Board, not your own run)
  // the game went on: what a seat was in the middle of, what is new on its screen, and where a round that ended goes next
  function follow(t, before) {
    if (t.front || !t.view || !t.view.old) return;
    const m = gameOf(t.view), was = before && before.old && before.old.m.seed === t.view.old.m.seed && before.old.mode === t.view.old.mode ? gameOf(before) : null;
    for (const i of here(t)) {
      const S = t.v.s[i], id = idOf(t.view, i), now = m.runs[id], old = was && was.runs[id];
      if (!old) { const n = t.v.s[i] = blank(); n.is = null; continue; }          // (picked up: at the step its run is at)
      if (S.fast && !t.view.old.x.ff && before.old.x.ff && now.round === now.rounds && now.dig && !now.dig.over && now.dig.board && !now.dig.board.lead) { const l = leader(now, now.dig); if (l) S.ffNote = l; }          // (an opponent took the lead from you: Fast forward stopped)
      S.fast = !!t.view.old.x.ff;
      if (sign(before, id) === sign(t.view, id)) continue;
      S.confirm = null; S.pick = null; S.fx = seen(old.dig); S.is = null; S.go = null;
      if (old.phase === 'prep' && now.phase === 'prep') { if (old.prep.step !== now.prep.step) S.is = now.prep.step; continue; }
      if (now.phase === 'dig') { if (old.phase !== 'dig') { t.v.s[i] = Object.assign(blank(), { fx: seen(now.dig), say: S.say, help: S.help }); } continue; }
      if (old.phase !== 'dig') continue;
      // the round is over: a look at the Leaderboard; two players first see the Escape Bonus rolled between them
      S.lbFull = S.pile = false; S.tally = { round: now.round, stage: isDuel(t.view) ? 6 : 0 };
      if (isDuel(t.view) && m.escape !== null && m.escape !== undefined) { S.held = old.dig; t.v.roll = { n: m.escape, key: now.round }; } else showBoard(S, now);
    }
  }
  // whoever got to the most Monsters a Dig can have, in the Dig just ended: nobody should, so everybody is told, with the cards (not while the Leaderboard still plays it back)
  const busted = x => (x.panel === 'board' ? [] : (x.m ? x.m.board.players.map(p => x.m.runs[p.id] && { id: p.id, name: p.id === x.run.me ? 'You' : p.name, st: x.m.runs[p.id].dig, own: x.m.runs[p.id].owned }) : [{ id: 'me', name: 'You', st: x.st, own: x.st ? x.st.kit : [] }])
    .filter(q => q && q.st && q.st.over && q.st.over.capped && !(x.S.bustSeen || []).includes(q.id + ':' + q.st.seed)));
  const lastRound = run => (run.phase === 'done' ? run.round : run.round - 1);
  function showBoard(S, run) { S.held = null; S.board = true; S.anim = { round: lastRound(run), k: 0, first: true }; }
  const animOf = (x, a) => a && W.round(x.run, a.round, a.k, a.hist);

  // ---------------- what is told: tips, notes that wait for you ----------------
  const seenTips = t => t.keep('ddb.tips.seen', null) || {}, firstEver = t => t.keep('ddb.played', null) === null, teaches = t => { const v = t.keep('ddb.teach', null); return v === null ? firstEver(t) : +v === 1; };
  const wants = x => !x.duel && !x.t.v.best && teaches(x.t);
  const finalUnread = x => !!(x.run && x.panel === 'dig' && !x.S.held && x.st && x.run.round === x.run.rounds && x.st.digs === 0 && !x.st.over && x.S.finalSeen !== digOf(x.st));
  const peekOpen = x => !!(x.panel === 'dig' && x.st && x.st.peek && x.S.peekSeen !== x.st.peek.n);
  const deaf = x => x.S.zoom || x.S.help || x.S.menu;
  function tell(x) {
    const { S, st, run, t } = x;
    // the next card could put you out: said once in the whole Dig
    if (x.panel === 'dig' && st && !st.over && !st.fight && !st.pending && !S.help && !S.zoom && !finalUnread(x) && Dig.can(st).dig && Dig.maxNextDamage(st) >= st.heart && S.danger !== digOf(st)) { S.danger = digOf(st); if (wants(x) && !seenTips(t).danger) S.tipQ.push('danger'); else S.dangerNote = true; }
    if (!wants(x)) { if (!S.tip) S.tipQ = []; return; } if (S.tip || S.dangerNote || S.ffNote || deaf(x)) return;
    const pr = run && run.prep, had = seenTips(t), want = [], add = id => { if (!had[id] && !want.includes(id) && !S.tipQ.includes(id)) want.push(id); };
    if (x.panel === 'prep' && pr) {
      if (pr.first && pr.step === 'pack') add('welcome');
      if ((pr.step === 'pack' || pr.step === 'keep') && prepNow(x).step === pr.step && pr.banked && !pr.first && run.round > 1) add('packgems');
      if (pr.step === 'keep') { if (pr.first) add('pack'); const ty = new Set(pr.offer.map(kindOf)); for (const k of ['imm', 'pow', 'ong', 'one']) if (ty.has(k)) add(k + '-pack'); }
      if (pr.step === 'kit' && kitNext(x)) add('kit');
      if (pr.step === 'kit' && run.round > 1 && (R.kitSizes[run.round - 1] || 0) > (R.kitSizes[run.round - 2] || 0)) add('kitgrew');
    }
    if (x.panel === 'dig' && st) {
      const l = st.last; if (!st.over && !st.fight && !st.pending && !l) add('dig');
      if (l && !st.over && kindOf(l) && !idle(st, l)) add(kindOf(l) + '-dug'); if (st.cons && st.cons.length) add('one-dug');
      if (st.fight && !st.over) { add('monster'); if (st.grit > 0) add('grit'); if (st.reroll > 0) add('extra'); if (st.fight.phase === 'after' && Dig.eligible(st).length) add('lit'); }
      if (st.over) add(st.over.kind === 'bank' ? 'bank' : 'boom');
    }
    if (x.panel === 'board') add('board');
    S.tipQ.push(...want); nextTip(x);
  }
  function nextTip(x) { const id = x.S.tip = x.S.tipQ.shift() || null; if (id) x.t.save('ddb.tips.seen', Object.assign({}, seenTips(x.t), { [id]: 1 })); }
  const kitNext = x => x.run.owned.find(c => !c.cantStart && !x.run.prep.kitPick.includes(c.uid));          // a card you could still put in your Starter Kit
  const kindOf = c => (c.type === 'Immediate' ? 'imm' : c.type === 'Power' ? 'pow' : c.type === 'Ongoing' ? 'ong' : c.type === 'Consumable' ? 'one' : '');
  // a tip about a kind of card points at one of that kind instead of covering the screen
  function pointsAt(x, id) {
    const st = x.st, pr = x.run && x.run.prep, m = /^(imm|pow|ong|one)-(pack|dug)$/.exec(id);
    if (m && m[2] === 'pack' && pr) { const c = pr.offer.find(c => kindOf(c) === m[1]); return c ? 'offer' + c.uid : null; }
    if (m && m[2] === 'dug') { if (m[1] === 'one' && !(st && st.last && kindOf(st.last) === 'one') && st && st.cons.length) return 'c' + st.cons[0].uid; return 'slot'; }
    if (id === 'dig') return 'deck'; if (id === 'kit' && pr) { const c = kitNext(x); return c ? 'offer' + c.uid : null; } if (id === 'pack' && pr) return pr.offer[0] ? 'offer' + pr.offer[0].uid : null; if (id === 'monster') return 'slot'; return null;
  }
  const glows = (x, key) => (x.S.tip && pointsAt(x, x.S.tip) === key ? ' tipglow' : '');
  // who leads the final round and with what
  function leader(run, st) { const l = st && st.board && st.board.leader; if (!l || !run) return null; const me = l.pid === run.me, p = run.board.players.find(p => p.id === l.pid); return { me, name: me ? 'You' : p ? p.name : '?', is: me ? 'are' : 'is', n: l.n }; }

  // ---------------- what a tap does ----------------
  const tap = (x, name, d) => ({ run: t => act(t, x.i, name, d || {}) });
  const UNDOABLE = ['dig', 'roll', 'face', 'triggerall', 'card', 'usecons', 'usedefeat', 'pickgo', 'dugchoose', 'usemod', 'reroll', 'gritspend'];
  // one step of the game: a move of the engine's, or (Playtest, which stays on this device) straight on the Dig there
  function step(x, move, args, own) { if (x.play) { own(); return true; } const r = x.t.play({ move, args }, x.both ? x.i : undefined); return !!(r && r.ok); }
  function findCard(x, uid) {
    const same = c => c && String(c.uid) === String(uid), run = x.run, st = x.st, pr = run && run.prep, own = run && run.owned.find(same); if (own) return own;
    const o = pr && [...(pr.offer || []), ...(pr.extra || [])].find(same); if (o) return o;
    return st ? [...st.line.map(e => e.card), ...st.ongoing, ...st.cons, ...st.discard, ...st.monsterPile, ...st.mine, st.last, st.fight && st.fight.monster, ...st.kit].find(same) || null : null;
  }
  function act(t, i, name, d) {
    const x = seat(t, i), { S, st } = x, f = st && st.fight, P = x.play, log = st ? st.log.length : 0;
    const snap = P && t.v.at === 'dig' && st && !st.over && UNDOABLE.includes(name) ? JSON.parse(JSON.stringify(Dig.save(st))) : null, fxWas = P && seen(st);
    if (name !== 'face' && S.confirm && S.confirm.face) S.confirm = null; if (name !== 'dig' && name !== 'bank' && S.confirm && S.confirm.skip) S.confirm = null;
    if (ACT[name]) ACT[name](x, d, t);
    if (P && t.v.play) afterPlay(t, snap, log, fxWas);
  }
  const dig = (x, args, own) => step(x, 'dig', args, own), prep = (x, args) => step(x, 'prep', args);
  // a defeated Monster with cards that react to it, not yet used: a second tap goes on without them
  const skips = x => { const st = x.st, f = st.fight; if (!f || !f.defeat || !Dig.defeatReady(st).length || (x.S.confirm && x.S.confirm.skip === fightOf(st))) return false; x.S.confirm = { skip: fightOf(st) }; return true; };
  const ACT = {
    zoom: (x, d) => { x.S.zoom = findCard(x, d.uid); x.S.gloss = null; }, unzoom: x => { x.S.zoom = null; x.S.gloss = null; }, gloss: (x, d) => { x.S.gloss = x.S.gloss === d.k ? null : d.k; },
    menu: x => { x.S.menu = true; }, shut: x => { x.S.menu = false; }, help: x => { x.S.help = true; x.S.menu = false; }, nohelp: x => { x.S.help = false; },
    danger: x => { x.S.dangerNote = false; }, peek: x => { x.S.peekSeen = x.st.peek.n; }, tip: x => nextTip(x), ff: x => { x.S.ffNote = null; }, bust: x => { x.S.bustSeen = (x.S.bustSeen || []).concat(busted(x).map(q => q.id + ':' + q.st.seed)); }, empty: x => { x.S.emptySeen = digOf(x.st); }, pile: x => { x.S.pile = !x.S.pile; },
    owned: x => { x.S.owned = true; }, notowned: x => { x.S.owned = false; }, lbopen: x => { if (x.panel === 'dig') x.S.lbFull = true; }, lbclose: x => { x.S.lbFull = false; }, lbhelp: x => { x.S.lbHelp = true; }, nolbhelp: x => { x.S.lbHelp = false; },
    term: (x, d) => { x.S.say = term(x, d.k, d.i); x.S.asked = d.k === 'pack' ? 'pack' + d.i : null; }, lbtip: (x, d) => { x.S.say = W.explain(x.run, x.m, shownAnim(x), d.what, d.pid); }, unsay: x => { x.S.say = null; x.S.asked = null; },
    finalhow: x => { x.S.finalHow = !howOpen(x); }, finalok: x => { x.S.finalSeen = digOf(x.st); x.S.finalHow = undefined; dig(x, { t: 'finalok' }); },
    undo: (x, d, t) => { if (x.play) undoPlay(t); else step(x, 'undo', { seat: x.i }); x.S.menu = false; x.S.zoom = null; },
    // the tally, the pack, the cards to keep, the Starter Kit
    info: (x, d) => { x.S.info = x.S.info === d.k ? null : d.k; }, skip: x => { const q = x.S.tally; if (q) q.stage = q.stage >= 4 ? 6 : 4; },
    openpack: x => { const q = at(x, 'pack'); if (x.S.opening) return; x.S.opening = true; const from = q && prepNow(x).banked ? { x: q.x + q.w / 2, y: q.y + q.h / 2 } : null; prep(x, { t: 'open' }); x.t.v.s[x.i].opening = false; x.t.v.s[x.i].packFrom = from; },
    pick: (x, d) => prep(x, { t: 'pick', uid: d.uid }), kit: (x, d) => prep(x, { t: 'kit', uid: d.uid }), reveal: x => { x.S.from = null; prep(x, { t: 'reveal' }); },
    keep: x => { const from = {}; for (const c of x.run.prep.offer) from[c.uid] = at(x, 'offer' + c.uid); x.S.from = from; prep(x, { t: 'keep' }); },          // (where each card is, so the others fly away from there)
    start: x => prep(x, { t: 'start' }),
    // the Leaderboard played back, and the end
    next: x => dig(x, { t: 'next' }), hurry: x => dig(x, { t: 'ff' }), hold: x => dig(x, { t: 'hold' }, () => Dig.hold(x.st)),
    boardskip: x => { x.S.anim = Object.assign({}, x.S.anim, { k: 1e6, fast: false }); }, boardfast: x => { x.S.anim = Object.assign({}, x.S.anim, { fast: true, first: false, linger: false }); }, boardgo: x => { x.S.board = false; x.S.anim = null; },
    tab: (x, d) => { x.S.anim = null; x.S.tab = d.k; }, again: x => { x.S.anim = { round: x.S.tab, k: 0, hist: true, first: true }; },
    // the Dig
    dig: x => { if (skips(x)) return; dig(x, { t: 'dig' }, () => { if (x.st.fight && x.st.fight.defeat) Dig.face(x.st); Dig.dig(x.st); }); },
    bank: x => { if (skips(x)) return; dig(x, { t: 'bank' }, () => { if (x.st.fight && x.st.fight.defeat) Dig.face(x.st); Dig.bank(x.st); }); },
    roll: x => dig(x, { t: 'roll' }, () => Dig.roll(x.st)), triggerall: x => dig(x, { t: 'all' }, () => Dig.triggerAll(x.st)),
    reroll: x => { if (x.st.fight && x.st.fight.phase === 'after' && Dig.can(x.st).reroll) dig(x, { t: 'reroll' }, () => Dig.reroll(x.st)); else x.S.say = term(x, 'extraroll'); },
    face: x => { const st = x.st, dmg = Dig.previewDamage(st), c = Dig.can(st), lethal = dmg > 0 && dmg >= st.heart; if ((Dig.eligible(st).length || Dig.mayUse(st).length || (lethal && (c.reroll || c.gritAfter || Dig.usable(st).length))) && !x.S.confirm) { x.S.confirm = { face: true }; return; } x.S.confirm = null; dig(x, { t: 'face' }, () => Dig.face(st)); },
    gritplus: x => { const f = x.st.fight; if (!f || f.phase !== 'before') return; const n = f.plan >= Dig.gritLeft(x.st, f) ? 0 : f.plan + 1; dig(x, { t: 'gset', n }, () => Dig.planGrit(x.st, n)); }, gritminus: x => { const f = x.st.fight; if (f && f.phase === 'before') dig(x, { t: 'gminus' }, () => Dig.planGrit(x.st, f.plan - 1)); },
    gritspend: x => { if (x.st.fight) dig(x, { t: 'gspend' }, () => Dig.spendGrit(x.st, 1)); }, heart: x => { x.S.say = term(x, 'heart'); },
    grit: x => { const st = x.st, f = st.fight; if (f && f.phase === 'before' && Dig.gritLeft(st, f) > 0) ACT.gritplus(x); else if (f && f.phase === 'after' && Dig.can(st).gritAfter) ACT.gritspend(x); else x.S.say = term(x, 'grit'); },
    card: (x, d) => { const st = x.st, c = findCard(x, d.uid), e = st.line.find(e => e.card === c), f = st.fight; if (st.pending && st.pending.kind === 'clone' && e) dig(x, { t: 'clone', uid: c.uid }, () => Dig.chooseClone(st, c)); else if (e && f && f.phase === 'after' && Dig.eligible(st).includes(e)) dig(x, { t: 'trig', uid: c.uid }, () => Dig.trigger(st, e)); else x.S.zoom = c; },
    usedefeat: (x, d) => { const c = findCard(x, d.uid); dig(x, { t: 'defeat', uid: d.uid }, () => Dig.useDefeat(x.st, c)); }, usemod: (x, d) => { const c = findCard(x, d.uid); dig(x, { t: 'mod', uid: d.uid }, () => Dig.useMod(x.st, c)); }, dugchoose: (x, d) => dig(x, { t: 'choose', v: d.v }, () => Dig.chooseDug(x.st, d.v)),
    usecons: (x, d) => {
      const st = x.st, c = findCard(x, d.uid), can = Dig.usable(st).find(u => u.card === c); if (!can) { x.S.zoom = c; return; } const ab = can.ab;
      if (ab.op === 'ductTape' || ab.op === 'generator' || (ab.op === 'luck' && st.fight && st.fight.result >= ab.min) || (ab.op === 'timeTurner' && Dig.immediates(st).length > 1) || (ab.op === 'goodFortune' && Dig.immediates(st).length > ab.a)) x.S.pick = { kind: 'cons', uid: c.uid, op: ab.op, sel: [] }; else dig(x, { t: 'cons', uid: c.uid, op: ab.op }, () => Dig.useConsumable(st, c, { op: ab.op }));
    },
    action: (x, d) => { const c = findCard(x, d.uid), a = Dig.actions(x.st).find(a => a.card === c); if (a && (a.ab.op === 'risk' || a.ab.op === 'untapAll')) dig(x, { t: 'act', uid: c.uid, pick: [] }, () => Dig.useAction(x.st, c)); else if (a) x.S.pick = { kind: 'action', uid: c.uid, op: a.ab.op, sel: [] }; else x.S.zoom = c; },
    toggle: (x, d) => { const q = x.S.pick, i = q.sel.indexOf(d.uid); if (i >= 0) q.sel.splice(i, 1); else { q.sel.push(d.uid); const a = q.op === 'untapTwo' && Dig.actions(x.st).find(a => a.card.uid === q.uid), u = q.op === 'goodFortune' && Dig.usable(x.st).find(u => u.card.uid === q.uid), most = a ? a.ab.n : u ? u.ab.a : 99; if (q.sel.length > most) q.sel.shift(); } }, nopick: x => { x.S.pick = null; },
    pickgo: (x, d) => {
      const q = x.S.pick, c = q && findCard(x, q.uid), st = x.st; x.S.pick = null; if (!c) return;
      if (q.kind === 'cons' && q.op === 'luck') dig(x, { t: 'cons', uid: c.uid, op: 'luck', die: d.v }, () => Dig.useConsumable(st, c, { op: 'luck', die: d.v }));
      else if (q.kind === 'cons' && q.op === 'goodFortune') dig(x, { t: 'cons', uid: c.uid, op: q.op, pick: q.sel }, () => Dig.useConsumable(st, c, { op: q.op, pick: q.sel }));
      else if (q.kind === 'cons') dig(x, { t: 'cons', uid: c.uid, op: q.op, pick: d.v }, () => Dig.useConsumable(st, c, { op: q.op, pick: d.v === 'grit' ? null : d.v }));
      else if (q.op === 'workbench') dig(x, { t: 'act', uid: c.uid, dir: d.v }, () => Dig.useAction(st, c, { dir: d.v })); else dig(x, { t: 'act', uid: c.uid, pick: q.sel }, () => Dig.useAction(st, c, { pick: q.sel }));
    },
  };
  // ---------------- words behind a tap ----------------
  const about = (name, text, icon, now) => [icon && [ic(icon), ' '], `**${name}**\n`, text, now !== undefined && ['\n', inl('dim', `You have **${now}** right now.`)]];
  function term(x, key, arg) {
    const g = D.glossary.find(g => g.key === key), st = x.st, now = x.panel === 'dig' && st ? { heart: st.heart, grit: st.grit, extraroll: st.reroll }[key] : undefined;
    if (g) return about(g.name, fill(g.text, R), g.icon, now);
    if (key === 'monsters') return about('Monsters', `There are always ${A.STARTERS.reduce((n, c) => n + (Engine.damageSteps(c.text) || []).length, 0)} Monster cards in your deck. They come in three sets, A, B and C. Each time you meet one from a set it hits harder: the numbers are what it deals, in order. The red one is the Monster you are facing, the dim ones you have already met.`, 'damage');
    if (key === 'geode') return about('Geode', 'A Geode is a card that gives you a gem. Dig one and the gem goes in your Bank.', 'gem');
    if (key === 'pack') { const p = RN.ladder[arg]; return about(`${p.name} Pack`, `Draw **${p.draw}** Booster cards and keep **${p.keep}** of them. You open it by banking **${p.at}** gems or more.\n${p.draw}:${p.keep} is just that: cards drawn : cards kept.`, 'gem'); }
    if (key === 'whatprep') { const p = x.run && x.run.prep && x.run.prep.pack, n = p ? p.keep : 1; return about('Your Booster Pack', `First time playing? Just pick ${['none', 'one', 'two', 'three', 'four'][n] || n} and see how the game works.`); }
    return about('BOOM!', "Your Health ran out, so that Dig earned nothing: you lose the gems you were carrying. Your best banked score (the chip on top) stays where it was, so you only lose this round's progress." + (!x.run ? '' : x.run.round < x.run.rounds ? ' Next you see the Leaderboard, then you open a Bronze Booster Pack.' : ' It was the last round: the best score wins the game.'), 'damage');
  }
  // three little pictures, one line each: the way every explanation here starts
  const three = list => box('three', list.map(([p, line], i) => box('t3', [box('n', String(i + 1)), box('pic', p), box('para', line)])));
  const vPiece = (text = '') => box('b vpiece', text || null, { style: { '--pc': '#2b86d1' } }), vCells = (n, on, mark) => box('vcells', Array.from({ length: n }, (_, i) => box('vc' + (i === on ? ' on' : ''), i === on && mark ? mark : String(i))));
  const list = (...lines) => box('ul', lines.map(l => box('li', l)));

  // ---------------- notes and pop-ups of one seat ----------------
  const note = (look, kids, o = {}) => box('mnote-back ' + (o.back || ''), box('mnote ' + look, kids, { label: o.label }), Object.assign({ key: o.key }, o.shut));
  const ok = (x, name, text = 'Got it') => btn('btn bigok', text, tap(x, name));
  function menuPart(x) {
    if (!x.S.menu) return null; const t = x.t, on = !t.front;
    return [box('gmenu-back', null, Object.assign({ key: x.key('menuback') }, tap(x, 'shut'))), box('gmenu', [btn('', 'Back to the game', tap(x, 'shut')), t.menu([].concat( x.panel === 'dig' && btn('', 'Undo', Object.assign({ off: !undoReady(x) }, tap(x, 'undo'))),
      on && t.menuRows(['engine'], '').map(m => Object.assign(m, { also: () => { x.S.menu = false; } })), on && btn('', 'Settings', { do: 'settings' }), btn('', 'Main menu', t.front ? { run: t => leavePlay(t) } : { do: 'home', also: () => { x.S.menu = false; } })).filter(Boolean))], { key: x.key('menu') })];
  }
  const undoReady = x => (x.play ? !!(x.play.undo && x.play.undo.dig === digOf(x.st) && !x.st.over) : !!(x.old.undo && x.old.undo[x.i]));
  function helpPart(x) {
    if (!x.S.help) return null; const all = A.ALL, geo = all.find(c => c.type === 'Treasure'), mon = A.STARTERS[0], pet = all.find(c => c.type === 'Power' && c.deck === R.startingDeck);
    const mini = (c, o = {}) => sized(card(x.t, c, 1, o), .36, 'hmini ' + (o.look || '')), arrow = box('harrow', '→'), one = (title, p, line) => box('hcard', [box('hpic', p), b(title), box('para', line)]);
    return box('panel helppanel', [box('shead', [btn('chip back', '‹ Back', tap(x, 'nohelp')), box('h2', 'How to play')]), box('scroll', [box('how', [
      one('1 · Dig', [sized(back(), .36, 'hmini'), arrow, mini(geo, { gem: 2 })], 'Tap the Mine to flip a card. Gems go in your Bank.'),
      one('2 · Face the Monster', [mini(mon, { step: 1 }), box('hdie', d10(6)), mini(pet, { look: 'glow' })], 'Tap the die. Your roll plus bonuses is your power. Every upright Power card with that number or less glows: tap the ones you want, and each lies down. Survive, and take the Loot.'),
      one('3 · Bank or push on', [box('hbankpic', ['5 ', ic('gem')]), arrow, box('hsafe', 'Safe')], 'Bank to keep your gems. Health at 0 is BOOM: you lose everything.')]),
      box('hline', [ic('heart'), ' **Win rounds** to open Booster Packs and build a better Mine. Be in the lead when the last round ends.'])])], { key: x.key('help') });
  }
  // a card, large: the symbols and keywords on it with what they mean, how Monsters work, and what it is worth right now
  function zoomPart(x) {
    const c = x.S.zoom; if (!c) return null; const terms = [];
    if (c.type !== 'Monster' && c.type !== 'Treasure') {
      terms.push({ key: 't:' + c.type, name: A.typeName(c.type), text: D.types[c.type].role });
      if (c.number !== null) terms.push({ key: 'number', name: 'Number ' + c.number, text: c.type === 'Power' ? `When your power is ${c.number} or more against a Monster (your roll plus any bonuses), this card glows. Tap it to use it; it lies down until the battle ends.` : `You can only use this card when your power is ${c.number} or more (your roll plus any bonuses).` });
      for (const g of D.glossary) if (g.re.test(c.text)) terms.push({ key: g.key, name: g.name, icon: g.icon, text: fill(g.text, R) });
    }
    const on = terms.find(g => g.key === x.S.gloss), now = x.st && x.panel === 'dig' ? Dig.dynamic(x.st, c) : null, scale = Math.min(1.35, (x.vh - (c.type === 'Monster' ? 330 : terms.length ? 290 : 110)) / 350);
    const steps = c.type === 'Monster' ? Engine.damageSteps(c.text) : null, loot = c.bonus ? R.beyond.gems : Engine.lootOf(c.text);
    return box('zoom', [glossed(x, card(x.t, c, scale)),
      c.type === 'Monster' && box('monhow', [box('h3', 'How Monsters work'), box('ol', ['Roll the die. Your roll, plus any Grit and card bonuses, powers up your cards.', 'Some cards defeat a Monster or put damage markers on it.', 'Then you face it: you take its damage, minus its markers. A defeated Monster deals none.',
        loot ? [`Survive it and take its Loot: ${loot} `, ic('gem'), '.'] : 'Monsters from beyond the Mine have no Loot.', steps && steps.length > 1 && `The next Monster in its set hits harder: ${steps.join(' → ')}.`].filter(Boolean).map(l => box('li', l)))]),
      terms.length > 0 && [box('gchips', terms.map(g => btn('gchip' + (on === g ? ' on' : ''), [g.icon && ic(g.icon), g.name], tap(x, 'gloss', { k: g.key })))), on ? box('gtext', `**${on.name}** ${on.text}`) : box('gtext dim', 'Tap a word or symbol to see what it means.')],
      now && box('zdyn', ['Right now: ', b(words(now), 'in')]), !Dig.supported(c) && box('warn', "This card's effect is not built yet.")], Object.assign({ key: x.key('zoom') }, tap(x, 'unzoom')));
  }
  // (the symbols on the large card can be tapped too)
  const glossed = (x, p) => (Array.isArray(p) ? p.map(q => glossed(x, q)) : !p || typeof p !== 'object' ? p : p.is === 'art' && p.name === 'ic' ? Object.assign({}, p, { look: 'gtap' }, tap(x, 'gloss', { k: p.args[0] })) : p.kids ? Object.assign({}, p, { kids: glossed(x, p.kids) }) : p);
  function tipPart(x) {
    const q = x.S.tip && D.tips.find(q => q.id === x.S.tip); if (!q) return null;
    const pr = x.run && x.run.prep, last = !!x.run && x.run.round === x.run.rounds, text = fill((last && q.last) || q.body, D, { kit: pr ? pr.kitMax : '', draw: pr && pr.pack ? pr.pack.draw : '', keep: pr && pr.pack ? pr.pack.keep : '' }), key = pointsAt(x, q.id), to = key && at(x, key); if (to && pr && pr.picked && pr.picked.includes(+key.slice(5))) to.y -= 6;          // (a card you have picked stands up a little)
    if (!key) return note('tipnote', [box('h3', q.title), box('para', text), ok(x, 'tip')], { back: 'tipback', label: q.title, key: x.key('tip') });
    const me = at(x, 'tipbox') || { w: 440, h: 180 }, gap = 22, below = !!to && to.y + to.h / 2 < x.vh / 2 && to.y + to.h + gap + me.h < x.vh - 6;
    const place = !to ? { look: 'mid' } : (left => ({ look: below ? 'below' : 'above', style: { left: px(left), top: px(below ? to.y + to.h + gap : Math.max(6, to.y - gap - me.h)), '--ax': px(clamp(to.x + to.w / 2 - left, 24, me.w - 24)) } }))(Math.max(8, Math.min(x.vw - me.w - 8, to.x + to.w / 2 - me.w / 2)));
    return [box('tipcatch', null, { key: x.key('tipcatch') }), box('tipfloat ' + place.look, [b(q.title, 'tipt'), box('para', text), ok(x, 'tip'), box('tiparrow')], { key: x.key('tipbox'), style: place.style, label: q.title })];
  }
  function peekPart(x) {
    if (!peekOpen(x) || x.S.tip) return null; const q = x.st.peek, cards = q.cards.map(r => { const c = A.ALL.find(c => c.id === r.id); return c && Object.assign({}, c, { uid: r.uid, tag: r.tag }); }).filter(Boolean), s = Math.min(.5, 760 / Math.max(1, cards.length) / 250, 330 / 350);
    return note('peeknote', [box('h3', q.src), box('peekrow', cards.map(c => box('peekc', [sized(card(x.t, c, 1), s, c.type === 'Monster' ? 'peekmon' : ''), c.tag && b(String(c.tag))]))), box('para', words(q.note)), ok(x, 'peek')], { back: 'peekback', label: q.src, key: x.key('peek'), shut: tap(x, 'peek') });
  }
  // a choice that needs more than a tap: a card from the discard pile, a number for the die, which cards to discard, which way to trade
  function pickPart(x) {
    const q = x.S.pick, st = x.st, c = q && x.panel === 'dig' && findCard(x, q.uid); if (!c) return null;
    const mini = (c, name) => btn('pickcard' + (q.sel.includes(c.uid) ? ' sel' : ''), sized(card(x.t, c, 1), .4), Object.assign({ label: c.name, key: x.key('pick' + c.uid) }, tap(x, name, { uid: c.uid, v: c.uid }))), go = (text, v, more) => btn('btn', text, Object.assign(tap(x, 'pickgo', { v }), more)), no = btn('btn alt', 'Not now', tap(x, 'nopick')), icon = k => ic(k === 'reroll' ? 'extraroll' : k);
    const acts = q.kind === 'action' ? Dig.actions(st).filter(a => a.card === c) : [], ab = acts[0] && acts[0].ab, n = q.sel.length || '', some = text => box('pickbtns', [go(text, 'go', { off: !q.sel.length }), no]); let body;
    if (q.op === 'ductTape' || q.op === 'generator') { const a = Dig.compile(c).cons.abilities.find(a => a.op === q.op), pool = Dig.fetchable(st, a); body = [box('para', 'Take a card from your discard pile, or take Grit.'), box('pickrow', pool.length ? pool.map(c => mini(c, 'pickgo')) : box('note', 'Nothing in your discard pile yet.')), box('pickbtns', [go([`+${a.a} `, ic('grit')], 'grit'), no])]; }
    else if (q.op === 'timeTurner') body = [box('para', 'Which card goes on top of your Mine?'), box('pickrow', Dig.immediates(st).reverse().map(c => mini(c, 'pickgo'))), box('pickbtns', no)];
    else if (q.op === 'goodFortune') body = [box('para', `Tap up to ${Dig.compile(c).cons.abilities.find(a => a.op === q.op).a} to shuffle back into your Mine.`), box('pickrow', Dig.immediates(st).reverse().map(c => mini(c, 'toggle'))), some(`Shuffle ${n} back`)];
    else if (q.op === 'luck') body = [box('para', 'Set the die to:'), box('pickbtns nums', Array.from({ length: R.die }, (_, i) => go(String(i + 1), i + 1))), box('pickbtns', no)];
    else if (q.op === 'workbench') body = box('pickbtns col', [acts.map(a => (a.dir === 'g2e' ? go([`${a.ab.g} `, ic('grit'), ` → ${a.ab.e} `, ic('extraroll')], 'g2e') : go([`${a.ab.e2} `, ic('extraroll'), ` → ${a.ab.g2} `, ic('grit')], 'e2g'))), no]);
    else if (q.op === 'discardSelf') body = [box('para', [`Discard it for +${ab.n} `, icon(ab.res), '?']), box('pickbtns', [go('Discard it', 'go'), no])];
    else if (q.op === 'tapFor' || q.op === 'untapTwo') { const put = q.op === 'tapFor', ents = st.line.filter(e => (put ? !e.tapped : e.tapped)), left = put ? Math.max(0, Math.ceil((R.caps[ab.res] - st[ab.res]) / ab.n)) : ab.n; body = [box('para', put ? [`Tap the cards to tap: +${ab.n} `, icon(ab.res), ` for each (room for ${left}). A tapped card cannot be used this battle.`] : `Tap up to ${ab.n} cards to stand up again.`), box('pickrow', ents.map(e => mini(Object.assign({}, e.card, { number: e.at }), 'toggle'))), some(`${put ? 'Tap' : 'Untap'} ${n}`)]; }
    else { const pool = q.op === 'compactor' ? st.cons : st.ongoing; body = [box('para', [`Tap the cards to discard, +${ab ? ab.n : ''} `, ab && icon(q.op === 'compactor' ? 'heart' : ab.res), ' each.']), box('pickrow', pool.map(c => mini(c, 'toggle'))), some(`Discard ${n}`)]; }
    return note('pick', [box('h3', c.name), body], { label: 'Choose', key: x.key('pick') });
  }
  const howOpen = x => (x.S.finalHow === undefined ? wants(x) : !!x.S.finalHow);          // (someone who is learning sees the last round's rules straight away)
  function finalPart(x) {
    if (!finalUnread(x) || x.S.help) return null; const st = x.st, l = leader(x.run, st), need = st.board ? st.board.leadN : null;
    return box('fnote-back', box('fnote', [box('fbig', 'FINAL ROUND'), (l || need) && box('fwhere', l ? `**${l.name}** ${l.is} in the lead with **${l.n}**. ${l.me ? 'Try to beat your own score.' : 'Try to beat that score.'}` : `Nobody leads yet. To take the lead, survive ${mons(need)}.`),
      box('frules' + (howOpen(x) ? ' open' : ''), [three([[[box('vbank', 'Bank'), box('vx')], '**Nobody banks.** You dig until you are in the lead, or you go BOOM.'], [vCells(5, 3, vPiece()), 'The **leader** has survived the most Monsters. Level: the first there leads.'], [[box('vboom', ic('damage')), box('varrow', '→'), box('vcrown', '♛')], 'The round ends when everyone else is BOOM. The one left in the lead gets the **Crown**.']]),
        list('Your best score from earlier rounds counts.', 'Once you lead you may **keep going** to push your score higher, or **wait** and see if everyone else goes BOOM. If someone passes you, dig again.')]),
      box('fbtns', [btn('btn alt', howOpen(x) ? 'Hide the rules' : 'How the final round works', tap(x, 'finalhow')), btn('btn', 'Start digging', tap(x, 'finalok'))])], { label: 'The final round' }), { key: x.key('final') });
  }
  function lbHelpPart(x) {
    return x.S.lbHelp && note('lbhelp', [box('h3', 'The Leaderboard'), three([[vCells(5, 3, vPiece()), 'Each column is a number of **Monsters survived**. Further right is better.'], [[vPiece('★'), box('vsay', 'best')], 'Your **chip** is your best banked Dig. It stays between rounds.'],
      [[vPiece(), box('varrow', '→'), ic('gem'), box('vsay', 'or'), box('vboom', ic('damage'))], 'Bank: a **gem**. Go **BOOM**: a starburst, and that Dig earns nothing.']]),
      list('A piece moves up each time its player meets a Monster, so the quicker you reach a number, the better your spot. If two players bank the same number, whoever got there first holds the better spot.', `The **Crown** ♛ goes to the best chip. It waits on ${RN.crownStart + 1} until someone banks that many. In the last round nobody banks: your piece is your score.`,
        'When a round ends the board **plays back what happened**. Fast forward runs it four times quicker.', '**Tap** any piece or chip to see what it means.'), btn('btn', 'Got it', tap(x, 'nolbhelp'))], { back: 'top', label: 'How the Leaderboard works', key: x.key('lbhelp'), shut: tap(x, 'nolbhelp') });
  }
  function ownedPart(x) {
    if (!x.S.owned || !x.run || !(x.panel === 'prep' || x.panel === 'done')) return null; const own = x.run.owned, n = own.length, w = Math.min(x.vw, 1180) - 72, h = x.vh - 150, kit = new Set((x.run.kit || []).map(c => c.uid));
    let s = .2; for (let rows = 1; rows <= 8 && rows <= Math.max(1, n); rows++) { const per = Math.ceil(n / rows); s = Math.max(s, Math.min(.7, (w - (per - 1) * 10) / (per * 250), (h - (rows - 1) * 10) / (rows * 350))); }
    return box('ownedback', box('ownedpanel', [box('h3', 'Your cards'), box('cards', n ? own.map(c => box('ocard', [card(x.t, c, s), kit.has(c.uid) && box('ctag last', 'In your kit')], Object.assign({ style: { width: px(250 * s), height: px(350 * s) } }, tap(x, 'zoom', { uid: c.uid })))) : box('note', 'You do not own any cards yet.'))], { label: 'Your cards' }), Object.assign({ key: x.key('owned') }, tap(x, 'notowned')));
  }
  function popups(x) {
    const { S, st } = x, dig = x.panel === 'dig' && st, mine = dig ? st.mine : [], left = k => mine.filter(c => c.type === k).length, B = R.beyond;
    return [menuPart(x), helpPart(x), zoomPart(x),
      dig && !mine.length && !st.over && !st.fight && !st.pending && S.emptySeen !== digOf(st) && !S.help && note('', [box('h3', "You've reached the bottom of your Mine"), box('para', `Keep digging to face the **gauntlet**: Monsters with no Loot, face up, starting at **${B.firstDamage}** damage and going up by **1** each time.${x.run && st.board && st.board.final ? '' : ' You can still bank at any time.'}`), btn('btn', 'Got it', tap(x, 'empty'))], { label: 'The bottom of your Mine', key: x.key('empty') }),
      dig && S.pile && note('pilebox', [box('h3', 'Left in your Mine'), box('prow', [box('', 'Monsters'), b(String(left('Monster')))]), box('prow', [box('', ['Geodes ', ic('gem')]), b(String(left('Treasure')))]), box('prow', [box('', 'Booster cards'), b(String(mine.length - left('Monster') - left('Treasure')))]), box('para sub', mine.length ? `${mine.length} cards in all.` : 'Nothing: the gauntlet is next.')], { label: 'What is left in your Mine', key: x.key('pile'), shut: tap(x, 'pile') }),
      lbHelpPart(x), S.say && note('lbtip', box('para', S.say), { back: 'top', label: 'What this is', key: x.key('say'), shut: tap(x, 'unsay') }), finalPart(x),
      dig && S.dangerNote && note('', [box('h3', 'Careful!'), box('para', 'The next Monster could make you go **BOOM!**'), ok(x, 'danger')], { label: 'Careful', key: x.key('danger') }), tipPart(x), peekPart(x),
      dig && S.ffNote && note('', [box('h3', `${S.ffNote.name} took the lead!`), box('para', `Fast-forward has stopped. ${S.ffNote.name} ${S.ffNote.is} in the lead with **${S.ffNote.n}**. Keep digging to beat that.`), ok(x, 'ff')], { label: 'Fast-forward stopped', key: x.key('ffnote') }),
      (who => who.length > 0 && note('', [box('h3', `${R.mostMonsters} Monsters: something is busted!`), who.map(q => box('para', `**${q.name}** reached ${q.st.survived} Monsters, as far as a Dig goes. That should never happen, so a card needs a fix. ${q.id === (x.run ? x.run.me : 'me') ? 'Your' : 'Their'} cards: ${q.own.map(c => c.name).join(', ') || 'none'}.`)), ok(x, 'bust')], { label: 'Something is busted', key: x.key('bust') }))(busted(x)),
      lbFullPart(x), ownedPart(x), pickPart(x)];
  }

  // ---------------- the Leaderboard ----------------
  const crown = look => box(look, '♛');
  // the little one, at the top while you dig; who: whose view it is ('' for the one in the middle of two players)
  function strip(x, run, st) {
    const bd = run.board, ps = bd.players, m = x.m, free = Board.tracker(bd), holder = Board.holder(bd), spot = st && !st.over ? Math.max(st.monstersDug, st.survived) : -1, over = W.ended(run), marks = [];
    for (const p of ps) for (const k of ['best', 'pledge']) { const q = Board.marker(bd, p.id, k); if (q) marks.push({ p, k, n: q.n, rank: q.rank }); }
    for (const p of ps) { const r = m ? m.runs[p.id] : null, d = p.id === run.me ? st : r && r.dig; if (d && !d.over && r && r.phase === 'dig' && !Board.marker(bd, p.id, 'pledge')) marks.push({ p, k: 'pledge', n: 0, rank: 1 + ps.indexOf(p) }); }          // (digging, and no Monster met yet: on 0)
    for (const p of ps) if (over[p.id] && over[p.id].k === 'boom') marks.push({ p, k: 'boom', n: over[p.id].n, rank: 1 });
    const max = Math.max(RN.boardNumbers, free + 1, spot + 1, ...marks.map(q => q.n + 1)), waits = bd.crownStart + 1, who = holder && ps.find(p => p.id === holder), last = run.round >= run.rounds;
    return [box('lbhead', [box('lbl', [`Round ${Math.min(run.round, run.rounds)} of ${run.rounds}${last ? ' · final' : ''}`, ps.length > 1 && [' · ', ps.map((p, i) => [i ? ' \u00a0 ' : '', inl('', '●', { style: { color: p.color } }), ' ' + (p.id === run.me ? 'You' : p.tag || p.name)])]]),
      box('lbr', ['♛ ', who ? [b(who.id === run.me ? 'you' : who.name, 'in' + (who.id === run.me ? ' hot' : '')), ' · ' + free] : String(waits), last && st && !st.over && st.board && st.board.lead && [' · ', b('you are in the lead', 'in hot')]])]),
      box('lbcells', Array.from({ length: max + 1 }, (_, n) => box('lbc' + (n === spot ? ' here' : '') + (n <= free ? ' free' : ''), [box('ln', String(n)), box('lm', [!holder && n === waits && crown('crownmk'), marks.filter(q => q.n === n).map(q => box('mk ' + q.k, q.k === 'boom' ? '✸' : q.rank > 1 ? String(q.rank) : '', { style: { '--pc': q.p.color } }))])])), { style: { gridTemplateColumns: `repeat(${max + 1},minmax(0,1fr))` } })];
  }
  // the big one: a column for each number. On top each player's chip on their best Dig (their colour, gold trim); under it a place for each player, whose order is the tiebreaker
  function grid(x, run, an, taps, names = true) {
    const q = W.board(run, x.m, an), { players, over } = q, rows = Math.max(1, players.length), me = p => p.id === run.me, bump = an && an.events[an.k - 1], boom = bump && bump.k === 'boom' && !(an.hist && !x.S.anim) && x.S.anim, prior = an && an.k > 0 && x.S.anim ? W.board(run, x.m, Object.assign({}, an, { k: an.k - 1 })) : null, what = (w, p) => (taps ? tap(x, 'lbtip', { what: w, pid: p.id }) : {});
    const chips = n => q.stack.filter(p => q.top(p) === n).map((p, k) => box('pchip' + (me(p) ? ' me' : ''), me(p) && b('You'), Object.assign({ style: { '--pc': p.color, '--k': k }, key: x.key('chip' + p.id), piece: x.key('chip' + p.id) }, what('chip', p))));
    const mark = (p, e) => (!e ? null : e.k === 'boom' ? [box('bboom'), boom && bump === e && blast(x, an)] : e.final ? p.id === q.holder && box('bgem bwin', '♛') : box('bgem', [pic('sym', 'i-gem'), b(String(e.gems || 0))]));
    const col = n => { const on = q.live.filter(l => l.n === n).sort((a, c) => a.rank - c.rank); return box('bcol' + (n <= q.free ? ' free' : ''), [box('bhead', [box('bn', [String(n), !q.holder && n === q.crownAt && crown('bcrown')]), box('bchips', chips(n))]), box('bband'),
      Array.from({ length: rows }, (_, i) => { const l = on[i], e = l && over[l.p.id]; return box('bspot' + (i ? '' : ' top'), l && [box('bdisc' + (me(l.p) ? ' me' : '') + (e && e.k === 'boom' ? ' blown' : ''), me(l.p) && b('You'), Object.assign({ style: { '--pc': l.p.color }, key: x.key('disc' + l.p.id), piece: x.key('disc' + l.p.id) }, what('piece', l.p))), mark(l.p, e)]); })]); };
    const fresh = p => (prior && q.holder === p.id && prior.holder !== p.id ? ' new' : '');
    return [box('bbwrap bstack', box('bgrid' + (boom ? ' bshake' + an.k % 2 : ''), [box('bcol blabels', [box('bhead', [b('Best', 'blab'), small('locked in')]), box('bband', box('bandtext', 'This round · not banked')), Array.from({ length: rows }, (_, i) => box('bspot lab', W.nth(i)))]), Array.from({ length: q.max + 1 }, (_, n) => col(n))], { style: { gridTemplateColumns: `70px repeat(${q.max + 1},minmax(0,1fr))` } })),
      names && box('bplayers', players.map(p => box('bpl' + (me(p) ? ' me' : ''), [box('pchip mini'), b([p.name, p.id === q.holder && box('cjewel' + fresh(p), '♛', { key: x.key('jewel' + p.id + fresh(p)) })])], Object.assign({ style: { '--pc': p.color } }, what('chip', p)))))];
  }
  const blast = (x, an) => box('bfx boom' + (an.fast || (x.S.anim && x.S.anim.fast) ? ' quick' : ''), [box('flash'), box('ring'), box('core'), Array.from({ length: 26 }, (_, i) => { const a = i / 26 * 6.283 + (i % 2) * .12, d = 50 + (i % 4) * 22; return box('sp', null, { style: { '--dx': px(round(Math.cos(a) * d)), '--dy': px(round(Math.sin(a) * d)), '--s': px(7 + (i * 5) % 11) } }); })], { key: x.key('blast' + an.k) });
  const boardSize = x => Math.max(.5, Math.min(1, (x.vh - 24) / 860)).toFixed(3), lbHelp = x => btn('btn alt lbhelpbtn', 'What is this?', tap(x, 'lbhelp'));
  const lbFullPart = x => x.S.lbFull && x.panel === 'dig' && x.run && box('lbfull bigboard', [box('h2 steptitle', 'Leaderboard'), grid(x, x.run, null, false), lbHelp(x)], Object.assign({ key: x.key('lbfull'), style: { '--bv': boardSize(x) } }, tap(x, 'lbclose')));
  const caption = (x, an, text) => { const [head, best] = text.split('New Best!'); return box('bcap', [head, best !== undefined && [box('newbest', 'New Best!'), best]], { key: x.key('cap' + an.k) }); };
  const speedBtn = (x, an) => (an && an.k < an.events.length ? (x.S.anim.fast ? btn('btn alt', 'Skip ⏭', tap(x, 'boardskip')) : btn('btn alt', 'Fast forward ⏩', tap(x, 'boardfast'))) : null);
  function boardPanel(x) {
    const run = x.run, an = animOf(x, x.S.anim);
    return box('panel setup bigboard playback', [lbHelp(x), box('scroll', [box('h2 steptitle', 'Leaderboard'), grid(x, run, an, true), an && caption(x, an, an.k === 0 ? `Round ${run.round - 1} is over.` : W.says(run, an.events[an.k - 1]))]), box('foot', [speedBtn(x, an), btn('btn', run.phase === 'done' ? 'See the result' : 'Booster Pack', tap(x, 'boardgo'))])], { style: { '--bv': boardSize(x) } });
  }
  // the end: the Leaderboard is the result. The tabs look back at any round, and it can be watched again
  // the round the Leaderboard on the screen shows: the replay, or at the end the round whose tab is open
  function shownAnim(x) {
    const S = x.S, run = x.run; if (x.panel !== 'done') return animOf(x, S.anim);
    const tab = S.tab && S.tab < run.rounds ? S.tab : null; return tab ? (S.anim && S.anim.round === tab ? animOf(x, S.anim) : W.round(run, tab, undefined, true)) : null;
  }
  function donePanel(x) {
    const run = x.run, m = x.m, w = m && m.result ? m.result.winner : null, sel = x.S.tab && x.S.tab <= run.rounds ? x.S.tab : run.rounds, tab = sel === run.rounds ? null : sel, an = shownAnim(x), won = w === run.me && !tab;
    const title = tab ? `Round ${tab}` : w === run.me ? 'You win!' : w ? `${(run.board.players.find(p => p.id === w) || { name: 'The AI' }).name} wins` : 'Nobody took the Crown', playing = an && an.k < an.events.length, best = x.t.v.best;
    return box('panel setup bigboard enddone', [box('dtabs', Array.from({ length: run.rounds }, (_, i) => btn('dtab' + (sel === i + 1 ? ' on' : ''), String(i + 1), Object.assign({ label: `Round ${i + 1}${i + 1 === run.rounds ? ', the end of the game' : ''}` }, tap(x, 'tab', { k: i + 1 }))))), lbHelp(x),
      box('scroll', [box('h2 endtitle' + (won ? ' won' : ''), title), grid(x, run, an, true), an && an.k > 0 && caption(x, an, W.says(run, an.events[an.k - 1]).replace('New Best!', 'New Best!\u200b'))]),
      box('foot', [box('endbtns', [tab && (playing ? speedBtn(x, an) : btn('btn alt', 'Watch again', tap(x, 'again'))), run.owned.length > 0 && btn('btn alt', `Your cards (${run.owned.length})`, tap(x, 'owned'))]), best ? btn('btn', '‹ Back', { run: t => { t.v.best = null; t.v.s[0] = blank(); t.v.at = 'menu'; } }) : [btn('btn alt', 'Main menu', { do: 'home' }), btn('btn', 'New game', { do: 'home', at: { at: 'mode' } })]])], { style: { '--bv': boardSize(x) } });
  }

  // ---------------- between Digs: the tally, the pack, the cards to keep, the Starter Kit ----------------
  const packTitle = name => name.replace(/\+$/, ' Plus'), packColour = name => (RN.ladder.find(l => l.name === name) || {}).color || '#b8743a';
  const packArt = p => box('pkart', [box('pkc top'), box('pkmedal', pic('sym', 'i-gem')), b(packTitle(p.name), /\+$/.test(p.name) ? 'plus' : ''), box('pkinfo', `Draw ${p.draw} · Keep ${p.keep}`), box('pkc bot'), box('pksheen')]);
  const packBtn = (x, p, look = '') => btn('pack ' + look, packArt(p), Object.assign({ quick: true, key: x.key('pack'), style: { '--pc': packColour(p.name) }, label: `Open the ${packTitle(p.name)} Pack` }, tap(x, 'openpack')));
  // while the total is being counted up, the die has not been shown yet (the engine rolled it as the round ended)
  const tallyOf = x => { const q = x.S.tally; return q && q.round === x.run.round ? q.stage : 6; };
  function prepNow(x) { const pr = x.run.prep; return pr && pr.banked && tallyOf(x) < 4 && (pr.step === 'escape' || pr.step === 'pack') ? Object.assign({}, pr, { step: 'escape', escape: null, gems: null, pack: null }) : pr; }
  const tallying = x => !!(x.panel === 'prep' && x.run.prep && x.run.prep.banked && x.run.prep.step === 'pack' && tallyOf(x) < 6);
  // the biggest scale at which n cards fit in w x h, in one row or several
  function fitCards(n, most, w, h, gap = 14) { let s = .3; for (let rows = 1; rows <= 3 && rows <= Math.max(1, n); rows++) { const per = Math.ceil(n / rows); s = Math.max(s, Math.min(most, (w - (per - 1) * gap) / (per * 250), (h - (rows - 1) * gap) / (rows * 350))); } return s; }
  // a card on these screens: a tap moves it (or a finger drags it), the i says what it does. o: { act, sel, badge, tag, tagLook, deal: it is dealt out of the pack, i, dx, more }
  function pcard(x, c, s, o = {}) {
    const front = card(x.t, c, s);
    return btn('pcard' + (o.act === 'kit' ? ' tokit' : o.act ? ' topick' : '') + (o.sel ? ' sel' : '') + (o.deal ? ' deal' : '') + (o.look ? ' ' + o.look : ''), [
      o.act && box('pinfo', 'i', Object.assign({ label: `What does ${c.name} do?` }, tap(x, 'zoom', { uid: c.uid }))), o.badge && box('badge', String(o.badge)), o.tag && box('ctag ' + (o.tagLook || ''), o.tag),
      o.deal ? turned(front, back(), 'dealt', { delay: 'calc(var(--deal, .98s) + .2s + var(--i) * .2s)', ms: 420 }) : front],
    Object.assign({ key: x.key('offer' + c.uid), piece: o.act ? x.key('hand' + c.uid) : undefined, label: c.name, style: { width: px(250 * s), height: px(350 * s), '--i': o.i || 0, '--dx': px(round(o.dx || 0)), '--tc': (D.types[c.type] || {}).color || '#fff' } }, o.act ? tap(x, o.act, { uid: c.uid }) : {}, o.more));
  }
  // the pack, torn open: the top strip rips off and the cards come out of it (decoration only: the cards can be tapped at once)
  function tear(x, p) {
    const art = packArt(p), W0 = 190, N = 20, yz = j => 49 + (j % 2 ? 5 : -5) * (j === 0 || j === N ? 0 : 1), xz = j => j * W0 / N;          // (one jagged line across the pack, shared by the body and the four pieces of the strip, so they fit exactly until they part)
    const body = `polygon(${Array.from({ length: N + 1 }, (_, j) => `${xz(j)}px ${yz(j) - 36}px`).join(',')},${W0}px 224px,0 224px)`;
    const strips = Array.from({ length: 4 }, (_, k) => { const j0 = k * N / 4, j1 = (k + 1) * N / 4, w = xz(j1) - xz(j0), pts = []; for (let j = j1; j >= j0; j--) pts.push(`${xz(j) - xz(j0)}px ${yz(j)}px`); return box('pk tseg', box('sa', art, { style: { left: px(-xz(j0)) } }), { style: { left: px(xz(j0)), width: px(w), '--k': k, clipPath: `polygon(0 0,${w}px 0,${pts.join(',')})` } }); });
    const shreds = Array.from({ length: 14 }, (_, i) => { const a = -1.2 + (i % 5) * .5, d = 90 + (i * 53) % 150, at = (i / 13 - .5) * 190; return box('', null, { style: { marginLeft: px(round(at)), '--w': px(10 + (i * 7) % 12), '--h': px(8 + (i * 5) % 12), '--dx': px(round(Math.sin(a) * d + at * .6)), '--dy': px(round(-Math.abs(Math.cos(a)) * d - 40 + (i % 3) * 40)), '--r': (i % 2 ? 1 : -1) * (160 + (i * 37) % 260) + 'deg' } }); });
    const sparks = Array.from({ length: 14 }, (_, i) => { const a = i / 14 * 6.283 + .2, d = 170 + (i * 47) % 120; return box('', '✦', { style: { '--dx': px(round(Math.cos(a) * d)), '--dy': px(round(Math.sin(a) * d * .8 - 30)), '--s': px(16 + (i * 7) % 14) } }); });
    return box('tear', [box('rays'), box('shock'), box('beam'), box('tpack', [strips, box('pk tbody', art, { style: { clipPath: body } }), box('seam'), box('tflash'), box('shreds', shreds)]), box('sparks', sparks)], { key: x.key('tear'), style: { '--pc': packColour(p.name) } });
  }
  // the reward ladder as a thermometer: the pack you would get at each number of gems, lit as the fill passes it
  function chart(x, n, final, counts) {
    const L = RN.ladder, max = L[L.length - 1].at + 5, pct = v => Math.min(100, Math.max(0, v / max * 100)), got = [...L].reverse().find(p => p.at <= n) || L[0];
    return box('gchart', [box('gtube', box('gfill')), box('gbubble', [x.t.count(n, { key: x.key('bubble'), over: 1300, now: !counts, look: 'b' }), ic('gem')]),
      L.map((p, i) => box('grow' + (p.at <= n ? ' reached' : '') + (final && p === got ? ' got' : ''), [box('gat', String(p.at)), box('gtick'), box('gname', `**${p.draw}:${p.keep}** ${p.name}`)], Object.assign({ style: { bottom: pct(p.at) + '%', '--pc': p.color } }, tap(x, 'term', { k: 'pack', i }))))], { key: x.key('chart'), label: `${n} gems`, style: { '--lv': pct(n) + '%' } });
  }
  function tally(x, pr) {
    const stage = tallyOf(x), n = stage < 1 ? 0 : stage < 2 ? pr.geodes : stage < 5 ? pr.geodes + pr.monsters : pr.gems, rolled = pr.escape !== null, up = k => (stage >= k ? 'pop' : 'unseen'), info = rolled ? Run.packInfo(x.run) : null, key = x.key('esc' + x.run.round);
    // every piece has its place from the start (hidden until it is its turn), so nothing moves when the next one appears
    const part = (k, look, label, kids) => btn('t ' + look + (x.S.info === k ? ' asked' : ''), kids, Object.assign({ key: x.key('part-' + k), label: `${label}: what is this?` }, tap(x, 'info', { k }))), op = (k, s) => box('op ' + up(k), s), sym = k => pic('sym', D.types[k].icon);
    const says = { geo: `${plural(pr.geodes, 'gem')} from Geode cards.`, mon: `${plural(pr.monsters, 'gem')} from Monster cards: ${R.survivedGems} for each Monster you survived.`, die: `The Escape Bonus: when you escape, you get a random bonus from 1 to ${R.die}.`, sum: 'Your gems this round. The more you have, the bigger your Booster Pack.' };
    return box('tallyrow', [box('h2 steptitle tallytop', 'Booster Pack'), box('tallymain', [
      box('eq', [part('geo', up(1), 'Geode cards', [sym('Treasure'), String(pr.geodes)]), op(2, '+'), part('mon', up(2), 'Monster cards', [sym('Monster'), String(pr.monsters)]), op(4, '+'),
        part('die', 'die ' + up(4), 'Escape Bonus', rolled && stage >= 4 ? (stage < 6 && x.S.tally ? rolls(x.key('esc'), key, pr.escape) : d10(pr.escape, '', { key: x.key('esc') })) : d10('', 'idle')), op(5, '='),
        part('sum', 'sum ' + up(5), 'Gems', [x.t.count(stage >= 5 ? pr.gems : pr.geodes + pr.monsters, { key: x.key('sum'), over: 1300, now: stage !== 5, look: 'b cnt' }), ic('gem')])]),
      box('tnote', says[x.S.info] || ''), stage >= 6 ? packBtn(x, info, 'pop') : box('pack ghostpack')]), chart(x, n, stage >= 6, stage === 5)], stage < 6 ? tap(x, 'skip') : {});
  }
  // before a Mystery Box's card is dealt, the cards that you did not keep fly away
  function sweep(x, cards, down) {
    return cards.length ? box('sweep', cards.map((c, i) => { const q = (x.S.from || {})[c.uid] || { x: x.vw / 2 - 63 + (i - (cards.length - 1) / 2) * 130, y: x.vh * down, w: 125, h: 175 }; return box('sweepcard', card(x.t, c, q.w / 250), { style: { '--i': i, left: px(round(q.x)), top: px(round(q.y)), width: px(round(q.w)), height: px(round(q.h)), '--tx': px(-round(q.x + q.w + 120)), '--ty': px(-round(q.y + q.h + 100)) } }); }), { key: x.key('sweep') }) : null;
  }
  function prepPanel(x) {
    const { run, S, t } = x, real = run.prep, pr = prepNow(x), step = pr.step, w = Math.min(x.vw, 1180) - 48, fresh = S.is === step;
    // how much room the cards have: with two seats on one screen there is nothing else, so they get nearly all of it
    const room = extra => (x.both ? { h: x.vh - 120 - extra / 2, up: .9, down: 1 } : { h: x.vh - 324 - extra, up: .6, down: .8 }), sizes = (places, hand, extra = 0) => { const q = room(extra), up = Math.min(q.up, fitCards(places, q.up, w, q.h * .46)); return { up, down: Math.min(q.down, fitCards(hand, q.down, w, q.h - 350 * up - 14, 12)) }; };
    const place = (i, s, c, empty) => box('kslot' + (c ? '' : ' empty'), c || empty, { target: x.key('place' + i), key: x.key('place' + i), style: { width: px(250 * s), height: px(350 * s) } }), bar = text => box('kitbar', b(text)), what = btn('btn alt whatprep', 'What is this?', tap(x, 'term', { k: 'whatprep' })), pks = s => clamp(350 * s / 270, .45, 1).toFixed(3);
    let body, foot;
    if (pr.banked && (step === 'escape' || step === 'pack')) { body = box('prepstage', tally(x, pr)); foot = [what]; }
    else if (step === 'pack') {          // the same layout the cards will be dealt into: the places on top and, in the middle of the row below, the closed pack. It tears open right there
      const p = Run.packInfo(run), need = Math.min(p.keep, p.draw), s = sizes(need, p.draw);
      body = [bar(packTitle(p.name) + ' Pack'), box('kslots', Array.from({ length: need }, (_, i) => place(i, s.up, null, box('kplus', 'keep')))), box('poolhead', 'Your cards'), box('cards pool closedpack', packBtn(x, p), { style: { height: px(350 * s.down), '--pks': pks(s.down) } })];
      foot = [what, btn('btn', 'Keep', Object.assign({ off: true }, tap(x, 'keep')))];
    } else if (step === 'keep') {          // your places on top, the cards you drew below: tap one to move it up (again to put it back), or drag it
      const need = Run.keepCount(run), up = pr.picked.map(id => pr.offer.find(c => c.uid === id)).filter(Boolean), hand = pr.offer.filter(c => !pr.picked.includes(c.uid)), s = sizes(need, hand.length), from = S.packFrom, mid = fresh && from && at(x, 'fly');
      body = [bar(packTitle(pr.pack.name) + ' Pack'), box('kslots', Array.from({ length: need }, (_, i) => place(i, s.up, up[i] && pcard(x, up[i], s.up, { act: 'pick', sel: true, badge: i + 1, look: glows(x, 'offer' + up[i].uid) }), box('kplus', 'keep')))), box('poolhead', 'Your cards'),
        box('cards pool' + (fresh && from ? ' fly' : ''), [fresh && tear(x, pr.pack), fresh && from && box('pack flypack', packArt(pr.pack), { key: x.key('fly'), style: { '--pc': packColour(pr.pack.name), '--fx': px(mid ? round(from.x - (mid.x + mid.w / 2)) : 0), '--fy': px(mid ? round(from.y - (mid.y + mid.h / 2)) : 0) } }),
          hand.map(c => { const i = pr.offer.indexOf(c); return pcard(x, c, s.down, { act: 'pick', i, deal: fresh, look: glows(x, 'offer' + c.uid), dx: ((pr.offer.length - 1) / 2 - i) * (250 * s.down + 14) }); })], { key: x.key('pool'), style: { '--pks': pks(s.down) } })];
      foot = [what, run.owned.length > 0 && btn('btn alt ownedbtn', `Your cards (${run.owned.length})`, tap(x, 'owned')), btn('btn', 'Keep', Object.assign({ off: pr.picked.length !== need }, tap(x, 'keep')))];
    } else if (step === 'reveal') {          // a Mystery Box: the cards you did not keep fly away, then the next card of the deck is dealt face down in the row and turns over; nothing moves on until you say so
      const kept = pr.offer.filter(c => pr.picked.includes(c.uid)), rest = pr.offer.filter(c => !pr.picked.includes(c.uid)), s = sizes(kept.length, rest.length);
      if (fresh) x.over.push(sweep(x, rest, .5));
      body = [bar(packTitle(pr.pack.name) + ' Pack'), box('kslots', kept.map((c, i) => place(i, s.up, pcard(x, c, s.up, { sel: true, badge: i + 1 })))), box('poolhead', 'You also keep the next card of the deck'),
        box('cards pool revealpool', pr.extra.map((c, i) => turned(card(t, c, s.down), back(), 'flipcard' + (fresh ? '' : ' still'), fresh && { delay: 990, ms: 450, ease: 'ease-in-out' }, { key: x.key('flip' + c.uid), style: { '--i': i, width: px(250 * s.down), height: px(350 * s.down) } })), { style: { height: px(350 * s.down) } })];
      foot = [btn('btn', 'Choose your Starter Kit', tap(x, 'reveal'))];
    } else {          // the Starter Kit: your places on top (last round's kit is already in them), the rest of your cards below, what you just won first
      const was = (run.kit || []).map(c => c.uid), kit = pr.kitPick.map(id => run.owned.find(c => c.uid === id)).filter(Boolean), won = c => pr.gained.includes(c.uid), hand = run.owned.filter(c => !pr.kitPick.includes(c.uid)).sort((p, q) => won(q) - won(p)), s = sizes(pr.kitMax, Math.max(1, hand.length), 32);
      const about = c => Object.assign(c.cantStart ? { tag: "Can't start", tagLook: 'last' } : won(c) ? { tag: 'NEW', tagLook: 'new' } : was.includes(c.uid) ? { tag: 'Last round', tagLook: 'last' } : {});
      const ready = x.duel && x.m.ready[run.me];
      body = [bar('Starter Kit'),
        box('krow', [box('kslots', Array.from({ length: pr.kitMax }, (_, i) => place(i, s.up, kit[i] && pcard(x, kit[i], s.up, Object.assign({ act: 'kit', sel: true, badge: i + 1, i }, about(kit[i]))), [pic('sym', 'i-gem', ''), box('', 'gem')]))),
          box('kdef', ['You will draw these first.', small(['Empty spots will be filled with ', btn('wordtap', 'Geodes', tap(x, 'term', { k: 'geode' })), '.'])])]), box('poolhead', 'Your cards'),
        box('cards pool', hand.map((c, i) => pcard(x, c, s.down, Object.assign({ act: 'kit', i, look: glows(x, 'offer' + c.uid) }, about(c)))), { style: { minHeight: px(round(350 * s.down) + 24) } })];
      foot = [btn('btn' + (ready ? ' waiting' : ''), x.duel ? (ready ? 'Waiting for the other player…' : `Ready · round ${run.round}/${run.rounds}`) : `Start round ${run.round}/${run.rounds}`, Object.assign({ off: !!ready }, tap(x, 'start')))];
    }
    return box('panel setup prep', [box('scroll', body), box('foot', foot)], tallying(x) ? tap(x, 'skip') : {});
  }

  // ---------------- the Dig: the Drill, the cards in play, the Mine, the card you dug, the die, the Bank ----------------
  const label = (x, key, say) => btn('tlab', ic(key), Object.assign({ label: say }, tap(x, 'term', { k: key })));
  const track = (x, res, max, n, live, colour, name, plan = 0) => btn('track' + (live ? ' live' : ''), Array.from({ length: max + 1 }, (_, i) => box('tc' + (i === n ? ' now' : i < n ? ' lit' : '') + (plan > 0 && i <= n && i > n - plan ? ' spend' : ''), b(String(i)))), Object.assign({ label: `${name} ${n}`, style: { '--n': max + 1, '--tc': colour } }, tap(x, res)));
  // every Monster you are done with, by set, against each set's ladder: how many you have met and what is coming
  const monsterPile = (x, st) => box('mpile', [box('h4', 'Monster damage'), A.STARTERS.map((c, si) => {
    const k = A.monsterLook(c), met = st.monsterPile.filter(q => q.id === c.id).length + (st.fight && st.fight.monster.id === c.id ? 1 : 0);
    return box('mset', [box('mb', 'ABCD'[si] || '', { style: { '--bd': k.border, '--hot': k.hot, '--c1': k.c1, '--ink': k.ink } }), box('lad', (Engine.damageSteps(c.text) || []).map((v, i) => box(i < met ? 'met' : i === met ? 'next' : '', String(v))))]);
  })], Object.assign({}, tap(x, 'term', { k: 'monsters' })));
  const drill = (x, st, can) => box('drill', [box('tracks', [
    box('trow', [label(x, 'heart', 'Health: what is this?'), box('tbody', track(x, 'heart', R.caps.heart, st.heart, false, '#e8344e', 'Health'))]),
    box('trow', [label(x, 'extraroll', 'Extra Rolls: what are these?'), box('tbody', track(x, 'reroll', R.caps.reroll, st.reroll, can.reroll, '#2eaf68', 'Extra Rolls'))]),
    box('trow', [label(x, 'grit', 'Grit: what is this?'), box('tbody', track(x, 'grit', R.caps.grit, st.grit, can.gritBefore || can.gritAfter, '#e8731a', 'Grit', st.fight && st.fight.phase === 'before' ? st.fight.plan : 0))])]), monsterPile(x, st)], { key: x.key('drill') });
  // the cards you have in play. Power cards from the smallest number to the biggest (on their side once they have fired); then your Ongoing cards, then your Consumables: you check "what can I do?" from left to right
  const idle = (st, c) => (st.idle || {})[c.uid];          // why a card did nothing, if it just did nothing (dig.js, `doing`)
  function groups(x, st) {
    const f = st.fight, after = !!f && f.phase === 'after' && !inAir(x, st), total = after ? f.result : null, held = heldOf(st), fx = x.S.fx, isNew = c => !!fx && fx.dig === digOf(st) && !fx.row.includes(c.uid);
    const has = (list, c) => list.some(q => q === c || q.card === c), elig = after ? Dig.eligible(st) : [], ready = inAir(x, st) ? [] : Dig.defeatReady(st), acts = Dig.actions(st), use = Dig.usable(st), mod = after ? Dig.mayUse(st) : [];
    const under = c => (st.under[c.uid] || []).map((m, i) => box('underc', sized(card(x.t, m, 1), 'var(--cb)'), { style: { '--k': i } })), look = (c, more) => 'tcard ' + more + (isNew(c) ? ' arrive' : '') + ((st.under[c.uid] || []).length ? ' hasunder' : '') + glows(x, 'c' + c.uid);
    const one = (c, more, kids, how, say, q = {}) => btn(look(c, more), [under(c), sized(card(x.t, q.at === undefined ? c : Object.assign({}, c, { number: q.at }), 1), 'var(--cb)'), kids], Object.assign({ key: x.key('c' + c.uid), label: say, style: q.style }, tap(x, how, { uid: c.uid })));
    // the cards that have just fired do it one at a time: each lifts, glows, and lies down in turn
    const firing = f && fx && fx.dig === digOf(st) ? f.fired.filter(e => e.tapped && !fx.fired.includes(e.card.uid + ':' + st.monstersDug)) : [];
    const cloning = !!st.pending && st.pending.kind === 'clone';
    const power = st.line.filter(e => e.card !== held).map((e, i) => ({ e, i })).sort((p, q) => p.e.at - q.e.at || p.i - q.i).map(({ e }) => {
      const k = firing.indexOf(e), can = elig.includes(e), need = after && !e.tapped ? Dig.unmetFor(st, e) : null;          // (reached by the result, but not everything it asks for is true)
      const tag = (e.cloned ? '×2' : e.at > e.base ? '↑' + e.at : e.at < e.base ? '↓' + e.at : '') + (f && f.deferred.includes(e) ? ' waits' : '') + (need !== null ? `needs ≤${need} ♥` : '') + (idle(st, e.card) ? ' no effect' : '');
      return one(e.card, (cloning ? 'pick ' : '') + (can ? 'elig ' : '') + (e.tapped ? 'done ' : '') + (k >= 0 ? 'firenow ' : '') + ((total !== null && e.at > total && !e.tapped) || need !== null ? 'off' : ''), tag && box('tg', tag), 'card', `${e.card.name}, Power ${e.at}${e.tapped ? ', used' : ''}${can ? ', you can use it now' : ''}`, { at: e.at, style: k >= 0 ? { '--k': k } : undefined });
    });
    const used = c => !!f && ((f.defeat && (f.defeatUsed || []).includes(c.uid)) || (f.untapUsed || []).includes(c.uid));
    const risk = f && f.risk, inPlay = st.ongoing.slice(), bonus = c => f && f.phase === 'before' && (f.risked || []).includes(c.uid);
    if (risk && risk.gone && riskAir(x, st)) inPlay.splice(risk.at, 0, ...st.discard.filter(c => c.uid === risk.uid));          // (a card keeps its place until its die lies still)
    const ongoing = inPlay.filter(c => c !== held).map(c => one(c, 'inplay ' + (has(acts, c) || has(mod, c) || has(ready, c) ? 'elig ' : '') + (used(c) ? 'done' : ''), used(c) ? box('tg', '✓') : bonus(c) && box('tg', `+${Dig.compile(c).ongoing.actions[0].n}`), has(ready, c) ? 'usedefeat' : has(mod, c) ? 'usemod' : has(acts, c) ? 'action' : 'zoom', `${c.name}, Ongoing${has(ready, c) ? ', you can use it now' : ''}`));
    const cons = st.cons.filter(c => c !== held).map(c => one(c, 'inplay cons ' + (has(use, c) ? 'elig' : ''), null, has(use, c) ? 'usecons' : 'zoom', `${c.name}, Single-Use${has(use, c) ? ', you can use it now' : ''}`));
    return { list: [power, ongoing, cons].filter(g => g.length), lying: st.line.filter(e => e.card !== held && e.tapped).length + st.ongoing.filter(c => c !== held && used(c)).length };
  }
  // one size for every card on the table: the Mine, the flip spot and the rows above them share what is left under the Drill.
  // One row or two rows of cards in play, whichever is bigger; too many for the width: they overlap, and the left edge (name, number) stays visible
  function fit(x, n, seps, lying) {
    const room = x.t.measure(x.key('ptable'), x.key('seat')) || { w: x.vw - 40, h: x.vh - 90 }, top = x.t.measure(x.key('drill'), x.key('seat')) || { h: 150 }, gap = 6, w = round(room.w), phone = w < 520;
    const rest = Math.max(200, round(room.h) - round(top.h) - gap - gap * 2 - 2 - (phone ? 170 : 0)), sep = seps ? 22 : 0, wide = w - 8, below = phone ? 74 : 12; n = Math.max(1, n);
    const size = r => { const per = Math.ceil(n / r), lay = Math.ceil(lying / r), over = r === 2 && !phone ? .06 : 0; return Math.min(1.25, (wide - gap * (per - 1) - (r === 1 ? sep : 0)) / (250 * (per - over * (per - 1)) + lay * 30), (rest - below - gap * r) / (350 * (r + 1)), phone ? 1 : (w - 170 - gap * 4) / 750); };          // (170: room for the action zone beside the Mine, the flip spot and the Bank; with two rows the cards may overlap a little sideways)
    const rows = !phone && n > 3 && size(2) > size(1) * 1.05 ? 2 : 1, s = Math.max(.4, size(rows)), per = Math.ceil(n / rows), need = per * 250 * s + Math.ceil(lying / rows) * 30 * s + gap * (per - 1) + (rows === 1 ? sep : 0) - wide;
    return { s: s.toFixed(3), rows, per, over: need > 0 ? `-${Math.ceil(need / Math.max(1, per - 1))}px` : '0px', lap: need > 0 };
  }
  // drawing a card: it comes off the Mine (face down), slides into the flip spot and turns over on the way; the one that was there stays under it meanwhile
  const turned = (front, hidden, look, turns, more) => Object.assign({ is: 'sides', front, back: hidden, up: true, turns, look }, more);          // (the engine's two-sided card: scene-sides.js)
  const drawn = (front, hidden) => turned(front, hidden, 'draw', { ms: 550, ease: 'cubic-bezier(.3,.7,.3,1)', from: ['var(--mine)', '0px'] });
  const burst = n => box('burst', Array.from({ length: n }, (_, i) => { const a = i / n * 6.283 + .35, d = 90 + (i * 37) % 55; return pic2('gem', i % D.gems.length, '22px', { '--dx': px(round(Math.cos(a) * d)), '--dy': px(round(Math.sin(a) * d)), animationDelay: (i % 3) * 35 + 'ms' }); }));
  const pic2 = (name, a, c, style) => box('bit', pic(name, a, c), { style });
  const confetti = n => box('confetti', Array.from({ length: n }, (_, i) => pic2('gem', (i * 5) % D.gems.length, '22px', { left: 4 + (i * 53) % 92 + '%', animationDelay: (i * 97) % 900 + 'ms' })));
  // BOOM!: a flash, a fireball with shock rings, sparks, debris and smoke flying out, the whole table shaking, and a starburst that slams in
  function explosion() {
    const r = i => { const q = Math.sin(i * 12.9898 + 4.1) * 43758.5453; return q - Math.floor(q); }, bit = (look, style) => box(look, null, { style });          // (the same bits every time)
    const spark = i => { const a = i / 30 * 6.283 + r(i) * .4, d = 260 + r(i + 40) * 340; return bit('bspark', { '--dx': px(round(Math.cos(a) * d)), '--dy': px(round(Math.sin(a) * d * .8)), '--s': px(6 + round(r(i + 9) * 12)), '--d': (r(i + 3) * .25).toFixed(2) + 's', '--r': round(a * 57.3) + 'deg' }); };
    const rock = i => { const a = i / 12 * 6.283 + r(i + 5), d = 220 + r(i + 20) * 300; return bit('bdeb', { '--dx': px(round(Math.cos(a) * d)), '--dy': px(round(Math.sin(a) * d * .7 + 120)), '--s': px(14 + round(r(i + 2) * 20)), '--r': round((r(i + 7) - .5) * 900) + 'deg', '--d': (r(i + 1) * .12).toFixed(2) + 's' }); };
    const smoke = i => { const a = i / 10 * 6.283 + r(i + 11), d = 90 + r(i + 30) * 230; return bit('bsmoke', { '--dx': px(round(Math.cos(a) * d)), '--dy': px(round(Math.sin(a) * d * .6 - 60)), '--s': px(150 + round(r(i + 6) * 150)), '--d': (.15 + r(i + 8) * .35).toFixed(2) + 's' }); };
    const of = (n, f) => Array.from({ length: n }, (_, i) => f(i));
    return box('bx', [box('bflash'), box('bray'), box('bcore'), box('bring r1'), box('bring r2'), box('bring r3'), of(10, smoke), of(12, rock), of(30, spark), box('bstar2'), box('bstar')]);
  }
  // the card you just dug always lands in the same spot, right beside the Mine. A Power or Ongoing card stays there until you dig the next one; then it moves up to the others
  function dugCard(x, st) {
    const f = st.fight, c = f ? f.monster : st.last, fx = x.S.fx; if (!c) return null;
    const same = !!fx && fx.dig === digOf(st), fresh = same && (f ? fx.mon !== c.uid && !(fx.dug && fx.dug.uid === c.uid) : fx.last !== c.uid && !(fx.dug && fx.dug.uid === c.uid)), was = fresh && fx.dug, face = q => sized(card(x.t, q, 1, q === c && f ? { step: f.step } : {}), 'var(--ca)'), hidden = sized(back(), 'var(--ca)');
    const shows = fresh ? [was && box('under', face(was)), drawn(face(c), hidden)] : face(c), key = { key: x.key('slot') };
    if (f) {          // tap the Monster for the big card and how Monsters work; you leave the fight by tapping the Mine (dig on) or the Bank (stop)
      const n = f.markers;          // damage markers on the Monster: what you take is its damage minus these
      return btn('mcard' + glows(x, 'slot'), [box('flipwrap' + (fresh ? ' landing' : ''), [shows, f.defeat && box('stamp defeated', 'Defeated')], { key: x.key('dug' + c.uid) }), n > 0 && box('dmarks', [Array.from({ length: Math.min(n, 7) }, () => box('mark', pic('sym', 'i-damage'))), n > 7 && b('+' + (n - 7))], { label: `${n} damage markers` })], Object.assign(key, { label: `${c.name}${n ? `, ${n} damage markers` : ''}. Tap to see how Monsters work` }, tap(x, 'zoom', { uid: c.uid })));
    }
    const end = c.type === 'Monster' && !st.over ? st.flags.lastOutcome : null, use = c.type === 'Consumable' && Dig.usable(st).some(q => q.card === c);
    return btn('mcard' + (use ? ' elig' : '') + glows(x, 'slot'), box('flipwrap', [shows, fresh && c.type === 'Treasure' && burst(10), idle(st, c) && box('noeffect', 'No effect'), end && box('stamp ' + end, end === 'defeated' ? 'Defeated' : 'Survived')], { key: x.key('dug' + c.uid) }), Object.assign(key, { label: c.name + (end ? ', ' + end : '') + (idle(st, c) ? ', no effect: ' + idle(st, c) : '') }, tap(x, use ? 'usecons' : 'zoom', { uid: c.uid })));
  }
  // the action zone, bottom right: the die, the button that takes the damage, and one line saying what the game is waiting for. die: the rolled die, which lies on the Mine
  function action(x, st, can) {
    const f = st.fight, { S } = x, says = kids => box('aprompt', kids);
    if (f && st.pending && st.pending.kind === 'clone') return { kids: box('action', says(`${st.pending.card.name}: tap a card with a number`)) };          // (Magpie can turn one up in the middle of a battle: it is placed first)
    if (f && f.phase !== 'after') {          // a Monster is in front of you: Grit goes into the roll (+1 each) if you want, right beside the die to tap: you stop, look, decide, then roll
      const plan = f.plan, left = Dig.gritLeft(st, f), risk = f.risk, air = riskAir(x, st), key = x.key('riskdie'), offers = Dig.actions(st).filter(a => a.ab.op === 'risk');
      const die = risk && box('deckdie', box('dieb rollbtn still', riskFresh(x, st) ? rolls(key, riskId(x, st), risk.die) : d10(risk.die, '', { key })));
      if (air) return { die, kids: box('action', says(`${risk.name}: ${risk.low} or less discards it…`)) };
      const told = [risk && `${risk.name} ${risk.gone ? 'is discarded' : 'stays'}.`, f.pre.plus > 0 && `+${f.pre.plus} to this roll.`, offers.length > 0 && `Tap ${offers.map(a => `${a.card.name} for +${a.ab.n}`).join(' or ')}.`].filter(Boolean);
      return { die, kids: box('action prea', [box('gwrap', [f.again && says([ic('extraroll'), ' Rolling again']), told.length > 0 && box('gnote risknote', told.join('\n')), (st.grit > 0 || plan > 0) && [box('gritplan', [box('gval', [ic('grit'), b(String(plan))]), box('gbtns', [btn('gbtn', '−', Object.assign({ off: !(plan > 0), label: 'Less Grit' }, tap(x, 'gritminus'))), btn('gbtn', '+', Object.assign({ off: !(plan < left), label: 'More Grit' }, tap(x, 'gritplus')))])]), box('gnote', plan ? `+${Dig.planBoost(st)} to your roll` : left ? 'Put Grit in the roll?' : '')]]),
        btn('rollgo', [d10('', 'idle', { key: x.key('die'), hand: x.key('die'), fling: tap(x, 'roll') }), b('Tap to roll')], Object.assign({ label: 'Roll the die' }, tap(x, 'roll')))]) };
    }
    if (f) {
      const shown = f.fixed !== null ? f.fixed : f.die, key = x.key('die'), fresh = isFresh(x, st), waits = inAir(x, st), lies = box('deckdie', box('dieb rollbtn still', fresh ? rolls(key, dieId(x, st), shown) : d10(shown, '', { key })));
      if (waits) return { die: lies, kids: box('action', says('Rolling…')) };          // (what it brings is told once it lies still)
      // the die says the roll; one line adds up the result: 7 + 2 Grit + 1 cards = 10
      const parts = f.parts || [], sum = parts.length > 1 ? [parts.map((p, i) => [i ? ' ' : '', i === 0 ? String(p.v) : p.set ? `→ ${p.v}` : [`${p.v >= 0 ? '+' : '−'} ${Math.abs(p.v)}`, (p.label === 'Grit' || p.label === 'Grit after') && [' ', ic('grit')]]]), ' ='] : 'Power';
      const elig = Dig.eligible(st), ready = Dig.defeatReady(st), names = ready.map(r => r.card.name).join(' and '), them = ready.length > 1 ? 'them' : 'it', all = elig.length + ready.length, asks = S.confirm && S.confirm.skip === fightOf(st);
      const grit = can.gritAfter && Dig.gritUseful(st), dmg = Dig.previewDamage(st), lethal = dmg >= st.heart && dmg > 0;          // (Grit is only suggested when it would power up another card)
      const could = [(elig.length || Dig.mayUse(st).length) && 'use cards', lethal && can.reroll && (st.reroll > 0 ? 'use an Extra Roll' : 'spend Health on an Extra Roll'), lethal && grit && 'spend Grit', lethal && Dig.usable(st).length && 'use a Single-Use card'].filter(Boolean), sure = could.length > 0 && S.confirm && S.confirm.face;          // this would end your Dig and you can still do something: the first tap only asks
      return { die: lies, kids: box('action', [box('calc', [sum, ' ', b(String(f.result), 'in')]),
        ready.length > 0 && box('skipnote' + (asks ? ' ask' : ''), asks ? `You can still use ${names}.\nTap again to go on without ${them}.` : `The Monster is defeated: tap ${names} to use ${them}.`),
        box('astack', [all > 1 && btn('chip useall', `Use all ${all}`, tap(x, 'triggerall')),
          !f.defeat && btn('takedmg' + (lethal ? ' lethal' : '') + (sure ? ' sure' : ''), [sure ? `You can still ${could.join(' or ')}.\nTap again to take ${dmg} ` : `Take ${dmg || 0} `, ic('damage')], tap(x, 'face')),          // (a defeated Monster needs no tap: dig on, or bank)
          box('abtns', [can.reroll && btn('rerollbtn', [ic('extraroll'), box('', 'Extra Roll'), small(`${st.reroll} left`)], Object.assign({ label: 'Extra Roll' }, tap(x, 'reroll'))), grit && btn('gritbtn', [ic('grit'), box('', `${Dig.gritAfterCost(st)} → +1`), small(`${st.grit} left`)], Object.assign({ label: `Spend ${Dig.gritAfterCost(st)} Grit for +1` }, tap(x, 'gritspend')))])])]) };
    }
    if (st.pending && st.pending.kind === 'dug') return { kids: box('action', [says(st.pending.card.name), box('abtns', [st.pending.options.map(o => btn('chip dugopt', [o.kind === 'shoo' ? 'Put it on the bottom ' : 'Shuffle it back ', inl('sm', `(${o.name})`)], tap(x, 'dugchoose', { v: o.card.uid }))), btn('chip dugopt', 'Use it', tap(x, 'dugchoose', { v: 'resolve' }))])]) };
    if (st.pending) return { kids: box('action', says(`${st.pending.card.name}: tap a card with a number`)) };
    if (st.over) return { kids: null };
    // the last round is a race: nobody banks. Keep digging until you lead; once you lead, wait (digging on only risks the lead)
    const last = !!(x.run && st.board && st.board.final), best = x.run ? (Board.marker(x.run.board, x.run.me, 'best') || { n: 0 }).n : 0, past = last && st.board.lead && Math.max(st.monstersDug, st.survived) > best, l = last && leader(x.run, st), ff = !!x.old && !!x.old.ff, others = !!(x.m && !x.duel && Match.botIds(x.m).some(id => { const r = x.m.runs[id]; return r.dig && !r.dig.over; }));
    const say = !last ? (can.bank ? 'Tap your Mine deck to dig, or Bank to keep your gems' : 'Tap the Mine to dig') : st.board.allOut ? 'You are winning. Keep digging to push your score higher, but a BOOM now costs you this score: only your best from earlier rounds would count. Or see the result.'
      : st.board.lead ? (past ? `You are in the lead with ${(l || {}).n}. Keep digging to push it higher, or wait to see if everyone else goes BOOM.` : `You are in the lead with ${(l || {}).n}. Try to get one past it.`) : l ? `${l.name} ${l.is} in the lead with ${l.n}. Try to beat that score.` : 'The last round: nobody banks. Dig until you are in the lead.';
    const nil = st.last && idle(st, st.last);          // (the card just dug did nothing: why, right beside it)
    return { kids: box('action', [says(nil ? nil + (last ? '.\n' + say : '') : say), past && others && btn('btn alt ffbtn', ff ? 'Fast-forwarding…' : 'Fast-forward your opponents', Object.assign({ off: ff }, tap(x, 'hurry'))), last && st.board.allOut && btn('btn', 'See the result', tap(x, 'hold'))]) };
  }
  // the Dig is over: BOOM! or Banked!
  function overPart(x, st) {
    if (!st.over) return null; const boom = st.over.kind === 'boom', s = Dig.score(st), fx = !!x.S.fx && x.S.fx.dig === digOf(st) && !x.S.fx.over, run = x.run, last = !!run && !!(st.board && st.board.final), big = n => inl('', ic('gem'), { style: {} });
    const what = btn('whatbtn boomwhat', 'What is this?', tap(x, 'term', { k: 'boomthis' })); let next, words;
    if (run) {
      const moved = x.duel && x.m.moved[run.me], both = x.duel && Duel.bothOver(x.m), wait = x.duel && (moved || !both) || !!x.S.held;
      next = box('row2', btn('btn' + (wait ? ' waiting' : ''), x.duel ? (moved || x.S.held ? 'Waiting for the other player…' : !both ? 'Waiting for the other player to finish…' : last ? 'See the result' : 'Continue') : last ? 'See the result' : 'To Leaderboard', Object.assign({ off: wait }, tap(x, 'next'))));
      words = box('big gemsbig', [!last && [inl('b', String(s.total)), ' ', ic('gem'), '\n'], inl('b', String(st.survived)), ` Monster${st.survived === 1 ? '' : 's'} survived`, st.over.capped ? box('para', 'As far as a Dig goes.') : last && (st.over.looped ? box('para', 'Your Mine only goes round in a loop, so your Dig ends here.') : '\nEveryone else is out')]);
    } else {
      const best = x.play && x.play.best;
      next = [!boom && best && box('note', `Best so far: ${best.now.survived} Monsters survived${best.newSurvived ? ' (new!)' : ''} · ${best.now.gems} gems banked${best.newGems ? ' (new!)' : ''}`), box('row2', [btn('btn', 'New Dig, same kit', tap(x, 'redig')), btn('btn alt', 'Choose a kit', tap(x, 'rekit'))])];
      words = box('big gemsmid', [inl('b', String(s.total)), ' ', ic('gem'), ` (${s.geodes} from Geodes, ${s.monsters} from Monsters)\n`, inl('b', String(s.survived)), ` Monster${s.survived === 1 ? '' : 's'} survived`]);
    }
    return boom ? box('over boom' + (fx ? ' fx' : ''), [explosion(), box('h2', 'BOOM!'), box('obody', [what, next])], { key: x.key('over') }) : box('over' + (fx ? ' fx' : ''), [fx && confetti(16), box('h2', run && last ? (st.over.looped || st.over.capped ? 'Dig over' : 'In the lead!') : 'Banked!'), box('obody', [words, next])], { key: x.key('over') });
  }
  function digPanel(x) {
    const { st, S } = x, can = Dig.can(st), f = st.fight, final = !!(st.board && st.board.final), won = !!f && f.defeat && f.phase === 'after' && !st.over && !st.pending && !inAir(x, st);          // (a Monster you have defeated needs no "continue": tapping the Mine to dig on, or the Bank, is how you go on)
    const live = can.dig || won, bank = can.bank || (won && !final), gems = st.geodeGems + st.monsterGems, known = st.mine.slice(0, st.known), a = action(x, st, can), waits = !!f && f.phase === 'before' && !st.over;
    const g = groups(x, st), n = g.list.reduce((k, q) => k + q.length, 0), z = fit(x, n, g.list.length > 1, g.lying), row = [];
    g.list.forEach((q, i) => { if (i) row.push(box('tsep')); row.push(...q); }); if (z.rows === 2 && z.lap) { const c = row.filter(q => q.is === 'button')[z.per]; if (c) c.style = Object.assign({ marginLeft: '0px' }, c.style); }
    // the Mine: a deck of cards, the same size as the cards you dig. Cards you can see coming are on top, face up; past the bottom, the gauntlet's next Monster
    const top = st.mine.length ? (known[0] ? card(x.t, known[0], 1) : back()) : card(x.t, Dig.peekBonus(st), 1);
    const mine = box('stack', [btn('deck' + (live ? ' live' : '') + (waits ? ' rolling' : '') + glows(x, 'deck'), [sized(top, 'var(--ca)'), known.length > 1 && box('nextup', known.slice(1, 6).map((c, i) => box('', `${i + 2} · ${c.name}`, { style: { '--c': D.types[c.type].color } })))], Object.assign({ key: x.key('deck'), off: !live, label: `Mine, ${st.mine.length} cards` }, tap(x, 'dig'))),
      btn('pilestrip', `${st.mine.length} left`, Object.assign({ label: `${st.mine.length} cards left in the Mine. Tap to see what is left` }, tap(x, 'pile'))), !won && a.die]);
    const bankPile = x.run && final ? null : box('piles', btn('pile bankp' + (bank ? ' live' : ''), [box('bword', 'Bank'), box('gemline' + (S.fx && S.fx.dig === digOf(st) && gems > S.fx.gems ? ' fx-bump' : ''), [String(gems), ic('gem')], { key: x.key('gems' + gems) })], Object.assign({ off: !bank }, tap(x, 'bank'))));
    const end = overPart(x, st), shakes = end && /over boom fx/.test(end.look); if (!shakes) x.over.push(end);          // (a BOOM! that just happened shakes with the table it covers)
    return box('pmain', box('ptable' + (waits ? ' await-roll' : '') + (shakes ? ' shaking' : ''), [drill(x, st, can), box('tableau' + (z.rows === 2 ? ' two' : ''), row),
      box('mat', [mine, box('dugz', box('slot' + (st.discard.length ? ' stacked' : ''), dugCard(x, st))), box('dicez', a.kids), bankPile]), shakes && end], { key: x.key('ptable'), style: { '--ca': z.s, '--cb': z.s, '--ov': z.over } }));
  }

  // ---------------- the main menu, New game, More, the cards, Playtest ----------------
  const field = (t, value, input, o) => t.field(value, input, Object.assign({ plain: true }, o));
  const playOf = t => { const p = t.v.play; return p && p.st ? p : null; }, going = t => (t.saved && !t.v.dropped) || !!playOf(t);          // (a game in progress, or a Playtest you left)
  const REPLACE = '**Tap again to replace your game**';
  const goTo = (t, at) => { t.v.at = at; Object.assign(t.v.s[0], { zoom: null, help: false, menu: false, say: null }); };
  // the picture: the game in motion, reduced to its bones. A deck flips one card at a time into the same spot: gems go in the Bank, a Monster knocks Health down. One loop ends in a bank, the next in BOOM
  const LOOPS = [{ cards: ['g', 'g', 'g', ['A', 1], 'g', ['B', 1]] }, { cards: ['g', ['A', 2], 'g', ['B', 2], ['A', 3]], boom: true }], DECK = A.ALL.filter(c => c.deck === R.startingDeck && c.type !== 'Power').reduce((n, c) => n + (c.count || 1), 0) || 30;
  const heroStart = loop => ({ loop, i: 0, hp: R.start.heart, gems: 0, met: 0, n: 0, card: null, was: null, wait: loop.first ? 900 : 700 });
  function heroStep(h) {          // -> the next moment of it, and how long that one lasts
    const L = LOOPS[h.loop], next = Object.assign({}, h, { n: h.n + 1, hit: null, hurt: false });
    if (h.banner) return Object.assign(heroStart((h.loop + 1) % 2), { n: h.n + 1, wait: 700 });
    if (h.hit) { const hp = h.hit.hp; return Object.assign(next, { hp, met: h.met + 1, hurt: true, banner: hp ? null : 'boom', wait: hp ? 1500 : 2800 }); }
    if (h.lands) return Object.assign(next, { lands: 0, hit: { by: h.lands, hp: Math.max(0, h.hp - h.lands) }, wait: 900 });
    if (h.i >= L.cards.length) return Object.assign(next, { banner: 'bank', gems: h.gems + h.met, met: 0, total: h.gems + h.met, wait: 2800 });
    const c = L.cards[h.i], gem = c === 'g', m = gem ? null : A.STARTERS['AB'.indexOf(c[0])];
    return Object.assign(next, { i: h.i + 1, was: h.card, card: gem ? { gem: h.i + 1 } : { set: c[0], step: c[1] } }, gem ? { gems: h.gems + 1, wait: 1100 } : { lands: L.boom ? [3, 4, 5][h.met] : (Engine.damageSteps(m.text) || [])[c[1] - 1] || c[1], wait: 1000 });          // (a Monster takes its time: it lands, we look at it, then its damage flies from the card to the Health track and the marker steps down)
  }
  function hero(t) {
    const h = t.v.hero || heroStart(0), geode = A.ALL.find(c => c.type === 'Treasure'), room = t.measure('heroart') || { w: 560, h: 620 }, K = seatScale(t).K, left = DECK - h.i, k = Math.max(1, Math.ceil(left / 3));
    const face = q => sized(q.set ? card(t, A.STARTERS['AB'.indexOf(q.set)], 1, { step: q.step }) : card(t, geode, 1, { gem: q.gem }), .8, 'hcard'), at = n => [23 + n * 47 + 22, 31], move = ([a, z], s, o) => ({ transform: `translate(${a}px, ${z}px) translate(-50%, -50%) scale(${s})`, opacity: o });
    return box('hero-art', box('hero-stage hero2', [
      box('htrack' + (h.hurt ? ' hurt' : ''), Array.from({ length: R.caps.heart + 1 }, (_, i) => box('hc' + (i === h.hp ? ' now' : i < h.hp ? ' lit' : ''), String(i)))),
      box('hdeck', [box('hlayers', Array.from({ length: k }, (_, i) => box('', null, { style: { transform: `translate(${((k - 1 - i) * 1.5).toFixed(1)}px,${((k - 1 - i) * 1.7).toFixed(1)}px)` } }))), back(), box('hcnt', String(left))]),
      box('hslot', h.card && [h.was && box('under', face(h.was)), (d => (h.card.set ? box('landing', d) : d))(Object.assign(drawn(face(h.card), sized(back(), .8, 'hcard')), { key: 'hero' + h.loop + '-' + h.i }))]),
      box('hbank', [box('hgems' + (h.card && h.card.gem && !h.hit ? ' bump' : ''), String(h.gems), { key: 'herogems' + h.gems }), ic('gem'), small('Bank')]),
      box('hbanner' + (h.banner ? ' show ' + h.banner : ''), h.banner && box('', h.banner === 'boom' ? 'BOOM!' : ['Banked! ' + h.total, ic('gem')])),
      h.hit && box('hdmg', [ic('damage'), '−' + h.hit.by], { key: 'herohit' + h.n, enter: { ms: 1000, ease: 'ease-in-out', keys: [move([410, 240], .5, 0), Object.assign(move([410, 240], 1.25, 1), { offset: .2 }), Object.assign(move([410, 240], 1.1, 1), { offset: .35 }), Object.assign(move(at(h.hit.hp), 1, 1), { offset: .88 }), move(at(h.hit.hp), .6, 0)] } })],
    { style: { '--k': Math.max(.3, Math.min(room.w / 560, room.h / 620)).toFixed(3) } }), { key: 'heroart' });
  }
  const seatScale = t => { const K = Math.min(1, t.H / D.screen.designHeight); return { K }; };
  function menuPanel(t) {
    const on = going(t), mine = playOf(t), g = on && !mine && t.savedGame(), two = !!(g && g.state && g.state.mode === 'duel'), run = g && !two && g.state && g.state.m && Match.human(g.state.m);
    const best = t.keep('ddb.bestgame.v1', null);
    // one circle per round: filled for the rounds you have finished, ringed for the one you are in
    const pips = run && box('pips', Array.from({ length: run.rounds }, (_, i) => box('pip' + (i < run.round - 1 ? ' on' : i === run.round - 1 ? ' now' : ''))), { label: `Round ${Math.min(run.round, run.rounds)} of ${run.rounds}` });
    return box('home', [t.library('libback'), box('homegrid', [hero(t), box('homemenu', [
      box('h1 logo', [box('l1', 'Dig Dig'), box('l2', ['BOOM!', box('', '✦')], { style: { animationDelay: t.v.pulse } })], { style: t.v.logo ? { animation: 'none' } : {} }), box('para tagline', 'Strap into a drill and launch yourself toward the center of the earth!'),
      on && btn('mode primary row', [b('Continue'), two ? box('cmode', 'Two players') : pips], mine ? { run: t => goTo(t, mine.at || 'dig') } : { do: 'continue' }),
      { is: 'button', look: 'mode' + (on ? '' : ' primary'), text: on ? '**New game**' : '**Play**', key: 'newgame', confirm: on ? REPLACE : undefined, run: t => goTo(t, 'mode') },
      box('ghostrow', [btn('ghost', 'How to play', { run: t => { t.v.s[0].help = true; } }), btn('ghost', 'Settings', { do: 'settings' }), t.achievements('ghost', { inline: true })]),
      box('ghostrow', [btn('ghost', 'The cards', { run: t => goTo(t, 'cards') }), best && btn('ghost', 'Best game', { run: t => { try { t.v.best = Match.load(A.ALL, best.match); t.v.s[0] = blank(); t.v.at = 'done'; } catch (e) { t.v.best = null; } } }),          // (a card has changed since: it cannot be shown)
        { is: 'button', look: 'ghost', key: 'playtest', text: 'Playtest', confirm: on ? REPLACE : undefined, run: t => { if (t.saved && !t.v.dropped) { t.store.del('game'); t.v.dropped = true; } t.v.play = Object.assign(newPlay(), t.v.play, { st: null, at: 'setup' }); savePlay(t); goTo(t, 'setup'); } }]),
    ])]), t.credits()]);
  }
  const headed = (title, look, words) => box('shead', [btn('chip back', words, { run: t => goTo(t, look) }), box('h2', title)]);
  function modePanel(t) {
    const teach = t.v.teach === undefined || t.v.teach === null ? firstEver(t) : t.v.teach;
    return box('panel setup modepick', [headed('New game', 'menu', '‹ Main menu'), box('scroll', [box('modelist', [
      btn('modebtn', [b('Play the AI'), box('', `Compete against ${D.ai.opponents.length} AI opponents`)], { go: t => { t.save('ddb.teach', teach ? 1 : 0); t.save('ddb.played', 1); t.save('ddb.solo.save.v1', null); return { players: [{ kind: 'human', name: 'You' }] }; } }),
      btn('modebtn', [b('Two players'), box('', 'One iPad, sitting across from each other')], { run: t => goTo(t, 'duelnames') }),
      btn('modebtn', [b('Play online'), box('', 'Two players, each on your own device')], { do: 'versus' })]),
      btn('teachbox', [box('tick', teach ? '✓' : ''), box('', 'Teach me how to play')], { on: teach, run: t => { t.v.teach = !teach; } })])]);
  }
  // two players: each types a name (the top half is turned round for the player opposite); the names are remembered for next time
  function namesPanel(t) {
    const names = t.v.names || (t.v.names = Object.assign({}, t.keep('ddb.duel.names', null))), half = (id, i, look) => box('nhalf ' + look, [box('ndot', null, { style: { background: D.table.playerColors[i] } }), box('ncap', `Player ${i + 1}: type your name`), field(t, names[id] || '', (t, w) => { names[id] = w; }, { look: 'ninput', max: 12, hint: `Player ${i + 1}`, key: 'name-' + id })]);
    return box('panel setup namepick', [half('p2', 1, 'top'), box('nmid', [btn('chip back', '‹ Back', { run: t => goTo(t, 'mode') }), btn('btn', 'Start game', { go: t => { t.save('ddb.duel.names', names); t.save('ddb.solo.save.v1', null); return { players: ['p1', 'p2'].map((id, i) => ({ kind: 'human', name: (names[id] || '').trim() || `Player ${i + 1}` })) }; } })]), half('p1', 0, 'bottom')]);
  }
  function cardsPanel(t) {
    const only = t.v.only || 'all', types = Object.keys(D.types), wide = t.W - 64, usual = wide < 460 ? 195 : 250, many = Math.max(1, Math.round((wide + 16) / (usual + 16))), s = Math.floor(((wide + 16) / many - 16) / 2.5) / 100, first = R.beyond.firstDamage, cell = (c, o) => box('cell', card(t, c, s, Object.assign({ even: true }, o)));
    const list = A.ALL.filter(c => Dig.supported(c) && (only === 'all' || c.type === only)).sort((p, q) => types.indexOf(p.type) - types.indexOf(q.type)), more = only === 'all' || only === 'Monster' ? Array.from({ length: 4 }, (_, i) => ({ id: 'BONUS-' + (first + i), name: 'Gauntlet Monster', type: 'Monster', number: null, deck: 'Bonus', count: 1, text: `{damage} ${first + i}`, bonus: true, damageNow: first + i, uid: -(first + i) })) : [];          // (and the Monsters from beyond the Mine: one card for each damage)
    return box('allcards', [box('cardshead', [btn('chip back', '‹ Main menu', { run: t => goTo(t, 'menu') }), box('h1', 'The cards')]), box('filters', ['all', ...types].map(k => btn('chip', k === 'all' ? 'All' : A.typeName(k), { on: only === k, run: t => { t.v.only = k; } }))),
      box('dir', box('cells', [...list, ...more].map(c => (c.type === 'Treasure' ? D.gems.map((g, i) => cell(c, { gem: i })) : cell(c)))))], { key: 'allcards' });
  }

  // Playtest: one Dig with any cards, on this device only (it is not a game the engine keeps)
  const newPlay = () => ({ st: null, kit: [], kitSize: R.soloKit, start: Object.assign({}, R.start), seed: undefined, tab: 'Power', at: 'setup' }), KINDS = ['Power', 'Ongoing', 'Consumable', 'Immediate'], boosters = A.ALL.filter(c => c.deck === 'Booster' && KINDS.includes(c.type) && !c.cantStart && Dig.supported(c));
  const savePlay = t => { const p = t.v.play; t.save('ddb.solo.save.v1', p && p.st ? { v: 2, panel: p.at, match: null, run: null, st: Dig.save(p.st), opp: true, bests0: null, kit: p.kit, kitSize: p.kitSize, start: p.start, rounds: RN.rounds } : null); };
  function startPlay(t) { const p = t.v.play; p.st = Dig.start(A.ALL, p.kit.map(id => A.ALL.find(c => c.id === id)).filter(Boolean), { start: p.start, seed: p.seed }); p.undo = null; p.best = null; p.at = 'dig'; t.v.s[0] = Object.assign(blank(), { fx: seen(p.st) }); t.v.at = 'dig'; savePlay(t); }
  const leavePlay = t => goTo(t, 'menu');
  function undoPlay(t) { const p = t.v.play; if (!undoReady(seat(t, 0))) return; p.st = Dig.load(A.ALL, JSON.parse(JSON.stringify(p.undo.snap))); p.undo = null; Object.assign(t.v.s[0], { fx: null, confirm: null, pick: null, zoom: null, gloss: null }); savePlay(t); }
  // after a tap in it: what is new on the table, a step to take back, your best so far
  function afterPlay(t, snap, log, was) {
    const p = t.v.play, st = p.st, S = t.v.s[0]; if (!st || t.v.at !== 'dig') return; if (was && was.dig === digOf(st) && JSON.stringify(was) !== JSON.stringify(seen(st))) S.fx = was;
    if (snap && st.log.length !== log) p.undo = { snap, dig: digOf(st) };
    if (st.over && !p.best) {
      const old = t.keep('ddb.solo.best', null) || { survived: 0, gems: 0 }, s = Dig.score(st), now = { survived: Math.max(old.survived, s.survived), gems: st.over.kind === 'bank' ? Math.max(old.gems, s.total) : old.gems };
      t.save('ddb.solo.best', now); p.best = { now, newSurvived: now.survived > old.survived, newGems: now.gems > old.gems };
    }
    savePlay(t);
  }
  ACT.redig = (x, d, t) => { x.play.seed = undefined; startPlay(t); }; ACT.rekit = (x, d, t) => { x.play.at = 'setup'; savePlay(t); goTo(t, 'setup'); };
  function setupPanel(t) {
    const p = t.v.play || (t.v.play = newPlay()), shown = boosters.filter(c => c.type === p.tab), inKit = k => p.kit.filter(id => (boosters.find(c => c.id === id) || {}).type === k).length, set = f => ({ run: f });
    const step = (v, f) => t.stepper(v, { run: () => f(-1) }, { run: () => f(1) }, 'steps'), stat = (k, name) => [ic(k === 'reroll' ? 'extraroll' : k), ` ${name} `, step(p.start[k], d => { p.start = Object.assign({}, p.start, { [k]: clamp(p.start[k] + d, k === 'heart' ? 1 : 0, R.caps[k]) }); })];
    const piece = c => { const ty = D.types[c.type], on = p.kit.includes(c.id); return btn('piece' + (on ? ' sel' : ''), [box('h', [pic('sym', ty.icon), box('', c.name), on && box('tg', '✓ in kit'), c.number !== null && box('n', String(c.number))]), box('tx', words(c.text))], { key: 'kit-' + c.id, style: { '--c': ty.color, '--on': ty.on }, run: () => { p.kit = on ? p.kit.filter(id => id !== c.id) : p.kit.length < p.kitSize ? [...p.kit, c.id] : p.kit; } }); };
    return box('panel setup', [headed('Playtest: choose your Starter Kit', 'menu', '‹ Main menu'), box('scroll', [
      box('para note', `Your Mine is the ${DECK} Starting cards. Pick Booster cards to start this Dig with: they are the first cards you dig, in the order you pick them.`),
      box('tabs', [KINDS.map(k => btn('chip', `${A.typeName(k)} (${boosters.filter(c => c.type === k).length})${inKit(k) ? ` · ${inKit(k)} in kit` : ''}`, Object.assign({ on: p.tab === k }, set(() => { p.tab = k; })))), box('note kitsize', ['Kit size ', step(p.kitSize, d => { p.kitSize = clamp(p.kitSize + d, 0, 8); p.kit = p.kit.slice(0, p.kitSize); })]),
        btn('chip', 'Random kit', set(() => { const pool = boosters, r = Dig.makeRng(); p.kit = []; while (p.kit.length < Math.min(p.kitSize, pool.length)) { const c = pool[Math.floor(r() * pool.length)]; if (!p.kit.includes(c.id)) p.kit.push(c.id); } })), btn('chip', 'Clear', set(() => { p.kit = []; }))]),
      box('grid', shown.map(piece)),
      t.fold('Testing options — where your tracks start', [box('para note', `By the rules a Dig starts at Health ${R.start.heart}, Extra Rolls ${R.start.reroll}, Grit ${R.start.grit}. Change them here only to try things out.`), box('para bigicons', [stat('heart', 'Health'), ' \u00a0 ', stat('reroll', 'Extra Rolls'), ' \u00a0 ', stat('grit', 'Grit')]),
        box('para note', ['Seed (a number; leave empty for a random Dig; the same seed gives the same Mine and dice): ', field(t, p.seed === undefined ? '' : String(p.seed), (t, w) => { p.seed = w.trim() === '' ? undefined : Number(w) >>> 0; }, { look: 'seed', digits: true, key: 'seed' })])], { look: 'testing', key: 'testing' })]),
      box('foot', [btn('btn', `Start the Dig${p.kit.length ? ` with ${plural(p.kit.length, 'kit card')}` : ''}`, set(t => startPlay(t))), box('note', `${p.kit.length} of ${p.kitSize} chosen`)])]);
  }
  // the first drawing of the front: where you were. A Playtest you left comes back (a reload puts you straight back in it; a fresh visit shows Continue)
  function arrive(t) {
    const old = t.saved ? null : t.keep('ddb.solo.save.v1', null), way = typeof performance !== 'undefined' && performance.getEntriesByType && performance.getEntriesByType('navigation')[0]; let back = null;
    if (old && old.v === 2 && !old.match && !old.run && old.st) try { back = Object.assign(newPlay(), { st: Dig.load(A.ALL, old.st), kit: old.kit || [], kitSize: old.kitSize, start: old.start, at: old.panel === 'setup' ? 'setup' : 'dig' }); } catch (e) { back = null; }
    t.v.play = back; t.v.at = t.v.at || (back && (!way || way.type !== 'navigate') ? back.at : 'menu');
  }
  const FRONT = { menu: menuPanel, mode: modePanel, duelnames: namesPanel, setup: setupPanel, cards: cardsPanel };
  const PULSE = Date.now();
  function front(t) {
    const v = t.v; if (!v.at) arrive(t);
    if (v.at !== 'menu') { v.hero = null; if (v.shown) v.logo = true; v.shown = false; } else if (!v.shown) { v.shown = true; v.pulse = `-${(Date.now() - PULSE) % 4500}ms`; }          // (the title slides in once; its pulse is one clock, wherever you have been)
    if (v.at === 'cards') return cardsPanel(t);
    return seatView(t, 0);
  }

  // ---------------- one seat's screen, and the table ----------------
  const colourOf = x => x.run.board.players.find(p => p.id === x.run.me) || {};
  function seatView(t, i) {
    const x = seat(t, i), { S, run } = x; x.over = []; if ((run || (x.play && x.panel === 'dig')) && !t.v.best) tell(x);
    const body = t.front && FRONT[x.panel] ? FRONT[x.panel](t) : x.panel === 'board' ? boardPanel(x) : x.panel === 'done' ? donePanel(x) : x.panel === 'prep' ? prepPanel(x) : digPanel(x);
    const pause = t.menuButton('chip pausebtn', tap(x, 'menu')), bare = t.front ? x.panel !== 'dig' : x.panel === 'done';
    const bar = bare ? null : x.both ? null : x.panel === 'dig' ? box('pbar', [run ? box('lb', strip(x, run, x.st), Object.assign({ label: 'Leaderboard' }, tap(x, 'lbopen'))) : box('pgrow'), pause]) : box('pbar slim', pause);
    const play = box('play' + (x.K < 1 ? ' scaled' : '') + (x.panel === 'dig' ? ' digging' : ''), [bar, body, x.over, popups(x), x.both && box('duelname', [box('dot', null, { style: { background: colourOf(x).color } }), colourOf(x).name])],
      { key: x.key('seat'), style: { width: px(x.w / x.K), height: px(x.h / x.K), transform: x.K < 1 ? `scale(${x.K})` : undefined, '--k': x.K, '--vh': px(x.vh / 100), '--vw': px(x.vw / 100) } });
    return box('camera', play, { key: x.key('view') });
  }
  function screen(t) {
    const list = here(t); if (!gameOf(t.view)) return null; if (list.length < 2) return seatView(t, list[0]);
    const m = gameOf(t.view), side = aside(t), full = m.stage === 'dig', pause = t.menuButton('chip pausebtn', { run: t => { t.v.menu = true; t.v.sure = false; } }), room = (i, look) => { const q = t.measure('room' + i) || { w: t.W, h: t.H / 2 - 30 }; return box('seatbox ' + look, box('duelseat', seatView(t, i), side ? { style: { width: px(q.h), height: px(q.w) } } : {}), { key: 'room' + i }); };
    const shows = m.runs.p1, close = { run: t => { t.v.menu = false; } };
    return box('duel' + (side ? ' side' : ''), [room(1, 'top'), box('duelband ' + (full ? 'full' : 'slim'), box('pbar' + (full ? '' : ' mid'), [full && box('lb', strip({ t, m }, Object.assign({}, shows, { me: '' }), null), { label: 'Leaderboard' }), pause], side ? { style: { width: px(t.H - 16) } } : {})), room(0, 'bottom'),
      t.v.roll && box('duelroll', [rolls('escape', 'escape' + t.v.roll.key, t.v.roll.n), box('rolltxt', ['Escape Bonus: ', b(t.still() || t.rolled('escape' + t.v.roll.key) ? String(t.v.roll.n) : '…', 'in'), (t.v.roll.n === 1 ? ' gem' : ' gems') + ' for everyone who banked'])], { key: 'duelroll' }),
      t.v.menu && [box('duelmenuback', null, Object.assign({ key: 'duelmenuback' }, close)), box('duelmenu', [btn('', 'Back to the game', close), t.menu([].concat(full && here(t).map(i => seat(t, i)).map(x => btn('', `Undo: ${colourOf(x).name}`, { key: x.key('undo'), off: !undoReady(x), run: t => { t.v.menu = false; act(t, x.i, 'undo', {}); } })), btn('', 'Settings', { do: 'settings' }), t.menuRows(['engine'], '').map(q => Object.assign(q, { also: t => { t.v.menu = false; } })), { is: 'button', text: 'Main menu', key: 'leave', confirm: 'Tap again to leave the game', do: 'home', also: t => { t.v.menu = false; } }).filter(Boolean)), small('Your game is kept: Continue brings you back.')], { key: 'duelmenu' })]]);
  }

  // ---------------- what goes on by itself ----------------
  const waiting = x => { const { S } = x; return !!(S.menu || S.help || S.ffNote || busted(x).length || S.tip || peekOpen(x) || finalUnread(x)); };
  function cueFor(x) {
    const { S, t } = x, a = S.anim, busy = S.menu || S.help || S.say || S.lbHelp || (S.tip && x.panel === 'board') || t.v.menu;
    if (x.panel === 'prep' && tallying(x)) { const n = tallyOf(x), after = { 0: [1, 1100], 1: [2, 900], 2: [4, 900], 4: [5, 1900], 5: [6, 1300] }[n]; return { key: x.key('tally' + x.run.round + '-' + n), waits: true, ms: after[1], run: () => { const q = x.t.v.s[x.i].tally; if (q && q.stage === n) q.stage = after[0]; } }; }
    if (!a || busy || (x.panel !== 'board' && x.panel !== 'done')) return null;
    const an = animOf(x, a), last = an.events[an.k - 1]; if (an.k >= an.events.length) return null;
    const beat = a.fast ? 120 : 480, ms = an.k === 0 ? (a.first ? beat * 2 : beat) : last && last.k !== 'move' ? beat * 2.6 : beat;          // (a bank or a BOOM! stays for a moment)
    return { key: x.key('replay' + a.round + '-' + an.k + (a.fast ? 'f' : '')), waits: true, ms, run: t => { const S = t.v.s[x.i], a = S.anim; if (!a) return; const e = an.events[an.k]; if (e && e.id !== x.run.me && !a.fast) t.sound({ boom: 'boom', bank: 'bank' }[e.k] || 'piece', { far: true }); S.anim = Object.assign({}, a, { k: Math.min(a.k, an.events.length) + 1 }); } };          // (the others' Digs, from across the table)
  }
  const placeOf = x => ({ dig: 'dig', prep: x.panel === 'prep' && prepNow(x).step === 'kit' ? 'kit' : 'pack', board: 'board', done: 'done', menu: 'menu', mode: 'mode', duelnames: 'duelnames', setup: 'setup' }[x.panel] || null);
  const NS = 'look-ddb.', best = t => {          // the finished game with the highest final score is kept, with its whole Leaderboard, so you can look at each round and watch it again
    if (t.front || !t.view || !t.view.old || isDuel(t.view)) return; const m = gameOf(t.view); if (!m.result || t.v.kept === m.seed) return; t.v.kept = m.seed;
    const score = m.result.bests.me || 0, old = t.keep('ddb.bestgame.v1', null); if (!old || score > old.score) t.save('ddb.bestgame.v1', { v: 1, score, won: !!m.result.human, at: Date.now(), match: Match.save(m) });
  };

  return {
    art: A.art, css: typeof DigDigBoomTheme === 'undefined' ? '' : DigDigBoomTheme, vars, front, screen,
    frontCue: t => (t.v.at === 'menu' && !t.v.s[0].help ? (h => ({ key: 'hero' + h.loop + '-' + h.n, ms: h.wait, run: t => { t.v.hero = heroStep(h); } }))(t.v.hero || Object.assign(heroStart(0), { wait: 900 })) : null),
    cue: t => (!t.view.old ? null : [t.v.roll && { key: 'roll' + t.v.roll.key, ms: 3400, run: t => { t.v.roll = null; const m = gameOf(t.view); for (const i of here(t)) if (t.v.s[i].held) showBoard(t.v.s[i], m.runs[idOf(t.view, i)]); } }, ...here(t).map(i => cueFor(seat(t, i)))].filter(Boolean)),
    won(t) { if (!t.view || !t.view.old) return null; const m = gameOf(t.view), list = here(t); if (!m.result || !list.some(i => seat(t, i).panel === 'done')) return null;
      const w = m.result.winner, mine = list.some(i => idOf(t.view, i) === w), x = seat(t, list[0]); return { key: 'end' + m.seed, lost: !w || !mine, words: list.length > 1 ? (x.run.board.players.find(p => p.id === w) || { name: 'You' }).name + ' wins!' : 'You win!', note: 'The Crown is yours!' }; },
    after: (t, mv, before) => follow(t, before), fresh: (t, before) => follow(t, before), drawn: best, errors: () => '',
    paused: t => !!t.view && !!t.view.old && (t.v.menu || here(t).some(i => waiting(seat(t, i)))),
    motion: { ms: t => (t.v.s.some(S => S.anim && S.anim.fast) ? 75 : 300), easing: 'cubic-bezier(.4,.1,.3,1)', above: 5, only: (piece, t) => t.v.s.some(S => S.anim) && /^(disc|chip)/.test(piece) },
    // a tap skips what still moves, a pack that is torn open too; not with two at one iPad, where the other one may be watching it. The sums after a Dig and the Leaderboard have their own way to skip (waits)
    rush: { when: t => here(t).length < 2, also: '.flypack, .tpack, .tpack *, .tear *, .pcard.deal, .flipcard, .tcard.arrive, .pop, .landing, .sweepcard' },
    // one table, everything in its own spot (Patrick, 2026-12-27): left to right the Booster Packs, your Starter Kit, your Mine, the Leaderboard; the next round sweeps all the way back left.
    // The main menu and the end are the table from above; on the main menu New game is to the right, More to the left, Playtest beyond it
    camera: { places: { pack: { x: 0, y: 0, name: 'Booster Packs' }, kit: { x: 1, y: 0, name: 'Starter Kit' }, dig: { x: 2, y: 0, name: 'Mine' }, board: { x: 3, y: 0, name: 'Leaderboard' }, done: { x: 0, y: -1 }, menu: { x: 0, y: -2 }, mode: { x: 1, y: -2 }, duelnames: { x: 2, y: -2 }, setup: { x: -2, y: -2 } }, above: true,
      moves: { 'board>done': 'rise', 'dig>done': 'rise', 'pack>done': 'rise', 'kit>done': 'rise', 'done>pack': 'land', 'done>kit': 'land', 'done>dig': 'land', 'done>board': 'land', 'setup>dig': 'zoom', 'dig>setup': 'zoom', 'dig>menu': 'zoom', 'menu>dig': 'zoom', 'more>done': 'zoom', 'done>more': 'zoom' },
      surface: () => 'radial-gradient(130% 75% at 50% -10%, #74401e 0%, #3a2211 36%, #1b120c 80%)', at: t => (t.front ? { 'view:0': t.v.at === 'cards' ? null : placeOf(seat(t, 0)) } : t.view.old ? Object.fromEntries(here(t).map(i => ['view:' + i, placeOf(seat(t, i))])) : null) },
    // the pack and the Starter Kit work the same way: drop a card on a place to put it there or swap, drop it anywhere else to take it out
    drag: {
      ghost: (t, piece) => { const q = /^hand(-?\d+):(\d)$/.exec(piece), x = q && seat(t, +q[2]), c = x && x.run && findCard(x, +q[1]), at = c && t.measure('offer' + q[1] + ':' + q[2]); return c ? pcard(x, c, (at ? at.w : 150) / 250, {}) : null; },
      drop(t, piece, move, target) {
        const q = /^hand(-?\d+):(\d)$/.exec(piece); if (!q) return false; const x = seat(t, +q[2]), pr = x.run.prep, uid = +q[1], kit = pr.step === 'kit', to = /^place(\d+):(\d)$/.exec(target || '');
        if (pr.step !== 'kit' && pr.step !== 'keep') return false; if (to && to[2] === q[2]) prep(x, { t: kit ? 'movekit' : 'movekeep', uid, i: +to[1] }); else if ((kit ? pr.kitPick : pr.picked).includes(uid)) prep(x, { t: kit ? 'kit' : 'pick', uid }); return false;
      },
    },
    anytime: true,
    moves: t => (!t.view.old ? [] : here(t).flatMap(i => { const x = seat(t, i), pr = x.panel === 'prep' && x.run.prep, kit = pr && pr.step === 'kit'; if (!pr || (!kit && pr.step !== 'keep')) return []; const places = kit ? pr.kitMax : Run.keepCount(x.run); return (kit ? x.run.owned : pr.offer).flatMap(c => Array.from({ length: places }, (_, k) => ({ move: 'prep', args: { t: kit ? 'movekit' : 'movekeep', uid: c.uid, i: k }, ui: { drag: x.key('hand' + c.uid), to: x.key('place' + k) } }))); })),
    // what this device kept for the game before it was on the engine: your best game, your personal bests, the names, the tips you have seen, Teach me how to play
    // against each other, each on their own iPad (Patrick, December 27, 2026)
    versus: { names: true, start(t, names) { t.save('ddb.solo.save.v1', null); return { players: names.map((n, i) => ({ kind: 'human', name: (n || '').slice(0, 12) || `Player ${i + 1}` })) }; } },
    carry: ['ddb.solo.best', 'ddb.bestgame.v1', 'ddb.duel.names', 'ddb.tips.seen', 'ddb.teach', 'ddb.played'].map(k => ['look-' + k, k]),
    tips: false, autoMoves: false, split: false,
    settings: ctx => [{ use: 'again', note: 'And Teach me how to play is ticked for the next game', run: () => { const s = ctx.store || TL.store('dig-dig-boom'); s.setJSON(NS + 'tips.seen', {}); s.setJSON(NS + 'teach', 1); s.del(NS + 'played'); } }],
    resets: [
      { id: 'game', note: 'And a Playtest you left', keys: [NS + 'solo.save.v1', NS + 'duel.save.v1'] }, { id: 'best', label: 'Your best game', note: 'And your best Playtest', keys: [NS + 'solo.best', NS + 'bestgame.v1'] },
      { id: 'tips', keys: [NS + 'tips.seen', NS + 'teach', NS + 'played'] }, { id: 'choices', label: 'Player names', note: 'For the two-player game', keys: [NS + 'duel.names'] }],
  };
})();
if (typeof module !== 'undefined') module.exports = DigDigBoomTable;

;
/* ==== games/dig-dig-boom/achievements.js ==== */
// This game's achievements (engine/achievements.js, spec/achievements.md). Playing the AI is always against one computer of each level at once, and they are no seats of the
// engine: the game's own result says whether you hold the Crown. The best game kept on the device knows whether it was won. Why the platinum ones: NOTES.md. None of them counts in the two-player game.
(() => {
  const mine = s => (s.mode === 'match' ? Match.human(s.m) : null), dig = s => (mine(s) || {}).dig, won = s => s.mode === 'match' && !!s.m.result && !!s.m.result.human;
  const before = s => mine(s).history.slice(0, -1);          // (the rounds before the final one, in a game that is over)
  // the cards used in this Dig, by their numbers, in the order they were used: the Dig's own log says it, and Undo takes it out of there again
  const used = d => (d && d.log ? d.log.filter(l => l.card !== undefined).map(l => l.card) : []);
  TL.achievements.define('dig-dig-boom', [
    { id: 'crown', tier: 'gold', title: 'The Crown is yours', text: 'Win a game against the AI opponents.', end: true,
      when: won, before: store => !!(store.json('look-ddb.bestgame.v1') || {}).won },
    { id: 'ten-monsters', tier: 'platinum', title: 'Off the chart', text: 'Survive 10 Monsters in a single Dig.', when: s => !!dig(s) && dig(s).survived >= 10 },
    { id: 'steady', tier: 'platinum', title: 'Steady hands', text: 'Win a game after banking in every round before the final one.', end: true, when: s => won(s) && before(s).every(h => h.kind === 'bank') },
    { id: 'bare-hands', tier: 'platinum', title: 'Bare hands', text: 'Start a Dig with an empty Starter Kit and bank 6 Monsters or more.',
      when: s => { const d = dig(s); return !!d && !!d.over && d.over.kind === 'bank' && !mine(s).kit.length && d.survived >= 6; } },
    { id: 'good-boy', tier: 'platinum', title: 'Who’s a good boy?', text: 'Have your Pet defeat 4 Monsters in a single Dig.', when: s => { const d = dig(s); return !!d && !!d.pet && used(d).filter(u => u === d.pet.uid).length >= 4; } },
    // (ON-70, the Junk Golem, is a Power card but no animal)
    { id: 'menagerie', tier: 'platinum', title: 'Menagerie', text: 'Use 12 different animals from the Booster Packs (Prickly Porcupine, Nurse Newt, Good Boy…) in your battles.', of: 12,
      each: s => { const d = dig(s); if (!d) return null; const u = new Set(used(d)); return d.line.filter(e => !e.pet && e.card.type === 'Power' && e.card.id !== 'ON-70' && u.has(e.card.uid)).map(e => e.card.id.toLowerCase()); } },
    { id: 'back-from-boom', tier: 'extra', title: 'Back from the boom', text: 'Go BOOM in two of the first three rounds and still win the game.', end: true, when: s => won(s) && before(s).filter(h => h.kind !== 'bank').length >= 2 },
  ]);
})();

;
/* ==== games/dig-dig-boom/game.js ==== */
/* =====================================================================
   Dig Dig BOOM! on the engine: the original game's rules, cards and computer opponents (data.js, cards.js, dig.js, board.js,
   run.js, ai.js, byte for byte but for the one fix NOTES.md describes) under the engine's table.
   State: the original game's Match (you against the three computer opponents) or Duel (two people), kept as the original game saved it,
   plus what the original screen kept for itself: the opponents' clocks (engine timers), Fast forward, the notes that wait for you
   (the final round, Careful!, what a card let you look at), and the steps of your Dig that Undo can take back.
   Every move does what the original screen did for that tap, in the same order (see act() in the original page), so a game goes the same.
   Seats: 1 = you against the computer opponents (they dig at the same time, on their own clocks, at a person's pace);
   2 = the two-player game (each digs their own Mine; one Leaderboard, one Booster Deck), face to face on one iPad or online.
   ===================================================================== */
const DigDigBoomGame = (() => {
  'use strict';
  const D = DDB, R = D.rules, RN = D.run, A = D.ai, P = DigDigBoomPieces;
  const ALL = Engine.cards();
  const clone = x => JSON.parse(JSON.stringify(x));
  const lower = s => String(s).toLowerCase();
  const plural = (n, w) => n + ' ' + w + (n === 1 ? '' : 's');
  const words = t => String(t).replace(/\{(\w+)\}/g, (m, k) => { const g = D.glossary.find(e => e.key === k); return g ? g.name : k; });

  // ---------------- who is who ----------------
  const IDS = s => (s.mode === 'duel' ? Duel.IDS : [Match.HUMAN]);
  const runOf = (s, seat) => s.m.runs[IDS(s)[seat]];
  const seatOf = (s, id) => IDS(s).indexOf(id);
  const humans = s => IDS(s).map((_, i) => i);
  const bots = s => (s.mode === 'duel' ? [] : Match.botIds(s.m));
  const digging = s => bots(s).filter(id => { const r = s.m.runs[id]; return r.phase === 'dig' && r.dig && !r.dig.over; });
  const playerOf = (s, id) => s.m.board.players.find(p => p.id === id) || {};
  const speedOf = (s, id) => playerOf(s, id).speed || 1;
  // each player's marker colour on the Leaderboard: you Blue; the opponents Red (the best), Green (the easiest) and Yellow, as their own colours
  const COLOURS = ['Blue', 'Red', 'Green', 'Yellow'];
  const BYCOLOUR = { '#e8344e': 1, '#2eaf68': 2, '#e8b923': 3 };
  const keyOf = (s, id) => { const k = seatOf(s, id); if (k >= 0) return k; const c = BYCOLOUR[String(playerOf(s, id).color).toLowerCase()]; return c !== undefined ? c : 1 + bots(s).indexOf(id); };
  const nameOf = (s, id, names) => { const k = seatOf(s, id); return k >= 0 ? (names && names[k]) || playerOf(s, id).name || 'Player ' + (k + 1) : playerOf(s, id).name || id; };

  // ---------------- pieces ----------------
  // A card on the screen is its component in pieces.js with the card's own number as its copy, so it keeps its piece wherever it goes.
  // A Gauntlet Monster (beyond the Mine) is the Gauntlet card of its damage (8 to 11; past 11, the last one with its damage as the copy).
  const pieceOf = c => (c.id === 'BONUS' ? 'gauntlet-' + Math.max(8, Math.min(11, c.damageNow)) + '#' + (c.damageNow > 11 ? c.damageNow : 1) : lower(c.id) + '#' + c.uid);
  const BACK = '?card-back';
  const dieOf = seat => 'die#' + (seat + 1);
  const Z = (kind, items, o) => Object.assign({ kind, owner: null, face: 'up', items, shown: {}, seen: {} }, o || {});

  // ---------------- what the original screen did after every tap ----------------
  function tail(s, seat) {
    const run = runOf(s, seat);
    Run.checkOver(run); if (run.phase === 'dig') Run.refresh(run);
    if (s.mode === 'duel') Duel.finalCheck(s.m); else Match.finalCheck(s.m);
    notesFor(s, seat);
  }
  // the notes that wait for you: Careful! (once a Dig, when the next card could put you out) and what a card let you look at
  function notesFor(s, seat) {
    const run = runOf(s, seat), st = run.dig, x = s.x;
    if (run.phase !== 'dig' || !st || st.over) return;
    if (st.peek && x.peekSeen[seat] !== st.peek.n) {
      x.peekSeen[seat] = st.peek.n;
      note(s, seat, st.peek.src, st.peek.cards.map(c => pieceOf(c)), words(st.peek.note || ''));
    }
    const tok = tokOf(run);
    if (!st.fight && !st.pending && Dig.can(st).dig && x.danger[seat] !== tok && Dig.maxNextDamage(st) >= st.heart && !finalWaitFor(s, seat)) {
      x.danger[seat] = tok;
      note(s, seat, 'Careful!', [], 'The next Monster could make you go BOOM! Banking now keeps your gems safe.');
    }
  }
  function note(s, seat, title, pieces, result) { const x = s.x; x.noteN = (x.noteN || 0) + 1; x.notes[seat] = { n: x.noteN, title, pieces, result }; }
  const tokOf = run => (run.dig ? run.round + ':' + run.dig.seed : '');
  const finalWait = s => !!s.x.finalWait && humans(s).some(i => !s.x.finalSeen[i]);          // (the opponents wait until you have read it)
  const finalWaitFor = (s, seat) => !!s.x.finalWait && !s.x.finalSeen[seat];          // (each player digs once they have read it, as the original game)

  // ---------------- the opponents' clocks ----------------
  // How long a person would take over what an opponent just did: a card, a Monster (roll, look at the line, trigger cards, take the damage),
  // a decision to bank; never the same twice. Once your Dig is over, Fast forward makes them all quick.
  function humanWait(s, id, random) {
    const PC = A.pace, last = (s.m.last || {})[id];
    let ms = PC.cardMs * Math.max(1, last ? last.cards : 1);
    if (last && last.monsters) ms += PC.monsterMs + PC.actionMs * Math.max(0, last.acts - 2);
    if (last && last.banked) ms += PC.bankMs;
    return Math.round(ms * speedOf(s, id) * (1 + (random.next() * 2 - 1) * PC.jitter));
  }
  const pace = (s, id, ms) => (s.x.ff ? A.fastMs : ms);
  function startClocks(s) { for (const id of digging(s)) TL.setTimer(s, 'bot:' + id, pace(s, id, Math.round(A.pace.startMs * speedOf(s, id)))); }
  function stopClocks(s) { for (const k of Object.keys(s.timers || {})) if (k.startsWith('bot:')) TL.clearTimer(s, k); }
  function botStep(s, ctx) {
    const id = ctx.timer.slice(4);
    if (!digging(s).includes(id)) return;
    Match.aiStep(s.m, id);
    const me = Match.human(s.m);
    if (me.dig && !me.dig.over) Run.refresh(me);
    // an opponent has taken the lead from you in the final round: Fast forward stops, and a note says who and how far
    if (s.x.ff && me.round === me.rounds && me.dig && !me.dig.over && me.dig.board && !me.dig.board.lead) {
      s.x.ff = false;
      const ld = me.dig.board.leader, p = ld && playerOf(s, ld.pid);
      if (ld) note(s, 0, (ld.pid === me.me ? 'You' : p.name) + ' took the lead!', [], 'Fast-forward has stopped. ' + (ld.pid === me.me ? 'You are' : p.name + ' is') + ' in the lead with ' + plural(ld.n, 'Monster') + '.');
      for (const b of digging(s)) if (b !== id) TL.setTimer(s, 'bot:' + b, humanWait(s, b, ctx.random));
    }
    if (digging(s).includes(id)) TL.setTimer(s, 'bot:' + id, pace(s, id, humanWait(s, id, ctx.random)));
  }

  // ---------------- Undo: a step of your own Dig, with the opponents going on ----------------
  // Before each step at the table the Dig is kept (its log as a length: the log only grows), so the step can be taken back:
  // one step. The die is put back as it was, so a roll comes out the same.
  const UNDO_MAX = 30;
  function keep(s, seat) { const st = runOf(s, seat).dig; const snap = Dig.save(st); snap.log = snap.log.length; return clone(snap); }          // (a copy: the step to come changes the battle's own lists)
  function kept(s, seat, snap, logLen) {
    const run = runOf(s, seat), st = run.dig; if (!st || st.log.length === logLen) return;
    const u = s.x.undo[seat] && s.x.undo[seat].tok === tokOf(run) ? s.x.undo[seat] : (s.x.undo[seat] = { tok: tokOf(run), list: [] });
    u.list.push(snap); if (u.list.length > UNDO_MAX) u.list.shift(); u.fair = true;
  }
  function undoReady(s, seat) {
    if (seat === null || seat === undefined || seat < 0) return false;
    const run = runOf(s, seat), u = s.x.undo[seat];
    return !!run && run.phase === 'dig' && !!run.dig && !run.dig.over && !!u && u.tok === tokOf(run) && u.list.length > 0 && !!u.fair;
  }
  function undoNow(s, seat) {
    const run = runOf(s, seat), u = s.x.undo[seat], snap = clone(u.list.pop());
    snap.log = run.dig.log.slice(0, snap.log); u.fair = false;
    const st = Dig.load(ALL, snap); run.dig = st;
    const n = Math.max(st.monstersDug, st.survived), mk = Board.marker(run.board, run.me, 'pledge');
    if (mk && mk.n > n) { Board.setLive(run.board, run.me, n); run.board.log = (run.board.log || []).filter(e => !(e.r === run.round && e.id === run.me && e.k === 'move' && e.n > n)); }
  }

  // ---------------- the round ----------------
  function roundBegan(s) {
    s.x.ff = false; s.x.undo = {}; s.x.finalSeen = {};
    const r0 = runOf(s, 0);
    s.x.finalWait = r0.round === r0.rounds;          // the final round is announced before anyone digs (and the opponents wait for you to read it)
    if (s.x.finalWait) for (const i of humans(s)) note(s, i, 'The final round', [], 'A race: nobody banks. Whoever is in the lead when everyone else has gone BOOM wins the round, and the leader may wait. ' + (s.mode === 'duel' ? 'Tap Ready when you are.' : 'Your opponents wait until you tap Ready.'));
    if (!finalWait(s)) startClocks(s);
    for (const i of humans(s)) notesFor(s, i);
  }
  // the round is over for everyone: a look at where everyone stands, then the next Prep (or the end)
  function roundOver(s) {
    stopClocks(s); s.x.ff = false; s.x.undo = {}; s.x.finalWait = false;
    const r0 = runOf(s, 0), round = r0.phase === 'done' ? r0.round : r0.round - 1;
    const rows = s.m.board.players.map(p => {
      const run = s.m.runs[p.id], h = run.history[run.history.length - 1] || {};
      return { seat: seatOf(s, p.id) >= 0 ? seatOf(s, p.id) : undefined, name: seatOf(s, p.id) >= 0 ? undefined : p.name, id: p.id, lines: [[h.kind === 'bank' ? 'Banked' : 'BOOM', h.kind === 'bank' ? h.survived : 0], ['Best', run.best]], total: run.best };
    });
    const w = Board.holder(s.m.board);
    TL.scoring.summary(s, { title: r0.phase === 'done' ? 'The game is over' : 'Round ' + round + ' is over', rows: rows.map(r => ({ seat: r.seat, name: r.name, lines: r.lines, total: r.total })),
      note: w ? (seatOf(s, w) >= 0 && s.mode !== 'duel' ? 'You hold the Crown.' : (playerOf(s, w).name || '') + ' holds the Crown.') : 'Nobody holds the Crown yet.' });
    // what you banked, as the old Prep showed it: Geodes + Monsters survived + the Escape Bonus = gems, and the pack they buy
    for (const i of humans(s)) {
      const pr = runOf(s, i).prep; if (!pr) continue;
      if (pr.banked) note(s, i, 'You banked ' + plural(pr.gems, 'gem'), [], pr.geodes + ' from Geodes + ' + pr.monsters + ' from Monsters + an Escape Bonus of ' + pr.escape + ' = ' + plural(pr.gems, 'gem') + ': a ' + pr.pack.name + ' Pack (draw ' + pr.pack.draw + ', keep ' + pr.pack.keep + ').');
      else if (pr.boom) note(s, i, 'BOOM', [], 'You went BOOM, so you open a ' + pr.pack.name + ' Pack (draw ' + pr.pack.draw + ', keep ' + pr.pack.keep + ').');
    }
  }

  // ---------------- setup and saving ----------------
  function setup(o) {
    const seats = o.seats || (o.players ? o.players.length : 1), seed = o.seed >>> 0;
    const s = { mode: seats >= 2 ? 'duel' : 'match', rng: (seed ^ 0x5bd1e995) >>> 0, now: 0, timers: {},
      x: { ff: false, undo: {}, notes: {}, noteN: 0, peekSeen: {}, danger: {}, finalWait: false, finalSeen: {} } };
    if (s.mode === 'duel') { const nm = o.names || []; s.m = Duel.start(ALL, { seed, rounds: RN.rounds, names: { p1: nm[0], p2: nm[1] } }); }
    else s.m = Match.start(ALL, { seed, rounds: RN.rounds, bots: A.opponents });
    return s;
  }
  const encode = s => Object.assign({}, s, { m: s.mode === 'duel' ? Duel.save(s.m) : Match.save(s.m) });
  const decode = x => Object.assign({}, x, { m: x.mode === 'duel' ? Duel.load(ALL, x.m) : Match.load(ALL, x.m) });

  // ---------------- moves ----------------
  const no = why => why;
  function prep(s, a, ctx) {
    const seat = ctx.seat, run = runOf(s, seat), pr = run.prep, id = IDS(s)[seat];
    if (!pr || run.phase !== 'prep') return no('not in Prep');
    if (s.mode === 'duel' && s.m.ready[id]) return no('you are ready: waiting for the other player');
    if (a.t === 'open') { if (pr.step !== 'pack') return no('no pack to open'); if (s.mode === 'duel' ? !Duel.openPack(s.m, id) : !Match.openPack(s.m)) return no('the pack did not open'); return; }
    if (a.t === 'pick') return Run.toggleKeep(run, Number(a.uid)) ? undefined : no('you have chosen as many as you may keep: put one back first');
    if (a.t === 'keep') return Run.confirmKeep(run) ? undefined : no('choose ' + Run.keepCount(run) + ' first');
    if (a.t === 'reveal') return Run.continueReveal(run) ? undefined : no('nothing to see');
    if (a.t === 'kit') return Run.toggleKit(run, Number(a.uid)) ? undefined : no('your Starter Kit is full: take one out first');
    // dragging a card onto a place (the original screen): it takes that place, or swaps with the card in it
    if (a.t === 'movekit') return Run.moveKit(run, Number(a.uid), Number(a.i)) ? undefined : no('that card cannot go there');
    if (a.t === 'movekeep') return Run.moveKeep(run, Number(a.uid), Number(a.i)) ? undefined : no('that card cannot go there');
    if (a.t === 'start') {
      if (pr.step !== 'kit') return no('choose your Starter Kit first');
      if (s.mode === 'duel') { if (!Duel.ready(s.m, id)) return no('not ready'); if (s.m.stage === 'dig') roundBegan(s); return; }
      if (!Match.beginRound(s.m)) return no('the round did not begin');
      tail(s, seat); roundBegan(s); return;
    }
    return no('unknown Prep step');
  }
  const UNDOABLE = ['dig', 'roll', 'face', 'all', 'trig', 'cons', 'defeat', 'act', 'choose', 'clone', 'mod', 'reroll', 'gspend'];          // (as the original screen: Grit into a roll is not a step of its own)
  const uidOf = p => { const u = String(p).split('#')[1]; return Number(u === undefined ? p : u); };          // (a chosen card comes as its piece or as its number)
  function dig(s, a, ctx) {
    const seat = ctx.seat, run = runOf(s, seat), st = run.dig;
    if (run.phase !== 'dig' || !st) return no('not digging');
    if (a.t === 'finalok') { s.x.finalSeen[seat] = true; if (!finalWait(s)) { startClocks(s); for (const i of humans(s)) notesFor(s, i); } return; }
    if (a.t === 'next') return next(s, seat);
    if (a.t === 'ff') { if (s.mode === 'duel' || !st.over || !digging(s).length) return no('nobody to hurry'); s.x.ff = true; for (const b of digging(s)) TL.setTimer(s, 'bot:' + b, A.fastMs); return; }
    if (st.over) return no('your Dig is over');
    if (finalWaitFor(s, seat)) return no('the final round: read the note first');
    const f = st.fight, snap = UNDOABLE.includes(a.t) ? keep(s, seat) : null, logLen = st.log.length;
    const find = uid => [...st.line.map(e => e.card), ...st.ongoing, ...st.cons, ...st.discard, ...(st.pending && st.pending.card ? [st.pending.card] : [])].find(c => String(c.uid) === String(uid));
    let ok = true;
    switch (a.t) {
      case 'dig': if (f && f.defeat) Dig.face(st); ok = !!st.over || Dig.dig(st); break;          // (a Dig can end with the Monster just finished: rules.mostMonsters)
      case 'bank': if (f && f.defeat) Dig.face(st); ok = !!st.over || Run.bank(run); break;
      case 'hold': Dig.hold(st); Run.checkOver(run); return next(s, seat);
      case 'roll': ok = Dig.roll(st); break;
      case 'gplus': ok = !!f && f.phase === 'before' && Dig.planGrit(st, f.plan + 1); break;
      case 'gminus': ok = !!f && f.phase === 'before' && Dig.planGrit(st, f.plan - 1); break;
      case 'gset': ok = !!f && f.phase === 'before' && Number(a.n) >= 0 && Number(a.n) <= Dig.gritLeft(st, f) && Dig.planGrit(st, Number(a.n)); break;          // (the original screen's Grit button: one more each tap, round to none after the most)
      case 'gspend': ok = !!f && Dig.spendGrit(st, 1); break;
      case 'reroll': ok = !!f && f.phase === 'after' && Dig.can(st).reroll && Dig.reroll(st); break;
      case 'face': ok = Dig.face(st); break;
      case 'all': Dig.triggerAll(st); break;
      case 'trig': { const c = find(a.uid), e = c && st.line.find(x => x.card === c); ok = !!e && !!f && f.phase === 'after' && Dig.eligible(st).includes(e) && Dig.trigger(st, e) !== false; break; }
      case 'clone': { const c = find(a.uid); ok = !!c && !!st.pending && st.pending.kind === 'clone' && Dig.chooseClone(st, c); break; }
      case 'defeat': { const c = find(a.uid); ok = !!c && Dig.useDefeat(st, c); break; }
      case 'mod': { const c = find(a.uid); ok = !!c && Dig.useMod(st, c); break; }
      case 'cons': {
        const c = find(a.uid); if (!c) { ok = false; break; }
        if (a.op === 'luck' && a.die !== undefined) ok = Dig.useConsumable(st, c, { op: 'luck', die: Number(a.die) });
        else if (a.op === 'ductTape' || a.op === 'generator') ok = Dig.useConsumable(st, c, { op: a.op, pick: a.pick === undefined || a.pick === 'grit' ? null : Number(a.pick) });
        else if (a.op === 'timeTurner' && a.pick !== undefined) ok = Dig.useConsumable(st, c, { op: a.op, pick: Number(a.pick) });
        else if (a.op === 'goodFortune' && a.pick) ok = Dig.useConsumable(st, c, { op: a.op, pick: a.pick.map(uidOf) });
        else ok = Dig.useConsumable(st, c, a.op ? { op: a.op } : {});
        break;
      }
      case 'act': {
        const c = find(a.uid); if (!c) { ok = false; break; }
        if (a.dir) ok = Dig.useAction(st, c, { dir: a.dir });
        else ok = Dig.useAction(st, c, { pick: (a.pick || []).map(uidOf) });
        break;
      }
      case 'choose': ok = !!st.pending && Dig.chooseDug(st, a.v); break;
      default: return no('unknown step');
    }
    if (ok === false) return no('that cannot be done now');
    if (snap) kept(s, seat, snap, logLen);
    tail(s, seat);
  }
  // Your Dig is over: on to the Leaderboard. Against the computer opponents the round ends for everyone (they finish their Digs at once);
  // in the two-player game it ends once both have gone on.
  function next(s, seat) {
    const run = runOf(s, seat), id = IDS(s)[seat];
    if (!(run.phase === 'dig' && run.dig && run.dig.over)) return no('your Dig is not over');
    if (s.mode === 'duel') {
      if (!Duel.proceed(s.m, id)) return no('waiting for the other player');
      if (s.m.stage !== 'dig') { Duel.afterRoll(s.m); roundOver(s); }
      return;
    }
    if (!Match.finishRound(s.m)) return no('the round could not end');
    const me = Match.human(s.m);
    if (me.prep && me.prep.step === 'escape') Match.rollEscape(s.m);          // the Escape Bonus: one roll of the die for the table
    roundOver(s);
  }
  function undo(s, a, ctx) {
    let seat = a.seat;
    if (seat === null || seat === undefined) seat = latest(s);
    if (!undoReady(s, seat)) return no('nothing to undo');
    undoNow(s, seat); tail(s, seat);
  }
  // several people at one screen: the last step taken (by whoever has the most recent step kept)
  function latest(s) { let best = null, n = -1; for (const i of humans(s)) if (undoReady(s, i)) { const st = runOf(s, i).dig; if (st.log.length > n) { n = st.log.length; best = i; } } return best; }

  // ---------------- legal moves, with where they are on the table ----------------
  function legalMoves(s, seat) {
    if (s.m.result || seat < 0) return [];
    const run = runOf(s, seat), out = [], id = IDS(s)[seat];
    const mv = (move, args, ui) => out.push({ move, args, ui });
    if (run.phase === 'prep' && run.prep) {
      const pr = run.prep;
      if (s.mode === 'duel' && s.m.ready[id]) return out;
      if (pr.step === 'pack') mv('prep', { t: 'open' }, { tap: 'booster', label: 'Open your ' + pr.pack.name + ' Pack' });
      else if (pr.step === 'keep') {
        const full = pr.picked.length >= Run.keepCount(run);
        for (const c of pr.offer) { const on = pr.picked.includes(c.uid); if (on || !full) mv('prep', { t: 'pick', uid: c.uid }, { tap: pieceOf(c), label: on ? 'Put back' : 'Keep' }); }
        if (full) mv('prep', { t: 'keep' }, { button: pr.picked.length === 1 ? 'Keep it' : 'Keep these ' + pr.picked.length });
      } else if (pr.step === 'reveal') mv('prep', { t: 'reveal' }, { button: 'Go on' });
      else if (pr.step === 'kit') {
        for (const c of run.owned) { if (c.cantStart) continue; const on = pr.kitPick.includes(c.uid); if (on || pr.kitPick.length < pr.kitMax) mv('prep', { t: 'kit', uid: c.uid }, { tap: pieceOf(c), label: on ? 'Take out of the Kit' : 'Put in the Kit' }); }
        mv('prep', { t: 'start' }, { button: (s.mode === 'duel' ? 'Ready: round ' : 'Start round ') + run.round + (pr.kitPick.length < pr.kitMax ? ' (' + plural((pr.kitMax - pr.kitPick.length) * RN.startGems, 'gem') + ' for the empty places)' : '') });
      }
      return out;
    }
    const st = run.dig; if (run.phase !== 'dig' || !st) return out;
    if (st.over) {
      if (s.mode === 'duel' && s.m.moved[id]) return out;
      if (s.mode !== 'duel' && digging(s).length && !s.x.ff) mv('dig', { t: 'ff' }, { button: 'Fast forward' });
      const last = run.round === run.rounds;
      if (s.mode !== 'duel' || Duel.bothOver(s.m)) mv('dig', { t: 'next' }, { button: last ? 'See the result' : 'To the Leaderboard' });
      return out;
    }
    if (finalWaitFor(s, seat)) { mv('dig', { t: 'finalok' }, { button: 'Ready' }); return out; }
    const c = Dig.can(st), f = st.fight, mine = 'mine';
    if (c.choose) {
      const p = st.pending;
      if (p.kind === 'clone') for (const e of st.line) mv('dig', { t: 'clone', uid: e.card.uid }, { tap: pieceOf(e.card), label: 'Put ' + p.card.name + ' under it' });
      else { mv('dig', { t: 'choose', v: 'resolve' }, { button: 'Dig it as it is' }); for (const o of p.options || []) mv('dig', { t: 'choose', v: String(o.card.uid) }, { tap: pieceOf(o.card), label: 'Use ' + o.card.name }); }
      return out;
    }
    const skip = !!(f && f.defeat && Dig.defeatReady(st).length);          // a defeated Monster with cards that react to it, not yet used: a second tap
    if (c.dig || (f && f.defeat && c.face)) mv('dig', { t: 'dig' }, { tap: mine, label: 'Dig', confirm: skip });
    if (c.bank || (f && f.defeat && c.face && !(st.board && st.board.final) && (D.rules.rulings.bankWhen === 'anytime' || st.survived >= 1) && st.pledge === null)) mv('dig', { t: 'bank' }, { button: 'Bank', confirm: true });
    if (st.board && st.board.allOut && !f) mv('dig', { t: 'hold' }, { button: 'Stand and win' });
    if (c.roll) mv('dig', { t: 'roll' }, { tap: dieOf(seat), label: 'Roll' });
    if (f && f.phase === 'before') {
      if (f.plan < Dig.gritLeft(st, f)) mv('dig', { t: 'gplus' }, { button: '+1 Grit (' + (f.plan + 1) + ')' });
      if (f.plan > 0) mv('dig', { t: 'gminus' }, { button: '−1 Grit' });
    }
    if (f && f.phase === 'after') {
      const el = Dig.eligible(st), may = Dig.mayUse(st);
      for (const e of el) mv('dig', { t: 'trig', uid: e.card.uid }, { tap: pieceOf(e.card), label: 'Use ' + e.card.name });
      for (const o of may) mv('dig', { t: 'mod', uid: o.uid }, { tap: pieceOf(o), label: o.name + ': change your power' });
      if (el.length + may.length > 1) mv('dig', { t: 'all' }, { button: 'Use all' });
      if (c.reroll) mv('dig', { t: 'reroll' }, { button: 'Extra Roll' });
      if (c.gritAfter) mv('dig', { t: 'gspend' }, { button: 'Spend ' + Dig.gritAfterCost(st) + ' Grit: +1' });
      for (const r of Dig.defeatReady(st)) mv('dig', { t: 'defeat', uid: r.card.uid }, { tap: pieceOf(r.card), label: r.card.name + ': you defeated the Monster' });
      if (c.face && !f.defeat) {
        const dmg = Dig.previewDamage(st), lethal = dmg > 0 && dmg >= st.heart;
        const more = el.length || may.length || (lethal && (c.reroll || c.gritAfter || Dig.usable(st).length));
        mv('dig', { t: 'face' }, { button: dmg ? 'Take ' + dmg + ' damage' + (lethal ? ': BOOM' : '') : 'Take no damage', confirm: !!more });
      }
    }
    for (const u of Dig.usable(st)) {
      const card = u.card, ab = u.ab, tap = pieceOf(card);
      if (ab.op === 'ductTape' || ab.op === 'generator') {
        const pool = Dig.fetchable(st, ab);
        mv('dig', { t: 'cons', uid: card.uid, op: ab.op, pick: 'grit' }, { tap, label: card.name + ': +' + ab.a + ' Grit' });
        for (const x of pool) mv('dig', { t: 'cons', uid: card.uid, op: ab.op, pick: x.uid }, { tap, label: card.name + ': take ' + x.name + ' from your discard pile' });
      } else if (ab.op === 'luck' && f && f.result >= ab.min) {
        for (let v = 1; v <= R.die; v++) mv('dig', { t: 'cons', uid: card.uid, op: 'luck', die: v }, { tap, label: card.name + ': set the die to ' + v });
      } else if (ab.op === 'timeTurner') for (const x of Dig.immediates(st)) mv('dig', { t: 'cons', uid: card.uid, op: ab.op, pick: x.uid }, { tap, label: card.name + ': ' + x.name + ' on top of your Mine' });
      else if (ab.op === 'goodFortune' && Dig.immediates(st).length > ab.a) mv('dig', { t: 'cons', uid: card.uid, op: ab.op }, { select: Dig.immediates(st).map(pieceOf), min: 1, max: ab.a, arg: 'pick', button: card.name + ': shuffle up to ' + ab.a + ' back into your Mine' });
      else mv('dig', { t: 'cons', uid: card.uid, op: ab.op }, { tap, label: 'Use ' + card.name });
    }
    for (const a of Dig.actions(st)) {
      const card = a.card, ab = a.ab, tap = pieceOf(card), res = k => (k === 'reroll' ? 'Extra Roll' : k === 'heart' ? 'Health' : 'Grit');
      if (ab.op === 'workbench') mv('dig', { t: 'act', uid: card.uid, dir: a.dir }, { tap, label: a.dir === 'g2e' ? card.name + ': ' + ab.g + ' Grit for ' + plural(ab.e, 'Extra Roll') : card.name + ': ' + plural(ab.e2, 'Extra Roll') + ' for ' + ab.g2 + ' Grit' });
      else if (ab.op === 'discardSelf') mv('dig', { t: 'act', uid: card.uid, pick: [] }, { tap, label: card.name + ': discard it for +' + ab.n + ' ' + res(ab.res), confirm: true });
      else if (ab.op === 'risk') mv('dig', { t: 'act', uid: card.uid, pick: [] }, { tap, label: card.name + ': +' + ab.n + ' to this roll, then a die says if it stays' });
      else if (ab.op === 'untapAll') mv('dig', { t: 'act', uid: card.uid, pick: [] }, { tap, label: card.name + ': stand your cards up again' });
      else {
        const pool = ab.op === 'tapFor' ? st.line.filter(e => !e.tapped).map(e => e.card) : ab.op === 'untapTwo' ? st.line.filter(e => e.tapped).map(e => e.card) : ab.op === 'scrap' ? st.ongoing : st.cons;
        const max = ab.op === 'tapFor' ? Math.max(1, Math.ceil((R.caps[ab.res] - st[ab.res]) / ab.n)) : ab.op === 'untapTwo' ? ab.n : pool.length;
        if (pool.length) mv('dig', { t: 'act', uid: card.uid }, { select: pool.map(pieceOf), min: 1, max: Math.min(max, pool.length), arg: 'pick',
          button: ab.op === 'tapFor' ? card.name + ': tap cards, +' + ab.n + ' ' + res(ab.res) + ' each' : ab.op === 'untapTwo' ? card.name + ': stand up to ' + ab.n + ' again' : ab.op === 'scrap' ? card.name + ': discard cards, +' + ab.n + ' ' + res(ab.res) + ' each' : card.name + ': discard Single-Use cards, +' + ab.n + ' Health each' });
      }
    }
    return out;
  }
  // ---------------- what each seat sees ----------------
  function viewFor(s, seat0, names) {
    const seat = seat0 < 0 ? 0 : seat0, run = runOf(s, seat), v = { zones: {}, dice: {}, attached: {}, statuses: {}, tokens: {}, tracks: {}, say: '' };
    if (s.summary) v.summary = s.summary;
    const nt = s.x.notes[seat]; if (nt) v.showing = { n: nt.n, title: nt.title, pieces: nt.pieces, result: nt.result };
    // the game as the table reads it (table.js loads it back into the rules' own objects): nothing is hidden in this game
    v.old = { mode: s.mode, m: s.mode === 'duel' ? Duel.save(s.m) : Match.save(s.m), x: { ff: !!s.x.ff, undo: Object.fromEntries(humans(s).map(i => [i, undoReady(s, i)])) } };
    v.tracks.board = boardTrack(s, names);
    v.zones.board = Z('track', []);
    v.tracks.round = { def: { min: 1, max: run.rounds, start: 1 }, at: { round: run.round }, notes: { [run.rounds]: '♛' } };
    v.zones.round = Z('track', []);
    const own = (k, kind, items, o) => { v.zones[k + '@' + seat] = Z(kind, items, Object.assign({ owner: seat }, o || {})); };
    const tbl = (k, kind, items, o) => { v.zones[k] = Z(kind, items, o); };
    if (run.phase === 'prep' && run.prep) { prepView(s, seat, run, v, own, tbl); return v; }
    if (run.phase === 'done') { v.say = resultLine(s, names); return v; }
    const st = run.dig; if (!st) return v;
    // the Monster you face, and the die
    const f = st.fight;
    if (f) {
      const mp = pieceOf(f.monster);
      tbl('fight', 'area', [mp]);
      const dmg = Dig.previewDamage(st), bits = [{ name: (f.defeat ? 'Defeated' : 'Damage ' + dmg) }];
      if (f.markers) bits.push({ name: '−' + f.markers + ' on it' });
      if (f.halve) bits.push({ name: 'Half' });
      if (f.noDamage) bits.push({ name: 'No damage' });
      v.statuses[mp] = bits;
    } else if (st.pending && st.pending.kind === 'dug') tbl('fight', 'area', [pieceOf(st.pending.card)]);
    const dv = f ? (f.phase === 'after' ? f.die || f.lastDie || 1 : f.lastDie || 1) : 1;
    v.dice[dieOf(seat)] = { sides: R.die, value: dv };
    tbl('roll', 'tray', [dieOf(seat)]);
    // your Mine: face down, the cards you know face up on top (dug first)
    const known = st.mine.slice(0, st.known), next = { id: 'BONUS', damageNow: Math.min(R.beyond.maxDamage, R.beyond.firstDamage + st.beyond) };
    tbl('mine', 'pile', st.mine.length ? [...st.mine.slice(st.known).map(() => BACK), ...known.slice().reverse().map(pieceOf)] : [pieceOf(next)], { label: st.mine.length ? 'Mine · ' + st.mine.length : 'Mine: empty, the Gauntlet' });
    tbl('discard', 'pile', st.discard.map(pieceOf), { label: 'Discard · ' + st.discard.length });
    tbl('survived', 'pile', st.monsterPile.map(pieceOf), { label: 'Survived · ' + st.survived });
    // your cards in play: the Power cards in a row by number, the rest, and your Single-Use cards
    const line = st.line.slice().sort((a, b) => a.at - b.at || st.line.indexOf(a) - st.line.indexOf(b));
    own('line', 'row', line.map(e => pieceOf(e.card)));
    for (const e of line) {
      const p = pieceOf(e.card), b = [];
      if (e.at !== e.base) b.push({ name: 'at ' + e.at });
      if (e.tapped) b.push({ name: 'Used' });
      if (e.cloned) b.push({ name: '×2' });
      if (b.length) v.statuses[p] = b;
      if ((st.under[e.card.uid] || []).length) v.attached[p] = st.under[e.card.uid].map(pieceOf);
    }
    own('gear', 'row', st.ongoing.map(pieceOf));
    own('cons', 'row', st.cons.map(pieceOf));
    for (const [k, name] of [['heart', 'Health'], ['reroll', 'Extra Rolls'], ['grit', 'Grit']]) {
      v.tracks[k] = { def: { min: 0, max: R.caps[k], start: R.start[k] }, at: { [seat]: st[k] } };
      own(k, 'track', [], { label: name });
    }
    v.tokens[seat] = { gems: st.geodeGems + st.monsterGems, survived: st.survived };
    if (f && f.phase === 'before' && f.plan) v.tokens[seat].plan = f.plan;
    v.say = digLine(s, seat, run, st, names);
    return v;
  }
  function prepView(s, seat, run, v, own, tbl) {
    const pr = run.prep;
    tbl('booster', 'pile', s.m.deck.map(() => BACK), { label: 'Booster Deck · ' + s.m.deck.length });
    if (pr.step === 'keep' || pr.step === 'reveal') {
      own('offer', 'row', pr.offer.filter(c => !pr.picked.includes(c.uid)).map(pieceOf), { label: 'Your ' + pr.pack.name + ' Pack' });
      const kept = pr.picked.map(u => pr.offer.find(c => c.uid === u)).filter(Boolean).concat(pr.step === 'reveal' ? pr.extra : []);
      own('keep', 'row', kept.map(pieceOf), { label: 'Keep ' + Run.keepCount(run) });
      for (const c of pr.extra) v.statuses[pieceOf(c)] = [{ name: 'Extra card' }];
    }
    if (pr.step === 'kit') {
      own('kit', 'row', pr.kitPick.map(u => run.owned.find(c => c.uid === u)).filter(Boolean).map(pieceOf), { label: 'Starter Kit · ' + pr.kitPick.length + ' of ' + pr.kitMax });
      own('owned', 'hand', run.owned.filter(c => !pr.kitPick.includes(c.uid)).map(pieceOf));
      for (const c of run.owned) { const b = []; if (c.cantStart) b.push({ name: "Can't start" }); if (pr.gained.includes(c.uid)) b.push({ name: 'New' }); if (b.length) v.statuses[pieceOf(c)] = b; }
    }
    v.say = prepLine(s, seat, run);
  }
  // the Leaderboard: everyone's best Dig (a solid marker) and where they are in this Dig (a ring), best spot first under each number; the Crown tracker's number marked
  function boardTrack(s, names) {
    const b = s.m.board, at = {}, legend = [];
    let hi = RN.boardNumbers;
    const spots = Object.keys(b.spots).map(Number).sort((x, y) => x - y);
    for (const n of spots) for (const sp of b.spots[n]) if (sp) { const k = keyOf(s, sp.pid) + (sp.kind === 'best' ? '' : ':ring'); at[k] = n; hi = Math.max(hi, n + 1); }
    for (const p of b.players) {
      const run = s.m.runs[p.id], st = run.dig, k = keyOf(s, p.id);
      let state = '';
      if (run.phase === 'dig' && st) state = !st.over ? (st.fight ? 'fighting' : 'digging') : st.over.kind === 'bank' ? 'banked ' + st.survived : 'BOOM';
      else if (run.phase === 'prep') state = 'in Prep';
      legend.push({ who: String(k), name: nameOf(s, p.id, names) + (Board.holder(b) === p.id ? ' ♛' : ''), note: state });
    }
    return { def: { min: 0, max: hi, start: Board.tracker(b) }, at, notes: { [Board.tracker(b)]: '♛' }, legend };
  }
  function prepLine(s, seat, run) {
    const pr = run.prep, pk = pr.pack;
    if (s.mode === 'duel' && s.m.ready[IDS(s)[seat]]) return 'Ready. Waiting for ' + nameOf(s, Duel.other(IDS(s)[seat])) + '…';
    const tally = pr.banked ? plural(pr.gems, 'gem') + ': ' : pr.boom ? 'BOOM: ' : '';
    if (pr.step === 'pack') return tally + (tally ? 'tap' : 'Tap') + ' the Booster Deck for your ' + pk.name + ' Pack (draw ' + pk.draw + ', keep ' + pk.keep + ')';
    if (pr.step === 'keep') { const k = Run.keepCount(run); return pr.picked.length < k ? 'Tap ' + (k === 1 ? 'the card' : plural(k - pr.picked.length, 'more card')) + ' to keep. The rest go to the Trash' : 'Keep ' + (k === 1 ? 'it' : 'these') + '? Tap a kept card to put it back'; }
    if (pr.step === 'reveal') return 'Your Mystery Box keeps one more: ' + pr.extra.map(c => c.name).join(', ');
    if (pr.step === 'kit') return 'Round ' + run.round + (run.round === run.rounds ? ' (the last)' : '') + ': tap up to ' + plural(pr.kitMax, 'card') + ' for your Starter Kit';
    return '';
  }
  function digLine(s, seat, run, st, names) {
    if (st.over) {
      const me = st.over.kind === 'bank' ? (st.over.held ? 'You stand and win the round with ' + plural(st.survived, 'Monster') + '.' : st.over.capped ? plural(st.survived, 'Monster') + ' is as far as a Dig goes.' : st.over.looped ? 'Your Mine only goes round in a loop, so your Dig ends with ' + plural(st.survived, 'Monster') + '.' : 'Banked: ' + plural(st.over.total, 'gem') + ', ' + plural(st.survived, 'Monster') + ' survived.') : 'BOOM! This Dig earns you nothing.';
      if (s.mode === 'duel' && !Duel.bothOver(s.m)) return me + ' Waiting for ' + nameOf(s, Duel.other(IDS(s)[seat]), names) + '…';
      return me + (digging(s).length ? ' The others are still digging.' : '');
    }
    if (finalWaitFor(s, seat)) return 'The final round is a race: nobody banks';
    const f = st.fight, p = st.pending;
    if (p) return p.kind === 'clone' ? 'Tap a Power card for ' + p.card.name + ': it triggers twice' : 'You dug ' + p.card.name + ': use a card on it, or dig it as it is';
    if (f) {
      const dmg = Dig.previewDamage(st);
      if (f.phase === 'before') return f.monster.name + ': ' + f.damage + ' damage. ' + (f.risk ? f.risk.name + ' rolled ' + f.risk.die + ': it ' + (f.risk.gone ? 'is discarded. ' : 'stays. ') : '') + (f.pre && f.pre.plus ? '+' + f.pre.plus + ' from cards. ' : '') + (f.plan ? '+' + f.plan + ' Grit in the roll. Tap the die' : st.grit ? 'Add Grit, or tap the die to roll' : 'Tap the die to roll');
      const parts = (f.parts || []).map(x => (x.set ? '= ' : '+') + x.v).join(' ').replace(/^\+/, '');
      if (f.defeat) return 'Defeated! ' + (Dig.defeatReady(st).length ? 'Tap the cards that react to it, then dig on' : 'Dig on, or bank');
      return 'Power ' + f.result + (parts && f.parts.length > 1 ? ' (' + parts + ')' : '') + ': ' + (Dig.eligible(st).length ? 'tap the cards it reaches, then ' : '') + (dmg ? 'take ' + dmg + ' damage' : 'no damage');
    }
    if (st.board && st.board.allOut) return 'Everyone else went BOOM: stand and win, or dig on';
    if (st.board && st.board.final) return st.board.lead ? 'You are in the lead: wait, or dig on' : 'Dig on to take the lead';
    return 'Tap your Mine to dig' + (Dig.can(st).bank ? ', or Bank ' + plural(st.geodeGems + st.monsterGems, 'gem') : '');
  }
  function resultLine(s, names) {
    const w = Board.holder(s.m.board);
    if (!w) return 'Nobody took the Crown.';
    return (seatOf(s, w) >= 0 && s.mode !== 'duel' ? 'You hold' : nameOf(s, w, names) + ' holds') + ' the Crown with ' + plural(Board.marker(s.m.board, w, 'best').n, 'Monster') + '.';
  }
  function result(s) {
    if (!s.m.result) return null;
    const w = s.m.result.winner, k = w ? seatOf(s, w) : -1;
    return { winners: k >= 0 ? [k] : [], winner: w, text: resultLine(s) };
  }
  function resultText(s, names) {
    const w = s.m.result && s.m.result.winner, k = w ? seatOf(s, w) : -1;
    const lines = s.m.board.players.map(p => nameOf(s, p.id, names) + ': best Dig ' + plural(s.m.runs[p.id].best, 'Monster'));
    if (!w) return { title: 'Nobody took the Crown', lines };
    return { title: k >= 0 ? (s.mode === 'duel' ? nameOf(s, w, names) + ' takes the Crown!' : 'You take the Crown!') : nameOf(s, w, names) + ' takes the Crown', lines };
  }

  // ---------------- a save from earlier in December 2026 (the original game's screen, its own save) ----------------
  function fromOld(text) {
    const d = JSON.parse(text);
    if (!d || d.v !== 2 || !d.match) throw new Error('not a Dig Dig BOOM! game');
    const m = Match.load(ALL, d.match);
    const s = { mode: 'match', rng: ((d.match.seed || 1) ^ 0x5bd1e995) >>> 0, now: 0, timers: {}, x: { ff: false, undo: {}, notes: {}, noteN: 0, peekSeen: {}, danger: {}, finalWait: false, finalSeen: { 0: true } }, m };
    const me = Match.human(m);
    if (me.dig && me.dig.peek) s.x.peekSeen[0] = me.dig.peek.n;
    if (me.phase === 'dig' && me.dig && !m.result) startClocks(s);
    return { state: s, players: [{ kind: 'human', name: 'You' }] };
  }

  const TIPS = Object.fromEntries(D.tips.map(t => [t.id, t.title + ': ' + t.body.replace(/\[\[([\w.]+)\]\]/g, (m0, k) => { let o = D; for (const p of k.split('.')) o = o == null ? o : o[p]; return o == null ? m0 : o; })]));
  function tipsFor(s, mv, seat) {
    const run = runOf(s, seat), out = [];
    if (run.phase === 'prep' && run.prep && run.prep.step === 'keep') out.push('pack');
    const st = run.dig;
    if (run.phase === 'dig' && st) {
      if (st.over) out.push(st.over.kind === 'bank' ? 'bank' : 'boom');
      else if (st.fight) { out.push('monster'); if (st.fight.phase === 'after' && Dig.eligible(st).length) out.push('lit'); if (st.grit) out.push('grit'); if (st.reroll) out.push('extra'); }
      else out.push('dig');
    }
    if (s.summary && mv.args && mv.args.t === 'next') out.push('board');
    return out.filter(id => TIPS[id]);
  }

  return TL.defineGame({
    id: 'dig-dig-boom', version: 2,
    title: D.title, tagline: 'Push your luck in your Mine, survive the Monsters, take the Crown.',
    credits: 'A game by Patrick Blim-Hockberger',
    seats: { min: 1, max: 2, colours: COLOURS },
    bots: false,                      // the computer opponents are the game's own (you against all three at once)
    defaultSeats: 1,
    faceToFace: 'always',             // two people on one iPad: each at their own end (as the original two-player game)
    hidden: false,
    realtime: true,                   // the opponents dig on their own clocks
    components: P.components, faces: P.faces, layout: P.layout,
    theme: 'felt',
    // its own layout on the engine's table (table.js), with Undo and the engine's menu in its own Pause menu
    ...AI.Rivals.game,
    table: typeof DigDigBoomTable === 'undefined' ? undefined : DigDigBoomTable, undoRow: false, reload: 'table',
    tokens: { gems: { label: 'Gems', colour: '#7fd1ff' }, survived: { label: 'Survived', colour: '#ff8a5c' }, plan: { label: 'Grit in the roll', colour: '#ffb02e' } },
    help: [
      'Dig: tap your Mine to flip its top card. Gems go in your Bank.',
      'Face the Monster: tap the die. Your roll plus bonuses is your power. Every upright Power card (green) with that number or less lights up: tap the ones you want, and each lies down until the fight is over. Then take the damage (less the damage tokens on the Monster). Survive, and take its Loot.',
      'Grit: before a roll, each Grit you put in is +1. After a roll, Grit can still buy +1. An Extra Roll rolls again (the new roll counts).',
      'Bank or push on: Bank between any two cards to keep your gems and end your Dig. Health at 0 is BOOM: you lose what you were carrying.',
      'After each round, gems buy a Booster Pack: the more you banked, the more cards you see and keep. Then choose your Starter Kit, the cards on top of your Mine next round.',
      'The Leaderboard: whoever survives the most Monsters in a single Dig holds the Crown. The final round is a race: nobody banks, and whoever is in the lead when everyone else has gone BOOM wins.',
    ].join('\n\n'),
    tips: TIPS, tipsFor,
    setup, encode, decode,
    active: s => (s.m.result ? [] : humans(s)),
    isOver: s => !!s.m.result,
    result, resultText,
    undoStops: () => true,              // (Undo is the game's own: undo, below)
    viewFor: (s, seat) => viewFor(s, seat),
    banner: v => v.say,
    legalMoves,
    moves: {
      prep: { run: (s, a, ctx) => prep(s, a, ctx), anytime: false },
      dig: { run: (s, a, ctx) => dig(s, a, ctx), anytime: false },
      undo: { run: (s, a, ctx) => undo(s, a, ctx), anytime: true },
    },
    timers: { bot: { onExpire: (s, ctx) => botStep(s, ctx) } },
    undo: {
      move: (s, seat) => { const who = seat === null || seat === undefined ? latest(s) : seat; return undoReady(s, who) ? { move: 'undo', args: { seat: who } } : null; },
      why: (s, seat) => { const who = seat === null || seat === undefined ? 0 : seat, run = runOf(s, who) || {}; if (run.phase !== 'dig' || !run.dig || run.dig.over) return 'Undo works while you dig.'; const u = s.x.undo[who]; return !u || u.tok !== tokOf(run) || !u.list.length ? 'Nothing to undo yet.' : 'Undo takes back one step at a time.'; },
    },
    importSave: { key: 'solo.save.v1', convert: fromOld },          // (the save of the page this game had earlier in December 2026: tl2-dig-dig-boom-solo.save.v1)
    // the game log: what your step did, card by card, in the Dig's own words
    logText(mv, seat, names, before, after) {
      const a = (runOf(before, seat) || {}).dig, b = (runOf(after, seat) || {}).dig;
      if (!b || !a || a.seed !== b.seed || b.log.length <= a.log.length) return null;
      return (names[seat] || 'You') + ': ' + b.log.slice(a.log.length).map(e => words(e.text)).join('. ');
    },
    // dirt, rock and tools
    soundBook: ({ noise, wood, stone, metal, glass, at }) => ({
      dig: { level: 1.19, v: [noise(.09, .8, { bp: [2300, 900], q: .8, a: .012 })].concat(at(.03, metal(1650, .05, .1)), at(.1, [noise(.13, .5, { bp: [700, 380], q: .8, a: .03 }), noise(.03, .3, { bp: 1900, q: 1.2, at: .05 }), noise(.02, .25, { bp: 1400, q: 1.2, at: .1 })])), cents: 160, db: 1.5 },
      // a Monster comes up out of the rock: lower for a stronger one
      monster: { level: 0.86, v: stone(300, .3, .5).concat([{ w: 'sine', f: [150, 58], d: .38, g: .8, a: .003 }, noise(.08, .9, { bp: 650, q: .7 }), noise(.4, .3, { bp: [1500, 500], q: .8, a: .04 })]), cents: 40, db: 1, room: 'cue' },
      gem: { level: 0.62, v: glass(1180, .4, .34).concat(noise(.005, .4, { hp: 3500 })), cents: 40, db: 1 },
      // gems into a tin bucket
      bank: { level: 0.69, v: [0, .07, .12, .2, .25, .33, .38].flatMap((t, i) => at(t, glass(1350 + (i * 3 % 5) * 230, .14, .2).concat(metal(760 + (i % 3) * 90, .12, .12)))).concat(at(.44, metal(420, .35, .24)), at(.44, [noise(.03, .6, { bp: 1200, q: .8 })])), cents: 40, db: 1, room: 'cue' },
      boom: { level: 0.9, v: [noise(.05, 1, { lp: 7000 }), noise(1.3, 1, { lp: [3200, 200], a: .003 }), noise(.8, .6, { bp: [1100, 300], q: .7, a: .008 }), { w: 'sine', f: [140, 32], d: 1.1, g: .9, a: .003 }, { w: 'triangle', f: [340, 70], d: .4, g: .5, a: .002, lp: 1400 }]
        .concat([.5, .62, .7, .84, .95, 1.1, 1.3, 1.45].flatMap((t, i) => at(t, stone(380 + (i * 3 % 5) * 150, .05, .24 - i * .02).concat(noise(.02, .24 - i * .02, { bp: 1300, q: .9 }))))), room: 'moment' },
      pack: { level: 0.73, v: [noise(.3, .55, { bp: [2300, 5400], q: .8, a: .06 }), noise(.05, .5, { hp: 3000, at: .27 }), noise(.12, .25, { bp: 1200, q: .8, at: .28 })], cents: 120, db: 1 },
      hurt: { level: 1.44, v: [{ w: 'sine', f: [210, 90], d: .18, g: .35, a: .002 }, noise(.06, 1.2, { bp: 1050, q: .7 }), { w: 'triangle', f: [620, 340], d: .18, g: .4, a: .005 }], cents: 60, db: 1, room: 'cue' },
    }),
    soundFor(before, after, mv, seat) {
      const a = mv.args || {}, run = runOf(before, seat) || {}, st = (runOf(after, seat) || {}).dig, was = run.dig;
      if (mv.move === 'prep') return { open: 'pack', pick: 'draw', keep: 'place', kit: 'place', movekit: 'place', movekeep: 'place', reveal: 'flip', start: 'shuffle' }[a.t] || null;
      if (mv.move !== 'dig' || !st || !was) return null; const out = [], boomed = st.over && st.over.kind === 'boom' && !was.over;
      if (a.t === 'dig') { out.push('dig'); if (st.fight && st.monstersDug > was.monstersDug) out.push({ name: 'monster', rate: Math.max(.7, 1.12 - .035 * (st.fight.damage || 0)), after: 230 }); if (st.geodeGems > was.geodeGems) out.push({ name: 'gem', after: 190 }); }
      else if (a.t === 'bank' || a.t === 'hold') out.push('bank');
      else if (a.t === 'face') { if (!boomed) out.push(st.heart < was.heart ? 'hurt' : 'good'); }
      else if (['trig', 'all', 'cons', 'act', 'clone', 'mod', 'choose', 'defeat'].includes(a.t)) out.push('flip');
      if (boomed) out.push({ name: 'boom', after: a.t === 'dig' ? 200 : 0 }); return out.length ? out : null;          // (a die is heard as it rolls)
    },
    fxFor(before, after, mv, seat) {
      const st = (runOf(after, seat) || {}).dig;
      if (st && st.over && st.over.kind === 'boom' && !((runOf(before, seat) || {}).dig || {}).over) return ['shake'];
      return null;
    },
  });
})();
if (typeof window !== 'undefined') window.DigDigBoomGame = DigDigBoomGame;

;
