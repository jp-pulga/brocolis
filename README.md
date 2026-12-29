# <img src="brocolator.svg" width="28" alt=""> Brocolator

[简体中文](README.zh.md) · [हिन्दी](README.hi.md) · [Español](README.es.md) · [العربية](README.ar.md) · [Français](README.fr.md) · [বাংলা](README.bn.md) · [Português](README.pt.md) · [Bahasa Indonesia](README.id.md) · [اردو](README.ur.md)

Defend the garden as Brocolator, a broccoli warrior. Your weapons fire automatically. Dodge pests, collect seeds for XP and currency, and customize your hero between waves.

## How to play

Open `index.html` in a browser. No installation is required.

English is the default. Choose one of ten languages from the menu. Your browser saves the choice under `brocolator-idioma`. Pick a hero and a location. **Random** avoids repeating the previous map. You can also choose Garden, Clearing, Frost, Autumn or Moonlit Grove. The choice applies to replays until you reopen the location screen, which defaults to Random.

- **Move** with WASD or the arrow keys. **Esc** pauses and **M** toggles sound.
- **Volume** settings for music and effects are saved separately. Adjust them on the pause screen or under **Sound** on the main menu.
- **Touch controls** work in portrait and landscape. Drag anywhere in the arena to move. Your first touch sets the joystick center. Use the top buttons for sound and pause.
- Survive 15 waves. The **Caterpillar Queen** becomes enraged if the timer runs out while she is alive in the final wave.
- After winning, you can **continue in endless mode**. Each victory unlocks the next **Danger** level.
- At the end of each wave, all remaining seeds and tomatoes fly to Brocolator.
- Between waves, choose one upgrade per level gained and shop at the **Garden Market**.

## Expedition

Pick a hero, a Danger level and a location, then choose **Expedition**. **Play** still starts the wave campaign. Both modes share classes, achievements, records and Danger unlocks.

- Descend five floors of 10 m each. The chosen location is the first floor and the one that counts for location achievements. The other four are shuffled without repeats.
- Walk through open doors with WASD, the arrow keys or the joystick, or click or tap a door. The minimap shows only visited rooms and highlights the current one.
- Each combat room holds a fixed group of pests, with no timer and no reinforcements. Clear both branches from the Entry to unlock the boss.
- In the Shop, approach **Tico** and press **E**, or click or tap him, to trade. Offers refresh after each fight.
- Seeds and Harvesting give currency only. There is no XP or leveling up.
- The Treasure room holds one free item. Each defeated boss grants a legendary item without penalties.
- After the boss, step into the central trapdoor to go down. At 50 m, defeat the Queen (two on Danger 5) and her escort to win. Endless mode is exclusive to the wave campaign.

## Waves

The campaign lasts 15 waves. Pest health and damage scale each wave according to `PRAGAS` in `src/jogo.js`. The market previews the next wave. Encounters are rolled at the start of the run and stay the same when you reroll offers.

| Danger | Extra health and damage | Changes from this level onward |
| --- | --- | --- |
| 0 | 0% | Aphid, Caterpillar, Slug, Beetle, Wasp and one Queen on wave 15 |
| 1 | 0% | Nurse Ladybug on wave 7 and Cocoon on wave 12 |
| 2 | 0% | Elite or horde on wave 9 |
| 3 | 12% | Moth on wave 10 |
| 4 | 26% | Ladybug on wave 3, Cocoon on 5 and Moth on 7. Encounters on waves 7, 10 and 13 |
| 5 | 40% | Two Queens on wave 15 |

The Ladybug heals one injured regular pest at a time. A dying Cocoon releases two aphids within the global limit. Moths boost nearby regular pests’ speed by 30%. Overlapping auras do not stack.

- **Horde** brings three aphid attacks in random order without repeats. Surround leaves one wide exit, Pincer leaves two opposite exits and Three fronts leaves three passages.
- **Elite** enemies enter phase two at 60% health or after 25 seconds, whichever comes first. The Giant Slug switches from summoning slugs to leaving slime pools, the Armored Beetle fires two bursts and the Jumping Cricket leaps twice. Surviving is enough to advance. Killing the elite guarantees a legendary item without penalties at the end of the wave.
- **Harvesting** increases through upgrades and the Fertilizer Bag. Each point awards one seed and one XP after each wave. During the campaign, Harvesting then grows by 5%, rounding the gain up.
- **Endless mode** increases regular pest health by 18% per wave. The Queen returns every five waves with 1,560 more base HP each time. Hordes and elites require Danger 2 or higher. Harvesting still pays out but stops growing automatically.

## Garden Market

Between waves, the market displays four offers at the top (three for the Peddler), your inventory below, stats and sets on the right and the next wave button in the corner. Select an equipped weapon to merge or sell it, or an item to see its effects.

- **Lock** keeps an offer through rerolls and into the next market.
- **Merge** combines two identical weapons of the same level into one of the next level (up to IV), freeing a slot. When all slots are full, buying a matching copy merges it immediately.
- **Sell** returns 35% of the base price. The Peddler gets the purchase price back. You must keep your last weapon.
- **Rarity** (Common, Uncommon, Rare, Legendary) affects items, level upgrades and weapon levels I–IV. Later waves and higher Luck improve the odds (`chancesRaridade`). Rarity scales stat items’ effects and prices.
- Spend seeds to **reroll upgrades** when leveling up.

## Content

- **Weapons (up to 6)** include Pea Shooter, Carrot Spear, Hot Pepper (piercing), Popcorn Maker (spread), Garlic Breath (aura), Explosive Pumpkin (area) and three melee weapons that hit every pest in a forward arc. These are Hoe, Harvest Scythe (wide arc) and Turnip Club (knockback). Melee weapons use half the Range bonus.
- **Pests** include Aphid, Caterpillar, Slug (tank), Beetle (ranged), Wasp (charge) and the Caterpillar Queen.
- **Stat items** include 14 items at any rarity, such as Fertilizer, Watering Can, Sunbeam, Scarecrow, Vampire Worm and Toolbox.
- **Structures** are seven items that deploy automatically each wave. See the table below.
- **Unique items** have ten distinct effects. You can have one of each per run.

| Unique item | Rarity | Effect |
| --- | --- | --- |
| Tomato Plant | Uncommon | Tomatoes drop three times as often and heal twice as much |
| Four-Leaf Clover | Uncommon | +5 Luck and one free reroll per market |
| Yeast | Uncommon | 35% larger explosions |
| Compost Bin | Uncommon | Earn 10% of saved seeds after each wave (up to 15) |
| Thick Bark | Rare | Ignore the first hit of each wave |
| Market Coupon | Rare | 12% off all market prices |
| Crown of Thorns | Rare | Deal 10 contact damage, scaling with Damage % |
| Cactus Needle | Rare | Projectiles pierce one more pest |
| Hot Sauce | Legendary | Critical hits deal triple damage instead of double |
| Worm Farm | Legendary | Gain 3% damage per cleared wave |

## Structures

Each purchased structure appears around the center of the arena at the start of every wave. You can own multiple copies. Rarity scales damage, healing or frequency and price. **Engineering %** (Toolbox, Garden Almanac, upgrades and Inventor) boosts structure damage. Damage %, critical hits and life steal do not apply. Cactus Needle and Yeast affect structure projectiles and explosions.

| Structure | Effect at Common rarity |
| --- | --- |
| Sunflower Turret | Fires seeds at the nearest pest for 4 damage |
| Pepper Turret | Fires peppers through 3 pests for 5 damage |
| Pumpkin Mortar | Launches exploding pumpkins for 10 area damage |
| Buried Potato | Plants a mine near Brocolator every 7 seconds (up to 5), dealing 14 area damage |
| Guard Bee | Chases and stings pests for 4 damage |
| Mint Plant | Heals 1 HP every 3 seconds while nearby |
| Tomato Patch | Grows a tomato every 16 seconds |

## Progress

The browser saves achievements, class records, unlocked Danger levels and your last class in `localStorage` under `brocolator-progresso`. Open **Achievements** to view or reset progress. Rewards are defined in `CONQUISTAS`.

| Achievement | Challenge | Unlocks |
| --- | --- | --- |
| Calloused Hands | Reach wave 10. | Weeder |
| Garden Saved | Defeat the Caterpillar Queen. | Vendor |
| Big Game | Defeat an elite. | Turnip Club + Gunner |
| Exterminator | Defeat 500 pests across runs. | Harvest Scythe + Composter |
| Nest Egg | Save up 150 seeds. | Compost Bin + Stockpiler |
| Full Arsenal | Equip 6 weapons at once. | Cactus Needle + Chili Farmer |
| Matching Set | Equip 4 weapons of the same class. | Yeast + Brancher |
| Risk Taker | Win on Danger 1 or higher. | Hot Sauce + Cactus |
| Thick Skin | Win on Danger 3 or higher. | Crown of Thorns |
| No Bedtime | Reach wave 20 in endless mode. | Worm Farm |
| Graft | Merge two weapons. | Grafter |
| Stamina | Reach wave 5. | Runner |
| Pollen | Reach wave 8 as the Inventor. | Pollinator |
| Single Crop | Win as the Sower. | Monoculturist |
| Lookout | Win as the Guardian. | Scarecrow |
| Swarm | Win as the Inventor. | Beekeeper |
| Good Deals | Win as the Vendor. | Peddler |
| Cold Front | Win in Frost. | Dewkeeper |
| Thunderstorm | Win in the Clearing. | Lightning Rod |
| Full Moon | Win in the Moonlit Grove. | Night Owl |

## Classes

Pick one of 24 classes for the entire run, including endless mode. Filter by Attack, Survival, Economy or Engineering. New profiles start with Gardener, Reaper, Sower, Guardian, Gatherer and Inventor. Select a lock to see its challenge. Previously selected classes and classes with records remain available. Older saves with multiple classes use the first valid unlocked class. Old records remain visible. The default is Gardener.

| Class | Ability | Limitation | Starting weapon |
| --- | --- | --- | --- |
| Gardener | Heal 2 HP per 20 seeds collected | −10% damage | Pea Shooter |
| Reaper | Every fifth hit is critical | −4 max HP | Harvest Scythe |
| Sower | Every fourth shot fires twice | −40 range | Popcorn Maker |
| Guardian | Block one hit every 12s | −15% speed | Garlic Breath |
| Gatherer | Collect from afar and gain 1 max HP per 40 seeds collected | −15% attack speed | Seed Magnet |
| Chili Farmer | Critical hits ignite nearby pests | −3 max HP | Hot Pepper |
| Gunner | 35% larger explosion radius | −20% attack speed | Explosive Pumpkin |
| Inventor | Start with a Sunflower and gain 5 engineering per structure | −25% weapon damage | Copper Coil |
| Weeder | Heal 1 HP when hitting 3 pests in one strike | Melee weapons only | Hoe |
| Vendor | First purchase at each shop is half price | −15% damage | Pea Shooter |
| Grafter | Merging weapons grants +3% permanent damage | Only 4 weapon slots | Carrot Spear |
| Monoculturist | Starting weapon levels up on waves 4, 8 and 12. +120% attack speed | Starting weapon only | Turnip Club |
| Brancher | Up to nine weapons. Start with two | −4% damage per equipped weapon | Pea Shooter |
| Pollinator | Hits mark a nearby pest to take half damage | −20% direct damage | Banana Boomerang |
| Scarecrow | Stand still for 1s to gain 6 armor and double aura radius | −25% damage while moving | Garlic Breath |
| Runner | Fire a circular burst every 5s of running | Stopping resets charge | Carrot Spear |
| Beekeeper | Each structure spawns a bee that chases pests | Only 3 weapon slots | Beehive |
| Composter | Gain 3 extra seeds per 10 poisoned pests | Items cost 15% more | Poison Mushroom |
| Stockpiler | +5% damage per 20 saved seeds, up to +50% | −20% base damage | Popcorn Maker |
| Dewkeeper | Freeze nearby pests when hurt, once every 5s | −20% attack speed | Frost Mint |
| Cactus | Start with 4 armor. When hit, deal area damage equal to three times your armor | No passive regeneration | Cactus Spines |
| Peddler | First reroll is free. Resell weapons at full purchase price | Only 3 offers at a time | Banana Boomerang |
| Lightning Rod | Lightning jumps to one extra pest per structure, up to 4 extra | −35% non-electric damage | Copper Coil |
| Night Owl | Below half HP, double attack speed and gain 8% life steal | Healing capped at 60% of max HP | Harvest Scythe |

Seed Magnet is a Pea Shooter variant and can merge with it. The Gatherer keeps the pickup bonus after selling the magnet. The Scythe and Club can be starting weapons even before their achievements unlock them for purchase.

## Weapons and sets

There are 36 weapons and seven sets. Most classes have six slots. If an equipped weapon can merge, each weapon roll has a 30% chance to prioritize a copy of the same level. Weapons count toward every set listed at the market. Bonuses start at two weapons and cap at six. Leveling up a weapon increases its damage without increasing the set count.

| Set | Weapons | Bonus with 2 / 3 / 4 / 5 / 6 |
| --- | --- | --- |
| Engineering | Beehive, Copper Coil, Mechanical Worm, Carnivorous Plant, Explosive Potato | +10 / 20 / 30 / 40 / 50 Engineering % |
| Grain | Olive Slingshot, Lentil Machine Gun, Watermelon Cannon, Solar Sunflower, Golden Clover, Orbital Flower, Harvest Scythe, Pea Shooter, Popcorn Maker | +6 / 12 / 18 / 24 / 30 Attack speed % |
| Root | Wooden Axe, Coconut Hammer, Thorn Gloves, Toxic Onion, Cactus Spines, Hoe, Carrot Spear, Garlic Breath | +1 / 2 / 3 / 4 / 5 Armor |
| Spice | Poison Mushroom, Frost Mint, Ghost Pepper, Electric Lemon, Toxic Onion, Vampire Garlic, Hot Pepper, Garlic Breath | +5 / 10 / 15 / 20 / 25 Damage % |
| Piercing | Garden Fork, Banana Boomerang, Asparagus Bow, Mechanical Worm, Carrot Spear, Hot Pepper | +20 / 40 / 60 / 80 / 100 Range |
| Blast | Coconut Hammer, Watermelon Cannon, Tomato Launcher, Explosive Potato, Turnip Club, Popcorn Maker, Explosive Pumpkin | +4 / 8 / 12 / 16 / 20 Critical chance % |
| Blade | Wooden Axe, Garden Fork, Vine Whip, Pruning Shears, Carnivorous Plant, Orbital Flower, Hoe, Harvest Scythe, Turnip Club | +1 / 2 / 3 / 4 / 5 Life steal % |

## Debugging

Open `index.html?debug` to enable the debug tools. They are disabled without `?debug`.

- **F3** toggles the status panel with FPS, frame time, run details, enemy spawns and limits, entities, weapon cooldowns, class powers and recent events.
- **F4** toggles overlays for hitboxes, weapon ranges, auras, enemy health and names, and scheduled spawns. Each has its own checkbox.
- **P** freezes the simulation, **N** advances one frame and **V** cycles through 1×, 2× and 0.5× speed.

The browser stores these settings under `brocolator-debug`. See `src/debug.js`.

## Code

The game uses Canvas 2D and needs no dependencies or build step.

- `src/idioma.js` handles language preferences, HTML labels and the game's `trad` function. Additional translations live in `src/traducoes.js`.
- `src/jogo.js` implements game rules, waves, the market and rendering. The game draws the world at sprite resolution and scales it by an integer to keep the pixels sharp.
- `src/expedicao.js` contains Expedition mode: rooms, doors, minimap, Tico and the descent. It uses fractional scaling so the whole room fits on screen.
- `src/arte.js` defines pixel art sprites with letter grids and the Sweetie 16 palette, plus the garden floor.
- `src/som.js` synthesizes music and effects with Web Audio. **M** toggles sound. Five tracks (`FAIXAS`) play in random order without repeats, one per wave. The Queen has her own track. Music is muffled at the market.

Press Start 2P and VT323 come from Google Fonts, with a monospace fallback offline. To adjust balance, see `ARMAS`, `ITENS` (including structures), `PRAGAS`, `CLASSES`, `CLASSES_ARMA`, `PERIGOS`, `CONQUISTAS`, the rarity multipliers (`MULT_*`) and the functions `escalaVida`, `escalaDano`, `chancesRaridade` and `atualizarSpawn`.
