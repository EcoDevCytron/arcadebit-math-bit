// ============================================================
//  MATH:BIT - the question maker
//
//  5 topics (+ MIXED), each with 12 small steps. Every step adds
//  one new idea, and about 1 question in 4 goes back to an
//  earlier step for practice. Every question has 4 answers: the
//  right one and 3 "tempting" wrong ones based on common mistakes.
//
//  Questions come from a small seeded random generator, so in a
//  radio battle every player gets exactly the same questions.
// ============================================================

namespace maths {
    export const T_ADD = 0
    export const T_SUB = 1
    export const T_MUL = 2
    export const T_NEG = 3
    export const T_FRAC = 4
    export const T_MIX = 5
    export const TOPICS = 6
    export const MAX_LEVEL = 12

    export function topicName(t: number): string {
        return txt.T(["ADDITION", "SUBTRACTION", "TIMES TABLES", "NEGATIVES", "FRACTIONS", "MIXED"][t],
            ["TAMBAH", "TOLAK", "SIFIR", "NOMBOR NEGATIF", "PECAHAN", "CAMPUR"][t])
    }
    export function topicShort(t: number): string {
        return txt.T(["ADD", "SUB", "TIMES", "NEG", "FRAC", "MIX"][t],
            ["TAMBAH", "TOLAK", "SIFIR", "NEGATIF", "PECAHAN", "CAMPUR"][t])
    }

    // what each level practises (shown before a battle)
    const LEVEL_EN = [
        ["Add within 5", "Add within 10", "Make 10", "Add within 20",
            "Cross over 10", "Add tens", "2-digit + 1-digit", "2-digit + 1-digit, carry",
            "2-digit + 2-digit", "2-digit + 2-digit, carry", "Add three numbers", "Missing numbers"],
        ["Take away within 5", "Take away within 10", "Take away from 10", "Take away within 20",
            "Back over 10", "Take away tens", "2-digit - 1-digit", "2-digit - 1-digit, borrow",
            "2-digit - 2-digit", "2-digit - 2-digit, borrow", "Bigger numbers", "Missing numbers"],
        ["2 times, up to 2 x 5", "10 times table", "5 times table", "2 times table",
            "2, 5 and 10", "3 times table", "4 times table", "6 times table",
            "7 times table", "8 times table", "9 times table", "All tables"],
        ["Smallest number", "Count back past 0", "Cross zero: -3 + 5", "Below zero: 3 - 7",
            "Biggest number", "Take away: -4 - 3", "Add a negative", "Take a negative",
            "Negatives within 10", "Negatives within 20", "Two negatives", "Multiply negatives"],
        ["Half of a number", "Half of bigger numbers", "A quarter of a number", "1/3, 1/5 and 1/10",
            "Equal to a half", "Equal fractions", "Add fractions", "Take away fractions",
            "Bigger bottom numbers", "Simplify fractions", "3/4 of a number", "Mixed bottom numbers"]
    ]
    const LEVEL_MS = [
        ["Tambah hingga 5", "Tambah hingga 10", "Jadikan 10", "Tambah hingga 20",
            "Tambah melepasi 10", "Tambah puluh", "2 digit + 1 digit", "2+1 digit, kumpul semula",
            "2 digit + 2 digit", "2+2 digit, kumpul semula", "Tambah tiga nombor", "Nombor yang hilang"],
        ["Tolak hingga 5", "Tolak hingga 10", "Tolak daripada 10", "Tolak hingga 20",
            "Tolak melepasi 10", "Tolak puluh", "2 digit - 1 digit", "2-1 digit, kumpul semula",
            "2 digit - 2 digit", "2-2 digit, kumpul semula", "Nombor lebih besar", "Nombor yang hilang"],
        ["Sifir 2, hingga 2 x 5", "Sifir 10", "Sifir 5", "Sifir 2",
            "Sifir 2, 5 dan 10", "Sifir 3", "Sifir 4", "Sifir 6",
            "Sifir 7", "Sifir 8", "Sifir 9", "Semua sifir"],
        ["Nombor paling kecil", "Kira undur lepasi 0", "Lepasi sifar: -3 + 5", "Bawah sifar: 3 - 7",
            "Nombor paling besar", "Tolak: -4 - 3", "Tambah nombor negatif", "Tolak nombor negatif",
            "Negatif hingga 10", "Negatif hingga 20", "Dua nombor negatif", "Darab nombor negatif"],
        ["Separuh daripada nombor", "Separuh nombor besar", "Suku daripada nombor", "1/3, 1/5 dan 1/10",
            "Sama dengan separuh", "Pecahan setara", "Tambah pecahan", "Tolak pecahan",
            "Penyebut lebih besar", "Permudahkan pecahan", "3/4 daripada nombor", "Penyebut berbeza"]
    ]

    /** level is 1..12 */
    export function levelName(topic: number, level: number): string {
        if (topic == T_MIX) return txt.T("A bit of everything", "Sedikit semua topik")
        return txt.T(LEVEL_EN[topic][level - 1], LEVEL_MS[topic][level - 1])
    }

    // short tips shown before a battle
    export function tip(t: number): string {
        return txt.T([
            "Count on from the bigger number.",
            "Count back, or count up from the small one.",
            "Times is the same as groups of.",
            "Below zero, numbers go -1, -2, -3...",
            "The bottom number says how many parts.",
            "Read each question carefully!"
        ][t], [
            "Kira terus dari nombor yang besar.",
            "Kira undur, atau kira naik dari nombor kecil.",
            "Darab sama dengan kumpulan yang sama banyak.",
            "Bawah sifar, nombor jadi -1, -2, -3...",
            "Nombor bawah ialah bilangan bahagian.",
            "Baca setiap soalan dengan teliti!"
        ][t])
    }

    // ---------------- seeded random ----------------
    let seed = 1
    export function setSeed(s: number) {
        seed = (Math.abs(s | 0) % 65536) + 1
    }
    export function rnd(n: number): number {
        seed = (seed * 75 + 74) % 65537
        return seed % n
    }
    function range(a: number, b: number): number {
        return a + rnd(b - a + 1)
    }

    // ---------------- the current question ----------------
    export let text = ""             // "7 x 8 = ?"
    export let answer = ""           // "56"
    export let options: string[] = ["", "", "", ""]
    export let correct = 0           // which option is right
    export let explain = ""          // "7 x 8 = 56"
    export let qTopic = 0
    export let qLevel = 1            // the step this question came from
    export let tables = 0            // practice: bit n = use the n times table (0 = by level)

    let cands: string[] = []

    function num(n: number): string {
        return "" + n
    }
    function neg(n: number): string {
        // brackets around negative numbers that follow + or -
        return n < 0 ? "(" + n + ")" : "" + n
    }
    function frac(a: number, b: number): string {
        return a + "/" + b
    }
    function gcd(a: number, b: number): number {
        a = Math.abs(a)
        b = Math.abs(b)
        while (b) {
            const t = a % b
            a = b
            b = t
        }
        return a
    }
    function of(): string {
        return txt.T(" of ", " daripada ")
    }

    // ============================================================
    //  make a question
    // ============================================================
    export function make(topic: number, level: number) {
        level = Math.clamp(1, MAX_LEVEL, level)
        if (topic == T_MIX) topic = rnd(5)
        // about 1 in 4: practise one of the 3 steps before
        if (level > 1 && rnd(4) == 0) level = range(Math.max(1, level - 3), level - 1)
        qTopic = topic
        qLevel = level
        cands = []
        switch (topic) {
            case T_ADD: addQ(level); break
            case T_SUB: subQ(level); break
            case T_MUL: mulQ(level); break
            case T_NEG: negQ(level); break
            default: fracQ(level); break
        }
        finish()
    }

    // numeric answers get extra "near miss" wrong answers if needed
    function finish() {
        const isNum = answer.indexOf("/") < 0
        // outside the negatives topic, no wrong answer is below zero
        const noMinus = qTopic != T_NEG
        const wrong: string[] = []
        for (let i = 0; i < cands.length && wrong.length < 3; i++) {
            const c = cands[i]
            if (ok(c, wrong, noMinus)) wrong.push(c)
        }
        let guard = 0
        while (wrong.length < 3 && guard < 60) {
            guard++
            let c: string
            if (isNum) {
                const v = parseInt(answer)
                let d = range(1, guard < 30 ? 3 : 6)
                if (rnd(2)) d = -d
                c = num(v + d)
            } else {
                // fraction: nudge the top number
                const k = answer.indexOf("/")
                const top = parseInt(answer.substr(0, k))
                const bot = parseInt(answer.substr(k + 1))
                c = frac(Math.max(1, top + range(1, 3) * (rnd(2) ? 1 : -1)), bot)
            }
            if (ok(c, wrong, noMinus)) wrong.push(c)
        }
        correct = rnd(4)
        let w = 0
        for (let i = 0; i < 4; i++) {
            if (i == correct) options[i] = answer
            else options[i] = wrong[w++] || "?"
        }
        if (explain == "") {
            const q = text.indexOf("?")
            explain = q >= 0 ? text.substr(0, q) + answer + text.substr(q + 1) : text + " " + answer
        }
    }

    function ok(c: string, wrong: string[], noMinus: boolean): boolean {
        if (c.length == 0 || c == answer || wrong.indexOf(c) >= 0) return false
        if (noMinus && c.charAt(0) == "-") return false
        // no "0/4" or "3/0" style fractions
        const k = c.indexOf("/")
        if (k >= 0 && (parseInt(c.substr(0, k)) <= 0 || parseInt(c.substr(k + 1)) <= 0)) return false
        return c.length <= 7
    }

    function set(q: string, a: string) {
        text = q
        answer = a
        explain = ""
    }

    function sum(a: number, b: number) {
        const s = a + b
        set(a + " + " + b + " = ?", num(s))
        // forgetting to carry / slipping by one / tens mistake
        const noCarry = (Math.idiv(a, 10) + Math.idiv(b, 10)) * 10 + (a + b) % 10
        cands = [num(noCarry), num(s + 1), num(s - 1), num(s + 10), num(s - 10)]
    }

    function diff(a: number, b: number) {
        const d = a - b
        set(a + " - " + b + " = ?", num(d))
        // "smaller from bigger" mistake in each column
        const wrongBorrow = Math.abs(Math.idiv(a, 10) - Math.idiv(b, 10)) * 10 + Math.abs(a % 10 - b % 10)
        cands = [num(wrongBorrow), num(d + 1), num(d - 1), num(d + 10), num(a + b)]
    }

    // ---------------- addition ----------------
    function addQ(l: number) {
        switch (l) {
            case 1: { const a = range(1, 4); sum(a, range(1, 5 - a)); return }
            case 2: { const a = range(1, 9); sum(a, range(1, 10 - a)); return }
            case 3: {   // number bonds to 10
                const a = range(1, 9)
                set(a + " + ? = 10", num(10 - a))
                cands = [num(11 - a), num(9 - a), num(a), num(10 + a)]
                return
            }
            case 4: { const o = range(0, 8); sum(10 + o, range(1, 9 - o)); return }
            case 5: { const a = range(5, 9); sum(a, range(11 - a, 9)); return }
            case 6: { const a = range(1, 8); sum(a * 10, range(1, 9 - a) * 10); return }
            case 7: { const o = range(0, 7); sum(range(2, 9) * 10 + o, range(1, 9 - o)); return }
            case 8: { const o = range(3, 9); sum(range(1, 8) * 10 + o, range(10 - o, 9)); return }
            case 9: {
                const t1 = range(1, 7), t2 = range(1, 8 - t1)
                const o1 = range(0, 8), o2 = range(0, 9 - o1)
                sum(t1 * 10 + o1, t2 * 10 + o2)
                return
            }
            case 10: {
                const o1 = range(3, 9)
                sum(range(1, 6) * 10 + o1, range(1, 2) * 10 + range(10 - o1, 9))
                return
            }
            case 11: {
                const a = range(1, 9), b = range(1, 9), c = range(1, 9)
                const s = a + b + c
                set(a + " + " + b + " + " + c + " = ?", num(s))
                cands = [num(a + b), num(s + 1), num(s - 1), num(s + 10)]
                return
            }
            default: {
                const a = range(5, 40)
                const b = range(3, 30)
                const s = a + b
                if (rnd(2)) {
                    set("? + " + b + " = " + s, num(a))
                    cands = [num(s + b), num(a + 10), num(a - 10), num(a + 1)]
                } else {
                    set(a + " + ? = " + s, num(b))
                    cands = [num(s + a), num(b + 10), num(b - 1), num(b + 1)]
                }
                return
            }
        }
    }

    // ---------------- subtraction ----------------
    function subQ(l: number) {
        switch (l) {
            case 1: { const a = range(2, 5); diff(a, range(1, a - 1)); return }
            case 2: { const a = range(3, 10); diff(a, range(1, a - 1)); return }
            case 3: diff(10, range(1, 9)); return
            case 4: { const o = range(1, 9); diff(10 + o, range(1, o)); return }
            case 5: { const o = range(0, 8); diff(10 + o, range(o + 1, 9)); return }
            case 6: { const a = range(2, 9); diff(a * 10, range(1, a - 1) * 10); return }
            case 7: { const o = range(1, 9); diff(range(2, 9) * 10 + o, range(1, o)); return }
            case 8: { const o = range(0, 8); diff(range(2, 9) * 10 + o, range(o + 1, 9)); return }
            case 9: {
                const t1 = range(3, 9), t2 = range(1, t1 - 1)
                const o1 = range(2, 9), o2 = range(0, o1)
                diff(t1 * 10 + o1, t2 * 10 + o2)
                return
            }
            case 10: {
                const o1 = range(0, 6)
                diff(range(4, 9) * 10 + o1, range(1, 3) * 10 + range(o1 + 1, 9))
                return
            }
            case 11: { const a = range(50, 99); diff(a, range(11, a - 10)); return }
            default: {
                const a = range(20, 60)
                const b = range(5, a - 5)
                const d = a - b
                if (rnd(2)) {
                    set("? - " + b + " = " + d, num(a))
                    cands = [num(d - b < 0 ? d + 10 : d - b), num(a + 10), num(a - 10), num(a + 1)]
                } else {
                    set(a + " - ? = " + d, num(b))
                    cands = [num(a + d), num(b + 10), num(b - 1), num(b + 1)]
                }
                return
            }
        }
    }

    // ---------------- times tables ----------------
    // the tables used by each level (level 1 stops at x 5)
    const TABLES = [[2], [10], [5], [2], [2, 5, 10], [3], [4], [6], [7], [8], [9], [2, 3, 4, 5, 6, 7, 8, 9, 10]]

    function mulQ(l: number) {
        let t: number
        if (tables != 0) {
            const list: number[] = []
            for (let i = 2; i <= 12; i++) if (tables & (1 << i)) list.push(i)
            t = list[rnd(list.length)]
        } else {
            const tl = TABLES[l - 1]
            t = tl[rnd(tl.length)]
        }
        const m = range(1, l == 1 ? 5 : 10)
        const p = t * m
        if (rnd(2)) set(t + " x " + m + " = ?", num(p))
        else set(m + " x " + t + " = ?", num(p))
        cands = [num(t * (m + 1)), num(t * (m - 1)), num(t + m), num(p + 1), num(p - 1)]
    }

    // ---------------- negative numbers ----------------
    function pickOrder(lo: number, hi: number, small: boolean) {
        const vals: number[] = []
        while (vals.length < 4) {
            const v = range(lo, hi)
            if (vals.indexOf(v) < 0) vals.push(v)
        }
        let a = vals[0]
        for (let i = 1; i < 4; i++) a = small ? Math.min(a, vals[i]) : Math.max(a, vals[i])
        set(small ? txt.T("Which is smallest?", "Mana paling kecil?") : txt.T("Which is biggest?", "Mana paling besar?"), num(a))
        for (let i = 0; i < 4; i++) cands.push(num(vals[i]))
        explain = (small ? txt.T("Smallest is ", "Paling kecil: ") : txt.T("Biggest is ", "Paling besar: ")) + answer
    }

    function plus(a: number, b: number) {
        set(a + " + " + neg(b) + " = ?", num(a + b))
        cands = [num(a - b), num(-(a + b)), num(a + b + 1), num(a + b - 1)]
    }
    function minus(a: number, b: number) {
        set(a + " - " + neg(b) + " = ?", num(a - b))
        cands = [num(a + b), num(-(a - b)), num(a - b + 1), num(a - b - 1)]
    }

    function negQ(l: number) {
        switch (l) {
            case 1: pickOrder(-5, 5, true); return
            case 2: { const a = range(1, 5); minus(a, range(a + 1, a + 4)); return }
            case 3: plus(-range(1, 5), range(1, 9)); return
            case 4: { const a = range(1, 9); minus(a, range(a + 1, a + 9)); return }
            case 5: pickOrder(-12, 12, false); return
            case 6: minus(-range(1, 9), range(1, 9)); return
            case 7: plus(range(1, 9), -range(1, 9)); return
            case 8: minus(range(-6, 9), -range(1, 9)); return
            case 9:
            case 10: {
                const r = l == 9 ? 10 : 20
                const a = range(-r, r)
                let b = range(-r, r)
                if (b == 0) b = -3
                if (rnd(2)) plus(a, b)
                else minus(a, b)
                return
            }
            case 11: plus(-range(1, 12), -range(1, 12)); return
            default: {
                let a = range(2, 6) * (rnd(2) ? -1 : 1)
                const b = range(2, 6) * (rnd(3) ? -1 : 1)
                if (a > 0 && b > 0) a = -a
                set(a + " x " + neg(b) + " = ?", num(a * b))
                cands = [num(-a * b), num(a + b), num(a * b + a), num(-(a + b))]
                return
            }
        }
    }

    // ---------------- fractions ----------------
    function partOf(top: number, d: number, k: number) {
        // top/d of (d * k) = top * k
        const n = d * k
        set(frac(top, d) + of() + n + " = ?", num(top * k))
        cands = [num(k), num(n - top), num(top * k + top), num(n * 2), num(top * k + 1)]
    }

    function fracQ(l: number) {
        switch (l) {
            case 1: partOf(1, 2, range(1, 6)); return
            case 2: partOf(1, 2, range(7, 20)); return
            case 3: partOf(1, 4, range(1, 6)); return
            case 4: { const d = [3, 5, 10][rnd(3)]; partOf(1, d, range(2, 6)); return }
            case 5: {
                const k = range(2, 5)
                set("1/2 = ?/" + (2 * k), num(k))
                cands = [num(k + 1), num(2 * k), num(k - 1), num(1)]
                return
            }
            case 6: {
                const bases = [[1, 3], [2, 3], [1, 4], [3, 4], [1, 5], [2, 5]]
                const f = bases[rnd(bases.length)]
                const k = range(2, 4)
                set(frac(f[0], f[1]) + " = ?/" + (f[1] * k), num(f[0] * k))
                cands = [num(f[0] + k), num(f[0] * k + 1), num(f[1] * k - f[0]), num(f[0])]
                return
            }
            case 7:
            case 8:
            case 9: {
                const d = l == 9 ? range(7, 12) : range(3, 6)
                if (l == 8 || (l == 9 && rnd(2))) {
                    const a = range(2, d)
                    const b = range(1, a - 1)
                    set(frac(a, d) + " - " + frac(b, d) + " = ?", frac(a - b, d))
                    cands = [frac(a - b, d * 2), frac(a + b, d), frac(a - b + 1, d), frac(a - b - 1, d)]
                } else {
                    const a = range(1, d - 2)
                    const b = range(1, d - 1 - a)
                    set(frac(a, d) + " + " + frac(b, d) + " = ?", frac(a + b, d))
                    // the classic mistake: adding the bottoms too
                    cands = [frac(a + b, d + d), frac(a + b + 1, d), frac(a * b, d), frac(a + b - 1, d)]
                }
                return
            }
            case 10: {
                const simple = [[1, 2], [1, 3], [2, 3], [1, 4], [3, 4], [2, 5], [3, 5]]
                const f = simple[rnd(simple.length)]
                const k = range(2, 3)
                set(txt.T("Simplify ", "Permudah ") + frac(f[0] * k, f[1] * k), frac(f[0], f[1]))
                cands = [frac(f[0] * k, f[1]), frac(f[0], f[1] * k), frac(f[0] + 1, f[1]), frac(f[1], f[0] * 2 + 1)]
                explain = frac(f[0] * k, f[1] * k) + " = " + frac(f[0], f[1])
                return
            }
            case 11: {
                const d = [3, 4, 5][rnd(3)]
                partOf(range(2, d - 1), d, range(2, 5))
                return
            }
            default: {
                // halves + quarters / thirds + sixths / fifths + tenths
                const pairs = [[2, 4], [2, 8], [4, 8], [3, 6], [5, 10], [2, 6]]
                const p = pairs[rnd(pairs.length)]
                const big = p[1]
                const k = big / p[0]
                const a = range(1, p[0] - 1)
                const b = range(1, big - a * k - 1 < 1 ? 1 : big - a * k - 1)
                const top = a * k + b
                const g = gcd(top, big)
                set(frac(a, p[0]) + " + " + frac(b, big) + " = ?", frac(top / g, big / g))
                cands = [frac(a + b, p[0] + big), frac(a + b, big), frac(top + 1, big), frac(top / g + 1, big / g)]
                return
            }
        }
    }
}
