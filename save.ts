// ============================================================
//  MATH:BIT - profiles, progress and high scores
//
//  3 student profiles per console. Each keeps its own name,
//  hero, level + XP, stars for all 72 adventure stages and
//  how many questions were right in each topic.
//  Keys start with "mb_" (the old Maths Monster Battle used
//  "mm_"; its saves are not read, as the stages changed).
// ============================================================

namespace prof {
    const VERSION = 1
    export const SLOTS = 3
    export const WORLDS = 6
    export const STAGES = 12

    export const COLOURS = [art.RED, art.ORANGE, art.YELLOW, art.GREEN, art.CYAN, art.BLUE, art.PURPLE, art.PINK]
    export function bodyName(i: number): string {
        return txt.T(["KID", "ROBOT", "CAT", "BLOB"][i], ["BUDAK", "ROBOT", "KUCING", "GUMPAL"][i])
    }
    export function hatName(i: number): string {
        return txt.T(["NONE", "CAP", "CROWN", "FLOWER"][i], ["TIADA", "TOPI", "MAHKOTA", "BUNGA"][i])
    }
    export function diffName(i: number): string {
        return txt.T(["EASY", "NORMAL", "HARD"][i], ["MUDAH", "BIASA", "SUKAR"][i])
    }

    // attacks you unlock as you level up
    export const ATTACKS = 6
    export function attackName(i: number): string {
        return txt.T(["SWORD", "FIREBALL", "LIGHTNING", "ICE STORM", "STAR BEAM", "METEOR"][i],
            ["PEDANG", "BOLA API", "KILAT", "RIBUT AIS", "SINAR BINTANG", "METEOR"][i])
    }
    export const ATTACK_LEVEL = [1, 3, 6, 10, 15, 20]

    // names are up to 10 letters, digits and spaces (older saves have up to 6).
    // Radio battles send only the first 6, so they stay the same as before.
    export const NAME_MAX = 10

    // ---------------- global settings ----------------
    export let slot = 0
    export let musicOn = 1
    export let unlockAll = 0           // teacher switch: open every world

    // ---------------- the current profile ----------------
    export let name = ""
    export let body = 0
    export let colour = 0
    export let hat = 0
    export let level = 1
    export let xp = 0
    export let attack = 0
    export let diff = 1
    export let bestCombo = 0
    export let wins = 0                // radio battles won
    export let battles = 0             // radio battles played
    export let stars: number[] = []
    export let right: number[] = [0, 0, 0, 0, 0, 0]
    export let asked: number[] = [0, 0, 0, 0, 0, 0]

    function key(i: number): string {
        return "mb_p" + i
    }

    function clearProfile() {
        name = ""
        body = 0
        colour = 4
        hat = 0
        level = 1
        xp = 0
        attack = 0
        diff = 0
        bestCombo = 0
        wins = 0
        battles = 0
        stars = []
        for (let i = 0; i < WORLDS * STAGES; i++) stars.push(0)
        right = [0, 0, 0, 0, 0, 0]
        asked = [0, 0, 0, 0, 0, 0]
    }

    export function loadGlobal() {
        slot = 0
        musicOn = 1
        unlockAll = 0
        txt.lang = txt.EN
        if (settings.exists("mb_cfg")) {
            const p = settings.readString("mb_cfg").split(",")
            if (p.length >= 5 && parseInt(p[0]) == VERSION) {
                slot = Math.clamp(0, SLOTS - 1, parseInt(p[1]))
                musicOn = parseInt(p[2])
                unlockAll = parseInt(p[3])
                txt.lang = parseInt(p[4]) == txt.MS ? txt.MS : txt.EN
            }
        }
    }

    // ---------------- volume and brightness (the white button) ----------------
    // kept apart from mb_cfg so older saves still load: mb_vol 0..10, mb_bri 1..10
    export let volume = 5
    export let bright = 10

    export function loadSound() {
        // first time: start from what the console already uses
        volume = settings.exists("mb_vol") ? settings.readNumber("mb_vol") : Math.round(music.volume() / 25)
        bright = settings.exists("mb_bri") ? settings.readNumber("mb_bri") : Math.round(screen.brightness() / 10)
        volume = Math.clamp(0, 10, volume)
        bright = Math.clamp(1, 10, bright)
        applySound()
    }

    export function applySound() {
        music.setVolume(volume * 25)
        screen.setBrightness(bright * 10)
    }

    export function saveSound() {
        settings.writeNumber("mb_vol", volume)
        settings.writeNumber("mb_bri", bright)
    }

    export function saveGlobal() {
        settings.writeString("mb_cfg", [VERSION, slot, musicOn, unlockAll, txt.lang].join(","))
    }

    export function exists(i: number): boolean {
        return settings.exists(key(i))
    }

    // the name and level of a saved player, for the profile picker ("" if none)
    export function slotName(i: number): string {
        if (!exists(i)) return ""
        const p = settings.readString(key(i)).split(",")
        if (p.length < 25) return ""
        return p[p.length - 1]
    }
    export function slotLevel(i: number): string {
        if (!exists(i)) return ""
        const p = settings.readString(key(i)).split(",")
        if (p.length < 25) return ""
        return p[5]
    }

    export function load(i: number): boolean {
        clearProfile()
        slot = i
        if (!exists(i)) return false
        const p = settings.readString(key(i)).split(",")
        if (p.length < 25 || parseInt(p[0]) != VERSION) return false
        const v: number[] = []
        for (let k = 0; k < 23; k++) v.push(parseInt(p[k]))
        body = Math.clamp(0, 3, v[1])
        colour = Math.clamp(0, 7, v[2])
        hat = Math.clamp(0, 3, v[3])
        battles = v[4]
        level = Math.max(1, v[5])
        xp = v[6]
        attack = v[7]
        diff = Math.clamp(0, 2, v[8])
        bestCombo = v[9]
        wins = v[10]
        for (let t = 0; t < 6; t++) {
            right[t] = v[11 + t]
            asked[t] = v[17 + t]
        }
        const st = p[23]
        for (let k = 0; k < stars.length && k < st.length; k++) stars[k] = parseInt(st.charAt(k))
        name = p[24]
        return true
    }

    export function save() {
        const v: number[] = [VERSION, body, colour, hat, battles, level, xp, attack, diff, bestCombo, wins]
        for (let t = 0; t < 6; t++) v.push(right[t])
        for (let t = 0; t < 6; t++) v.push(asked[t])
        let st = ""
        for (let k = 0; k < stars.length; k++) st += stars[k]
        settings.writeString(key(slot), v.join(",") + "," + st + "," + name)
        saveGlobal()
    }

    export function create(i: number, nm: string) {
        clearProfile()
        slot = i
        name = nm
        colour = Math.randomRange(0, 7)
        body = Math.randomRange(0, 3)
        save()
    }

    export function remove(i: number) {
        settings.remove(key(i))
    }

    // ---------------- levels ----------------
    export function xpNeed(l: number): number {
        return 40 + l * 20
    }

    // returns how many levels were gained
    export function addXp(n: number): number {
        let ups = 0
        xp += n
        while (xp >= xpNeed(level) && level < 99) {
            xp -= xpNeed(level)
            level++
            ups++
        }
        return ups
    }

    export function title(): string {
        const T = txt.lang == txt.MS ?
            ["PEMULA NOMBOR", "PENGAKAP HITUNG", "KESATRIA MATEMATIK", "PEJUANG PECAHAN", "NINJA NOMBOR",
                "AHLI SIHIR MATEMATIK", "PAKAR RAKSASA", "LEGENDA MATEMATIK"] :
            ["NUMBER NEWBIE", "SUM SCOUT", "MATH KNIGHT", "FRACTION FIGHTER", "NUMBER NINJA",
                "MATH WIZARD", "MONSTER MASTER", "MATH LEGEND"]
        const L = [1, 3, 6, 10, 15, 20, 30, 40]
        let k = 0
        for (let i = 0; i < L.length; i++) if (level >= L[i]) k = i
        return T[k]
    }

    export function attackUnlocked(a: number): boolean {
        return level >= ATTACK_LEVEL[a]
    }

    export function accuracy(t: number): number {
        return asked[t] > 0 ? Math.idiv(right[t] * 100, asked[t]) : 0
    }

    // ---------------- adventure ----------------
    export function starAt(w: number, s: number): number {
        return stars[w * STAGES + s]
    }

    export function worldStars(w: number): number {
        let n = 0
        for (let s = 0; s < STAGES; s++) n += starAt(w, s)
        return n
    }

    export function totalStars(): number {
        let n = 0
        for (let k = 0; k < stars.length; k++) n += stars[k]
        return n
    }

    export function worldOpen(w: number): boolean {
        return unlockAll != 0 || w == 0 || starAt(w - 1, STAGES - 1) > 0
    }

    export function stageOpen(w: number, s: number): boolean {
        if (!worldOpen(w)) return false
        return unlockAll != 0 || s == 0 || starAt(w, s - 1) > 0
    }

    export function setStars(w: number, s: number, n: number) {
        const k = w * STAGES + s
        if (n > stars[k]) stars[k] = n
    }

    // ---------------- high scores (endless, per topic, shared) ----------------
    export let hsNames: string[] = []
    export let hsScores: number[] = []
    export let hsLevels: number[] = []

    export function loadScores(t: number) {
        hsNames = []
        hsScores = []
        hsLevels = []
        const k = "mb_hs" + t
        if (!settings.exists(k)) return
        const rows = settings.readString(k).split(";")
        for (let i = 0; i < rows.length; i++) {
            const f = rows[i].split(":")
            if (f.length < 3) continue
            hsNames.push(f[0])
            hsScores.push(parseInt(f[1]))
            hsLevels.push(parseInt(f[2]))
        }
    }

    // returns the place (0-4) or -1 if not good enough
    export function addScore(t: number, nm: string, score: number, lv: number): number {
        loadScores(t)
        let place = hsScores.length
        for (let i = 0; i < hsScores.length; i++)
            if (score > hsScores[i]) {
                place = i
                break
            }
        if (place >= 5 || score <= 0) return -1
        hsNames.insertAt(place, nm)
        hsScores.insertAt(place, score)
        hsLevels.insertAt(place, lv)
        while (hsNames.length > 5) {
            hsNames.pop()
            hsScores.pop()
            hsLevels.pop()
        }
        const rows: string[] = []
        for (let i = 0; i < hsNames.length; i++) rows.push(hsNames[i] + ":" + hsScores[i] + ":" + hsLevels[i])
        settings.writeString("mb_hs" + t, rows.join(";"))
        return place
    }
}
