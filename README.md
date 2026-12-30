# MATH:BIT

A maths learning game by Cytron Education, for the micro:bit V2 in an ARCADE:BIT console. Answer maths questions to beat monsters. Play alone through a 72-stage adventure, or battle up to 3 classmates over the micro:bit radio. All screens are in **English** or **Bahasa Malaysia**.

Topics: **addition, subtraction, times tables, negative numbers and fractions**, plus a **mixed** world. Each topic has 12 small steps, and each step adds only one new idea.

MATH:BIT used to be called *Maths Monster Battle*. See [What changed from Maths Monster Battle](#what-changed-from-maths-monster-battle).

| | | |
|---|---|---|
| ![Home](docs/screenshots/01_home.png) | ![Home in BM](docs/screenshots/02_home_bm.png) | ![Players](docs/screenshots/03_players.png) |
| ![Menu](docs/screenshots/04_menu.png) | ![Worlds](docs/screenshots/05_worlds.png) | ![Stages](docs/screenshots/06_stages.png) |
| ![Stage info](docs/screenshots/07_stage_info.png) | ![Battle](docs/screenshots/08_battle.png) | ![The answer](docs/screenshots/09_answer.png) |
| ![Practice](docs/screenshots/10_practice.png) | ![My stats](docs/screenshots/11_my_stats.png) | ![My hero](docs/screenshots/12_my_hero.png) |
| ![Settings](docs/screenshots/13_settings.png) | ![Worlds in BM](docs/screenshots/14_worlds_bm.png) | ![Players with long names](docs/screenshots/18_players_long.png) |
| ![Typing a name](docs/screenshots/15_name_entry.png) | ![Holding RIGHT](docs/screenshots/16_name_hold.png) | ![OK on MY HERO](docs/screenshots/17_hero_ok.png) |
| ![Sound and screen](docs/screenshots/20_sound_panel_home.png) | ![Sound and screen in a battle](docs/screenshots/19_sound_panel.png) | ![The menu's help line after 6 seconds](docs/screenshots/21_menu_help.png) |

## Put it on the console

1. Plug the micro:bit into the PC. It shows up as a drive called **MICROBIT**.
2. Copy **MathBit-ARCADEBIT.hex** onto that drive.
3. For radio battles, copy the same file onto every console that will play.

Flashing replaces the game that's on the micro:bit, along with its saves. Back up first with ArcadeBit Save Keeper if you want to keep them.

## How a battle works

- A question appears with **4 answers**, one on each D-pad direction (up, left, right, down). Press the direction of the answer you think is right.
- **Right answer:** your hero attacks the monster.
- **Wrong answer, or time runs out:** the monster attacks you. The game then shows the correct answer in green (and your choice in red). It **stays on the screen until you press A**, so there is time to understand it. (In a radio battle it moves on by itself after a moment.)
- **Health bars:** yours is top left, the monster's top right. You get some health back after each monster.
- **Time limit:** the bar under the question. It turns yellow, then red, and ticks in the last 3 seconds.
- **Speed bonus:** answer quickly for up to +5 damage.
- **Combos:** answers in a row multiply your damage.

  | Right in a row | Damage |
  |---|---|
  | 3 | x1.5 |
  | 6 | x2 |
  | 10 | x3 |

| Button | What it does |
|---|---|
| Up / Left / Right / Down | Pick an answer; move in menus |
| A | OK; carry on after seeing the correct answer |
| B | Back |
| MENU (white button) | Opens **Sound & screen** on any screen (see below). In a battle it also pauses the game |

Most screens have a **help line** with their buttons: a black strip with a blue line on top, along the bottom of the screen. The ARCADE:BIT screen is 160 x 120 pixels, so the strip sits at y 110 to 119, and each screen keeps its own drawing above it. Three screens are different:

- **Main menu:** its 7 rows and your title fill the screen, so the help line (A: OK, B: PLAYERS) pops up over the bottom after **6 seconds without a key press** and goes away on the next key.
- **MY HERO:** the blue tip line under the rows is the help. It changes with the chosen row (for example "A: save my hero" on OK).
- **Home screen:** no help line. The bottom rows hold the copyright, and the two rows with the > cursor explain themselves.

In a battle the 4 answers fill the bottom of the screen and the D-pad picture in the middle shows which button picks which answer, so there is no help line there either.

### Sound & screen (the white button)

Press the white **MENU** button on any screen to open a small panel:

| Row | What it does |
|---|---|
| VOLUME | LEFT/RIGHT: 0 (silent) to 10 |
| BRIGHTNESS | LEFT/RIGHT: 1 to 10 (never fully dark) |
| MUSIC | LEFT/RIGHT or A: background music on or off |
| Last row | In a battle: **QUIT BATTLE** (or **FINISH PRACTICE**). In a radio room: **LEAVE THE ROOM**. Elsewhere: **HOME SCREEN**. (Not shown on the home screen) |

UP/DOWN choose a row, LEFT/RIGHT change it, **B or MENU closes** the panel. In an adventure, endless or practice battle the game is **paused** while the panel is open: the question timer stops and no monster attacks. A radio battle can't stop for one player, so there the battle carries on behind the panel. Volume and brightness are kept when the console is switched off. The panel is the same as in the other Cytron Education ARCADE:BIT games.

## Game modes

| Mode | What it is |
|---|---|
| **ADVENTURE** | 6 worlds with 12 stages each (72 stages). Every stage has 3 monsters, and stage 12 of each world is a boss. Win a stage to open the next one; beat a boss to open the next world. Earn up to 3 stars per stage (216 in all). |
| **ENDLESS** | Monsters keep coming and slowly get harder. How long can you last? The top 5 scores for each topic are saved with players' names. |
| **PRACTICE** | No losing, just learning. Choose the topic, level, timer and, for times tables, a single table. |
| **RADIO BATTLE** | 2 to 4 players race to beat monsters (see below). |

### The worlds and what they teach

| World | Topic | Levels 1 to 12 |
|---|---|---|
| 1. Plus Meadow | Addition | within 5, within 10, make 10 (7 + ? = 10), within 20, cross over 10 (8 + 5), add tens (30 + 20), 2-digit + 1-digit, the same with carrying, 2-digit + 2-digit, the same with carrying, three small numbers, missing numbers |
| 2. Minus Swamp | Subtraction | within 5, within 10, take away from 10, within 20, back over 10 (13 - 5), take away tens, 2-digit - 1-digit, the same with borrowing, 2-digit - 2-digit, the same with borrowing, bigger numbers, missing numbers |
| 3. Times Tower | Times tables | 2 x 1 to 2 x 5, the 10, 5 and 2 times tables, 2/5/10 mixed, then the 3, 4, 6, 7, 8 and 9 times tables, all tables (up to x 10) |
| 4. Frozen Caves | Negative numbers | smallest number, count back past 0 (2 - 4), -3 + 5, 3 - 7, biggest number, -4 - 3, add a negative, take a negative, mixed within 10, mixed within 20, two negatives, multiply negatives |
| 5. Fraction Forest | Fractions | half of a number, half of bigger numbers, a quarter, 1/3, 1/5 and 1/10 of a number, equal to a half (1/2 = ?/6), equal fractions, add fractions, take away fractions, bigger bottom numbers, simplify, 3/4 of a number, mixed bottom numbers |
| 6. Chaos Volcano | Mixed | a bit of everything, at the same step |

About 1 question in 4 goes back to one of the 3 steps before, for practice. The wrong answers are built from common mistakes, such as adding the bottom numbers of fractions, forgetting to carry, or getting the sign wrong. Outside the negative numbers world, no answer is ever below zero.

### Stars

| Stars | Right answers in the stage (when you win) |
|---|---|
| 3 | 80% or more |
| 2 | 60% or more |
| 1 | You won |

## Radio battle

1. Everyone chooses **RADIO BATTLE**.
2. One player picks **HOST A ROOM**. The others pick **JOIN <host's name>**.
3. The host chooses the battle settings, and everyone sees them:

   | Setting | Choices |
   |---|---|
   | Topic | Any of the 6 topics |
   | Level | 1 to 12 |
   | Monsters | 3, 5, 8 or 10 |
   | Timer | 30s, 20s, 15s, 10s or 5s per question |

4. The host presses **A**. After a 3-2-1 countdown, everyone gets **the same questions in the same order**, so it's fair.
5. The strip at the top shows each player's name and how many monsters they have beaten.
6. **Combo attacks:** every 3 right answers in a row sends an attack that hurts every rival. If your health runs out, you are knocked out for 3 seconds, then you carry on.
7. The first player to beat all the monsters wins. If nobody finishes in 3 minutes, whoever has beaten the most monsters wins.
8. The results screen ranks everyone by monsters beaten and points, with each player's accuracy. The host presses A to go back to the room for a rematch.

Every console in a battle must run MATH:BIT. It does not join rooms from the old Maths Monster Battle.

The micro:bit LEDs show your player number in the room. On the room list, the small "radio" number counts messages heard. If it stays at 0 while someone is hosting, that console is out of range or isn't running the game.

## Levelling up

Every right answer gives XP. Combos, stage wins, stars and radio battle wins give extra XP. As you level up you earn new titles and unlock new attacks:

| Level | Title | New attack |
|---|---|---|
| 1 | Number Newbie | Sword |
| 3 | Sum Scout | Fireball |
| 6 | Math Knight | Lightning |
| 10 | Fraction Fighter | Ice Storm |
| 15 | Number Ninja | Star Beam |
| 20 | Math Wizard | Meteor |
| 30 | Monster Master | |
| 40 | Math Legend | |

Choose your attack in **MY HERO**, where you can also change your name, body (Kid, Robot, Cat, Blob), colour and hat. LEFT/RIGHT (or A) changes the chosen row. When the hero is ready, go down to the green **OK** and press A. B also saves and goes back. Every change is saved straight away.

### Typing a name

Names can be up to **10** letters, digits and spaces (for example SITI AISYA). The name screen shows the alphabet, the digits, then **SPACE**, **DEL** and **OK**:

- LEFT/RIGHT go through the keys in order (A, B, C ... 9, SPACE, DEL, OK, then back to A). UP/DOWN jump a row.
- **Hold** an arrow and the cursor keeps moving: it starts after 0.4 seconds, then moves every 0.08 seconds.
- A types the letter. B rubs out the last letter; with nothing left, B goes back without changing the name.
- After the 10th letter the cursor jumps to OK.

In a radio battle the other players see the first 6 characters of your name, the same as in older versions, so every MATH:BIT console can still battle together.

## Players, scores and settings

- **3 player profiles per console.** Each one keeps its own name, hero, level, XP, stars and accuracy. Choose a profile at the start (B deletes one). Saves from earlier versions (names up to 6) load as they are.
- **HIGH SCORES:**
  - Page 1 is **MY STATS**: accuracy for each topic, total stars, best combo and radio wins. It shows where a student needs more practice.
  - Pages 2 to 7 are the Endless top-5 tables for each topic, with names.
- **SETTINGS:**

  | Setting | What it does |
  |---|---|
  | LEVEL | Easy / Normal / Hard (see the table below). New players start on Easy |
  | MUSIC | Music on or off |
  | TEACHER | ALL OPEN unlocks every world and stage, so a class can jump straight to the topic being taught |
  | LANGUAGE | English or Bahasa Malaysia (also on the home screen) |
  | SWITCH PLAYER | Change to another profile |

  | | Easy | Normal | Hard |
  |---|---|---|---|
  | Time per question (adventure) | 30s | 20s | 12s |
  | Right answers to beat a monster | 2 | 3 | 4 |
  | Right answers to beat a boss | 4 | 6 | 8 |
  | Health lost for a wrong answer | 10 | 15 | 22 |

  Stages 7 to 12, fractions and the mixed world each add 5 seconds per question.

## What changed from Maths Monster Battle

- **New name and look:** MATH:BIT, with the Cytron Education home screen and colours (like THINK:LAB and BIT:QUEST), and an English / Bahasa Malaysia switch.
- **Gentler steps:** each topic has 12 levels instead of 8. The new early levels use small numbers (within 5, within 10, make 10, add tens), the times tables come one at a time and stop at x 10, and 3-digit sums and division are gone.
- **Easier battles:** fewer right answers needed per monster, smaller boss health, softer monster hits, more time per question and more healing between monsters. New players start on Easy.
- **Time to learn:** after a wrong answer, the correct answer stays on the screen until A is pressed.
- **Stars:** 3 stars from 80% right (was 90%), 2 stars from 60% (was 70%).
- **Saves start fresh:** the stages changed, so saves use new names and old Maths Monster Battle progress is not read.

## Building from source

This project uses MakeCode Arcade (pxt-arcade 4.2.1), the `radio` package, and the custom `hw/arcadebit` package for the ARCADE:BIT screen, buttons and the micro:bit LEDs.

```
npm run setup     # first time only
npm run build     # makes MathBit-ARCADEBIT.hex
npm test          # the logic tests below
```

| File | What's in it |
|---|---|
| `maths.ts` | The question maker: 6 topics x 12 levels, tempting wrong answers, seeded random |
| `battle.ts` | The battle screen: health, timer, combos, attack effects, showing the correct answer |
| `net.ts` | Radio battles: rooms, same-seed questions, live progress, combo attacks |
| `save.ts` | Profiles, XP and levels, stars, accuracy, high scores, settings |
| `main.ts` | Home screen, profiles, world map, modes, settings, radio room |
| `txt.ts` | The English / Bahasa Malaysia switch and word wrapping |
| `ui.ts` | Drawing helpers in the Cytron Education style, tiny font for the help line |
| `art.ts`, `logo.ts` | Colours, heroes, monsters, icons; the Cytron Education logo |
| `sfx.ts`, `leds.ts` | Sound and music, micro:bit LEDs |

`tests/logic.test.js` runs the game's code in Node. It checks over 100,000 questions in both languages: the marked answer is right, every wrong answer is really wrong, the early levels use small numbers, and everything fits on the screen. It also plays through every screen in English and Bahasa Malaysia (all 18, including joining a radio room, the message when nobody answers, and a radio battle's count down, battle and results) and fails if anything is drawn off the 160 x 120 screen, at y 120 or below, or under the help line. It checks that every help line uses only the tiny font's letters and fits in 160 pixels, and that the menu's help line pops up after 6 seconds and goes on the next key. It plays a whole stage to check stars, unlocking and the wait for A. It types a 10-letter name with the held-arrow repeat, checks that old 6-letter saves still load and that the radio sends 6 characters, finishes MY HERO with OK (and with B), and checks the Sound & screen panel: volume and brightness limits, saving, the last row, and that a battle's timer stops while it is open. `tests/sim-steps.json` with `tests/tour-hooks.ts` makes the screenshots in the MakeCode simulator.
