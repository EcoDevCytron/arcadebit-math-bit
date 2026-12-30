// MATH:BIT logic tests: run the game's TypeScript in Node with small fakes.
// Usage: node tests/logic.test.js <game dir> <path to pxt-core/built/web/typescript.js>
// Checks: tens of thousands of questions in both languages (the marked answer is right,
// every wrong answer is really wrong, the numbers stay small in the early levels, and
// everything fits on the screen), saves, every screen in English and Bahasa Malaysia stays
// on the screen, a full adventure stage played through, and the right answer waits for A.
// The screen is 160x120 (measured on a real ARCADE:BIT): nothing may be drawn at y 120 or
// below, on any screen, in either language. The help line is the strip at y 110-119.
const fs = require("fs"), path = require("path"), vm = require("vm")
const root = process.argv[2] || "."
const ts = require(path.resolve(process.argv[3] || "node_modules/pxt-core/built/web/typescript.js"))
let fails = 0, oks = 0
function check(c, m) { if (!c) { fails++; if (fails < 60) console.log("FAIL: " + m) } else oks++ }

// ---------- fakes ----------
let now = 0
const problems = []       // things drawn off the screen
let where = ""            // which screen is being drawn (for messages)
const font8 = { charWidth: 6, charHeight: 8 }
const font5 = { charWidth: 6, charHeight: 5 }
const SCREEN_H = 120      // the real ARCADE:BIT screen is 160x120
const HINT_Y = 110        // the help line strip: y 110-119
let inHint = false, inBackdrop = false
let drawsThisFrame = []   // [lowest y, what] of each screen draw before the help line
let hintThisFrame = []    // help lines drawn this frame
class FakeImage {
    // screen: the 160x120 picture the game draws on; guess: an img`` picture whose size the fake doesn't know
    constructor(w, h, screen, guess) { this.width = w; this.height = h; this.screen = !!screen; this.guess = !!guess }
    // anything on the screen must stay inside 0..159 x 0..119
    low(x1, y1, x2, y2, what) {
        if (!this.screen) return
        if (x1 < 0 || y1 < 0 || x2 > 159 || y2 > SCREEN_H - 1) problems.push(`${where}: ${what}`)
        if (!inHint && !inBackdrop && hintThisFrame.length == 0) drawsThisFrame.push([y2, what])
    }
    print(s, x, y, col, font) {
        const f = font || font8
        if (this.screen) this.low(x, y, x + s.length * f.charWidth - 1, y + f.charHeight - 1, `"${s}" at ${x},${y}`)
        else if (x < 0 || y < 0 || x + s.length * f.charWidth > this.width || y + f.charHeight > this.height)
            problems.push(`${where}: "${s}" at ${x},${y} in ${this.width}x${this.height}`)
    }
    inside(x, y) { return x >= 0 && x < this.width && y >= 0 && y < this.height }
    setPixel(x, y) { if (this.screen) this.low(x, y, x, y, `pixel ${x},${y}`) }
    getPixel() { return 0 }
    drawLine(x1, y1, x2, y2) { if (this.screen) this.low(Math.min(x1, x2), Math.min(y1, y2), Math.max(x1, x2), Math.max(y1, y2), `line ${x1},${y1}-${x2},${y2}`) }
    fillRect(x, y, w, h) { if (this.screen) this.low(x, y, x + w - 1, y + h - 1, `rect ${x},${y} ${w}x${h}`) }
    drawRect(x, y, w, h) { this.fillRect(x, y, w, h) }
    // circles may run off the top or the sides in a battle effect; the bottom is checked
    fillCircle(x, y, r) { if (this.screen) this.low(0, 0, 0, y + r, `circle at ${x},${y} r ${r}`) }
    drawCircle(x, y, r) { this.fillCircle(x, y, r) }
    fill() { }
    drawImage(im, x, y) { if (this.screen && im && !im.guess) this.low(0, 0, 0, y + im.height - 1, `picture ${im.width}x${im.height} at ${x},${y}`) }
    drawTransparentImage(im, x, y) { this.drawImage(im, x, y) }
    clone() { return new FakeImage(this.width, this.height, false, this.guess) }
    replace() { } flipX() { }
    doubled() { return new FakeImage(this.width * 2, this.height * 2, false, this.guess) }
}
const settingsStore = {}
const handlers = {}       // button name -> handler
const repeats = {}        // button name -> "held down" repeat handler
let repeatDefault = null
let renderFn = null, updateFn = null
let askAnswer = "KIARA"
const button = name => ({ onEvent: (ev, f) => { if (ev == 1) handlers[name] = f; else if (ev == 3) repeats[name] = f } })
let volumeNow = 128, brightNow = 100
const ctx = {
    console,
    Math: Object.create(Math),
    game: { runtime: () => now, onUpdate: f => { updateFn = f }, askForString: () => askAnswer },
    control: { deviceDalVersion: () => "sim", runInParallel: () => { }, createBuffer: n => new Uint8Array(n) },
    pause: () => { },
    radio: { setGroup() { }, setTransmitPower() { }, onReceivedBuffer() { }, sendBuffer() { } },
    settings: {
        exists: k => k in settingsStore, readNumber: k => settingsStore[k], readString: k => settingsStore[k],
        writeNumber: (k, v) => { settingsStore[k] = v }, writeString: (k, v) => { settingsStore[k] = v },
        remove: k => { delete settingsStore[k] }
    },
    controller: {
        A: button("A"), B: button("B"), up: button("up"), down: button("down"), left: button("left"), right: button("right"), menu: button("menu"),
        setRepeatDefault: (d, i) => { repeatDefault = [d, i] }
    },
    ControllerButtonEvent: { Pressed: 1, Released: 2, Repeated: 3 },
    music: { setVolume: v => { volumeNow = v }, volume: () => volumeNow },
    screen: { setBrightness: b => { brightNow = b }, brightness: () => brightNow },
    scene: { createRenderable: (z, f) => { renderFn = f } },
    image: {
        font8, font5, create: (w, h) => new FakeImage(w, h),
        scaledFont: (f, s) => ({ charWidth: f.charWidth * s, charHeight: f.charHeight * s })
    },
    img: () => new FakeImage(140, 40, false, true),
    sfx: new Proxy({}, { get: () => () => { } }),
    ledmatrix: { start() { }, setRow() { } },
}
ctx.Math.idiv = (a, b) => (a / b) | 0
ctx.Math.clamp = (lo, hi, v) => Math.min(hi, Math.max(lo, v))
ctx.Math.randomRange = (a, b) => a + Math.floor(Math.random() * (b - a + 1))
vm.createContext(ctx)
vm.runInContext(`Array.prototype.insertAt = function (i, v) { this.splice(i, 0, v) }
Array.prototype.removeAt = function (i) { return this.splice(i, 1)[0] }`, ctx)

const FILES = JSON.parse(fs.readFileSync(path.join(root, "pxt.json"), "utf8")).files
    .filter(f => f.endsWith(".ts") && f != "sfx.ts")
for (const f of FILES)
    vm.runInContext(ts.transpile(fs.readFileSync(path.join(root, f), "utf8")
        .replace("    let mode = M_TITLE", "    export let mode = M_TITLE")
        .replace(/    let sel = 0(\r?\n)/, "    export let sel = 0$1"),    // let the test see which screen is up
        { target: ts.ScriptTarget.ES2017 }), ctx, { filename: f })
const { txt, maths, prof, battle, mm, ui, net } = ctx
const LANGS = [0, 1]
// watch the help line: what it says, and that the screen's own drawing stays above it
const TINY_OK = /^[A-Za-z0-9 .:\-\/+()!?,]*$/
const realHint = ui.hint, realBackdrop = ui.backdrop
ui.hint = (t, s) => {
    check(TINY_OK.test(s), "help line uses only tiny-font letters: " + s)
    check(ui.tinyWidth(s) <= 156, `help line fits in 160 px (${ui.tinyWidth(s)}): ${s}`)
    hintThisFrame.push(s)
    inHint = true; realHint(t, s); inHint = false
}
ui.backdrop = (t, ms) => { inBackdrop = true; realBackdrop(t, ms); inBackdrop = false }
check(ui.HINT_Y == HINT_Y, "the help line starts at y 110")

// ---------- questions ----------
// evaluate "1/2 x 3" style text with JS numbers
function value(e) {
    e = e.replace(/ daripada | of /g, " * ").replace(/ x /g, " * ")
    if (!/^[-0-9+*/() .]+$/.test(e)) throw new Error("bad expression " + e)
    return Function("return (" + e + ")")()
}
function holds(q, opt) {
    if (q.startsWith("Simplify ") || q.startsWith("Permudah ")) {
        const [a, b] = q.split(" ")[1].split("/").map(Number), [c, d] = opt.split("/").map(Number)
        const g = (x, y) => y ? g(y, x % y) : x
        return a * d == b * c && g(c, d) == 1
    }
    const [l, r] = q.replace("?", opt.startsWith("-") && /[-+x] \?/.test(q) ? "(" + opt + ")" : opt).split(" = ")
    return Math.abs(value(l) - value(r)) < 1e-9
}
const SMALL = { 0: [5, 10, 10, 20, 18, 90, 99, 99, 99, 99, 27, 99], 1: [4, 9, 9, 18, 17, 80], 2: [10, 100, 50, 20, 100] }
let asked = 0
for (const lang of LANGS) {
    txt.lang = lang
    for (let topic = 0; topic < maths.TOPICS; topic++)
        for (let level = 1; level <= maths.MAX_LEVEL; level++) {
            const name = maths.levelName(topic, level)
            check(name.length <= 26, `level name fits: ${name}`)
            for (let n = 0; n < 700; n++) {
                maths.setSeed(n * 7919 + level * 31 + topic)
                maths.make(topic, level)
                asked++
                const q = maths.text, a = maths.answer, o = maths.options.slice(), tag = `${topic}/${level} ${q}`
                check(o[maths.correct] == a, `marked answer ${tag}`)
                check(new Set(o).size == 4 && o.indexOf("?") < 0, `4 different answers ${tag}: ${o}`)
                check(o.every(s => s.length <= 7), `answers fit the boxes ${tag}: ${o}`)
                check(q.length <= 26 && maths.explain.length <= 26, `question fits: ${q} / ${maths.explain}`)
                if (maths.qTopic != 3) check(o.every(s => !s.startsWith("-")), `no negative answers outside NEGATIVES ${tag}: ${o}`)
                check(maths.qLevel <= level && maths.qLevel >= Math.max(1, level - 3), `review stays near the level ${tag}`)
                if (/smallest|biggest|kecil|besar/.test(q)) {
                    const v = o.map(Number), want = /smallest|kecil/.test(q) ? Math.min(...v) : Math.max(...v)
                    check(Number(a) == want, `order question ${tag}: ${o}`)
                } else {
                    check(holds(q, a), `right answer is right: ${tag} -> ${a}`)
                    for (let i = 0; i < 4; i++) if (i != maths.correct) check(!holds(q, o[i]), `wrong answer is wrong: ${tag} -> ${o[i]}`)
                }
                // gentle start: small numbers in the first levels
                const lim = (SMALL[maths.qTopic] || [])[maths.qLevel - 1]
                if (lim !== undefined && /^-?\d+$/.test(a)) check(Math.abs(Number(a)) <= lim, `level ${maths.qLevel} answer is small ${tag} = ${a}`)
            }
        }
}
txt.lang = 0
// the radio battle: the same seed gives the same questions
maths.setSeed(1234); maths.make(5, 7); const q1 = maths.text + maths.options
maths.setSeed(1234); maths.make(5, 7); check(q1 == maths.text + maths.options, "same seed, same question")

// ---------- saves ----------
prof.create(1, "ALI")
prof.level = 7; prof.xp = 33; prof.diff = 2; prof.setStars(5, 11, 3); prof.setStars(0, 0, 2); prof.right[4] = 9; prof.asked[4] = 12
prof.save()
prof.load(0); check(prof.name == "", "empty slot loads empty")
prof.load(1)
check(prof.name == "ALI" && prof.level == 7 && prof.xp == 33 && prof.diff == 2 && prof.starAt(5, 11) == 3 && prof.starAt(0, 0) == 2 && prof.accuracy(4) == 75, "profile round trip")
check(prof.totalStars() == 5 && prof.STAGES == 12 && prof.stars.length == 72, "72 stages")
check(prof.worldOpen(0) && !prof.worldOpen(1) && prof.stageOpen(0, 1) && !prof.stageOpen(0, 2), "unlocking")
prof.remove(1)
prof.create(2, "NEW"); check(prof.diff == 0, "new players start on EASY")
prof.remove(2)
txt.lang = 1; prof.saveGlobal(); txt.lang = 0; prof.loadGlobal(); check(txt.lang == 1, "language is saved")
// names: up to 10 now; a save from before (6 letters) still loads
check(prof.NAME_MAX == 10, "names can be 10 long")
settingsStore["mb_p0"] = "1,0,4,1,3,7,50,2,0,9,2,40,35,30,8,12,20,44,40,38,12,16,26," + "3".repeat(12) + "0".repeat(60) + ",KIARA"
check(prof.load(0) && prof.name == "KIARA" && prof.level == 7 && prof.slotName(0) == "KIARA" && prof.slotLevel(0) == "7", "an old save with a 6-letter name loads")
prof.create(1, "SITI AISYA")
prof.level = 12; prof.save(); prof.load(0); prof.load(1)
check(prof.name == "SITI AISYA" && prof.level == 12 && prof.slotName(1) == "SITI AISYA", "a 10-letter name round trip")
check(net.radioName() == "SITI A", "radio sends the first 6: " + net.radioName())
prof.name = "AHMAD ALI"; check(net.radioName() == "AHMAD", "radio name has no space at the end: '" + net.radioName() + "'")
check(prof.addScore(0, "MUHAMMAD12", 820, 7) == 0, "high score with a long name"); prof.loadScores(0)
check(prof.hsNames[0] == "MUHAMMAD12" && prof.hsScores[0] == 820, "high score name kept")
prof.remove(0); prof.remove(1); delete settingsStore["mb_hs0"]
// volume and brightness: first time it starts from the console, then what was saved
volumeNow = 128; brightNow = 100; prof.loadSound()
check(prof.volume == 5 && prof.bright == 10, "sound starts from the console's own volume and brightness")
prof.volume = 3; prof.bright = 6; prof.saveSound(); prof.volume = 9; prof.loadSound()
check(prof.volume == 3 && prof.bright == 6 && volumeNow == 75 && brightNow == 60, "volume and brightness are saved and used")
delete settingsStore["mb_vol"]; delete settingsStore["mb_bri"]
txt.lang = 0; prof.saveGlobal()
check(Object.keys(settingsStore).every(k => k.startsWith("mb_")), "save keys start with mb_")

// ---------- every screen, both languages ----------
const K = { up: 0, down: 1, left: 2, right: 3, A: 4, B: 5 }
const DIRKEY = [K.up, K.left, K.right, K.down]
const visited = new Set()   // "screen:language" (the radio room also by phase)
const covered = []          // things the help line covered
const SCREEN_NAMES = ["title", "players", "menu", "worlds", "stages", "stage info", "battle", "result", "endless", "practice",
    "scores", "my hero", "settings", "radio scan", "joining", "radio room", "message", "name"]
function frame(label, ms) {
    where = label + " [" + (txt.lang ? "BM" : "EN") + "]"
    now += ms || 50
    updateFn()
    drawsThisFrame = []; hintThisFrame = []
    renderFn(new FakeImage(160, SCREEN_H, true))
    const id = mm.mode == M.ROOM ? "room phase " + net.phase : SCREEN_NAMES[mm.mode]
    visited.add(id + ":" + txt.lang)
    lastHints = hintThisFrame.slice()
    // a help line that is always there must not cover the screen's own drawing
    // (the menu's pops up over the picture after a quiet moment, on purpose)
    if (hintThisFrame.length && mm.mode != M.MENU)
        for (const [y2, what] of drawsThisFrame) if (y2 >= HINT_Y) covered.push(where + ": " + what)
}
let lastHints = []
function key(k, label) { mm.key(k); frame(label || "after key " + k) }
function menuBtn(label) { handlers.menu(); frame(label) }
const M = { TITLE: 0, PROFILES: 1, MENU: 2, WORLDS: 3, STAGES: 4, INFO: 5, BATTLE: 6, RESULT: 7, ENDLESS: 8, PRACTICE: 9, SCORES: 10, HERO: 11, SETTINGS: 12, SCAN: 13, JOINING: 14, ROOM: 15, MSG: 16, NAME: 17 }
const NAME_KEYS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789"
// type a name on the letter grid: hold RIGHT (the repeat handler) to get to each letter
let repeatSteps = 0
function typeName(s, label) {
    for (const c of s) {
        const want = c == " " ? 36 : NAME_KEYS.indexOf(c)
        let guard = 0
        while (mm.nameSel != want && guard++ < 50) { repeats.right(); repeatSteps++; frame(label, 80) }
        key(K.A, label)
    }
}
// the white-button panel: go to the last row and press A
function panelLastRow(label) {
    check(mm.panelIsOpen(), "panel is open: " + label)
    key(K.up, label); key(K.A, label)
}

// play the current battle: answer right (or wrong) until it ends
function playBattle(label, right, maxMs) {
    let t = 0, explainWaits = 0
    while (mm.mode == M.BATTLE && t < maxMs) {
        const dir = right ? maths.correct : (maths.correct + 1) % 4
        key(DIRKEY[dir], label)
        for (let i = 0; i < 8; i++) { frame(label, 100); t += 100 }
        if (!right && mm.mode == M.BATTLE) {
            // the right answer stays on screen until A
            for (let i = 0; i < 60; i++) frame(label + " explain", 100)
            explainWaits++
            key(K.A, label)
            for (let i = 0; i < 6; i++) frame(label, 100)
        }
        t += 800
    }
    return explainWaits
}

for (const lang of LANGS) {
    for (const k in settingsStore) delete settingsStore[k]
    txt.lang = 0
    prof.loadGlobal()
    if (!renderFn) throw new Error("game did not start")
    // back to the title
    while (mm.mode != M.TITLE) { if (mm.mode == M.MENU) key(K.B); else if (mm.mode == M.PROFILES) { menuBtn("profiles"); panelLastRow("profiles -> home") } else key(K.B) }
    frame("title")
    if (lang == 1) { key(K.down, "title"); key(K.A, "title: language"); key(K.up, "title") }
    check(txt.lang == lang, "title switches the language")
    // the white button on the title: volume, brightness, music (no last row here)
    menuBtn("title panel")
    check(mm.panelIsOpen(), "MENU opens the sound panel")
    const v0 = prof.volume
    key(K.right, "panel volume"); check(prof.volume == Math.min(10, v0 + 1) && volumeNow == prof.volume * 25, "RIGHT turns the volume up")
    for (let i = 0; i < 12; i++) key(K.left, "panel volume"); check(prof.volume == 0 && volumeNow == 0, "volume goes down to 0")
    for (let i = 0; i < 4; i++) key(K.right, "panel volume")
    key(K.down, "panel"); for (let i = 0; i < 12; i++) key(K.left, "panel brightness")
    check(prof.bright == 1 && brightNow == 10, "brightness stops at 1 (never black)")
    for (let i = 0; i < 12; i++) key(K.right, "panel brightness"); check(prof.bright == 10, "brightness up to 10")
    key(K.down, "panel"); key(K.A, "panel music"); check(prof.musicOn == 0, "A turns the music off"); key(K.right, "panel music"); check(prof.musicOn == 1, "and on")
    key(K.down, "panel"); check(mm.mode == M.TITLE && mm.panelIsOpen(), "3 rows on the title")
    menuBtn("title panel close")
    check(!mm.panelIsOpen() && settingsStore["mb_vol"] == 4 && settingsStore["mb_bri"] == 10, "MENU closes the panel and saves")
    menuBtn("title panel"); key(K.B, "panel close"); check(!mm.panelIsOpen() && mm.mode == M.TITLE, "B closes the panel")
    key(K.A, "title -> profiles")
    check(mm.mode == M.PROFILES, "Play opens the players")
    key(K.A, "new player")
    check(mm.mode == M.NAME && mm.nameText == "", "a new player types a name")
    key(K.B, "name: back"); check(mm.mode == M.PROFILES, "B on an empty name goes back")
    key(K.A, "new player")
    // OK with no name is refused
    key(K.up, "name"); check(mm.nameSel == 36, "UP from A goes round to SPACE: " + mm.nameSel)
    key(K.left, "name"); check(mm.nameSel == 35, "LEFT from SPACE is 9")
    key(K.right, "name"); key(K.right, "name"); key(K.right, "name"); check(mm.nameSel == 38, "then DEL, OK")
    key(K.A, "name: empty OK"); check(mm.mode == M.NAME, "OK needs a name")
    key(K.right, "name"); check(mm.nameSel == 0, "RIGHT from OK wraps to A")
    for (let i = 0; i < 27; i++) { const s0 = i; while (mm.nameSel != s0) key(K.right, "name"); key(K.down, "name"); key(K.up, "name"); check(mm.nameSel == s0, "down then up comes back " + s0) }
    while (mm.nameSel != 0) key(K.right, "name")
    key(K.A, "name: space first"); check(mm.nameText == "A", "type A")
    key(K.B, "name: rub out"); check(mm.nameText == "", "B rubs out a letter")
    repeatSteps = 0
    typeName("SITI AISYA", "name: long")
    check(mm.nameText == "SITI AISYA" && mm.nameSel == 38, "10 letters, then the cursor jumps to OK")
    typeName("H", "name: 11th")
    check(mm.nameText == "SITI AISYA", "the name stops at 10: " + mm.nameText)
    check(repeatSteps > 40, "holding RIGHT moves along the letters: " + repeatSteps)
    while (mm.nameSel != 38) key(K.left, "name")
    check(repeatDefault && repeatDefault[0] == 400 && repeatDefault[1] == 80, "repeat after 400 ms, then every 80 ms: " + repeatDefault)
    key(K.A, "name: OK")
    check(mm.mode == M.HERO && prof.name == "SITI AISYA", "a new player goes to MY HERO with a 10-letter name")
    const b0 = prof.body
    key(K.down, "hero"); key(K.A, "hero body"); check(prof.body == (b0 + 1) % 4, "A on BODY changes it")
    key(K.up, "hero")
    for (let r = 0; r < 6; r++) { for (let i = 0; i < 7; i++) key(K.right, "hero row " + r); if (r < 5) key(K.down, "hero") }
    check(mm.mode == M.HERO && mm.sel == 5, "the last row is OK")
    // change the name from MY HERO: B rubs out, then OK
    key(K.down, "hero"); check(mm.sel == 0, "OK wraps to NAME")
    key(K.A, "hero -> name"); check(mm.mode == M.NAME && mm.nameText == "SITI AISYA", "the name to change")
    for (let i = 0; i < 5; i++) key(K.B, "name: rub out")
    typeName("ALI", "name: edit")
    while (mm.nameSel != 38) key(K.left, "name")
    key(K.A, "name: OK"); check(mm.mode == M.HERO && prof.name == "SITI ALI", "name changed: " + prof.name)
    key(K.A, "hero -> name"); for (let i = 0; i <= 8; i++) key(K.B, "name: back")
    check(mm.mode == M.HERO && prof.name == "SITI ALI", "B on an empty name keeps the old one")
    key(K.up, "hero")
    if (lang == 0) { key(K.A, "hero OK"); check(mm.mode == M.MENU, "OK on MY HERO goes to the menu") }
    else { key(K.B, "hero B"); check(mm.mode == M.MENU, "B on MY HERO still goes to the menu") }
    check(prof.load(prof.slot) && prof.name == "SITI ALI", "hero saved")
    menuBtn("menu panel"); frame("menu panel"); panelLastRow("menu -> home"); check(mm.mode == M.TITLE, "the panel goes to the home screen")
    key(K.A, "title -> profiles"); key(K.A, "profiles -> menu"); check(mm.mode == M.MENU && prof.name == "SITI ALI", "back in")
    // the menu has no free rows: its help line pops up after 6 s with no key, and goes on the next key
    check(lastHints.length == 0, "no help line on the menu at first")
    for (let i = 0; i < 50; i++) frame("menu wait", 100)
    check(lastHints.length == 0, "no help line on the menu after 5 s")
    for (let i = 0; i < 15; i++) frame("menu wait", 100)
    check(lastHints.length == 1 && /PLAYERS|PEMAIN/.test(lastHints[0]), "the menu's help line pops up after 6 s: " + lastHints)
    for (let i = 0; i < 100; i++) frame("menu wait", 100)
    check(lastHints.length == 1, "and stays while nobody presses a key")
    key(K.down, "menu"); check(lastHints.length == 0, "a key hides it"); key(K.up, "menu")
    while (mm.sel != 5) key(K.down, "menu")
    // settings: teacher ALL OPEN, then look at every row
    key(K.down, "menu")                    // MY HERO leaves the cursor on itself
    key(K.A, "settings")
    check(mm.mode == M.SETTINGS, "settings")
    for (let r = 0; r < 5; r++) { frame("settings row " + r); key(K.down, "settings") }
    key(K.down, "settings"); key(K.down, "settings")
    key(K.right, "settings: teacher")      // row 2
    check(prof.unlockAll == 1, "teacher switch")
    key(K.down, "settings"); key(K.right, "settings: language"); key(K.right, "settings: language")
    check(txt.lang == lang, "settings language toggles back and forth")
    key(K.B, "settings -> menu")
    // adventure: every world, every stage's info screen
    for (let i = 0; i < 6; i++) key(K.up, "menu")
    key(K.A, "worlds")
    check(mm.mode == M.WORLDS, "adventure opens the worlds")
    for (let w = 0; w < 6; w++) {
        key(K.A, "stages " + w)
        for (let i = 0; i < 12; i++) key(K.left, "stages")
        for (let s = 0; s < 12; s++) {
            key(K.A, `info ${w}-${s + 1}`)
            check(mm.mode == M.INFO, "stage info " + w + "-" + s)
            key(K.B, "info -> stages")
            key(K.right, "stages")
        }
        key(K.up, "stages"); key(K.down, "stages")
        key(K.B, "stages -> worlds"); key(K.down, "worlds")
    }
    // play world 1 stage 1, all right: 3 stars and the next stage opens
    prof.unlockAll = 0
    for (let i = 0; i < 6; i++) key(K.up, "worlds")
    key(K.A, "stages"); for (let i = 0; i < 12; i++) key(K.left, "stages")
    key(K.A, "info"); key(K.A, "fight")
    check(mm.mode == M.BATTLE, "battle starts")
    menuBtn("pause"); key(K.down, "pause"); key(K.up, "pause"); menuBtn("unpause")
    check(!mm.panelIsOpen() && mm.mode == M.BATTLE, "MENU again goes back to the battle")
    playBattle("battle 1-1 right", true, 120000)
    check(mm.mode == M.RESULT && battle.won && prof.starAt(0, 0) == 3, "a perfect stage gets 3 stars")
    check(prof.stageOpen(0, 1), "winning opens the next stage")
    // stage 2, all wrong: the answer waits for A each time, then the hero loses
    key(K.A, "result -> next info")
    check(mm.mode == M.INFO, "A goes to the next stage")
    key(K.A, "fight 2")
    const waits = playBattle("battle 1-2 wrong", false, 400000)
    check(waits >= 3, "wrong answers wait for A: " + waits)
    check(mm.mode == M.RESULT && !battle.won, "all wrong loses")
    key(K.B, "result -> map"); key(K.B, "map -> worlds"); key(K.B, "worlds -> menu")
    // endless, each topic, until the hero is beaten
    key(K.down, "menu"); key(K.A, "endless")
    for (let t = 0; t < 6; t++) { frame("endless " + t); key(K.down, "endless") }
    key(K.A, "endless start")
    // the panel stops the clock: a minute with it open and no question runs out
    menuBtn("endless panel")
    const hp0 = battle.heroHp, asked0 = battle.askedN
    for (let i = 0; i < 600; i++) frame("endless panel", 100)
    check(battle.heroHp == hp0 && battle.askedN == asked0 && !mm.inBattle(), "the battle waits while the panel is open")
    key(K.B, "endless panel close")
    for (let i = 0; i < 400; i++) frame("endless clock", 100)
    check(battle.askedN > asked0 || battle.heroHp < hp0, "the clock runs again after closing")
    for (let i = 0; i < 4; i++) key(K.A, "endless")
    playBattle("endless", false, 600000)
    check(mm.mode == M.RESULT, "endless ends")
    key(K.B, "endless result -> menu")
    // practice: every topic and level
    key(K.down, "menu"); key(K.A, "practice")
    for (let t = 0; t < 6; t++) {
        for (let l = 0; l < 13; l++) key(K.right, "practice level")    // row 0 is the topic: change rows first
        key(K.right, "practice topic")
    }
    key(K.down, "practice")
    for (let l = 0; l < 13; l++) key(K.right, "practice level " + l)
    key(K.up, "practice")
    for (let i = 0; i < 2; i++) key(K.right, "practice topic")      // times tables
    key(K.down, "practice"); key(K.down, "practice"); key(K.down, "practice")
    for (let i = 0; i < 12; i++) key(K.right, "practice table")
    while (mm.sel != 0) key(K.down, "practice")
    key(K.up, "practice")                   // the last row is START
    key(K.A, "practice start")
    check(mm.mode == M.BATTLE, "practice starts (screen " + mm.mode + ")")
    playBattle("practice", true, 8000)
    menuBtn("practice pause"); panelLastRow("practice: finish")
    check(mm.mode == M.RESULT, "practice finish")
    key(K.B, "practice -> menu")
    // radio: scan, host, close
    key(K.down, "menu"); key(K.A, "radio")
    check(mm.mode == M.SCAN, "radio scan")
    for (let i = 0; i < 10; i++) frame("scan", 300)
    // a room is heard: join it; nobody answers, so a message comes up
    net.roomIds.push(77); net.roomNames.push("MEI"); net.roomCount.push(1); net.roomPhase.push(0); net.roomSeen.push(now)
    frame("scan with a room")
    key(K.down, "scan"); key(K.A, "join")
    check(mm.mode == M.JOINING, "joining a room")
    for (let i = 0; i < 70; i++) frame("joining", 100)
    check(mm.mode == M.MSG, "no answer from the room shows a message")
    key(K.A, "message -> scan"); check(mm.mode == M.SCAN, "A on the message goes back to the scan")
    key(K.A, "host")
    check(mm.mode == M.ROOM, "host a room")
    check(net.names[0] == "SITI A", "the room shows the radio name (6): " + net.names[0])
    menuBtn("room panel"); frame("room panel"); menuBtn("room panel close")
    for (let r = 0; r < 4; r++) for (let i = 0; i < 13; i++) { key(K.right, "room settings"); if (i == 12) key(K.down, "room") }
    // a second player comes in: count down, battle, results, back to the room
    net.used[1] = true; net.ids[1] = 99; net.names[1] = "MEI"; net.levels[1] = 3; net.last[1] = now
    frame("room with 2")
    key(K.A, "room start")
    check(net.phase == net.P_COUNT, "the host starts the count down")
    for (let i = 0; i < 20; i++) frame("room count", 100)
    for (let i = 0; i < 30 && net.phase == net.P_COUNT; i++) frame("room count", 100)
    check(net.phase == net.P_PLAY, "then the radio battle")
    for (let i = 0; i < 3; i++) { key(DIRKEY[maths.correct], "radio battle"); for (let j = 0; j < 10; j++) frame("radio battle", 100) }
    net.timeLeft = 0
    frame("radio battle ends"); frame("radio results")
    check(net.phase == net.P_RESULT, "the results")
    for (let i = 0; i < 5; i++) frame("radio results", 100)
    net.last[1] = now
    key(K.A, "results -> room"); check(net.phase == net.P_LOBBY && mm.mode == M.ROOM, "A takes the host back to the room")
    key(K.B, "close room"); key(K.B, "scan -> menu")
    // high scores: every page
    key(K.down, "menu"); key(K.A, "scores")
    for (let p = 0; p < 8; p++) key(K.right, "scores page " + p)
    key(K.B, "scores -> menu")
    // profiles screen with saved players, delete dialog
    key(K.B, "menu -> profiles")
    key(K.B, "delete?"); key(K.B, "no")
    menuBtn("profiles panel"); panelLastRow("profiles -> title")
    check(mm.mode == M.TITLE, "the panel's HOME SCREEN on the players goes home")
}
const uniq = [...new Set(problems)]
check(uniq.length == 0, uniq.length + " things drawn off the 160x120 screen:\n  " + uniq.slice(0, 40).join("\n  "))
const cov = [...new Set(covered)]
check(cov.length == 0, cov.length + " things under the help line (y 110-119):\n  " + cov.slice(0, 40).join("\n  "))
// every screen was drawn and checked, in both languages
const want = SCREEN_NAMES.filter(n => n != "radio room").concat(["room phase 0", "room phase 1", "room phase 2", "room phase 3"])
for (const lang of LANGS) for (const n of want) check(visited.has(n + ":" + lang), `the test drew "${n}" in ${lang ? "BM" : "EN"}`)
// every help line in the code (also the ones the run above does not reach) fits
const src = fs.readFileSync(path.join(root, "main.ts"), "utf8")
let hintLines = 0
for (const line of src.split("\n")) if (/\b(ui\.hint|idleHint)\(t,/.test(line)) {
    hintLines++
    for (const m of line.match(/"[^"]*"/g) || []) {
        const lit = m.slice(1, -1)
        const extra = /\+ pg \+/.test(line) ? ui.tinyWidth("7/7") : 0      // the scores page number
        check(TINY_OK.test(lit) && ui.tinyWidth(lit) + extra <= 156, "help text fits in 160 px: " + lit)
    }
}
check(hintLines >= 15, "help lines found in main.ts: " + hintLines)
check(!/fillRect\(0, 120|, 12[0-9], art\./.test(src + fs.readFileSync(path.join(root, "ui.ts"), "utf8")), "nothing in the code is placed at y 120+")

console.log(`${asked} questions checked`)
console.log(`${oks} checks passed, ${fails} failed`)
process.exit(fails ? 1 : 0)
