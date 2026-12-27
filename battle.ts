// ============================================================
//  MATH:BIT - the battle screen
//
//  A question appears with 4 answers on the D-pad
//  (UP / LEFT / RIGHT / DOWN). Right answer: your hero attacks.
//  Wrong answer or time up: the monster attacks you, and the
//  game shows the right answer until A is pressed, so there is
//  time to learn it (radio battles move on by themselves).
//
//  Answer quickly for a speed bonus. Answers in a row build a
//  COMBO: x1.5 damage at 3, x2 at 6, x3 at 10.
// ============================================================

namespace battle {
    export const MODE_ADVENTURE = 0
    export const MODE_ENDLESS = 1
    export const MODE_PRACTICE = 2
    export const MODE_VERSUS = 3

    const P_ENTER = 0
    const P_ASK = 1
    const P_ATTACK = 2
    const P_DEFEAT = 3
    const P_HURT = 4
    const P_EXPLAIN = 5
    const P_KO = 6
    const P_DONE = 7

    const ATTACK_MS = 800
    const HURT_MS = 700
    const DEFEAT_MS = 1000
    const ENTER_MS = 600

    export function worldName(w: number): string {
        return txt.T(["PLUS MEADOW", "MINUS SWAMP", "TIMES TOWER", "FROZEN CAVES", "FRACTION FOREST", "CHAOS VOLCANO"][w],
            ["PADANG TAMBAH", "PAYA TOLAK", "MENARA SIFIR", "GUA BEKU", "HUTAN PECAHAN", "GUNUNG KUCAR"][w])
    }
    export function bossName(w: number): string {
        return txt.T(["ADDER KING", "MINUS HYDRA", "TIMES TITAN", "FROST FIEND", "FRACTO DRAGON", "CHAOS DRAGON"][w],
            ["RAJA TAMBAH", "HIDRA TOLAK", "GERGASI SIFIR", "RAKSASA BEKU", "NAGA PECAHAN", "NAGA KUCAR"][w])
    }
    function monsterName(k: number): string {
        return txt.T(["SLIME", "BAT", "SHROOM", "GHOST", "ROBOT"][k], ["LENDIR", "KELAWAR", "CENDAWAN", "HANTU", "ROBOT"][k])
    }
    const WORLD_COL = [art.GREEN, art.PURPLE, art.ORANGE, art.CYAN, art.PINK, art.RED]

    // ---------------- setup (filled in before start) ----------------
    export let mode = MODE_ADVENTURE
    export let topic = 0
    export let level = 1
    export let autoLevel = false
    export let timeMs = 15000          // 0 = no time limit
    export let world = 0
    export let stage = 0
    export let goal = 3                // monsters to defeat (0 = endless)
    export let hits = 4                // right answers to defeat a normal monster
    export let monsterDmg = 20

    // ---------------- results ----------------
    export let over = false
    export let won = false
    export let defeated = 0
    export let combo = 0
    export let bestCombo = 0
    export let rightN = 0
    export let askedN = 0
    export let score = 0
    export let xpGot = 0
    export let heroHp = 100
    export const HERO_MAX = 100
    export let comboSent = 0           // versus: attacks to send (read + cleared by the game)
    export let knockOuts = 0

    let phase = P_ENTER
    let phaseT = 0
    let qLeft = 0
    let qTime = 0
    let picked = -1
    let monHp = 0
    let monMax = 0
    let monKind = 0
    let boss = false
    let monName = ""
    let monImg: Image = null
    let heroImg: Image = null
    let bgImg: Image = null
    let qImg: Image = null
    let panel: Image = null
    let panelKey = -1
    let rightRun = 0
    let wrongRun = 0
    let lastDmg = 0
    let superHit = false
    let shake = 0
    let ms = 0
    let lockMs = 0
    let comboShow = 0
    let incomingName = ""
    let incomingT = 0
    let heroFlash = 0
    let lastTick = 0

    // floating words
    const popText: string[] = ["", "", "", ""]
    const popX: number[] = [0, 0, 0, 0]
    const popY: number[] = [0, 0, 0, 0]
    const popC: number[] = [0, 0, 0, 0]
    const popT: number[] = [0, 0, 0, 0]
    let popNext = 0

    function pop(s: string, x: number, y: number, c: number) {
        const k = popNext
        popNext = (popNext + 1) % 4
        popText[k] = s
        popX[k] = x - s.length * 3
        popY[k] = y
        popC[k] = c
        popT[k] = 1000
    }

    // ============================================================
    //  start
    // ============================================================
    export function start() {
        over = false
        won = false
        defeated = 0
        combo = 0
        bestCombo = 0
        rightN = 0
        askedN = 0
        score = 0
        xpGot = 0
        heroHp = HERO_MAX
        comboSent = 0
        knockOuts = 0
        rightRun = 0
        wrongRun = 0
        shake = 0
        incomingT = 0
        for (let i = 0; i < 4; i++) popT[i] = 0
        const hero = art.player(prof.body, prof.COLOURS[prof.colour], prof.hat)
        heroImg = art.scale(hero[0], 2)
        makeBackground()
        newMonster()
    }

    function makeBackground() {
        const w = world
        const im = image.create(160, 62)
        const sky = [art.CYAN, art.GREY, art.BLUE, art.BG, art.PANEL, art.BLACK][w]
        const ground = [art.GREEN, art.PANEL, art.GREY, art.LTGREY, art.GREEN, art.GREY][w]
        im.fill(sky)
        // things far away
        for (let i = 0; i < 9; i++) {
            const x = i * 20 + Math.randomRange(-4, 4)
            const h = Math.randomRange(8, 18)
            if (w == 0) im.fillCircle(x, 50, h, art.BLUE)                    // far hills
            else if (w == 1) im.fillRect(x, 50 - h, 3, h, art.PURPLE)        // reeds
            else if (w == 2) im.fillRect(x, 20, 12, 30, art.ORANGE)          // tower bricks
            else if (w == 3) {                                               // icicles
                for (let k = 0; k < 4; k++) im.drawLine(x + 3 - k, 0, x + 3, h - k * 3, art.CYAN)
            } else if (w == 4) {                                             // trees
                im.fillRect(x + 4, 30, 3, 20, art.GREY)
                im.fillCircle(x + 5, 26, 8, art.PINK)
            } else {                                                         // lava glow
                im.fillCircle(x, 54, h >> 1, art.RED)
                im.setPixel(x, 20 + h, art.ORANGE)
            }
        }
        if (w == 2) for (let y = 22; y < 50; y += 6) im.drawLine(0, y, 159, y, art.PANEL)
        if (w == 0 || w == 3) for (let i = 0; i < 12; i++) im.setPixel(Math.randomRange(0, 159), Math.randomRange(1, 20), art.WHITE)
        im.fillRect(0, 50, 160, 12, ground)
        im.drawLine(0, 50, 159, 50, art.BLACK)
        bgImg = im
    }

    function newMonster() {
        boss = mode == MODE_ADVENTURE && goal > 0 && defeated == goal - 1 && stage == prof.STAGES - 1
        if (mode == MODE_VERSUS) monKind = defeated % 5
        else monKind = boss ? art.BOSS : (stage + defeated + world) % 5
        const col = mode == MODE_ENDLESS || mode == MODE_VERSUS ? WORLD_COL[defeated % 6] : WORLD_COL[world]
        monImg = art.monster(monKind, col, boss)
        let h = hits
        if (mode == MODE_ENDLESS) h = 2 + Math.idiv(defeated, 4)
        if (boss) h = hits * 2
        monMax = h * 10
        monHp = monMax
        monName = boss ? bossName(world) : monsterName(monKind)
        if (mode == MODE_ENDLESS && autoLevel) level = Math.min(maths.MAX_LEVEL, 1 + Math.idiv(defeated, 3))
        setPhase(P_ENTER)
    }

    let hurtDone = false
    function setPhase(p: number) {
        hurtDone = false
        phase = p
        phaseT = 0
    }

    function nextQuestion() {
        maths.make(topic, level)
        askedN++
        picked = -1
        qTime = questionTime()
        qLeft = qTime
        lockMs = 250
        lastTick = 99
        // big letters if the question is short
        const s = maths.text
        const im = image.create(s.length * 6, 8)
        im.print(s, 0, 0, art.WHITE, image.font8)
        qImg = s.length <= 12 ? art.scale(im, 2) : im
        panelKey = -1
        setPhase(P_ASK)
    }

    function questionTime(): number {
        if (timeMs <= 0) return 0
        let t = timeMs
        // endless gets quicker after the top level
        if (mode == MODE_ENDLESS && defeated > 34) t = Math.max(5000, t - (defeated - 34) * 500)
        return t
    }

    export function isBoss(): boolean {
        return boss
    }

    // ============================================================
    //  input
    // ============================================================
    // dir: 0 up, 1 left, 2 right, 3 down
    export function answer(dir: number) {
        if (phase != P_ASK || lockMs > 0 || over) return
        picked = dir
        panelKey = -1
        if (dir == maths.correct) onRight()
        else onWrong(false)
    }

    export function pressA() {
        if (phase == P_EXPLAIN && phaseT > 400) afterExplain()
    }

    // somebody in a radio battle hit us with a combo attack
    export function incoming(who: string, power: number) {
        if (over || phase == P_KO || phase == P_DONE) return
        incomingName = who
        incomingT = 1500
        heroHp -= power
        heroFlash = 400
        shake = 300
        sfx.hurt()
        pop("-" + power, 24, 20, art.RED)
        if (heroHp <= 0) knockOut()
    }

    function knockOut() {
        heroHp = 0
        combo = 0
        knockOuts++
        setPhase(P_KO)
        leds.flash(leds.SKULL, 1500)
    }

    // ============================================================
    //  right / wrong
    // ============================================================
    function onRight() {
        rightN++
        rightRun++
        wrongRun = 0
        combo++
        bestCombo = Math.max(bestCombo, combo)
        prof.right[maths.qTopic]++
        prof.asked[maths.qTopic]++
        // damage: 10, + speed bonus up to 5, x combo
        let dmg = 10
        if (qTime > 0) dmg += Math.idiv(5 * qLeft, qTime)
        else dmg += 3
        let mul = 2
        if (combo >= 10) mul = 6
        else if (combo >= 6) mul = 4
        else if (combo >= 3) mul = 3
        dmg = Math.idiv(dmg * mul, 2)
        lastDmg = dmg
        superHit = combo >= 5
        score += dmg
        const xp = 4 + level + Math.min(combo, 10)
        xpGot += xp
        sfx.correct()
        leds.flash(leds.TICK, 500)
        if (combo >= 3) {
            comboShow = 1200
            if (combo % 3 == 0) {
                sfx.combo(combo)
                if (mode == MODE_VERSUS) comboSent++
            }
        }
        // auto level: 4 right in a row = harder
        if (autoLevel && mode != MODE_ENDLESS && rightRun >= 4 && level < maths.MAX_LEVEL) {
            level++
            rightRun = 0
            pop(txt.T("LEVEL UP ", "NAIK TAHAP ") + level, 80, 30, art.GREEN)
        }
        playAttackSound()
        setPhase(P_ATTACK)
    }

    function onWrong(timeUp: boolean) {
        rightRun = 0
        wrongRun++
        combo = 0
        prof.asked[maths.qTopic]++
        if (timeUp) pop(txt.T("TIME UP!", "MASA TAMAT!"), 80, 30, art.ORANGE)
        sfx.wrong()
        leds.flash(leds.CROSS, 500)
        if (autoLevel && mode != MODE_ENDLESS && wrongRun >= 2 && level > 1) {
            level--
            wrongRun = 0
        }
        setPhase(P_HURT)
    }

    function playAttackSound() {
        switch (prof.attack) {
            case 0: sfx.slash(); break
            case 1: sfx.fire(); break
            case 2: sfx.zap(); break
            case 3: sfx.ice(); break
            case 4: sfx.beam(); break
            default: sfx.fire(); break
        }
    }

    function afterExplain() {
        if (heroHp <= 0) {
            if (mode == MODE_VERSUS) knockOut()
            else finish(false)
            return
        }
        nextQuestion()
    }

    function finish(w: boolean) {
        over = true
        won = w
        setPhase(P_DONE)
    }

    // ============================================================
    //  update
    // ============================================================
    export function update(dt: number) {
        const dms = dt * 1000
        ms += dms
        phaseT += dms
        if (lockMs > 0) lockMs -= dms
        if (shake > 0) shake -= dms
        if (comboShow > 0) comboShow -= dms
        if (incomingT > 0) incomingT -= dms
        if (heroFlash > 0) heroFlash -= dms
        for (let i = 0; i < 4; i++) if (popT[i] > 0) {
            popT[i] -= dms
        }

        switch (phase) {
            case P_ENTER:
                if (phaseT >= ENTER_MS) nextQuestion()
                break
            case P_ASK:
                if (qTime > 0) {
                    qLeft -= dms
                    const sec = Math.idiv(qLeft | 0, 1000)
                    if (sec < 3 && sec != lastTick && qLeft > 0) {
                        lastTick = sec
                        sfx.tick()
                    }
                    if (qLeft <= 0) {
                        qLeft = 0
                        picked = -1
                        panelKey = -1
                        onWrong(true)
                    }
                }
                break
            case P_ATTACK:
                if (phaseT >= ATTACK_MS * 0.55 && lastDmg > 0) {
                    monHp -= lastDmg
                    pop("-" + lastDmg, 116, 16, superHit ? art.YELLOW : art.WHITE)
                    if (superHit) shake = 350
                    sfx.monsterHit()
                    lastDmg = 0
                }
                if (phaseT >= ATTACK_MS) {
                    if (monHp <= 0) {
                        monHp = 0
                        sfx.defeat()
                        setPhase(P_DEFEAT)
                    } else nextQuestion()
                }
                break
            case P_DEFEAT:
                if (phaseT >= DEFEAT_MS) {
                    defeated++
                    score += 25
                    xpGot += boss ? 40 : 10
                    // a little healing after every monster
                    if (mode != MODE_VERSUS) heroHp = Math.min(HERO_MAX, heroHp + 20)
                    if (goal > 0 && defeated >= goal) {
                        if (mode == MODE_VERSUS) setPhase(P_DONE)
                        else finish(true)
                    } else newMonster()
                }
                break
            case P_HURT:
                if (phaseT >= HURT_MS * 0.5 && !hurtDone) {
                    hurtDone = true
                    let d = monsterDmg + (boss ? 5 : 0)
                    if (mode == MODE_PRACTICE) d = 0
                    heroHp -= d
                    heroFlash = 400
                    shake = 300
                    sfx.hurt()
                    if (d > 0) pop("-" + d, 24, 20, art.RED)
                }
                if (phaseT >= HURT_MS) {
                    panelKey = -1
                    setPhase(P_EXPLAIN)
                }
                break
            case P_EXPLAIN:
                // learning moment: the right answer stays until A is pressed
                // (a radio battle can't wait, so it moves on by itself)
                if (mode == MODE_VERSUS && phaseT >= 2500) afterExplain()
                break
            case P_KO:
                if (phaseT >= 3000) {
                    heroHp = 60
                    nextQuestion()
                }
                break
        }
    }

    // versus: finished all the monsters?
    export function finished(): boolean {
        return phase == P_DONE
    }

    // ============================================================
    //  drawing
    // ============================================================
    export function render(t: Image, hudVersus: (t: Image) => void) {
        let ox = 0
        let oy = 0
        if (shake > 0) {
            ox = Math.randomRange(-2, 2)
            oy = Math.randomRange(-1, 1)
        }
        t.drawImage(bgImg, ox, oy)

        // ---- hero ----
        let hx = 10
        if (phase == P_ATTACK) {
            const f = phaseT / ATTACK_MS
            hx += f < 0.3 ? Math.idiv((phaseT | 0) * 20, ATTACK_MS) : f < 0.7 ? 6 : Math.idiv((ATTACK_MS - phaseT | 0) * 20, ATTACK_MS)
        }
        const heroVisible = !(heroFlash > 0 && (Math.idiv(ms | 0, 60) & 1)) && !(phase == P_KO && (Math.idiv(ms | 0, 200) & 1))
        if (heroVisible) t.drawTransparentImage(heroImg, hx + ox, 51 - heroImg.height + oy)
        if (phase == P_KO) ui.shadow(t, txt.T("KNOCKED OUT!", "TUMPAS!"), 2 + ox, 30, art.RED)

        // ---- monster ----
        const mw = monImg.width
        const mh = monImg.height
        let mx = 116 - (mw >> 1)
        let my = 51 - mh
        if (phase == P_ENTER) mx += Math.idiv((ENTER_MS - phaseT | 0) * 60, ENTER_MS)
        if (phase == P_HURT) {
            const f = phaseT / HURT_MS
            if (f < 0.5) mx -= Math.idiv((phaseT | 0) * 50, HURT_MS)
            else mx -= Math.idiv((HURT_MS - phaseT | 0) * 50, HURT_MS)
        }
        if (phase == P_ASK || phase == P_EXPLAIN) my += (Math.idiv(ms | 0, 400) & 1)
        let showMon = true
        if (phase == P_DEFEAT) {
            showMon = (Math.idiv(phaseT | 0, 80) & 1) == 0
            my += Math.idiv((phaseT | 0) * 20, DEFEAT_MS)
        }
        if (phase == P_ATTACK && phaseT > ATTACK_MS * 0.55 && phaseT < ATTACK_MS * 0.75) showMon = (Math.idiv(ms | 0, 50) & 1) == 0
        if (showMon && phase != P_DONE) t.drawTransparentImage(monImg, mx + ox, Math.max(11, my) + oy)

        // ---- attack effect ----
        if (phase == P_ATTACK) drawEffect(t, 116 + ox, 51 - (mh >> 1) + oy, phaseT / ATTACK_MS)

        // ---- bars ----
        ui.bar(t, 4, 12, 40, 5, heroHp, HERO_MAX, heroHp > 30 ? art.GREEN : art.RED)
        if (phase != P_DONE) {
            ui.bar(t, 92, 12, 64, 5, monHp, monMax, boss ? art.PURPLE : art.RED)
            ui.small(t, monName, 156 - monName.length * 6, 18, art.WHITE)
        }

        // ---- top strip ----
        t.fillRect(0, 0, 160, 10, art.BG)
        if (mode == MODE_VERSUS) hudVersus(t)
        else {
            let left = ""
            if (mode == MODE_ADVENTURE) left = (world + 1) + "-" + (stage + 1) + " " + (defeated + 1) + "/" + goal
            else if (mode == MODE_ENDLESS) left = txt.T("SCORE ", "MATA ") + score
            else left = txt.T("PRACTICE Lv", "LATIHAN Tp") + level
            ui.small(t, left, 2, 2, art.WHITE)
        }
        if (combo >= 2 && mode != MODE_VERSUS) {
            const cs = txt.T("COMBO x", "KOMBO x") + combo
            ui.small(t, cs, 158 - cs.length * 6, 2, combo >= 10 ? art.PINK : combo >= 6 ? art.ORANGE : combo >= 3 ? art.YELLOW : art.LTGREY)
        }
        if (comboShow > 0 && combo >= 3 && (combo % 3 == 0)) {
            const s = combo >= 10 ? txt.T("MEGA COMBO!", "KOMBO MEGA!") : combo >= 6 ? txt.T("SUPER COMBO!", "KOMBO SUPER!") : txt.T("COMBO!", "KOMBO!")
            ui.shadowCenter(t, s, 28, (Math.idiv(ms | 0, 100) & 1) ? art.YELLOW : art.ORANGE)
        }
        if (incomingT > 0) {
            const s = incomingName + txt.T(" ATTACKS!", " MENYERANG!")
            ui.shadowCenter(t, s, 38, art.RED)
        }

        // ---- floating words ----
        for (let i = 0; i < 4; i++)
            if (popT[i] > 0) ui.shadow(t, popText[i], popX[i], Math.max(11, popY[i] - Math.idiv(1000 - popT[i] | 0, 40)), popC[i])

        // ---- question + answers ----
        drawPanel(t)
        if (phase == P_ASK && qTime > 0) {
            const w = Math.idiv(Math.max(0, qLeft | 0) * 160, qTime)
            t.fillRect(0, 80, 160, 3, art.GREY)
            t.fillRect(0, 80, w, 3, qLeft < 3000 ? art.RED : qLeft < qTime / 2 ? art.YELLOW : art.GREEN)
        }
    }

    // box positions for UP, LEFT, RIGHT, DOWN
    const BX = [56, 4, 108, 56]
    const BY = [85, 96, 96, 107]

    function drawPanel(t: Image) {
        const key = phase == P_EXPLAIN ? 2 : phase == P_ASK || phase == P_HURT || phase == P_ATTACK ? 1 : 0
        if (key != panelKey || !panel) {
            panelKey = key
            const p = image.create(160, 58)
            p.fill(art.BG)
            p.drawLine(0, 0, 159, 0, art.BLUE)
            if (key == 0) {
                // between questions
            } else if (key == 2) {
                ui.center(p, txt.T("The answer is:", "Jawapannya:"), 3, art.LTGREY)
                const e = maths.explain
                p.print(e, 80 - e.length * 3, 11, art.GREEN, image.font8)
            } else if (qImg) {
                p.drawTransparentImage(qImg, 80 - (qImg.width >> 1), qImg.height > 8 ? 2 : 6)
            }
            if (key != 0) {
                for (let i = 0; i < 4; i++) {
                    const x = BX[i]
                    const y = BY[i] - 62
                    let bgc = art.BLUE
                    if (key == 2 && i == maths.correct) bgc = art.GREEN
                    else if (key == 2 && i == picked) bgc = art.RED
                    else if (key == 1 && picked == i) bgc = i == maths.correct ? art.GREEN : art.RED
                    ui.box(p, x, y, 48, 11, bgc)
                    const s = maths.options[i]
                    p.print(s, x + 24 - s.length * 3, y + 2, art.WHITE, image.font8)
                }
                // little D-pad in the middle
                p.fillRect(78, 35, 5, 13, art.GREY)
                p.fillRect(74, 39, 13, 5, art.GREY)
                p.setPixel(80, 36, art.WHITE)
                p.setPixel(80, 46, art.WHITE)
                p.setPixel(75, 41, art.WHITE)
                p.setPixel(85, 41, art.WHITE)
                if (key == 2 && mode != MODE_VERSUS) {
                    const nx = txt.T("A: next", "A: terus")
                    p.print(nx, 158 - nx.length * 6, 49, art.YELLOW, image.font5)
                }
            }
            panel = p
        }
        t.drawImage(panel, 0, 62)
    }

    // ---------------- attack effects ----------------
    function drawEffect(t: Image, cx: number, cy: number, f: number) {
        const a = prof.attack
        const big = superHit
        if (a == 0) {
            // three sword slashes
            for (let k = 0; k < 3; k++) {
                const s = f * 3 - k * 0.6
                if (s <= 0 || s > 1.4) continue
                const len = Math.min(1, s) * 28
                const x0 = cx - 14 + k * 6
                const y0 = cy - 14
                t.drawLine(x0, y0, x0 + len, y0 + len, art.WHITE)
                t.drawLine(x0 + 1, y0, x0 + len + 1, y0 + len, big ? art.YELLOW : art.LTGREY)
            }
        } else if (a == 1 || a == 5) {
            // fireball (or meteor from the sky)
            const meteor = a == 5
            if (f < 0.55) {
                const g = f / 0.55
                const x = meteor ? cx + 30 - g * 30 : 30 + (cx - 30) * g
                const y = meteor ? -10 + (cy + 10) * g : cy - Math.sin(g * Math.PI) * 14
                const r = meteor ? 9 : big ? 6 : 4
                t.fillCircle(x, y, r, meteor ? art.GREY : art.RED)
                t.fillCircle(x, y, r - 2, art.ORANGE)
                t.fillCircle(x - 1, y - 1, Math.max(1, r - 4), art.YELLOW)
            } else {
                const g = (f - 0.55) / 0.45
                const r = (meteor || big ? 26 : 16) * g
                t.drawCircle(cx, cy, r, art.ORANGE)
                t.drawCircle(cx, cy, r * 0.7, art.YELLOW)
                t.drawCircle(cx, cy, r * 0.4, art.RED)
            }
        } else if (a == 2) {
            // lightning from the sky
            if ((Math.idiv(ms | 0, 40) & 1) == 0 || f > 0.4) {
                let x = cx
                let y = 0
                const col = (Math.idiv(ms | 0, 60) & 1) ? art.YELLOW : art.WHITE
                for (let k = 0; k < 6; k++) {
                    const nx = cx + Math.randomRange(-8, 8)
                    const ny = Math.idiv(cy * (k + 1), 6)
                    t.drawLine(x, y, nx, ny, col)
                    t.drawLine(x + 1, y, nx + 1, ny, col)
                    x = nx
                    y = ny
                }
                if (big) t.drawCircle(cx, cy, 12 + Math.randomRange(0, 6), art.YELLOW)
            }
        } else if (a == 3) {
            // ice shards fly in from all around
            const n = big ? 12 : 8
            const d = (1 - Math.min(1, f * 1.4)) * 40
            for (let k = 0; k < n; k++) {
                const ang = k * 6.283 / n
                const x = cx + Math.cos(ang) * d
                const y = cy + Math.sin(ang) * d * 0.7
                t.fillRect(x - 1, y - 2, 3, 5, art.CYAN)
                t.setPixel(x, y - 1, art.WHITE)
            }
            if (f > 0.7) t.drawCircle(cx, cy, 10, art.WHITE)
        } else {
            // rainbow star beam
            const cols = [art.RED, art.ORANGE, art.YELLOW, art.GREEN, art.CYAN, art.PURPLE]
            const end = Math.min(1, f * 2)
            const x1 = 30 + (cx - 30) * end
            const h = big ? 10 : 6
            for (let k = 0; k < h; k++) {
                const c = cols[(k + Math.idiv(ms | 0, 50)) % 6]
                t.drawLine(30, cy - (h >> 1) + k, x1, cy - (h >> 1) + k, c)
            }
            if (end >= 1) {
                t.drawTransparentImage(art.star, cx - 3, cy - 3)
                t.drawCircle(cx, cy, 6 + Math.idiv((phaseT | 0) % 200, 20), art.WHITE)
            }
        }
    }
}
