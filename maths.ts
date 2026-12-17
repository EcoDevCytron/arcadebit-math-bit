// ============================================================
//  MATHS MONSTER BATTLE - the question maker
//
//  5 topics (+ MIXED), each with 8 skill levels that build on
//  each other. Every question has 4 answers: the right one and
//  3 "tempting" wrong ones based on common mistakes.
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
    export const MAX_LEVEL = 8
    export const TOPIC_NAMES = ["ADDITION", "SUBTRACTION", "TIMES TABLES", "NEGATIVES", "FRACTIONS", "MIXED"]
    export const TOPIC_SHORT = ["ADD", "SUB", "TIMES", "NEG", "FRAC", "MIX"]

    // what each level practises (shown before a battle)
    export const LEVEL_NAMES = [
        ["Add within 10", "Add within 20", "2-digit + 1-digit", "2-digit, no carry",
            "2-digit with carry", "3-digit + 2-digit", "Add three numbers", "Missing numbers"],
        ["Take away within 10", "Take away within 20", "2-digit - 1-digit", "2-digit, no borrow",
            "2-digit with borrow", "3-digit - 2-digit", "3-digit - 3-digit", "Missing numbers"],
        ["2 and 10 times", "5 times table", "3 times table", "4 times table",
            "6 times table", "7 and 8 times", "9, 11 and 12 times", "All tables + division"],
        ["Cross zero: -3 + 5", "Go below zero: 3 - 7", "Negative take away", "Add a negative",
            "Take a negative", "Bigger negatives", "Multiply negatives", "Order numbers"],
        ["Half of a number", "Unit fractions of", "Equal fractions", "Add fractions",
            "Take away fractions", "Simplify fractions", "3/4 of a number", "Mix denominators"],
        ["A bit of everything", "A bit of everything", "A bit of everything", "A bit of everything",
            "A bit of everything", "A bit of everything", "A bit of everything", "A bit of everything"]
    ]

    // short tips shown on the stage screen
    export const TIPS = [
        "Count on from the bigger number.",
        "Count back, or count up from the small one.",
        "Times is the same as groups of.",
        "Below zero, numbers go -1, -2, -3...",
        "The bottom number says how many parts.",
        "Read each question carefully!"
    ]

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

    // ============================================================
    //  make a question
    // ============================================================
    export function make(topic: number, level: number) {
        level = Math.clamp(1, MAX_LEVEL, level)
        if (topic == T_MIX) topic = rnd(5)
        qTopic = topic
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
        const wrong: string[] = []
        for (let i = 0; i < cands.length && wrong.length < 3; i++) {
            const c = cands[i]
            if (c != answer && wrong.indexOf(c) < 0 && c.length > 0) wrong.push(c)
        }
        const isNum = answer.indexOf("/") < 0 && answer.indexOf(" ") < 0
        let guard = 0
        while (wrong.length < 3 && guard < 40) {
            guard++
            let c: string
            if (isNum) {
                const v = parseInt(answer)
                let d = range(1, 5)
                if (rnd(2)) d = -d
                c = num(v + d)
            } else {
                // fraction: nudge the top number
                const k = answer.indexOf("/")
                const top = parseInt(answer.substr(0, k))
                const bot = parseInt(answer.substr(k + 1))
                c = frac(Math.max(1, top + range(1, 3) * (rnd(2) ? 1 : -1)), bot)
            }
            if (c != answer && wrong.indexOf(c) < 0) wrong.push(c)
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

    function set(q: string, a: string) {
        text = q
        answer = a
        explain = ""
    }

    // ---------------- addition ----------------
    function addQ(l: number) {
        let a = 0
        let b = 0
        let c = 0
        switch (l) {
            case 1: a = range(1, 6); b = range(1, 10 - a); break
            case 2: a = range(3, 12); b = range(2, 9); break
            case 3: a = range(11, 89); b = range(2, 9); break
            case 4: {
                const t1 = range(1, 7), t2 = range(1, 8 - t1)
                const o1 = range(0, 8), o2 = range(0, 9 - o1)
                a = t1 * 10 + o1
                b = t2 * 10 + o2
                break
            }
            case 5: {
                const o1 = range(3, 9)
                a = range(1, 6) * 10 + o1
                b = range(1, 3) * 10 + range(10 - o1, 9)
                break
            }
            case 6: a = range(100, 899); b = range(11, 99); break
            case 7: a = range(2, 20); b = range(2, 20); c = range(2, 20); break
            default: {
                a = range(12, 60)
                b = range(12, 39)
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
        if (c > 0) {
            const s = a + b + c
            set(a + " + " + b + " + " + c + " = ?", num(s))
            cands = [num(s - c), num(s + 1), num(s - 1), num(s + 10)]
            return
        }
        const s = a + b
        set(a + " + " + b + " = ?", num(s))
        // forgetting to carry / slipping by one / tens mistake
        const noCarry = (Math.idiv(a, 10) + Math.idiv(b, 10)) * 10 + (a + b) % 10
        cands = [num(noCarry), num(s + 1), num(s - 1), num(s + 10), num(s - 10)]
    }

    // ---------------- subtraction ----------------
    function subQ(l: number) {
        let a = 0
        let b = 0
        switch (l) {
            case 1: a = range(3, 10); b = range(1, a - 1); break
            case 2: a = range(11, 20); b = range(2, 9); break
            case 3: a = range(21, 99); b = range(2, 9); break
            case 4: {
                const t1 = range(3, 9), t2 = range(1, t1 - 1)
                const o1 = range(2, 9), o2 = range(0, o1)
                a = t1 * 10 + o1
                b = t2 * 10 + o2
                break
            }
            case 5: {
                const o1 = range(0, 6)
                a = range(4, 9) * 10 + o1
                b = range(1, 3) * 10 + range(o1 + 1, 9)
                break
            }
            case 6: a = range(120, 999); b = range(11, 99); break
            case 7: a = range(300, 999); b = range(100, a - 50); break
            default: {
                a = range(40, 99)
                b = range(11, a - 10)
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
        const d = a - b
        set(a + " - " + b + " = ?", num(d))
        // "smaller from bigger" mistake in each column
        const wrongBorrow = Math.abs(Math.idiv(a, 10) - Math.idiv(b, 10)) * 10 + Math.abs(a % 10 - b % 10)
        cands = [num(wrongBorrow), num(d + 1), num(d - 1), num(d + 10), num(a + b)]
    }

    // ---------------- times tables ----------------
    const TABLES = [[2, 10], [5], [3], [4], [6], [7, 8], [9, 11, 12], [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]]

    function mulQ(l: number) {
        let t: number
        if (tables != 0) {
            const list: number[] = []
            for (let i = 2; i <= 12; i++) if (tables & (1 << i)) list.push(i)
            t = list[rnd(list.length)]
        } else {
            // mostly the new table, sometimes an older one to keep it fresh
            let lv = l
            if (l > 1 && rnd(10) < 3) lv = range(1, l - 1)
            const tl = TABLES[lv - 1]
            t = tl[rnd(tl.length)]
        }
        const m = range(1, 12)
        const p = t * m
        if (l >= 8 && rnd(2) == 0) {
            // division as a missing number
            set("? x " + t + " = " + p, num(m))
            cands = [num(m + 1), num(m - 1), num(p - t), num(t)]
            return
        }
        if (rnd(2)) set(t + " x " + m + " = ?", num(p))
        else set(m + " x " + t + " = ?", num(p))
        cands = [num(t * (m + 1)), num(t * (m - 1)), num(t + m), num(p + 1), num(p - 1)]
    }

    // ---------------- negative numbers ----------------
    function negQ(l: number) {
        let a = 0
        let b = 0
        switch (l) {
            case 1:   // -3 + 5
                a = -range(1, 9)
                b = range(1, 12)
                set(a + " + " + b + " = ?", num(a + b))
                cands = [num(-(a + b)), num(a + b + 1), num(a + b - 1), num(b - a)]
                return
            case 2:   // 3 - 7
                a = range(1, 9)
                b = range(a + 1, a + 9)
                set(a + " - " + b + " = ?", num(a - b))
                cands = [num(b - a), num(a - b + 1), num(a - b - 1), num(a + b)]
                return
            case 3:   // -4 - 3
                a = -range(1, 9)
                b = range(1, 9)
                set(a + " - " + b + " = ?", num(a - b))
                cands = [num(a + b), num(b - a), num(a - b + 1), num(a - b - 1)]
                return
            case 4:   // 5 + (-8)
                a = range(-6, 9)
                b = -range(1, 9)
                set(a + " + " + neg(b) + " = ?", num(a + b))
                cands = [num(a - b), num(-(a + b)), num(a + b + 1), num(a + b - 1)]
                return
            case 5:   // 4 - (-3)
                a = range(-6, 9)
                b = -range(1, 9)
                set(a + " - " + neg(b) + " = ?", num(a - b))
                cands = [num(a + b), num(-(a - b)), num(a - b + 1), num(a - b - 1)]
                return
            case 6: { // anything, bigger numbers
                a = range(-20, 20)
                b = range(-20, 20)
                if (b == 0) b = -7
                if (rnd(2)) {
                    set(a + " + " + neg(b) + " = ?", num(a + b))
                    cands = [num(a - b), num(-(a + b)), num(a + b + 1), num(a + b - 2)]
                } else {
                    set(a + " - " + neg(b) + " = ?", num(a - b))
                    cands = [num(a + b), num(-(a - b)), num(a - b + 1), num(a - b - 2)]
                }
                return
            }
            case 7: { // multiply
                a = range(2, 9) * (rnd(2) ? -1 : 1)
                b = range(2, 9) * (rnd(3) ? -1 : 1)
                if (a > 0 && b > 0) a = -a
                set(a + " x " + neg(b) + " = ?", num(a * b))
                cands = [num(-a * b), num(a + b), num(a * b + a), num(-(a + b))]
                return
            }
            default: { // smallest / biggest
                const vals: number[] = []
                while (vals.length < 4) {
                    const v = range(-15, 12)
                    if (vals.indexOf(v) < 0) vals.push(v)
                }
                let lo = vals[0]
                let hi = vals[0]
                for (let i = 1; i < 4; i++) {
                    lo = Math.min(lo, vals[i])
                    hi = Math.max(hi, vals[i])
                }
                const small = rnd(2) == 0
                set(small ? "Which is smallest?" : "Which is biggest?", num(small ? lo : hi))
                for (let i = 0; i < 4; i++) cands.push(num(vals[i]))
                explain = (small ? "Smallest is " : "Biggest is ") + answer
                return
            }
        }
    }

    // ---------------- fractions ----------------
    function fracQ(l: number) {
        switch (l) {
            case 1: {
                const n = range(1, 10) * 2
                set("1/2 of " + n + " = ?", num(n / 2))
                cands = [num(n * 2), num(n / 2 + 1), num(n - 2), num(n / 2 - 1)]
                return
            }
            case 2: {
                const d = range(3, 5)
                const k = range(2, 8)
                const n = d * k
                set("1/" + d + " of " + n + " = ?", num(k))
                cands = [num(n - d), num(k + 1), num(k * 2), num(Math.idiv(n, 2))]
                return
            }
            case 3: {
                const bases = [[1, 2], [1, 3], [2, 3], [1, 4], [3, 4], [1, 5], [2, 5]]
                const f = bases[rnd(bases.length)]
                const k = range(2, 4)
                set(frac(f[0], f[1]) + " = ?/" + (f[1] * k), num(f[0] * k))
                cands = [num(f[0] + k), num(f[0] * k + 1), num(f[1] * k - f[0]), num(f[0])]
                return
            }
            case 4: {
                const d = range(4, 10)
                const a = range(1, d - 2)
                const b = range(1, d - 1 - a)
                set(frac(a, d) + " + " + frac(b, d) + " = ?", frac(a + b, d))
                // the classic mistake: adding the bottoms too
                cands = [frac(a + b, d + d), frac(a + b + 1, d), frac(a * b, d), frac(Math.max(1, a + b - 1), d)]
                return
            }
            case 5: {
                const d = range(4, 10)
                const a = range(3, d)
                const b = range(1, a - 1)
                set(frac(a, d) + " - " + frac(b, d) + " = ?", frac(a - b, d))
                cands = [frac(a - b, 0 + d * 2), frac(a + b, d), frac(a - b + 1, d), frac(Math.max(1, a - b - 1), d)]
                return
            }
            case 6: {
                const simple = [[1, 2], [1, 3], [2, 3], [1, 4], [3, 4], [2, 5], [3, 5], [1, 6], [5, 6]]
                const f = simple[rnd(simple.length)]
                const k = range(2, 4)
                set("Simplify " + frac(f[0] * k, f[1] * k), frac(f[0], f[1]))
                cands = [frac(f[0] * k, f[1]), frac(f[0], f[1] * k), frac(f[0] + 1, f[1]), frac(f[1], f[0] * 2 + 1)]
                explain = frac(f[0] * k, f[1] * k) + " = " + frac(f[0], f[1])
                return
            }
            case 7: {
                const d = [3, 4, 5, 10][rnd(4)]
                const a = range(2, d - 1)
                const k = range(2, 6)
                const n = d * k
                set(frac(a, d) + " of " + n + " = ?", num(a * k))
                cands = [num(k), num(n - a), num(a * k + a), num(Math.idiv(n, a))]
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
