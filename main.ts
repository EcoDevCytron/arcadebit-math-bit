// ============================================================
//  MATHS MONSTER BATTLE - screens and buttons
// ============================================================

namespace mm {
    const M_TITLE = 0
    const M_PROFILES = 1
    const M_MENU = 2
    const M_WORLDS = 3
    const M_STAGES = 4
    const M_INFO = 5
    const M_BATTLE = 6
    const M_RESULT = 7
    const M_ENDLESS = 8
    const M_PRACTICE = 9
    const M_SCORES = 10
    const M_HERO = 11
    const M_SETTINGS = 12
    const M_SCAN = 13
    const M_JOINING = 14
    const M_ROOM = 15
    const M_MSG = 16

    let mode = M_TITLE
    let sel = 0
    let ms = 0
    let lastTime = 0
    let busy = false
    let msgText = ""
    let paused = false
    let pauseSel = 0
    let confirmDelete = false

    // adventure choices
    let worldSel = 0
    let stageSel = 0
    // endless / practice choices
    let endTopic = 0
    let prTopic = 0
    let prLevel = 0           // 0 = auto
    let prTimer = 0
    let prTable = 0           // 0 = by level, 2..12 = only that table
    let scoresPage = 0
    // results
    let resTitle = ""
    let resStars = 0
    let resLines: string[] = []
    let resUps = 0
    let resUnlock = ""
    let resUnlock2 = ""
    let resPlace = -1
    // radio
    let roomSel = 0
    let joinName = ""
    let seenRound = -1
    let battleOn = false
    let resultSaved = false
    let lastCount = 9

    let logo1: Image
    let logo2: Image
    let logo3: Image
    let logoS: Image[] = []
    let heroPics: Image[] = null
    let heroBig: Image = null
    let titleMon: Image[] = []

    export const TIMER_SECS = [0, 30, 20, 15, 10, 5]
    const TIMER_NAMES = ["OFF", "30s", "20s", "15s", "10s", "5s"]
    const GOALS = [3, 5, 8, 10]

    function setMode(m: number) {
        mode = m
        sel = 0
        paused = false
        confirmDelete = false
        if (m == M_ROOM) leds.show(leds.DIGITS[Math.clamp(0, 5, net.mySlot + 1)])
        else if (m == M_SCAN || m == M_JOINING) leds.show(leds.RADIO)
        else if (m != M_BATTLE) leds.show(leds.SMILE)
        if (m != M_BATTLE && m != M_ROOM && m != M_RESULT) sfx.play(sfx.SONG_MENU)
    }

    function refreshHero() {
        heroPics = art.player(prof.body, prof.COLOURS[prof.colour], prof.hat)
        heroBig = art.scale(heroPics[0], 3)
    }

    function showMsg(s: string) {
        msgText = s
        setMode(M_MSG)
        sfx.denied()
        leds.show(leds.SAD)
    }

    // names travel by radio as 6 plain letters/digits
    function cleanName(s: string): string {
        let out = ""
        if (!s) return out
        const up = s.toUpperCase()
        for (let i = 0; i < up.length && out.length < 6; i++) {
            const c = up.charAt(i)
            if ((c >= "A" && c <= "Z") || (c >= "0" && c <= "9")) out += c
            else if (c == " " && out.length > 0) out += " "
        }
        while (out.length > 0 && out.charAt(out.length - 1) == " ") out = out.substr(0, out.length - 1)
        return out
    }

    function askName(): string {
        busy = true
        const s = game.askForString("Your name (max 6)", 6)
        busy = false
        return cleanName(s)
    }

    function background(t: Image) {
        ui.confetti(t, ms)
    }

    // ============================================================
    //  title
    // ============================================================
    function renderTitle(t: Image) {
        t.fill(art.BLACK)
        for (let i = 0; i < 30; i++) {
            const x = (i * 53 + Math.idiv(ms | 0, 60 + i)) % 160
            t.setPixel(x, (i * 37) % 120, i % 3 == 0 ? art.YELLOW : art.GREY)
        }
        const bob = Math.idiv(ms | 0, 400) & 1
        t.drawTransparentImage(logoS[0], 80 - (logo1.width >> 1) + 2, 6 + bob + 2)
        t.drawTransparentImage(logo1, 80 - (logo1.width >> 1), 6 + bob)
        t.drawTransparentImage(logoS[1], 80 - (logo2.width >> 1) + 2, 26 - bob + 2)
        t.drawTransparentImage(logo2, 80 - (logo2.width >> 1), 26 - bob)
        t.drawTransparentImage(logoS[2], 80 - (logo3.width >> 1) + 1, 47 + 1)
        t.drawTransparentImage(logo3, 80 - (logo3.width >> 1), 47)
        for (let i = 0; i < 3; i++) {
            const m = titleMon[i]
            t.drawTransparentImage(m, 14 + i * 50, 92 - m.height + ((Math.idiv(ms | 0, 300) + i) & 1))
        }
        t.fillRect(0, 92, 160, 2, art.DKGREEN)
        if ((Math.idiv(ms | 0, 500) & 1) == 0) ui.shadowCenter(t, "Press A", 98, art.WHITE)
        ui.small(t, "Solve sums, beat monsters!", 2, 112, art.LTGREY)
    }

    // ============================================================
    //  profiles
    // ============================================================
    function renderProfiles(t: Image) {
        background(t)
        ui.header(t, "WHO IS PLAYING?")
        for (let i = 0; i < prof.SLOTS; i++) {
            const s = prof.summary(i)
            ui.item(t, (i + 1) + ". " + (s == "" ? "NEW PLAYER" : s), 14, 24 + i * 20, 132, sel == i)
        }
        if (confirmDelete) {
            ui.panel(t, 10, 40, 140, 40)
            ui.center(t, "Delete this player?", 48, art.YELLOW)
            ui.center(t, "A: yes   B: no", 62, art.WHITE)
        }
        ui.hint(t, "A: play   B: delete player")
    }

    function keyProfiles(k: number) {
        if (confirmDelete) {
            if (k == ui.K_A) {
                prof.remove(sel)
                sfx.back()
            }
            confirmDelete = false
            return
        }
        if (k == ui.K_UP) { sel = (sel + 2) % 3; sfx.move() }
        else if (k == ui.K_DOWN) { sel = (sel + 1) % 3; sfx.move() }
        else if (k == ui.K_B) {
            if (prof.exists(sel)) { confirmDelete = true; sfx.move() }
        } else if (k == ui.K_A) {
            if (prof.exists(sel)) {
                prof.load(sel)
                prof.saveGlobal()
                net.profileChanged()
                refreshHero()
                sfx.select()
                setMode(M_MENU)
            } else {
                const n = askName()
                if (n.length == 0) {
                    sfx.denied()
                    return
                }
                const s = sel
                prof.create(s, n)
                net.profileChanged()
                refreshHero()
                sfx.select()
                setMode(M_HERO)
            }
        }
    }

    // ============================================================
    //  main menu
    // ============================================================
    const MENU = ["ADVENTURE", "ENDLESS", "PRACTICE", "RADIO BATTLE", "HIGH SCORES", "MY HERO", "SETTINGS"]

    function renderMenu(t: Image) {
        background(t)
        ui.header(t, prof.name + "  Lv " + prof.level)
        // xp bar in the header
        ui.bar(t, 112, 4, 44, 6, prof.xp, prof.xpNeed(prof.level), art.YELLOW)
        for (let i = 0; i < MENU.length; i++) ui.item(t, MENU[i], 30, 17 + i * 13, 100, i == sel)
        if (heroPics) t.drawTransparentImage(heroPics[Math.idiv(ms | 0, 300) & 1], 8, 70)
        ui.hint(t, prof.title())
    }

    function keyMenu(k: number) {
        const n = MENU.length
        if (k == ui.K_UP) { sel = (sel + n - 1) % n; sfx.move() }
        else if (k == ui.K_DOWN) { sel = (sel + 1) % n; sfx.move() }
        else if (k == ui.K_B) { sfx.back(); setMode(M_PROFILES) }
        else if (k == ui.K_A) {
            sfx.select()
            const s = sel
            if (s == 0) { setMode(M_WORLDS); sel = worldSel }
            else if (s == 1) { setMode(M_ENDLESS); sel = endTopic }
            else if (s == 2) setMode(M_PRACTICE)
            else if (s == 3) { net.startScan(); setMode(M_SCAN) }
            else if (s == 4) { scoresPage = 0; setMode(M_SCORES) }
            else if (s == 5) setMode(M_HERO)
            else setMode(M_SETTINGS)
        }
    }

    // ============================================================
    //  adventure: worlds and stages
    // ============================================================
    function renderWorlds(t: Image) {
        background(t)
        ui.header(t, "ADVENTURE")
        const ts = prof.totalStars() + "/144"
        t.drawTransparentImage(art.star, 150 - ts.length * 6 - 9, 4)
        t.print(ts, 157 - ts.length * 6, 3, art.YELLOW, image.font8)
        const WC = [art.GREEN, art.PURPLE, art.ORANGE, art.CYAN, art.PINK, art.RED]
        for (let w = 0; w < prof.WORLDS; w++) {
            const y = 17 + w * 15
            const open = prof.worldOpen(w)
            const on = w == sel
            t.fillRect(6, y, 148, 13, on ? art.YELLOW : art.BLACK)
            t.drawRect(6, y, 148, 13, art.WHITE)
            t.fillRect(8, y + 2, 9, 9, WC[w])
            const fg = on ? art.BLACK : open ? art.WHITE : art.GREY
            t.print(battle.WORLD_NAMES[w], 21, y + 3, fg, image.font8)
            if (open) {
                const s = prof.worldStars(w) + "/24"
                t.print(s, 150 - s.length * 6, y + 3, fg, image.font8)
            } else t.drawTransparentImage(art.lock, 142, y + 3)
        }
        ui.hint(t, maths.TOPIC_NAMES[sel == 5 ? 5 : sel] + "   A: go  B: back")
    }

    function keyWorlds(k: number) {
        if (k == ui.K_UP) { sel = (sel + 5) % 6; sfx.move() }
        else if (k == ui.K_DOWN) { sel = (sel + 1) % 6; sfx.move() }
        else if (k == ui.K_B) { sfx.back(); setMode(M_MENU); sel = 0 }
        else if (k == ui.K_A) {
            if (!prof.worldOpen(sel)) {
                sfx.denied()
                flash("Beat the last boss first!")
                return
            }
            worldSel = sel
            sfx.select()
            setMode(M_STAGES)
            // jump to the first stage without 3 stars
            let s = 0
            while (s < 7 && prof.stageOpen(worldSel, s + 1) && prof.starAt(worldSel, s) > 0) s++
            sel = s
        }
    }

    let flashText = ""
    let flashT = 0
    function flash(s: string) {
        flashText = s
        flashT = 1800
    }

    // stage n's position on the little map
    function stageX(s: number): number {
        const r = s < 4 ? s : 7 - s
        return 22 + r * 38
    }
    function stageY(s: number): number {
        return s < 4 ? 40 : 82
    }

    function renderStages(t: Image) {
        background(t)
        ui.header(t, battle.WORLD_NAMES[worldSel])
        // the path
        for (let s = 0; s < 7; s++) {
            const x0 = stageX(s), y0 = stageY(s), x1 = stageX(s + 1), y1 = stageY(s + 1)
            t.drawLine(x0, y0, x1, y1, art.WHITE)
            t.drawLine(x0, y0 + 1, x1, y1 + 1, art.WHITE)
        }
        for (let s = 0; s < 8; s++) {
            const x = stageX(s)
            const y = stageY(s)
            const open = prof.stageOpen(worldSel, s)
            const bossNode = s == 7
            const r = bossNode ? 9 : 7
            t.fillCircle(x, y, r + 1, s == sel ? art.YELLOW : art.BLACK)
            t.fillCircle(x, y, r - 1, open ? (bossNode ? art.RED : art.BLUE) : art.GREY)
            const label = bossNode ? "B" : "" + (s + 1)
            t.print(label, x - 2, y - 3, art.WHITE, image.font5)
            if (!open) t.drawTransparentImage(art.lock, x - 3, y - 4)
            const st = prof.starAt(worldSel, s)
            for (let k = 0; k < 3; k++) t.fillRect(x - 6 + k * 5, y + r + 3, 3, 3, k < st ? art.YELLOW : art.GREY)
        }
        const info = "Lv" + (sel + 1) + ": " + maths.LEVEL_NAMES[topicOfWorld(worldSel)][sel]
        t.fillRect(0, 100, 160, 11, art.BLACK)
        t.print(info, 80 - info.length * 3, 102, art.WHITE, image.font5)
        ui.hint(t, "</>: pick  A: go  B: back")
    }

    function topicOfWorld(w: number): number {
        return w < 5 ? w : maths.T_MIX
    }

    function keyStages(k: number) {
        if (k == ui.K_LEFT || k == ui.K_UP) { sel = Math.max(0, sel - 1); sfx.move() }
        else if (k == ui.K_RIGHT || k == ui.K_DOWN) { sel = Math.min(7, sel + 1); sfx.move() }
        else if (k == ui.K_B) { sfx.back(); setMode(M_WORLDS); sel = worldSel }
        else if (k == ui.K_A) {
            if (!prof.stageOpen(worldSel, sel)) {
                sfx.denied()
                flash("Win the stage before!")
                return
            }
            stageSel = sel
            sfx.select()
            setMode(M_INFO)
        }
    }

    function adventureTime(): number {
        const base = [25000, 15000, 10000][prof.diff]
        const t = topicOfWorld(worldSel)
        return base + (stageSel >= 4 ? 5000 : 0) + (t == maths.T_FRAC || t == maths.T_MIX ? 5000 : 0)
    }

    function renderInfo(t: Image) {
        background(t)
        ui.header(t, "STAGE " + (worldSel + 1) + "-" + (stageSel + 1))
        ui.panel(t, 6, 18, 148, 88)
        const top = topicOfWorld(worldSel)
        ui.center(t, maths.TOPIC_NAMES[top], 22, art.YELLOW)
        ui.center(t, maths.LEVEL_NAMES[top][stageSel], 33, art.WHITE)
        const boss = stageSel == 7
        ui.center(t, boss ? "BOSS: " + battle.BOSS_NAMES[worldSel] : "3 monsters to beat", 46, boss ? art.RED : art.CYAN)
        ui.center(t, "Time per question: " + Math.idiv(adventureTime(), 1000) + "s", 57, art.LTGREY)
        ui.center(t, "Level: " + prof.DIFF_NAMES[prof.diff], 67, art.LTGREY)
        const tip = ui.wrap("TIP: " + maths.TIPS[top == maths.T_MIX ? 5 : top], 23)
        for (let i = 0; i < tip.length && i < 2; i++) ui.small(t, tip[i], 80 - tip[i].length * 3, 77 + i * 8, art.GREEN)
        ui.stars(t, 67, 94, prof.starAt(worldSel, stageSel))
        ui.hint(t, "A: fight!   B: back")
    }

    function keyInfo(k: number) {
        if (k == ui.K_B) { sfx.back(); setMode(M_STAGES); sel = stageSel }
        else if (k == ui.K_A) startAdventure()
    }

    function startAdventure() {
        battle.mode = battle.MODE_ADVENTURE
        battle.topic = topicOfWorld(worldSel)
        battle.level = stageSel + 1
        battle.autoLevel = false
        battle.world = worldSel
        battle.stage = stageSel
        battle.goal = 3
        battle.hits = [3, 4, 5][prof.diff]
        battle.monsterDmg = [12, 20, 28][prof.diff]
        battle.timeMs = adventureTime()
        maths.tables = 0
        beginBattle()
    }

    function beginBattle() {
        maths.setSeed(game.runtime() + Math.randomRange(0, 30000))
        battle.start()
        setMode(M_BATTLE)
        sfx.play(battle.isBoss() ? sfx.SONG_BOSS : sfx.SONG_FIGHT)
        leds.show(leds.SWORD)
    }

    // ============================================================
    //  endless
    // ============================================================
    function renderEndless(t: Image) {
        background(t)
        ui.header(t, "ENDLESS")
        ui.small(t, "Beat monsters non-stop!", 11, 17, art.WHITE)
        for (let i = 0; i < maths.TOPICS; i++) {
            prof.loadScores(i)
            const best = prof.hsScores.length ? "" + prof.hsScores[0] : "-"
            const y = 26 + i * 13
            t.fillRect(10, y, 140, 12, i == sel ? art.YELLOW : art.BLACK)
            t.drawRect(10, y, 140, 12, art.WHITE)
            const fg = i == sel ? art.BLACK : art.WHITE
            t.print(maths.TOPIC_NAMES[i], 14, y + 2, fg, image.font8)
            t.print(best, 146 - best.length * 6, y + 2, fg, image.font8)
        }
        ui.hint(t, "A: go  B: back  " + prof.DIFF_NAMES[prof.diff])
    }

    function keyEndless(k: number) {
        if (k == ui.K_UP) { sel = (sel + 5) % 6; sfx.move() }
        else if (k == ui.K_DOWN) { sel = (sel + 1) % 6; sfx.move() }
        else if (k == ui.K_B) { sfx.back(); setMode(M_MENU); sel = 1 }
        else if (k == ui.K_A) {
            endTopic = sel
            battle.mode = battle.MODE_ENDLESS
            battle.topic = sel
            battle.level = 1
            battle.autoLevel = true
            battle.world = sel
            battle.stage = 0
            battle.goal = 0
            battle.hits = 3
            battle.monsterDmg = [12, 20, 28][prof.diff]
            battle.timeMs = [20000, 14000, 9000][prof.diff] + (sel >= 4 ? 4000 : 0)
            maths.tables = 0
            sfx.select()
            beginBattle()
        }
    }

    // ============================================================
    //  practice (teacher / student settings)
    // ============================================================
    function practiceRows(): number {
        return prTopic == maths.T_MUL ? 5 : 4
    }

    function renderPractice(t: Image) {
        background(t)
        ui.header(t, "PRACTICE")
        ui.small(t, "No losing - just learning!", 4, 17, art.WHITE)
        ui.option(t, "TOPIC", maths.TOPIC_SHORT[prTopic], 26, sel == 0)
        ui.option(t, "LEVEL", prLevel == 0 ? "AUTO" : "" + prLevel, 41, sel == 1)
        ui.option(t, "TIMER", TIMER_NAMES[prTimer], 56, sel == 2)
        let y = 71
        if (prTopic == maths.T_MUL) {
            ui.option(t, "TABLE", prTable == 0 ? "BY LEVEL" : prTable + "x", y, sel == 3)
            y += 15
        }
        ui.item(t, "START", 40, y, 80, sel == practiceRows() - 1)
        const lvName = prLevel == 0 ? "Harder as you improve" : maths.LEVEL_NAMES[prTopic][prLevel - 1]
        t.fillRect(0, 101, 160, 9, art.BLACK)
        t.print(lvName, 80 - lvName.length * 3, 102, art.CYAN, image.font5)
        ui.hint(t, "UP/DOWN pick  </>: change")
    }

    function keyPractice(k: number) {
        const n = practiceRows()
        if (k == ui.K_UP) { sel = (sel + n - 1) % n; sfx.move() }
        else if (k == ui.K_DOWN) { sel = (sel + 1) % n; sfx.move() }
        else if (k == ui.K_B) { sfx.back(); setMode(M_MENU); sel = 2 }
        else if (k == ui.K_LEFT || k == ui.K_RIGHT) {
            const d = k == ui.K_LEFT ? -1 : 1
            if (sel == 0) {
                prTopic = (prTopic + 6 + d) % 6
                if (prTopic != maths.T_MUL) prTable = 0
            } else if (sel == 1) prLevel = (prLevel + 9 + d) % 9
            else if (sel == 2) prTimer = (prTimer + 6 + d) % 6
            else if (sel == 3 && prTopic == maths.T_MUL) {
                // 0 (by level), then 2..12
                if (prTable == 0) prTable = d > 0 ? 2 : 12
                else {
                    prTable += d
                    if (prTable < 2 || prTable > 12) prTable = 0
                }
            } else return
            sfx.move()
        } else if (k == ui.K_A && sel == n - 1) {
            battle.mode = battle.MODE_PRACTICE
            battle.topic = prTopic
            battle.level = prLevel == 0 ? 1 : prLevel
            battle.autoLevel = prLevel == 0
            battle.world = prTopic
            battle.stage = 0
            battle.goal = 0
            battle.hits = 4
            battle.monsterDmg = 0
            battle.timeMs = TIMER_SECS[prTimer] * 1000
            maths.tables = prTable == 0 ? 0 : (1 << prTable)
            sfx.select()
            beginBattle()
        }
    }

    // ============================================================
    //  battle (single player) + pause
    // ============================================================
    function renderBattle(t: Image) {
        battle.render(t, versusHud)
        if (paused) {
            ui.panel(t, 30, 30, 100, 46)
            ui.center(t, "PAUSED", 34, art.YELLOW)
            const opts = ["CONTINUE", battle.mode == battle.MODE_PRACTICE ? "FINISH" : "QUIT"]
            for (let i = 0; i < 2; i++) ui.item(t, opts[i], 40, 46 + i * 14, 80, pauseSel == i)
        }
    }

    function keyBattle(k: number) {
        if (paused) {
            if (k == ui.K_UP || k == ui.K_DOWN) { pauseSel = 1 - pauseSel; sfx.move() }
            else if (k == ui.K_B) { paused = false }
            else if (k == ui.K_A) {
                paused = false
                if (pauseSel == 1) {
                    if (battle.mode == battle.MODE_PRACTICE || battle.mode == battle.MODE_ENDLESS) endBattle()
                    else { sfx.back(); setMode(M_STAGES); sel = stageSel }
                }
            }
            return
        }
        if (k == ui.K_UP) battle.answer(0)
        else if (k == ui.K_LEFT) battle.answer(1)
        else if (k == ui.K_RIGHT) battle.answer(2)
        else if (k == ui.K_DOWN) battle.answer(3)
        else if (k == ui.K_A) battle.pressA()
    }

    // apply XP, stars and scores, then show the results
    function endBattle() {
        const acc = battle.askedN > 0 ? Math.idiv(battle.rightN * 100, battle.askedN) : 0
        resLines = []
        resStars = 0
        resPlace = -1
        resUnlock = ""
        resUnlock2 = ""
        if (battle.mode == battle.MODE_ADVENTURE) {
            if (battle.won) {
                resStars = acc >= 90 ? 3 : acc >= 70 ? 2 : 1
                const wasOpen = prof.worldOpen(worldSel + 1 < 6 ? worldSel + 1 : 5)
                prof.setStars(worldSel, stageSel, resStars)
                battle.xpGot += 20 + resStars * 10
                resTitle = "VICTORY!"
                if (stageSel == 7 && worldSel < 5 && !wasOpen) resUnlock = "NEW WORLD: " + battle.WORLD_NAMES[worldSel + 1]
                else if (stageSel == 7 && worldSel == 5) resUnlock = "YOU BEAT THE CHAOS DRAGON!"
            } else resTitle = "DEFEATED..."
        } else if (battle.mode == battle.MODE_ENDLESS) {
            resTitle = "GAME OVER"
            resLines.push("Score: " + battle.score + "   Monsters: " + battle.defeated)
            resPlace = prof.addScore(endTopic, prof.name, battle.score, battle.level)
        } else resTitle = "PRACTICE DONE"
        resLines.push("Right: " + battle.rightN + " / " + battle.askedN + "  (" + acc + "%)")
        resLines.push("Best combo: " + battle.bestCombo)
        resLines.push("XP: +" + battle.xpGot)
        if (battle.bestCombo > prof.bestCombo) prof.bestCombo = battle.bestCombo
        const oldLevel = prof.level
        resUps = prof.addXp(battle.xpGot)
        if (resUps > 0) {
            for (let a = 0; a < prof.ATTACKS.length; a++)
                if (prof.ATTACK_LEVEL[a] > oldLevel && prof.ATTACK_LEVEL[a] <= prof.level) {
                    if (resUnlock == "") resUnlock = "NEW ATTACK: " + prof.ATTACKS[a]
                    else resUnlock2 = "NEW ATTACK: " + prof.ATTACKS[a]
                    prof.attack = a
                }
        }
        prof.save()
        setMode(M_RESULT)
        sfx.play(0)
        if (battle.won || battle.mode != battle.MODE_ADVENTURE) sfx.victory()
        else sfx.lose()
        if (resUps > 0) control.runInParallel(function () {
            pause(900)
            sfx.levelUp()
        })
        leds.show(battle.won ? leds.STAR : leds.SMILE)
    }

    function renderResult(t: Image) {
        background(t)
        ui.panel(t, 8, 6, 144, 104)
        ui.center(t, resTitle, 11, battle.won || battle.mode != battle.MODE_ADVENTURE ? art.YELLOW : art.RED)
        let y = 22
        if (battle.mode == battle.MODE_ADVENTURE && battle.won) {
            ui.stars(t, 67, y, resStars)
            y += 10
        }
        for (let i = 0; i < resLines.length; i++) {
            ui.center(t, resLines[i], y, art.WHITE)
            y += 10
        }
        if (resPlace >= 0) {
            ui.center(t, "NEW HIGH SCORE! #" + (resPlace + 1), y, art.GREEN)
            y += 10
        }
        if (resUps > 0) {
            ui.center(t, "LEVEL UP!  Lv " + prof.level, y, (Math.idiv(ms | 0, 200) & 1) ? art.YELLOW : art.ORANGE)
            y += 10
        }
        // xp bar
        ui.bar(t, 30, y + 1, 100, 6, prof.xp, prof.xpNeed(prof.level), art.YELLOW)
        y += 10
        if (resUnlock != "") ui.small(t, resUnlock, 80 - resUnlock.length * 3, y, art.CYAN)
        if (resUnlock2 != "") ui.small(t, resUnlock2, 80 - resUnlock2.length * 3, y + 8, art.CYAN)
        if (battle.mode == battle.MODE_ADVENTURE && !battle.won)
            ui.small(t, "Tip: try PRACTICE first!", 10, 100, art.LTGREY)
        ui.hint(t, battle.mode == battle.MODE_ADVENTURE ? "A: next   B: map" : "A: again   B: menu")
    }

    function keyResult(k: number) {
        if (battle.mode == battle.MODE_ADVENTURE) {
            if (k == ui.K_A) {
                // the next stage (or the same one again if lost)
                if (battle.won && stageSel < 7) stageSel++
                else if (battle.won && stageSel == 7) {
                    sfx.select()
                    setMode(M_WORLDS)
                    sel = Math.min(5, worldSel + 1)
                    return
                }
                sfx.select()
                setMode(M_INFO)
            } else if (k == ui.K_B) {
                sfx.back()
                setMode(M_STAGES)
                sel = stageSel
            }
        } else {
            if (k == ui.K_A) {
                sfx.select()
                beginBattle()
            } else if (k == ui.K_B) {
                sfx.back()
                setMode(M_MENU)
                sel = battle.mode == battle.MODE_ENDLESS ? 1 : 2
            }
        }
    }

    // ============================================================
    //  high scores + my stats
    // ============================================================
    function renderScores(t: Image) {
        background(t)
        if (scoresPage == 0) {
            ui.header(t, "MY STATS")
            ui.panel(t, 6, 17, 148, 92)
            for (let i = 0; i < 6; i++) {
                const y = 21 + i * 11
                const acc = prof.accuracy(i)
                ui.small(t, maths.TOPIC_SHORT[i], 10, y, art.WHITE)
                if (i < 5) {
                    ui.bar(t, 44, y, 50, 6, acc, 100, acc >= 80 ? art.GREEN : acc >= 50 ? art.YELLOW : art.ORANGE)
                    ui.small(t, acc + "% (" + prof.asked[i] + ")", 98, y, art.LTGREY)
                }
            }
            ui.small(t, "MIX counts in each topic", 10, 76, art.GREY)
            ui.small(t, "Stars " + prof.totalStars() + "/144   Combo " + prof.bestCombo, 10, 87, art.YELLOW)
            ui.small(t, "Radio wins " + prof.wins + " of " + prof.battles, 10, 97, art.CYAN)
        } else {
            const tp = scoresPage - 1
            ui.header(t, "BEST: " + maths.TOPIC_NAMES[tp])
            prof.loadScores(tp)
            ui.panel(t, 10, 20, 140, 72)
            if (prof.hsNames.length == 0) ui.center(t, "No scores yet!", 50, art.LTGREY)
            for (let i = 0; i < prof.hsNames.length; i++) {
                const y = 25 + i * 13
                const c = i == 0 ? art.YELLOW : art.WHITE
                t.print((i + 1) + ". " + prof.hsNames[i], 16, y, c, image.font8)
                ui.small(t, "Lv" + prof.hsLevels[i], 94, y + 1, art.LTGREY)
                const s = "" + prof.hsScores[i]
                t.print(s, 145 - s.length * 6, y, c, image.font8)
            }
            ui.small(t, "Endless mode scores", 24, 96, art.LTGREY)
        }
        ui.hint(t, "</>: page " + (scoresPage + 1) + "/7   B: back")
    }

    function keyScores(k: number) {
        if (k == ui.K_LEFT || k == ui.K_UP) { scoresPage = (scoresPage + 6) % 7; sfx.move() }
        else if (k == ui.K_RIGHT || k == ui.K_DOWN) { scoresPage = (scoresPage + 1) % 7; sfx.move() }
        else if (k == ui.K_B || k == ui.K_A) { sfx.back(); setMode(M_MENU); sel = 4 }
    }

    // ============================================================
    //  my hero
    // ============================================================
    const HERO_ROWS = ["NAME", "BODY", "COLOR", "HAT", "POWER"]

    function renderHero(t: Image) {
        background(t)
        ui.header(t, "MY HERO")
        t.fillRect(4, 17, 46, 72, art.BLACK)
        t.fillRect(4, 79, 46, 10, art.DKGREEN)
        if (heroBig) t.drawTransparentImage(heroBig, 9, 25)
        ui.small(t, prof.name, 27 - prof.name.length * 3, 19, art.YELLOW)
        ui.small(t, "Lv " + prof.level, 6, 91, art.WHITE)
        ui.bar(t, 4, 99, 46, 5, prof.xp, prof.xpNeed(prof.level), art.YELLOW)
        for (let i = 0; i < HERO_ROWS.length; i++) {
            const y = 17 + i * 17
            const on = i == sel
            t.fillRect(54, y, 102, 14, on ? art.YELLOW : art.BLACK)
            t.drawRect(54, y, 102, 14, art.WHITE)
            const fg = on ? art.BLACK : art.WHITE
            ui.small(t, HERO_ROWS[i], 57, y + 4, on ? art.BLACK : art.LTGREY)
            let v = ""
            if (i == 0) v = prof.name
            else if (i == 1) v = prof.BODY_NAMES[prof.body]
            else if (i == 3) v = prof.HAT_NAMES[prof.hat]
            else if (i == 4) v = prof.ATTACKS[prof.attack]
            if (i == 2) {
                t.fillRect(112, y + 3, 38, 8, prof.COLOURS[prof.colour])
                t.drawRect(112, y + 3, 38, 8, fg)
            } else ui.small(t, v, 152 - v.length * 6, y + 4, fg)
        }
        const tip = sel == 0 ? "A: change name" : sel == 4 ? "New power: Lv 3,6,10,15,20" : "</>: change   B: done"
        ui.hint(t, tip)
    }

    function keyHero(k: number) {
        if (k == ui.K_UP) { sel = (sel + 4) % 5; sfx.move() }
        else if (k == ui.K_DOWN) { sel = (sel + 1) % 5; sfx.move() }
        else if (k == ui.K_LEFT || k == ui.K_RIGHT) {
            const d = k == ui.K_LEFT ? -1 : 1
            if (sel == 1) prof.body = (prof.body + 4 + d) % 4
            else if (sel == 2) prof.colour = (prof.colour + 8 + d) % 8
            else if (sel == 3) prof.hat = (prof.hat + 4 + d) % 4
            else if (sel == 4) {
                // only unlocked attacks
                let a = prof.attack
                for (let n = 0; n < 6; n++) {
                    a = (a + 6 + d) % 6
                    if (prof.attackUnlocked(a)) break
                }
                prof.attack = a
            } else return
            sfx.move()
            refreshHero()
            prof.save()
        } else if (k == ui.K_A && sel == 0) {
            const n = askName()
            if (n.length > 0) {
                prof.name = n
                prof.save()
                sfx.select()
            } else sfx.denied()
        } else if (k == ui.K_B || k == ui.K_A) {
            prof.save()
            sfx.back()
            setMode(M_MENU)
            sel = 5
        }
    }

    // ============================================================
    //  settings
    // ============================================================
    function renderSettings(t: Image) {
        background(t)
        ui.header(t, "SETTINGS")
        ui.option(t, "LEVEL", prof.DIFF_NAMES[prof.diff], 20, sel == 0)
        ui.option(t, "MUSIC", prof.musicOn ? "ON" : "OFF", 36, sel == 1)
        ui.option(t, "TEACHER", prof.unlockAll ? "ALL OPEN" : "NORMAL", 52, sel == 2)
        ui.item(t, "SWITCH PLAYER", 30, 70, 100, sel == 3)
        const help = [
            "EASY = more time per sum",
            "Background music on or off",
            "ALL OPEN = all worlds open",
            "Change to another student"
        ][sel]
        t.fillRect(0, 96, 160, 9, art.BLACK)
        ui.small(t, help, 80 - help.length * 3, 97, art.CYAN)
        ui.hint(t, "</>: change   B: back")
    }

    function keySettings(k: number) {
        if (k == ui.K_UP) { sel = (sel + 3) % 4; sfx.move() }
        else if (k == ui.K_DOWN) { sel = (sel + 1) % 4; sfx.move() }
        else if (k == ui.K_B) { prof.save(); sfx.back(); setMode(M_MENU); sel = 6 }
        else if (k == ui.K_LEFT || k == ui.K_RIGHT || k == ui.K_A) {
            const d = k == ui.K_LEFT ? -1 : 1
            if (sel == 0) prof.diff = (prof.diff + 3 + d) % 3
            else if (sel == 1) prof.musicOn = prof.musicOn ? 0 : 1
            else if (sel == 2) prof.unlockAll = prof.unlockAll ? 0 : 1
            else if (sel == 3 && k == ui.K_A) {
                prof.save()
                sfx.select()
                setMode(M_PROFILES)
                sel = prof.slot
                return
            } else return
            prof.save()
            sfx.move()
        }
    }

    // ============================================================
    //  radio battle: find / join / room
    // ============================================================
    function renderScan(t: Image) {
        background(t)
        ui.header(t, "RADIO BATTLE")
        const rooms = net.freshRooms()
        if (roomSel > rooms.length) roomSel = 0
        // row 0 = host my own room, then rooms heard
        ui.item(t, "HOST A ROOM", 14, 18, 132, roomSel == 0)
        if (rooms.length == 0) {
            const dots = Math.idiv(ms | 0, 400) % 4
            let d = ""
            for (let i = 0; i < dots; i++) d += "."
            ui.center(t, "Looking for rooms" + d, 44, art.WHITE)
            ui.center(t, "One player hosts,", 62, art.LTGREY)
            ui.center(t, "the others join.", 72, art.LTGREY)
        }
        for (let k = 0; k < rooms.length && k < 5; k++) {
            const r = rooms[k]
            const y = 34 + k * 14
            const on = roomSel == k + 1
            t.fillRect(14, y, 132, 13, on ? art.YELLOW : art.BLACK)
            t.drawRect(14, y, 132, 13, art.WHITE)
            const fg = on ? art.BLACK : art.WHITE
            t.print("JOIN " + net.roomNames[r], 18, y + 3, fg, image.font8)
            const info = net.roomPhase[r] ? "BUSY" : net.roomCount[r] + "/4"
            t.print(info, 142 - info.length * 6, y + 3, net.roomPhase[r] ? art.RED : fg, image.font8)
        }
        ui.small(t, "radio " + (net.heard % 1000), 100, 103, art.LTGREY)
        ui.hint(t, "A: ok   B: back")
    }

    function keyScan(k: number) {
        const rooms = net.freshRooms()
        const n = Math.min(5, rooms.length) + 1
        if (k == ui.K_UP) { roomSel = (roomSel + n - 1) % n; sfx.move() }
        else if (k == ui.K_DOWN) { roomSel = (roomSel + 1) % n; sfx.move() }
        else if (k == ui.K_B) { sfx.back(); setMode(M_MENU); sel = 3 }
        else if (k == ui.K_A) {
            if (roomSel == 0) {
                net.hostRoom()
                sfx.select()
                enterRoom()
                return
            }
            const r = rooms[roomSel - 1]
            if (r === undefined) return
            if (net.roomCount[r] >= 4) {
                sfx.denied()
                return
            }
            joinName = net.roomNames[r]
            sfx.select()
            net.joinRoom(net.roomIds[r])
            setMode(M_JOINING)
        }
    }

    function renderJoining(t: Image) {
        background(t)
        ui.panel(t, 10, 36, 140, 44)
        ui.center(t, "Joining " + joinName, 44, art.YELLOW)
        const dots = Math.idiv(ms | 0, 300) % 4
        let d = ""
        for (let i = 0; i < dots; i++) d += "."
        ui.center(t, "Saying hello" + d, 60, art.WHITE)
        ui.hint(t, "B: cancel")
    }

    function enterRoom() {
        seenRound = -1
        battleOn = false
        resultSaved = false
        setMode(M_ROOM)
        sfx.play(sfx.SONG_LOBBY)
    }

    // the strip at the top of the battle screen in a radio battle
    function versusHud(t: Image) {
        let x = 1
        for (let i = 0; i < net.MAX; i++) {
            if (!net.used[i]) continue
            const me = i == net.mySlot
            const nm = net.names[i].substr(0, 4)
            const c = net.done[i] ? art.GREEN : me ? art.YELLOW : art.WHITE
            ui.small(t, nm + " " + net.defeated[i], x, 2, c)
            x += 40
        }
    }

    function renderRoom(t: Image) {
        const ph = net.phase
        if (ph == net.P_PLAY && battleOn) {
            battle.render(t, versusHud)
            if (battle.finished()) {
                ui.panel(t, 20, 26, 120, 30)
                ui.center(t, "ALL MONSTERS BEATEN!", 31, art.GREEN)
                ui.center(t, "Waiting for others...", 43, art.WHITE)
            }
            const s = Math.idiv(net.timeLeft, 60) + ":" + (net.timeLeft % 60 < 10 ? "0" : "") + (net.timeLeft % 60)
            t.fillRect(66, 18, 28, 9, art.BLACK)
            t.print(s, 68, 19, net.timeLeft < 20 ? art.RED : art.WHITE, image.font5)
            return
        }
        background(t)
        if (ph == net.P_RESULT) {
            renderVersusResult(t)
            return
        }
        ui.header(t, "ROOM OF " + net.names[0])
        // players
        for (let i = 0; i < net.MAX; i++) {
            const x = 4 + i * 39
            t.fillRect(x, 17, 36, 40, net.used[i] ? (i == net.mySlot ? art.PURPLE : art.BLACK) : art.GREY)
            t.drawRect(x, 17, 36, 40, art.WHITE)
            if (net.used[i]) {
                if (net.looks[i]) t.drawTransparentImage(net.looks[i], x + 12, 19)
                ui.small(t, net.names[i], x + 18 - net.names[i].length * 3, 39, art.WHITE)
                ui.small(t, "Lv" + net.levels[i], x + 9, 48, art.YELLOW)
            } else ui.small(t, "...", x + 9, 33, art.LTGREY)
        }
        if (ph == net.P_COUNT) {
            const c = Math.idiv(net.countMs + 999, 1000)
            ui.panel(t, 40, 64, 80, 36)
            ui.center(t, "GET READY!", 68, art.YELLOW)
            if (c > 0) ui.shadowCenter(t, "" + c, 82, art.WHITE)
            return
        }
        // settings
        const host = net.role == net.HOST
        const rows = ["TOPIC", "LEVEL", "MONSTERS", "TIMER"]
        const vals = [maths.TOPIC_SHORT[net.topic], "" + net.level, "" + net.goal, TIMER_NAMES[net.timerIdx]]
        for (let i = 0; i < 4; i++) {
            const y = 60 + i * 12
            const on = host && sel == i
            t.fillRect(8, y, 144, 11, on ? art.YELLOW : art.BLACK)
            const fg = on ? art.BLACK : art.WHITE
            ui.small(t, rows[i], 12, y + 2, fg)
            t.print(vals[i], 110 - vals[i].length * 3, y + 2, fg, image.font8)
        }
        ui.hint(t, host ? (net.slotCount() < 2 ? "Waiting for players..." : "A: START!   B: close room") : "Host picks.   B: leave")
    }

    function renderVersusResult(t: Image) {
        ui.header(t, "BATTLE RESULTS")
        const order = net.ranking()
        for (let k = 0; k < order.length; k++) {
            const i = order[k]
            const y = 17 + k * 20
            t.fillRect(6, y, 148, 18, i == net.mySlot ? art.PURPLE : art.BLACK)
            t.drawRect(6, y, 148, 18, k == 0 ? art.YELLOW : art.GREY)
            t.print("" + (k + 1), 10, y + 5, k == 0 ? art.YELLOW : art.WHITE, image.font8)
            if (net.looks[i]) t.drawTransparentImage(net.looks[i], 18, y)
            t.print(net.names[i], 32, y + 2, art.WHITE, image.font8)
            const acc = net.askedN[i] > 0 ? Math.idiv(net.rightN[i] * 100, net.askedN[i]) : 0
            ui.small(t, net.defeated[i] + " monsters  " + acc + "%", 32, y + 11, art.LTGREY)
            if (k == 0) t.drawTransparentImage(art.crown, 80, y + 3)
            const s = "" + net.score[i]
            t.print(s, 150 - s.length * 6, y + 5, art.YELLOW, image.font8)
        }
        ui.hint(t, net.role == net.HOST ? "A: back to the room" : "Waiting for the host...")
    }

    function keyRoom(k: number) {
        const ph = net.phase
        if (ph == net.P_PLAY && battleOn) {
            if (k == ui.K_UP) battle.answer(0)
            else if (k == ui.K_LEFT) battle.answer(1)
            else if (k == ui.K_RIGHT) battle.answer(2)
            else if (k == ui.K_DOWN) battle.answer(3)
            else if (k == ui.K_A) battle.pressA()
            return
        }
        if (ph == net.P_RESULT) {
            if (k == ui.K_A && net.role == net.HOST) {
                sfx.select()
                net.hostToLobby()
            }
            return
        }
        if (ph != net.P_LOBBY) return
        if (k == ui.K_B) {
            net.leave()
            sfx.left()
            net.startScan()
            setMode(M_SCAN)
            return
        }
        if (net.role != net.HOST) return
        if (k == ui.K_UP) { sel = (sel + 3) % 4; sfx.move() }
        else if (k == ui.K_DOWN) { sel = (sel + 1) % 4; sfx.move() }
        else if (k == ui.K_LEFT || k == ui.K_RIGHT) {
            const d = k == ui.K_LEFT ? -1 : 1
            if (sel == 0) net.topic = (net.topic + 6 + d) % 6
            else if (sel == 1) net.level = (net.level + 7 + d) % 8 + 1
            else if (sel == 2) {
                const gi = GOALS.indexOf(net.goal)
                net.goal = GOALS[(gi + 4 + d) % 4]
            } else net.timerIdx = 1 + (net.timerIdx - 1 + 5 + d) % 5
            sfx.move()
            net.settingsChanged()
        } else if (k == ui.K_A) {
            if (net.slotCount() < 2) {
                sfx.denied()
                return
            }
            sfx.select()
            net.hostStart()
        }
    }

    function startVersusBattle() {
        battle.mode = battle.MODE_VERSUS
        battle.topic = net.topic
        battle.level = net.level
        battle.autoLevel = false
        battle.world = net.topic
        battle.stage = 0
        battle.goal = net.goal
        battle.hits = 4
        battle.monsterDmg = 15
        battle.timeMs = TIMER_SECS[net.timerIdx] * 1000
        maths.tables = 0
        maths.setSeed(net.seed)
        battle.start()
        battleOn = true
        resultSaved = false
        sfx.play(sfx.SONG_FIGHT)
        leds.show(leds.SWORD)
    }

    function updateRoom(dt: number) {
        net.update(dt)
        if (net.role == net.NONE) {
            showMsg(net.kicked || "Disconnected")
            return
        }
        const ph = net.phase
        if (ph == net.P_COUNT) {
            if (net.round != seenRound) {
                seenRound = net.round
                battleOn = false
                sfx.play(0)
            }
            const c = Math.idiv(net.countMs + 999, 1000)
            if (c != lastCount) {
                lastCount = c
                if (c > 0) sfx.countdown(false)
            }
        } else if (ph == net.P_PLAY) {
            if (!battleOn) {
                sfx.countdown(true)
                startVersusBattle()
            }
            battle.update(dt)
            // share my progress
            net.myDefeated = battle.defeated
            net.myScore = battle.score
            net.myHp = Math.max(0, battle.heroHp)
            net.myRight = battle.rightN
            net.myAsked = battle.askedN
            net.myDone = battle.finished()
            // combos hit everybody else
            while (battle.comboSent > 0) {
                battle.comboSent--
                net.sendAttack(Math.min(30, 10 + battle.combo * 2))
            }
            while (net.atkFrom.length > 0) {
                const from = net.atkFrom.shift()
                const p = net.atkPower.shift()
                battle.incoming(net.names[from], p)
            }
        } else if (ph == net.P_RESULT) {
            if (!resultSaved) {
                resultSaved = true
                battleOn = false
                lastCount = 9
                sfx.play(0)
                const order = net.ranking()
                if (order[0] == net.mySlot) {
                    prof.wins++
                    sfx.victory()
                    leds.show(leds.STAR)
                } else sfx.star()
                prof.battles++
                if (battle.bestCombo > prof.bestCombo) prof.bestCombo = battle.bestCombo
                const ups = prof.addXp(battle.xpGot + (order[0] == net.mySlot ? 50 : 15))
                if (ups > 0) sfx.levelUp()
                prof.save()
            }
        } else if (ph == net.P_LOBBY) {
            if (battleOn || resultSaved) {
                battleOn = false
                resultSaved = false
                sfx.play(sfx.SONG_LOBBY)
                leds.show(leds.DIGITS[Math.clamp(0, 5, net.mySlot + 1)])
            }
        }
    }

    function renderMsg(t: Image) {
        background(t)
        ui.panel(t, 6, 40, 148, 36)
        ui.center(t, msgText, 50, art.WHITE)
        ui.hint(t, "A: ok")
    }

    // ============================================================
    //  main loop
    // ============================================================
    function update() {
        const now = game.runtime()
        let dt = (now - lastTime) / 1000
        lastTime = now
        if (dt > 0.1) dt = 0.1
        ms += dt * 1000
        if (flashT > 0) flashT -= dt * 1000
        if (mode == M_BATTLE && !paused) {
            battle.update(dt)
            if (battle.over) endBattle()
        } else if (mode == M_JOINING) {
            net.update(dt)
            if (net.role == net.CLIENT) enterRoom()
            else if (net.role == net.NONE) showMsg(net.kicked || "No answer")
        } else if (mode == M_ROOM) updateRoom(dt)
    }

    function render(t: Image) {
        switch (mode) {
            case M_TITLE: renderTitle(t); break
            case M_PROFILES: renderProfiles(t); break
            case M_MENU: renderMenu(t); break
            case M_WORLDS: renderWorlds(t); break
            case M_STAGES: renderStages(t); break
            case M_INFO: renderInfo(t); break
            case M_BATTLE: renderBattle(t); break
            case M_RESULT: renderResult(t); break
            case M_ENDLESS: renderEndless(t); break
            case M_PRACTICE: renderPractice(t); break
            case M_SCORES: renderScores(t); break
            case M_HERO: renderHero(t); break
            case M_SETTINGS: renderSettings(t); break
            case M_SCAN: renderScan(t); break
            case M_JOINING: renderJoining(t); break
            case M_ROOM: renderRoom(t); break
            case M_MSG: renderMsg(t); break
        }
        if (flashT > 0) {
            t.fillRect(0, 100, 160, 11, art.RED)
            t.print(flashText, 80 - flashText.length * 3, 102, art.WHITE, image.font5)
        }
    }

    export function key(k: number) {
        if (busy) return
        switch (mode) {
            case M_TITLE:
                if (k == ui.K_A) {
                    sfx.select()
                    setMode(M_PROFILES)
                    sel = prof.slot
                }
                break
            case M_PROFILES: keyProfiles(k); break
            case M_MENU: keyMenu(k); break
            case M_WORLDS: keyWorlds(k); break
            case M_STAGES: keyStages(k); break
            case M_INFO: keyInfo(k); break
            case M_BATTLE: keyBattle(k); break
            case M_RESULT: keyResult(k); break
            case M_ENDLESS: keyEndless(k); break
            case M_PRACTICE: keyPractice(k); break
            case M_SCORES: keyScores(k); break
            case M_HERO: keyHero(k); break
            case M_SETTINGS: keySettings(k); break
            case M_SCAN: keyScan(k); break
            case M_JOINING:
                if (k == ui.K_B) {
                    net.leave()
                    sfx.back()
                    net.startScan()
                    setMode(M_SCAN)
                }
                break
            case M_ROOM: keyRoom(k); break
            case M_MSG:
                if (k == ui.K_A || k == ui.K_B) {
                    sfx.select()
                    net.startScan()
                    setMode(M_SCAN)
                }
                break
        }
    }

    function onMenu() {
        if (busy) return
        if (mode == M_BATTLE) {
            paused = !paused
            pauseSel = 0
            sfx.move()
        } else if (mode == M_ROOM && net.phase == net.P_PLAY) {
            // leaving in the middle of a radio battle
            net.leave()
            sfx.left()
            net.startScan()
            setMode(M_SCAN)
        }
    }

    // true while a battle is asking questions (used by tests)
    export function inBattle(): boolean {
        return (mode == M_BATTLE && !paused) || (mode == M_ROOM && battleOn)
    }

    function onUp() { key(ui.K_UP) }
    function onDown() { key(ui.K_DOWN) }
    function onLeft() { key(ui.K_LEFT) }
    function onRight() { key(ui.K_RIGHT) }
    function onA() { key(ui.K_A) }
    function onB() { key(ui.K_B) }

    export function start() {
        art.init()
        prof.loadGlobal()
        prof.load(prof.slot)
        refreshHero()
        logo1 = ui.bigText("MATHS", art.YELLOW, 3)
        logo2 = ui.bigText("MONSTER", art.GREEN, 3)
        logo3 = ui.bigText("BATTLE", art.RED, 2)
        logoS = [ui.bigText("MATHS", art.BLACK, 3), ui.bigText("MONSTER", art.BLACK, 3), ui.bigText("BATTLE", art.BLACK, 2)]
        titleMon = [art.monster(0, art.GREEN, false), art.monster(3, art.PURPLE, false), art.monster(4, art.ORANGE, false)]
        lastTime = game.runtime()
        scene.createRenderable(0, function (t: Image, cam: scene.Camera) {
            render(t)
        })
        game.onUpdate(update)
        controller.A.onEvent(ControllerButtonEvent.Pressed, onA)
        controller.B.onEvent(ControllerButtonEvent.Pressed, onB)
        controller.up.onEvent(ControllerButtonEvent.Pressed, onUp)
        controller.down.onEvent(ControllerButtonEvent.Pressed, onDown)
        controller.left.onEvent(ControllerButtonEvent.Pressed, onLeft)
        controller.right.onEvent(ControllerButtonEvent.Pressed, onRight)
        controller.menu.onEvent(ControllerButtonEvent.Pressed, onMenu)
        sfx.init()
        leds.init()
        net.init()
        setMode(M_TITLE)
    }
}

mm.start()
