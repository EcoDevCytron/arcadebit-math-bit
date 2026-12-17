# Maths Monster Battle

A maths learning game for the micro:bit V2 in an ARCADE:BIT console. Answer maths questions to defeat monsters. Play alone through a 48-stage adventure, or battle up to 3 classmates over the micro:bit radio.

Topics: **addition, subtraction, times tables, negative numbers and fractions**, plus a **mixed** world. Each topic has 8 skill levels that build on each other.

## Put it on the console

1. Plug the micro:bit into the PC. It shows up as a drive called **MICROBIT**.
2. Copy **MathsMonster-ARCADEBIT.hex** onto that drive.
3. For radio battles, copy the same file onto every console that will play.

Flashing replaces the game that's on the micro:bit, along with its saves. Back up first with ArcadeBit Save Keeper if you want to keep them.

## How a battle works

- A question appears with **4 answers**, one on each D-pad direction (up, left, right, down). Press the direction of the answer you think is right.
- **Right answer:** your hero attacks the monster.
- **Wrong answer, or time runs out:** the monster attacks you. The game then shows the correct answer in green (and your choice in red) so you can learn it. Press A to carry on.
- **Health bars:** yours is top left, the monster's top right. You get a little health back after each monster.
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
| Up / Left / Right / Down | Pick an answer |
| A | Continue after seeing the correct answer; OK in menus |
| B | Back |
| MENU | Pause (continue, or quit) |

## Game modes

| Mode | What it is |
|---|---|
| **ADVENTURE** | 6 worlds with 8 stages each (48 stages). Every stage has 3 monsters, and stage 8 of each world is a boss. Win a stage to open the next one; beat a boss to open the next world. Earn up to 3 stars per stage (144 in all). |
| **ENDLESS** | Monsters keep coming and get harder as you go. How long can you last? The top 5 scores for each topic are saved with players' names. |
| **PRACTICE** | No losing, just learning. Choose the topic, level, timer and, for times tables, a single table. |
| **RADIO BATTLE** | 2 to 4 players race to defeat monsters (see below). |

### The worlds and what they teach

| World | Topic | Levels 1 to 8 |
|---|---|---|
| 1. Plus Meadow | Addition | within 10, within 20, 2-digit + 1-digit, 2-digit no carry, 2-digit with carry, 3-digit + 2-digit, three numbers, missing numbers |
| 2. Minus Swamp | Subtraction | within 10, within 20, 2-digit - 1-digit, no borrowing, with borrowing, 3-digit - 2-digit, 3-digit - 3-digit, missing numbers |
| 3. Times Tower | Times tables | 2 and 10, 5, 3, 4, 6, 7 and 8, 9/11/12, all tables + division (? x 8 = 56) |
| 4. Frozen Caves | Negative numbers | -3 + 5, 3 - 7, -4 - 3, 5 + (-8), 4 - (-3), bigger numbers, multiplying negatives, smallest/biggest |
| 5. Fraction Forest | Fractions | 1/2 of a number, unit fractions of a number, equivalent fractions, adding, subtracting, simplifying, 3/4 of a number, adding halves/quarters/sixths |
| 6. Chaos Volcano | Mixed | a bit of everything |

Every topic level also mixes in a little of the earlier levels for review. The wrong answers are built from common mistakes, such as adding the bottom numbers of fractions, forgetting to carry, or getting the sign wrong. That way a correct answer shows real understanding, not guessing.

### Stars

| Stars | Accuracy in the stage (when you win) |
|---|---|
| 3 | 90% or more |
| 2 | 70% or more |
| 1 | You won |

## Radio battle

1. Everyone chooses **RADIO BATTLE**.
2. One player picks **HOST A ROOM**. The others pick **JOIN <host's name>**.
3. The host chooses the battle settings, and everyone sees them:

   | Setting | Choices |
   |---|---|
   | Topic | Any of the 6 topics |
   | Level | 1 to 8 |
   | Monsters | 3, 5, 8 or 10 |
   | Timer | 30s, 20s, 15s, 10s or 5s per question |

4. The host presses **A**. After a 3-2-1 countdown, everyone gets **the same questions in the same order**, so it's fair.
5. The strip at the top shows each player's name and how many monsters they have beaten.
6. **Combo attacks:** every 3 right answers in a row sends an attack that hurts every rival. If your health runs out, you are knocked out for 3 seconds, then you carry on.
7. The first player to beat all the monsters wins. If nobody finishes in 3 minutes, whoever has beaten the most monsters wins.
8. The results screen ranks everyone by monsters beaten and points, with each player's accuracy. The host presses A to go back to the room for a rematch.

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
| 20 | Maths Wizard | Meteor |
| 30 | Monster Master | |
| 40 | Maths Legend | |

Choose your attack in **MY HERO**, where you can also change your name, body (Kid, Robot, Cat, Blob), colour and hat.

## Players, scores and settings

- **3 player profiles per console.** Each one keeps its own name, hero, level, XP, stars and accuracy. Choose a profile at the start (B deletes one).
- **HIGH SCORES:**
  - Page 1 is **MY STATS**: accuracy for each topic, total stars, best combo and radio wins. It shows where a student needs more practice.
  - Pages 2 to 7 are the Endless top-5 tables for each topic, with names.
- **SETTINGS:**

  | Setting | What it does |
  |---|---|
  | LEVEL | Easy / Normal / Hard. Changes the time per question (25s / 15s / 10s in adventure, more for harder stages and fractions) and how hard monsters hit |
  | MUSIC | Music on or off |
  | TEACHER | ALL OPEN unlocks every world and stage, so a class can jump straight to the topic being taught |
  | SWITCH PLAYER | Change to another profile |

## Building from source

This project uses MakeCode Arcade (pxt-arcade 4.2.1), the `radio` package, and the custom `hw/arcadebit` package for the ARCADE:BIT screen, buttons and the micro:bit LEDs.

```
npm run setup     # first time only
npm run build     # makes MathsMonster-ARCADEBIT.hex
```

| File | What's in it |
|---|---|
| `maths.ts` | The question maker: 6 topics x 8 levels, tempting wrong answers, seeded random |
| `battle.ts` | The battle screen: health, timer, combos, attack effects, showing the correct answer |
| `net.ts` | Radio battles: rooms, same-seed questions, live progress, combo attacks |
| `save.ts` | Profiles, XP and levels, stars, accuracy, high scores |
| `main.ts` | Title, profiles, world map, modes, settings, radio room |
| `art.ts` | Heroes, monsters, icons |
| `sfx.ts`, `leds.ts`, `ui.ts` | Sound and music, micro:bit LEDs, drawing helpers |
