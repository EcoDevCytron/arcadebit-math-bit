// ============================================================
//  MATH:BIT - screens and buttons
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
    const M_NAME = 17

    let mode = M_TITLE
    let sel = 0
    let ms = 0
    let lastTime = 0
    let msgText = ""
    let confirmDelete = false
    // the white-button panel (volume, brightness, music, quit/home) over any screen
    let panelOpen = false
    let panelSel = 0
    let panelChanged = false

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

    const VERSION = "1.0"
    let heroPics: Image[] = null
    let heroBig: Image = null

    export const TIMER_SECS = [0, 30, 20, 15, 10, 5]
    function timerName(i: number): string {
        return i == 0 ? txt.T("OFF", "TIADA") : TIMER_SECS[i] + "s"
    }
    function starsMax(): number {
        return prof.WORLDS * prof.STAGES * 3
    }
    const GOALS = [3, 5, 8, 10]

    // the help line on a screen with no free rows at the bottom: it pops up over
    // the bottom of the picture after HINT_IDLE ms with no key, and goes on the
    // next key (or screen). Only key presses count: Released never fires on a
    // real ARCADE:BIT.
    export const HINT_IDLE = 6000
    let lastKeyMs = 0
    function idleHint(t: Image, s: string) {
        if (ms - lastKeyMs > HINT_IDLE) ui.hint(t, s)
    }

    function setMode(m: number) {
        mode = m
        sel = 0
        lastKeyMs = ms
        if (panelOpen && panelChanged) {
            // the screen changed under the panel (e.g. the radio dropped): keep what was set
            prof.saveSound()
            prof.saveGlobal()
        }
        panelOpen = false
        panelChanged = false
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

    // names: up to 10 plain letters, digits and spaces (radio sends the first 6)
    function cleanName(s: string): string {
        let out = ""
        if (!s) return out
        const up = s.toUpperCase()
        for (let i = 0; i < up.length && out.length < prof.NAME_MAX; i++) {
            const c = up.charAt(i)
            if ((c >= "A" && c <= "Z") || (c >= "0" && c <= "9")) out += c
            else if (c == " " && out.length > 0) out += " "
        }
        while (out.length > 0 && out.charAt(out.length - 1) == " ") out = out.substr(0, out.length - 1)
        return out
    }

    function background(t: Image) {
        ui.backdrop(t, ms)
    }

    // ============================================================
    //  title
    // ============================================================
    function menuRow(t: Image, s: string, y: number, on: boolean) {
        if (on) {
            ui.box(t, 22, y - 2, 116, 12, art.BLUE)
            t.print(">", 26, y, art.YELLOW, image.font8)
        }
        ui.center(t, s, y, on ? art.WHITE : art.LTGREY)
    }

    function renderTitle(t: Image) {
        t.fill(art.BG)
        ui.box(t, 4, 3, 152, 44, art.WHITE)
        t.drawTransparentImage(logo.IMG, 10, 5)
        t.print("MATH", 32, 51, art.ORANGE, ui.BIG)
        t.print(":BIT", 80, 51, art.WHITE, ui.BIG)
        ui.center(t, txt.T("Beat monsters with maths!", "Matematik lawan raksasa!"), 69, art.CYAN)
        menuRow(t, txt.T("Play", "Main"), 82, sel == 0)
        menuRow(t, txt.T("Language: English", "Bahasa Malaysia"), 95, sel == 1)
        ui.tinyCenter(t, "\u00A9 2026 Cytron Technologies Sdn Bhd.", 107, art.LTGREY)
        ui.tinyCenter(t, "All rights reserved.", 114, art.LTGREY)
        ui.tiny(t, "V" + VERSION, 141, 114, art.GREY)
        // no help line here: the copyright needs the bottom rows, and Play / Language
        // with the > cursor explain themselves
    }

    function keyTitle(k: number) {
        if (k == ui.K_UP || k == ui.K_DOWN) { sel = 1 - sel; sfx.move() }
        else if (k == ui.K_A) {
            if (sel == 0) {
                sfx.select()
                setMode(M_PROFILES)
                sel = prof.slot
            } else {
                txt.lang = 1 - txt.lang
                prof.saveGlobal()
                sfx.select()
            }
        }
    }

    // ============================================================
    //  profiles
    // ============================================================
    function renderProfiles(t: Image) {
        background(t)
        ui.header(t, txt.T("WHO IS PLAYING?", "SIAPA YANG BERMAIN?"))
        for (let i = 0; i < prof.SLOTS; i++) {
            const nm = prof.slotName(i)
            const y = 24 + i * 20
            if (nm == "") ui.item(t, (i + 1) + ". " + txt.T("NEW PLAYER", "PEMAIN BARU"), 14, y, 132, sel == i)
            else {
                // a name can be 10 long: name on the left, level on the right
                const on = sel == i
                ui.box(t, 14, y, 132, 13, on ? art.BLUE : art.PANEL)
                if (on) t.print(">", 17, y + 3, art.YELLOW, image.font8)
                t.print((i + 1) + ". " + nm, 25, y + 3, on ? art.WHITE : art.LTGREY, image.font8)
                const lv = txt.T("Lv ", "Tp ") + prof.slotLevel(i)
                t.print(lv, 142 - lv.length * 6, y + 3, on ? art.YELLOW : art.LTGREY, image.font8)
            }
        }
        if (confirmDelete) {
            ui.panel(t, 10, 40, 140, 40)
            ui.frame(t, 10, 40, 140, 40, art.RED)
            ui.center(t, txt.T("Delete this player?", "Padam pemain ini?"), 48, art.YELLOW)
            ui.center(t, txt.T("A: yes   B: no", "A: ya   B: tidak"), 62, art.WHITE)
        }
        ui.hint(t, txt.T("A: PLAY   B: DELETE PLAYER", "A: MAIN   B: PADAM PEMAIN"))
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
                sfx.select()
                startName(true, sel)
            }
        }
    }

    // ============================================================
    //  main menu
    // ============================================================
    const MENU_N = 7
    function menuName(i: number): string {
        return txt.T(["ADVENTURE", "ENDLESS", "PRACTICE", "RADIO BATTLE", "HIGH SCORES", "MY HERO", "SETTINGS"][i],
            ["PENGEMBARAAN", "TANPA HENTI", "LATIHAN", "PERTEMPURAN RADIO", "MARKAH TINGGI", "WIRA SAYA", "TETAPAN"][i])
    }

    function renderMenu(t: Image) {
        background(t)
        ui.header(t, prof.name + txt.T("  Lv ", "  Tp ") + prof.level)
        // xp bar in the header
        ui.bar(t, 112, 3, 44, 6, prof.xp, prof.xpNeed(prof.level), art.YELLOW)
        for (let i = 0; i < MENU_N; i++) ui.item(t, menuName(i), 30, 17 + i * 13, 120, i == sel)
        if (heroPics) t.drawTransparentImage(heroPics[Math.idiv(ms | 0, 300) & 1], 8, 70)
        ui.smallCenter(t, prof.title(), 111, art.YELLOW)
        idleHint(t, txt.T("A: OK   B: PLAYERS", "A: OK   B: PEMAIN"))
    }

    function keyMenu(k: number) {
        const n = MENU_N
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
        ui.header(t, txt.T("ADVENTURE", "PENGEMBARAAN"))
        const ts = prof.totalStars() + "/" + starsMax()
        t.drawTransparentImage(art.star, 150 - ts.length * 6 - 9, 4)
        t.print(ts, 157 - ts.length * 6, 3, art.YELLOW, image.font8)
        const WC = [art.GREEN, art.PURPLE, art.ORANGE, art.CYAN, art.PINK, art.RED]
        for (let w = 0; w < prof.WORLDS; w++) {
            const y = 17 + w * 14
            const open = prof.worldOpen(w)
            const on = w == sel
            ui.box(t, 6, y, 148, 13, on ? art.BLUE : art.PANEL)
            t.fillRect(8, y + 2, 9, 9, open ? WC[w] : art.GREY)
            const fg = on ? art.WHITE : open ? art.LTGREY : art.GREY
            t.print(battle.worldName(w), 21, y + 3, fg, image.font8)
            if (open) {
                const s = prof.worldStars(w) + "/" + (prof.STAGES * 3)
                t.print(s, 150 - s.length * 6, y + 3, fg, image.font8)
            } else t.drawTransparentImage(art.lock, 142, y + 3)
        }
        ui.smallCenter(t, maths.topicName(sel), 102, art.CYAN)
        ui.hint(t, txt.T("A: GO   B: BACK", "A: PILIH   B: KEMBALI"))
    }

    function keyWorlds(k: number) {
        if (k == ui.K_UP) { sel = (sel + 5) % 6; sfx.move() }
        else if (k == ui.K_DOWN) { sel = (sel + 1) % 6; sfx.move() }
        else if (k == ui.K_B) { sfx.back(); setMode(M_MENU); sel = 0 }
        else if (k == ui.K_A) {
            if (!prof.worldOpen(sel)) {
                sfx.denied()
                flash(txt.T("Beat the last boss first!", "Kalahkan bos dahulu!"))
                return
            }
            worldSel = sel
            sfx.select()
            setMode(M_STAGES)
            // jump to the first stage not yet won
            let s = 0
            while (s < prof.STAGES - 1 && prof.stageOpen(worldSel, s + 1) && prof.starAt(worldSel, s) > 0) s++
            sel = s
        }
    }

    let flashText = ""
    let flashT = 0
    function flash(s: string) {
        flashText = s
        flashT = 1800
    }

    // stage n's position on the little map: 3 rows of 4, snaking
    function stageX(s: number): number {
        const row = Math.idiv(s, 4)
        const col = row % 2 == 1 ? 3 - s % 4 : s % 4
        return 22 + col * 38
    }
    function stageY(s: number): number {
        return 26 + Math.idiv(s, 4) * 27
    }

    function renderStages(t: Image) {
        background(t)
        ui.header(t, battle.worldName(worldSel))
        const last = prof.STAGES - 1
        // the path
        for (let s = 0; s < last; s++) {
            const x0 = stageX(s), y0 = stageY(s), x1 = stageX(s + 1), y1 = stageY(s + 1)
            const c = prof.stageOpen(worldSel, s + 1) ? art.LTGREY : art.PANEL
            t.drawLine(x0, y0, x1, y1, c)
            t.drawLine(x0 + 1, y0 + 1, x1 + 1, y1 + 1, c)
        }
        for (let s = 0; s <= last; s++) {
            const x = stageX(s)
            const y = stageY(s)
            const open = prof.stageOpen(worldSel, s)
            const bossNode = s == last
            const r = bossNode ? 9 : 7
            t.fillCircle(x, y, r + 1, s == sel ? art.YELLOW : art.BLACK)
            t.fillCircle(x, y, r - 1, open ? (bossNode ? art.RED : art.BLUE) : art.GREY)
            const label = bossNode ? "B" : "" + (s + 1)
            t.print(label, x + 1 - label.length * 3, y - 3, art.WHITE, image.font5)
            if (!open) t.drawTransparentImage(art.lock, x - 3, y - 4)
            const st = prof.starAt(worldSel, s)
            for (let k = 0; k < 3; k++) t.fillRect(x - 6 + k * 5, y + r + 3, 3, 3, k < st ? art.YELLOW : art.GREY)
        }
        const info = maths.levelName(topicOfWorld(worldSel), sel + 1)
        t.fillRect(0, 98, 160, 11, art.PANEL)
        t.print(info, 80 - info.length * 3, 101, art.WHITE, image.font5)
        ui.hint(t, txt.T("D-PAD: PICK   A: GO   B: BACK", "D-PAD: PILIH   A: MULA   B: KEMBALI"))
    }

    function topicOfWorld(w: number): number {
        return w < 5 ? w : maths.T_MIX
    }

    function keyStages(k: number) {
        if (k == ui.K_LEFT) { sel = Math.max(0, sel - 1); sfx.move() }
        else if (k == ui.K_RIGHT) { sel = Math.min(prof.STAGES - 1, sel + 1); sfx.move() }
        else if (k == ui.K_UP) { sel = Math.max(0, sel - 4); sfx.move() }
        else if (k == ui.K_DOWN) { sel = Math.min(prof.STAGES - 1, sel + 4); sfx.move() }
        else if (k == ui.K_B) { sfx.back(); setMode(M_WORLDS); sel = worldSel }
        else if (k == ui.K_A) {
            if (!prof.stageOpen(worldSel, sel)) {
                sfx.denied()
                flash(txt.T("Win the stage before!", "Menang peringkat sebelum!"))
                return
            }
            stageSel = sel
            sfx.select()
            setMode(M_INFO)
        }
    }

    function adventureTime(): number {
        const base = [30000, 20000, 12000][prof.diff]
        const t = topicOfWorld(worldSel)
        return base + (stageSel >= 6 ? 5000 : 0) + (t == maths.T_FRAC || t == maths.T_MIX ? 5000 : 0)
    }

    function renderInfo(t: Image) {
        background(t)
        ui.header(t, txt.T("STAGE ", "PERINGKAT ") + (worldSel + 1) + "-" + (stageSel + 1))
        ui.panel(t, 6, 17, 148, 91)
        const top = topicOfWorld(worldSel)
        ui.center(t, maths.topicName(top), 21, art.ORANGE)
        ui.center(t, maths.levelName(top, stageSel + 1), 32, art.WHITE)
        const boss = stageSel == prof.STAGES - 1
        ui.center(t, boss ? txt.T("BOSS: ", "BOS: ") + battle.bossName(worldSel) : txt.T("3 monsters to beat", "3 raksasa untuk dikalahkan"), 45, boss ? art.RED : art.CYAN)
        ui.center(t, txt.T("Time: ", "Masa: ") + Math.idiv(adventureTime(), 1000) + txt.T("s a question", "s satu soalan"), 56, art.LTGREY)
        ui.center(t, txt.T("Level: ", "Tahap: ") + prof.diffName(prof.diff), 66, art.LTGREY)
        const tip = ui.wrap(txt.T("TIP: ", "TIP: ") + maths.tip(top), 25)
        for (let i = 0; i < tip.length && i < 3; i++) ui.small(t, tip[i], 80 - tip[i].length * 3, 77 + i * 7, art.GREEN)
        ui.stars(t, 67, 99, prof.starAt(worldSel, stageSel))
        ui.hint(t, txt.T("A: FIGHT!   B: BACK", "A: LAWAN!   B: KEMBALI"))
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
        battle.hits = [2, 3, 4][prof.diff]
        battle.monsterDmg = [10, 15, 22][prof.diff]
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
        ui.header(t, txt.T("ENDLESS", "TANPA HENTI"))
        ui.smallCenter(t, txt.T("Beat monsters non-stop!", "Lawan raksasa tanpa henti!"), 17, art.WHITE)
        for (let i = 0; i < maths.TOPICS; i++) {
            prof.loadScores(i)
            const best = prof.hsScores.length ? "" + prof.hsScores[0] : "-"
            const y = 25 + i * 13
            ui.box(t, 10, y, 140, 12, i == sel ? art.BLUE : art.PANEL)
            const fg = i == sel ? art.WHITE : art.LTGREY
            t.print(maths.topicName(i), 14, y + 2, fg, image.font8)
            t.print(best, 146 - best.length * 6, y + 2, fg, image.font8)
        }
        ui.smallCenter(t, txt.T("Level: ", "Tahap: ") + prof.diffName(prof.diff), 103, art.LTGREY)
        ui.hint(t, txt.T("A: GO   B: BACK", "A: MULA   B: KEMBALI"))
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
            battle.monsterDmg = [10, 15, 22][prof.diff]
            battle.timeMs = [25000, 18000, 10000][prof.diff] + (sel >= 4 ? 5000 : 0)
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
        ui.header(t, txt.T("PRACTICE", "LATIHAN"))
        ui.smallCenter(t, txt.T("No losing - just learning!", "Tiada kalah, cuma belajar!"), 17, art.WHITE)
        ui.option(t, txt.T("TOPIC", "TOPIK"), maths.topicShort(prTopic), 25, sel == 0)
        ui.option(t, txt.T("LEVEL", "TAHAP"), prLevel == 0 ? txt.T("AUTO", "AUTO") : "" + prLevel, 39, sel == 1)
        ui.option(t, txt.T("TIMER", "MASA"), timerName(prTimer), 53, sel == 2)
        let y = 67
        if (prTopic == maths.T_MUL) {
            ui.option(t, txt.T("TABLE", "SIFIR"), prTable == 0 ? txt.T("BY LEVEL", "IKUT TAHAP") : prTable + "x", y, sel == 3)
            y += 14
        }
        ui.item(t, txt.T("START", "MULA"), 40, y, 80, sel == practiceRows() - 1)
        const lvName = prLevel == 0 ? txt.T("Harder as you improve", "Makin sukar ikut kemajuan") : maths.levelName(prTopic, prLevel)
        t.fillRect(0, 97, 160, 10, art.PANEL)
        t.print(lvName, 80 - lvName.length * 3, 99, art.CYAN, image.font5)
        ui.hint(t, txt.T("UP/DOWN: PICK   LEFT/RIGHT: CHANGE", "ATAS/BAWAH: PILIH   KIRI/KANAN: UBAH"))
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
            } else if (sel == 1) prLevel = (prLevel + maths.MAX_LEVEL + 1 + d) % (maths.MAX_LEVEL + 1)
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
    }

    function keyBattle(k: number) {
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
                resStars = acc >= 80 ? 3 : acc >= 60 ? 2 : 1
                const wasOpen = prof.worldOpen(worldSel + 1 < 6 ? worldSel + 1 : 5)
                prof.setStars(worldSel, stageSel, resStars)
                battle.xpGot += 20 + resStars * 10
                resTitle = txt.T("VICTORY!", "MENANG!")
                const bossStage = stageSel == prof.STAGES - 1
                if (bossStage && worldSel < 5 && !wasOpen) resUnlock = txt.T("NEW WORLD: ", "DUNIA BARU: ") + battle.worldName(worldSel + 1)
                else if (bossStage && worldSel == 5) resUnlock = txt.T("YOU BEAT THE CHAOS DRAGON!", "NAGA KUCAR TELAH KALAH!")
            } else resTitle = txt.T("DEFEATED...", "KALAH...")
        } else if (battle.mode == battle.MODE_ENDLESS) {
            resTitle = txt.T("GAME OVER", "TAMAT")
            resLines.push(txt.T("Score: ", "Mata: ") + battle.score + txt.T("  Monsters: ", "  Raksasa: ") + battle.defeated)
            resPlace = prof.addScore(endTopic, prof.name, battle.score, battle.level)
        } else resTitle = txt.T("PRACTICE DONE", "LATIHAN SELESAI")
        resLines.push(txt.T("Right: ", "Betul: ") + battle.rightN + " / " + battle.askedN + "  (" + acc + "%)")
        resLines.push(txt.T("Best combo: ", "Kombo terbaik: ") + battle.bestCombo)
        resLines.push("XP: +" + battle.xpGot)
        if (battle.bestCombo > prof.bestCombo) prof.bestCombo = battle.bestCombo
        const oldLevel = prof.level
        resUps = prof.addXp(battle.xpGot)
        if (resUps > 0) {
            for (let a = 0; a < prof.ATTACKS; a++)
                if (prof.ATTACK_LEVEL[a] > oldLevel && prof.ATTACK_LEVEL[a] <= prof.level) {
                    if (resUnlock == "") resUnlock = txt.T("NEW ATTACK: ", "SERANGAN BARU: ") + prof.attackName(a)
                    else resUnlock2 = txt.T("NEW ATTACK: ", "SERANGAN BARU: ") + prof.attackName(a)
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
        ui.panel(t, 6, 6, 148, 104)
        ui.frame(t, 6, 6, 148, 104, art.BLUE)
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
            ui.center(t, txt.T("NEW HIGH SCORE! #", "MARKAH TINGGI BARU! #") + (resPlace + 1), y, art.GREEN)
            y += 10
        }
        if (resUps > 0) {
            ui.center(t, txt.T("LEVEL UP!  Lv ", "NAIK TAHAP!  Tp ") + prof.level, y, (Math.idiv(ms | 0, 200) & 1) ? art.YELLOW : art.ORANGE)
            y += 10
        }
        // xp bar
        ui.bar(t, 30, y + 1, 100, 6, prof.xp, prof.xpNeed(prof.level), art.YELLOW)
        y += 10
        if (resUnlock != "") ui.small(t, resUnlock, 80 - resUnlock.length * 3, y, art.CYAN)
        if (resUnlock2 != "") ui.small(t, resUnlock2, 80 - resUnlock2.length * 3, y + 8, art.CYAN)
        if (battle.mode == battle.MODE_ADVENTURE && !battle.won)
            ui.smallCenter(t, txt.T("Tip: try PRACTICE first!", "Tip: cuba LATIHAN dahulu!"), 100, art.LTGREY)
        ui.hint(t, battle.mode == battle.MODE_ADVENTURE ? txt.T("A: NEXT   B: MAP", "A: SETERUSNYA   B: PETA") : txt.T("A: AGAIN   B: MENU", "A: LAGI   B: MENU"))
    }

    function keyResult(k: number) {
        if (battle.mode == battle.MODE_ADVENTURE) {
            if (k == ui.K_A) {
                // the next stage (or the same one again if lost)
                if (battle.won && stageSel < prof.STAGES - 1) stageSel++
                else if (battle.won && stageSel == prof.STAGES - 1) {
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
            ui.header(t, txt.T("MY STATS", "STATISTIK SAYA"))
            ui.panel(t, 6, 17, 148, 93)
            for (let i = 0; i < 5; i++) {
                const y = 22 + i * 11
                const acc = prof.accuracy(i)
                ui.small(t, maths.topicShort(i), 10, y, art.WHITE)
                ui.bar(t, 56, y, 44, 6, acc, 100, acc >= 80 ? art.GREEN : acc >= 50 ? art.YELLOW : art.ORANGE)
                ui.small(t, acc + "%", 104, y, art.LTGREY)
                ui.small(t, "" + prof.asked[i], 150 - ("" + prof.asked[i]).length * 6, y, art.GREY)
            }
            ui.small(t, txt.T("MIX counts in each topic", "CAMPUR dikira ikut topik"), 10, 76, art.GREY)
            ui.small(t, txt.T("Stars ", "Bintang ") + prof.totalStars() + "/" + starsMax(), 10, 85, art.YELLOW)
            ui.small(t, txt.T("Best combo ", "Kombo terbaik ") + prof.bestCombo, 10, 94, art.ORANGE)
            ui.small(t, txt.T("Radio wins ", "Menang radio ") + prof.wins + "/" + prof.battles, 10, 103, art.CYAN)
        } else {
            const tp = scoresPage - 1
            ui.header(t, txt.T("BEST: ", "TERBAIK: ") + maths.topicName(tp))
            prof.loadScores(tp)
            ui.panel(t, 10, 20, 140, 72)
            if (prof.hsNames.length == 0) ui.center(t, txt.T("No scores yet!", "Belum ada markah!"), 50, art.LTGREY)
            for (let i = 0; i < prof.hsNames.length; i++) {
                const y = 25 + i * 13
                const c = i == 0 ? art.YELLOW : art.WHITE
                t.print((i + 1) + ". " + prof.hsNames[i], 13, y, c, image.font8)   // 10 letters end at x 90
                ui.small(t, txt.T("Lv", "Tp") + prof.hsLevels[i], 96, y + 1, art.LTGREY)
                const s = "" + prof.hsScores[i]
                t.print(s, 145 - s.length * 6, y, c, image.font8)
            }
            ui.smallCenter(t, txt.T("Endless mode scores", "Markah mod Tanpa Henti"), 98, art.LTGREY)
        }
        const pg = (scoresPage + 1) + "/7"
        ui.hint(t, txt.T("LEFT/RIGHT: PAGE " + pg + "   B: BACK", "KIRI/KANAN: HALAMAN " + pg + "   B: KEMBALI"))
    }

    function keyScores(k: number) {
        if (k == ui.K_LEFT || k == ui.K_UP) { scoresPage = (scoresPage + 6) % 7; sfx.move() }
        else if (k == ui.K_RIGHT || k == ui.K_DOWN) { scoresPage = (scoresPage + 1) % 7; sfx.move() }
        else if (k == ui.K_B || k == ui.K_A) { sfx.back(); setMode(M_MENU); sel = 4 }
    }

    // ============================================================
    //  my hero
    // ============================================================
    function heroRow(i: number): string {
        return txt.T(["NAME", "BODY", "COLOUR", "HAT", "POWER"][i], ["NAMA", "BADAN", "WARNA", "TOPI", "KUASA"][i])
    }

    const HERO_ROWS = 6       // NAME BODY COLOUR HAT POWER, then OK
    function renderHero(t: Image) {
        background(t)
        ui.header(t, txt.T("MY HERO", "WIRA SAYA"))
        ui.box(t, 4, 17, 46, 72, art.PANEL)
        t.fillRect(4, 79, 46, 10, art.GREEN)
        if (heroBig) t.drawTransparentImage(heroBig, 9, 25)
        // the panel is 46 wide: a long name is shown in the NAME row only
        if (prof.name.length <= 7) ui.small(t, prof.name, 27 - prof.name.length * 3, 19, art.YELLOW)
        ui.small(t, txt.T("Lv ", "Tp ") + prof.level, 6, 92, art.WHITE)
        ui.bar(t, 4, 100, 46, 5, prof.xp, prof.xpNeed(prof.level), art.YELLOW)
        for (let i = 0; i < 5; i++) {
            const y = 17 + i * 15
            const on = i == sel
            ui.box(t, 54, y, 102, 13, on ? art.BLUE : art.PANEL)
            const fg = on ? art.WHITE : art.LTGREY
            ui.small(t, heroRow(i), 57, y + 4, on ? art.YELLOW : art.LTGREY)
            let v = ""
            if (i == 0) v = prof.name
            else if (i == 1) v = prof.bodyName(prof.body)
            else if (i == 3) v = prof.hatName(prof.hat)
            else if (i == 4) v = prof.attackName(prof.attack)
            if (i == 2) {
                t.fillRect(112, y + 3, 38, 8, prof.COLOURS[prof.colour])
                t.drawRect(112, y + 3, 38, 8, art.WHITE)
            } else ui.small(t, v, 152 - v.length * 6, y + 4, fg)
        }
        // OK: finish the design (always green so it is easy to find)
        const okOn = sel == 5
        ui.box(t, 54, 92, 102, 13, art.GREEN)
        if (okOn) {
            ui.frame(t, 54, 92, 102, 13, art.YELLOW)
            t.print(">", 58, 95, art.YELLOW, image.font8)
        }
        ui.centerAt(t, "OK", 105, 95, okOn ? art.WHITE : art.BG)
        const tip = sel == 0 ? txt.T("A: change your name", "A: tukar nama") : sel == 4 ? txt.T("New power: Lv 3,6,10,15,20", "Kuasa baru Tp 3,6,10,15,20")
            : sel == 5 ? txt.T("A: save my hero", "A: simpan wira saya") : txt.T("LEFT/RIGHT or A: change", "KIRI/KANAN atau A: tukar")
        ui.smallCenter(t, tip, 110, art.CYAN)       // the help line of this screen
    }

    function keyHero(k: number) {
        if (k == ui.K_UP) { sel = (sel + HERO_ROWS - 1) % HERO_ROWS; sfx.move() }
        else if (k == ui.K_DOWN) { sel = (sel + 1) % HERO_ROWS; sfx.move() }
        else if (k == ui.K_LEFT || k == ui.K_RIGHT || (k == ui.K_A && sel >= 1 && sel <= 4)) {
            // A on BODY / COLOUR / HAT / POWER changes it, like RIGHT
            const d = k == ui.K_LEFT ? -1 : 1
            if (sel == 1) prof.body = (prof.body + 4 + d) % 4
            else if (sel == 2) prof.colour = (prof.colour + 8 + d) % 8
            else if (sel == 3) prof.hat = (prof.hat + 4 + d) % 4
            else if (sel == 4) {
                // only unlocked attacks
                let a = prof.attack
                for (let n = 0; n < prof.ATTACKS; n++) {
                    a = (a + prof.ATTACKS + d) % prof.ATTACKS
                    if (prof.attackUnlocked(a)) break
                }
                prof.attack = a
            } else return
            sfx.move()
            refreshHero()
            prof.save()
        } else if (k == ui.K_A && sel == 0) {
            sfx.select()
            startName(false, prof.slot)
        } else if (k == ui.K_B || (k == ui.K_A && sel == 5)) {
            // OK and B both keep the design (every change is already saved) and go to the menu
            prof.save()
            if (k == ui.K_A) sfx.select()
            else sfx.back()
            setMode(M_MENU)
            sel = 5
        }
    }

    // ============================================================
    //  name entry: a grid of letters and digits, then SPACE, DEL, OK.
    //  LEFT/RIGHT walk through the keys in order (A, B, C ... 9,
    //  SPACE, DEL, OK) and UP/DOWN jump a row. Hold a direction and
    //  it keeps moving: after 400 ms, then every 80 ms.
    // ============================================================
    const NAME_KEYS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789"
    const NAME_COLS = 9
    const NK_SPACE = 36
    const NK_DEL = 37
    const NK_OK = 38
    const NK_COUNT = 39
    // the engine raises the first Repeated as soon as the delay has passed, then one per interval.
    // Only Pressed and Repeated are used: Released never arrives on a real ARCADE:BIT.
    export const REPEAT_DELAY = 400
    export const REPEAT_EVERY = 80
    export let nameText = ""
    export let nameSel = 0
    let nameNew = false                   // true: a new player in slot nameSlot
    let nameSlot = 0

    function startName(isNew: boolean, slot: number) {
        nameNew = isNew
        nameSlot = slot
        nameText = isNew ? "" : prof.name
        nameSel = nameText.length >= prof.NAME_MAX ? NK_OK : 0
        setMode(M_NAME)
    }

    // the top-left corner of key i
    function nameKeyX(i: number): number {
        return i < NK_SPACE ? 8 + (i % NAME_COLS) * 16 : 8 + (i - NK_SPACE) * 49
    }
    function nameKeyY(i: number): number {
        return i < NK_SPACE ? 36 + Math.idiv(i, NAME_COLS) * 13 : 90
    }

    function renderName(t: Image) {
        background(t)
        ui.header(t, nameNew ? txt.T("NEW PLAYER", "PEMAIN BARU") : txt.T("YOUR NAME", "NAMA ANDA"))
        const n = prof.NAME_MAX
        // the name so far, one box per letter
        ui.box(t, 18, 16, 124, 17, art.BLACK)
        for (let i = 0; i < n; i++) {
            const x = 20 + i * 12
            if (i < nameText.length) t.print(nameText.charAt(i), x + 3, 20, art.WHITE, image.font8)
            const cursor = i == nameText.length && (Math.idiv(ms | 0, 300) & 1) == 0
            t.fillRect(x + 1, 29, 10, 1, cursor ? art.YELLOW : art.GREY)
        }
        const count = nameText.length + "/" + n
        ui.small(t, count, 157 - count.length * 6, 4, art.LTGREY)
        // the keys
        for (let i = 0; i < NK_COUNT; i++) {
            const x = nameKeyX(i)
            const y = nameKeyY(i)
            const on = i == nameSel
            const w = i < NK_SPACE ? 15 : 46
            let fill = on ? art.BLUE : art.PANEL
            if (i == NK_OK) fill = on ? art.BLUE : art.GREEN
            ui.box(t, x, y, w, 12, fill)
            if (on) ui.frame(t, x, y, w, 12, art.YELLOW)
            const fg = on ? art.WHITE : i == NK_OK ? art.BG : art.LTGREY
            let s = ""
            if (i < NK_SPACE) s = NAME_KEYS.charAt(i)
            else if (i == NK_SPACE) s = txt.T("SPACE", "RUANG")
            else if (i == NK_DEL) s = txt.T("DEL", "PADAM")
            else s = "OK"
            t.print(s, x + (w >> 1) - s.length * 3, y + 2, fg, image.font8)
        }
        ui.smallCenter(t, txt.T("A: type   B: delete", "A: taip   B: padam"), 103, art.CYAN)
        ui.hint(t, txt.T("HOLD AN ARROW: MOVE FAST   OK: DONE", "TAHAN ANAK PANAH: LAJU   OK: SIAP"))
    }

    function nameMove(k: number) {
        const s = nameSel
        if (k == ui.K_RIGHT) nameSel = (s + 1) % NK_COUNT
        else if (k == ui.K_LEFT) nameSel = (s + NK_COUNT - 1) % NK_COUNT
        else if (k == ui.K_DOWN) {
            if (s < NK_SPACE - NAME_COLS) nameSel = s + NAME_COLS
            else if (s < NK_SPACE) nameSel = NK_SPACE + Math.idiv(s % NAME_COLS, 3)
            else nameSel = (s - NK_SPACE) * 3 + 1                       // back to the top row
        } else if (k == ui.K_UP) {
            if (s >= NAME_COLS && s < NK_SPACE) nameSel = s - NAME_COLS
            else if (s < NAME_COLS) nameSel = NK_SPACE + Math.idiv(s, 3)  // round to the bottom row
            else nameSel = NK_SPACE - NAME_COLS + (s - NK_SPACE) * 3 + 1
        }
    }

    function nameDone() {
        const n = cleanName(nameText)
        if (n.length == 0) {
            sfx.denied()
            flash(txt.T("Type a name first", "Taip nama dahulu"))
            return
        }
        sfx.select()
        if (nameNew) {
            prof.create(nameSlot, n)
            net.profileChanged()
            refreshHero()
            setMode(M_HERO)
        } else {
            prof.name = n
            prof.save()
            net.profileChanged()
            setMode(M_HERO)
        }
    }

    function nameCancel() {
        sfx.back()
        if (nameNew) {
            setMode(M_PROFILES)
            sel = nameSlot
        } else setMode(M_HERO)
    }

    function keyName(k: number) {
        if (k == ui.K_UP || k == ui.K_DOWN || k == ui.K_LEFT || k == ui.K_RIGHT) {
            nameMove(k)
            sfx.move()
        } else if (k == ui.K_B) {
            // B rubs out the last letter; with nothing left it goes back
            if (nameText.length > 0) { nameText = nameText.substr(0, nameText.length - 1); sfx.move() }
            else nameCancel()
        } else if (k == ui.K_A) {
            if (nameSel == NK_OK) { nameDone(); return }
            if (nameSel == NK_DEL) {
                if (nameText.length > 0) { nameText = nameText.substr(0, nameText.length - 1); sfx.move() }
                else sfx.denied()
                return
            }
            const c = nameSel == NK_SPACE ? " " : NAME_KEYS.charAt(nameSel)
            // no space first or two in a row, and at most 10
            if (nameText.length >= prof.NAME_MAX || (c == " " && (nameText.length == 0 || nameText.charAt(nameText.length - 1) == " "))) {
                sfx.denied()
                return
            }
            nameText += c
            sfx.select()
            if (nameText.length >= prof.NAME_MAX) nameSel = NK_OK     // full: jump to OK
        }
    }

    // ============================================================
    //  the white (MENU) button: sound and screen panel
    //  UP/DOWN choose, LEFT/RIGHT change, A on the last row,
    //  B or MENU closes. A single-player battle waits while it is open.
    // ============================================================
    function panelAction(): string {
        if (mode == M_TITLE) return ""
        if (mode == M_BATTLE) return battle.mode == battle.MODE_PRACTICE ? txt.T("FINISH PRACTICE", "TAMAT LATIHAN") : txt.T("QUIT BATTLE", "KELUAR")
        if (mode == M_ROOM || mode == M_JOINING) return txt.T("LEAVE THE ROOM", "KELUAR BILIK")
        return txt.T("HOME SCREEN", "SKRIN UTAMA")
    }
    function panelRows(): number {
        return panelAction() == "" ? 3 : 4
    }

    function openPanel() {
        panelOpen = true
        panelSel = 0
        panelChanged = false
        sfx.move()
    }
    function closePanel() {
        panelOpen = false
        // write to flash only when something changed
        if (panelChanged) {
            prof.saveSound()
            prof.saveGlobal()
        }
        panelChanged = false
        sfx.back()
    }

    function renderPanel(t: Image) {
        const rows = panelRows()
        const x = 12, y = 16, w = 136
        const h = 34 + rows * 15
        ui.box(t, x + 2, y + 2, w, h, art.BLACK)
        ui.box(t, x, y, w, h, art.PANEL)
        ui.frame(t, x, y, w, h, art.BLUE)
        t.fillRect(x + 1, y + 1, w - 2, 11, art.BLUE)
        ui.centerAt(t, txt.T("SOUND & SCREEN", "BUNYI & SKRIN"), 80, y + 3, art.WHITE)
        const labels = [txt.T("VOLUME", "KELANTANGAN"), txt.T("BRIGHTNESS", "KECERAHAN"), txt.T("MUSIC", "MUZIK")]
        for (let i = 0; i < rows; i++) {
            const yy = y + 16 + i * 15
            const on = i == panelSel
            ui.box(t, x + 4, yy, w - 8, 13, on ? art.BLUE : art.BG)
            if (on) t.print(">", x + 6, yy + 3, art.YELLOW, image.font8)
            if (i == 3) {
                const s = panelAction()
                ui.centerAt(t, s, 80, yy + 3, on ? art.WHITE : art.ORANGE)
                continue
            }
            ui.small(t, labels[i], x + 14, yy + 4, on ? art.WHITE : art.LTGREY)
            if (i < 2) {
                const v = i == 0 ? prof.volume : prof.bright
                for (let b = 0; b < 10; b++)
                    t.fillRect(x + w - 48 + b * 4, yy + 10 - b, 3, b + 2, b < v ? (on ? art.YELLOW : art.CYAN) : art.GREY)
            } else {
                const s = prof.musicOn ? txt.T("ON", "HIDUP") : txt.T("OFF", "MATI")
                t.print(s, x + w - 10 - s.length * 6, yy + 3, on ? art.WHITE : art.LTGREY, image.font8)
            }
        }
        const by = y + 20 + rows * 15
        ui.smallCenter(t, txt.T("LEFT/RIGHT: change", "KIRI/KANAN: ubah"), by, art.CYAN)
        const note = mode == M_ROOM && net.phase == net.P_PLAY ? txt.T("The battle goes on!", "Pertempuran diteruskan!")
            : mode == M_BATTLE ? txt.T("Paused.  B: back to it", "Rehat.  B: sambung") : txt.T("B: close", "B: tutup")
        ui.smallCenter(t, note, by + 8, mode == M_ROOM ? art.ORANGE : art.LTGREY)
    }

    function keyPanel(k: number) {
        const rows = panelRows()
        if (k == ui.K_B || k == ui.K_MENU) { closePanel(); return }
        if (k == ui.K_UP) { panelSel = (panelSel + rows - 1) % rows; sfx.move() }
        else if (k == ui.K_DOWN) { panelSel = (panelSel + 1) % rows; sfx.move() }
        else if (k == ui.K_LEFT || k == ui.K_RIGHT || k == ui.K_A) {
            const d = k == ui.K_LEFT ? -1 : 1
            if (panelSel < 3) panelChanged = true
            if (panelSel == 0 && k != ui.K_A) {
                prof.volume = Math.clamp(0, 10, prof.volume + d)
                prof.applySound()
                sfx.move()          // so you hear the new volume
            } else if (panelSel == 1 && k != ui.K_A) {
                prof.bright = Math.clamp(1, 10, prof.bright + d)
                prof.applySound()
                sfx.move()
            } else if (panelSel == 2) {
                prof.musicOn = prof.musicOn ? 0 : 1
                sfx.move()
            } else if (panelSel == 3 && k == ui.K_A) panelGo()
        }
    }

    // the last row: quit the battle, leave the radio room, or go home
    function panelGo() {
        closePanel()
        if (mode == M_BATTLE) {
            if (battle.mode == battle.MODE_PRACTICE || battle.mode == battle.MODE_ENDLESS) endBattle()
            else { setMode(M_STAGES); sel = stageSel }
        } else if (mode == M_ROOM || mode == M_JOINING) {
            net.leave()
            sfx.left()
            net.startScan()
            setMode(M_SCAN)
        } else {
            setMode(M_TITLE)
        }
    }

    // ============================================================
    //  settings
    // ============================================================
    function renderSettings(t: Image) {
        background(t)
        ui.header(t, txt.T("SETTINGS", "TETAPAN"))
        ui.option(t, txt.T("LEVEL", "TAHAP"), prof.diffName(prof.diff), 17, sel == 0)
        ui.option(t, txt.T("MUSIC", "MUZIK"), prof.musicOn ? txt.T("ON", "HIDUP") : txt.T("OFF", "MATI"), 32, sel == 1)
        ui.option(t, txt.T("TEACHER", "GURU"), prof.unlockAll ? txt.T("ALL OPEN", "SEMUA") : txt.T("NORMAL", "BIASA"), 47, sel == 2)
        ui.option(t, txt.T("LANGUAGE", "BAHASA"), txt.T("ENGLISH", "MALAYSIA"), 62, sel == 3)
        ui.item(t, txt.T("SWITCH PLAYER", "TUKAR PEMAIN"), 24, 79, 112, sel == 4)
        const help = [
            txt.T("EASY = more time per sum", "MUDAH = lebih masa"),
            txt.T("Background music on or off", "Muzik latar: hidup/mati"),
            txt.T("ALL OPEN = all worlds open", "SEMUA = semua dunia dibuka"),
            txt.T("English or Bahasa Malaysia", "English / Bahasa Malaysia"),
            txt.T("Change to another student", "Tukar kepada murid lain")
        ][sel]
        t.fillRect(0, 97, 160, 10, art.PANEL)
        ui.small(t, help, 80 - help.length * 3, 99, art.CYAN)
        ui.hint(t, txt.T("LEFT/RIGHT: CHANGE   B: BACK", "KIRI/KANAN: UBAH   B: KEMBALI"))
    }

    function keySettings(k: number) {
        if (k == ui.K_UP) { sel = (sel + 4) % 5; sfx.move() }
        else if (k == ui.K_DOWN) { sel = (sel + 1) % 5; sfx.move() }
        else if (k == ui.K_B) { prof.save(); sfx.back(); setMode(M_MENU); sel = 6 }
        else if (k == ui.K_LEFT || k == ui.K_RIGHT || k == ui.K_A) {
            const d = k == ui.K_LEFT ? -1 : 1
            if (sel == 0) prof.diff = (prof.diff + 3 + d) % 3
            else if (sel == 1) prof.musicOn = prof.musicOn ? 0 : 1
            else if (sel == 2) prof.unlockAll = prof.unlockAll ? 0 : 1
            else if (sel == 3) txt.lang = 1 - txt.lang
            else if (sel == 4 && k == ui.K_A) {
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
        ui.header(t, txt.T("RADIO BATTLE", "PERTEMPURAN RADIO"))
        const rooms = net.freshRooms()
        if (roomSel > rooms.length) roomSel = 0
        // row 0 = host my own room, then rooms heard
        ui.item(t, txt.T("HOST A ROOM", "BUKA BILIK"), 14, 18, 132, roomSel == 0)
        if (rooms.length == 0) {
            const dots = Math.idiv(ms | 0, 400) % 4
            let d = ""
            for (let i = 0; i < dots; i++) d += "."
            ui.center(t, txt.T("Looking for rooms", "Mencari bilik") + d, 44, art.WHITE)
            ui.center(t, txt.T("One player hosts,", "Seorang buka bilik,"), 62, art.LTGREY)
            ui.center(t, txt.T("the others join.", "yang lain sertai."), 72, art.LTGREY)
        }
        for (let k = 0; k < rooms.length && k < 5; k++) {
            const r = rooms[k]
            const y = 34 + k * 14
            const on = roomSel == k + 1
            ui.box(t, 14, y, 132, 13, on ? art.BLUE : art.PANEL)
            const fg = on ? art.WHITE : art.LTGREY
            t.print(txt.T("JOIN ", "SERTAI ") + net.roomNames[r], 18, y + 3, fg, image.font8)
            const info = net.roomPhase[r] ? txt.T("BUSY", "SIBUK") : net.roomCount[r] + "/4"
            t.print(info, 142 - info.length * 6, y + 3, net.roomPhase[r] ? art.RED : fg, image.font8)
        }
        ui.small(t, "radio " + (net.heard % 1000), 100, 104, art.GREY)
        ui.hint(t, txt.T("A: OK   B: BACK", "A: OK   B: KEMBALI"))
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
        ui.center(t, txt.T("Joining ", "Menyertai ") + joinName, 44, art.YELLOW)
        const dots = Math.idiv(ms | 0, 300) % 4
        let d = ""
        for (let i = 0; i < dots; i++) d += "."
        ui.center(t, txt.T("Saying hello", "Menyapa") + d, 60, art.WHITE)
        ui.hint(t, txt.T("B: CANCEL", "B: BATAL"))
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
                ui.center(t, txt.T("ALL MONSTERS BEATEN!", "SEMUA RAKSASA KALAH!"), 31, art.GREEN)
                ui.center(t, txt.T("Waiting for others...", "Tunggu yang lain..."), 43, art.WHITE)
            }
            const s = Math.idiv(net.timeLeft, 60) + ":" + (net.timeLeft % 60 < 10 ? "0" : "") + (net.timeLeft % 60)
            t.fillRect(66, 18, 28, 9, art.BG)
            t.print(s, 68, 19, net.timeLeft < 20 ? art.RED : art.WHITE, image.font5)
            return
        }
        background(t)
        if (ph == net.P_RESULT) {
            renderVersusResult(t)
            return
        }
        ui.header(t, txt.T("ROOM OF ", "BILIK ") + net.names[0])
        // players
        for (let i = 0; i < net.MAX; i++) {
            const x = 4 + i * 39
            ui.box(t, x, 17, 36, 38, net.used[i] ? (i == net.mySlot ? art.BLUE : art.PANEL) : art.GREY)
            if (net.used[i]) {
                if (net.looks[i]) t.drawTransparentImage(net.looks[i], x + 12, 19)
                ui.small(t, net.names[i], x + 18 - net.names[i].length * 3, 39, art.WHITE)
                ui.small(t, txt.T("Lv", "Tp") + net.levels[i], x + 9, 48, art.YELLOW)
            } else ui.small(t, "...", x + 9, 33, art.LTGREY)
        }
        if (ph == net.P_COUNT) {
            const c = Math.idiv(net.countMs + 999, 1000)
            ui.panel(t, 40, 64, 80, 36)
            ui.center(t, txt.T("GET READY!", "BERSEDIA!"), 68, art.YELLOW)
            if (c > 0) ui.shadowCenter(t, "" + c, 82, art.WHITE)
            return
        }
        // settings
        const host = net.role == net.HOST
        const rows = [txt.T("TOPIC", "TOPIK"), txt.T("LEVEL", "TAHAP"), txt.T("MONSTERS", "RAKSASA"), txt.T("TIMER", "MASA")]
        const vals = [maths.topicShort(net.topic), "" + net.level, "" + net.goal, timerName(net.timerIdx)]
        for (let i = 0; i < 4; i++) {
            const y = 57 + i * 13
            const on = host && sel == i
            ui.box(t, 8, y, 144, 12, on ? art.BLUE : art.PANEL)
            const fg = on ? art.WHITE : art.LTGREY
            ui.small(t, rows[i], 12, y + 2, fg)
            t.print(vals[i], 110 - vals[i].length * 3, y + 2, fg, image.font8)
        }
        ui.hint(t, host ? (net.slotCount() < 2 ? txt.T("WAITING FOR PLAYERS...   B: CLOSE", "MENUNGGU PEMAIN...   B: TUTUP") : txt.T("A: START!   B: CLOSE ROOM", "A: MULA!   B: TUTUP BILIK")) : txt.T("THE HOST PICKS.   B: LEAVE", "HOS MEMILIH.   B: KELUAR"))
    }

    function renderVersusResult(t: Image) {
        ui.header(t, txt.T("BATTLE RESULTS", "KEPUTUSAN"))
        const order = net.ranking()
        for (let k = 0; k < order.length; k++) {
            const i = order[k]
            const y = 17 + k * 20
            ui.box(t, 6, y, 148, 18, i == net.mySlot ? art.BLUE : art.PANEL)
            if (k == 0) ui.frame(t, 6, y, 148, 18, art.YELLOW)
            t.print("" + (k + 1), 10, y + 5, k == 0 ? art.YELLOW : art.WHITE, image.font8)
            if (net.looks[i]) t.drawTransparentImage(net.looks[i], 18, y)
            t.print(net.names[i], 32, y + 2, art.WHITE, image.font8)
            const acc = net.askedN[i] > 0 ? Math.idiv(net.rightN[i] * 100, net.askedN[i]) : 0
            ui.small(t, net.defeated[i] + txt.T(" monsters  ", " raksasa  ") + acc + "%", 32, y + 11, art.LTGREY)
            if (k == 0) t.drawTransparentImage(art.crown, 80, y + 3)
            const s = "" + net.score[i]
            t.print(s, 150 - s.length * 6, y + 5, art.YELLOW, image.font8)
        }
        ui.hint(t, net.role == net.HOST ? txt.T("A: BACK TO THE ROOM", "A: KEMBALI KE BILIK") : txt.T("WAITING FOR THE HOST...", "MENUNGGU HOS..."))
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
            else if (sel == 1) net.level = (net.level - 1 + maths.MAX_LEVEL + d) % maths.MAX_LEVEL + 1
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
            showMsg(net.kicked || txt.T("Disconnected", "Terputus"))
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
        ui.frame(t, 6, 40, 148, 36, art.RED)
        ui.center(t, msgText, 54, art.WHITE)
        ui.hint(t, txt.T("A: OK", "A: OK"))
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
        if (mode == M_BATTLE && !panelOpen) {      // the panel pauses the battle and its timer
            battle.update(dt)
            if (battle.over) endBattle()
        } else if (mode == M_JOINING) {
            net.update(dt)
            if (net.role == net.CLIENT) enterRoom()
            else if (net.role == net.NONE) showMsg(net.kicked || txt.T("No answer", "Tiada jawapan"))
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
            case M_NAME: renderName(t); break
        }
        if (flashT > 0) {
            t.fillRect(0, 109, 160, 11, art.RED)
            t.print(flashText, 80 - flashText.length * 3, 112, art.WHITE, image.font5)
        }
        if (panelOpen) renderPanel(t)
    }

    export function key(k: number) {
        lastKeyMs = ms
        if (panelOpen) { keyPanel(k); return }
        switch (mode) {
            case M_TITLE: keyTitle(k); break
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
            case M_NAME: keyName(k); break
            case M_MSG:
                if (k == ui.K_A || k == ui.K_B) {
                    sfx.select()
                    net.startScan()
                    setMode(M_SCAN)
                }
                break
        }
    }

    // the white button opens (or closes) the sound and screen panel on every screen.
    // Our handler replaces MakeCode's own system menu.
    function onMenu() {
        lastKeyMs = ms
        if (panelOpen) closePanel()
        else openPanel()
    }
    export function panelIsOpen(): boolean {
        return panelOpen
    }

    // true while a battle is asking questions (used by tests)
    export function inBattle(): boolean {
        return (mode == M_BATTLE && !panelOpen) || (mode == M_ROOM && battleOn)
    }

    // holding a direction on the name screen repeats it
    function onRepeat(k: number) {
        if (mode == M_NAME && !panelOpen) key(k)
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
        prof.loadSound()
        prof.load(prof.slot)
        refreshHero()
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
        controller.setRepeatDefault(REPEAT_DELAY, REPEAT_EVERY)
        controller.up.onEvent(ControllerButtonEvent.Repeated, function () { onRepeat(ui.K_UP) })
        controller.down.onEvent(ControllerButtonEvent.Repeated, function () { onRepeat(ui.K_DOWN) })
        controller.left.onEvent(ControllerButtonEvent.Repeated, function () { onRepeat(ui.K_LEFT) })
        controller.right.onEvent(ControllerButtonEvent.Repeated, function () { onRepeat(ui.K_RIGHT) })
        sfx.init()
        leds.init()
        net.init()
        setMode(M_TITLE)
    }
}

mm.start()
