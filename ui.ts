// ============================================================
//  MATHS MONSTER BATTLE - drawing helpers
// ============================================================

namespace ui {
    export const K_UP = 0
    export const K_DOWN = 1
    export const K_LEFT = 2
    export const K_RIGHT = 3
    export const K_A = 4
    export const K_B = 5

    export function center(t: Image, s: string, y: number, c: number) {
        t.print(s, 80 - s.length * 3, y, c, image.font8)
    }
    export function shadow(t: Image, s: string, x: number, y: number, c: number) {
        t.print(s, x + 1, y + 1, art.BLACK, image.font8)
        t.print(s, x, y, c, image.font8)
    }
    export function shadowCenter(t: Image, s: string, y: number, c: number) {
        shadow(t, s, 80 - s.length * 3, y, c)
    }
    export function small(t: Image, s: string, x: number, y: number, c: number) {
        t.print(s, x, y, c, image.font5)
    }
    export function panel(t: Image, x: number, y: number, w: number, h: number) {
        t.fillRect(x, y, w, h, art.BLACK)
        t.drawRect(x, y, w, h, art.LTGREY)
    }
    export function header(t: Image, title: string) {
        t.fillRect(0, 0, 160, 13, art.PURPLE)
        t.fillRect(0, 13, 160, 1, art.PINK)
        shadow(t, title, 4, 3, art.WHITE)
    }
    export function hint(t: Image, s: string) {
        t.fillRect(0, 111, 160, 9, art.BLACK)
        t.print(s, 80 - s.length * 3, 113, art.LTGREY, image.font5)
    }

    // a big blocky word, made once
    export function bigText(s: string, col: number, k: number): Image {
        const w = s.length * 6
        const im = image.create(w, 8)
        im.print(s, 0, 0, col, image.font8)
        return art.scale(im, k)
    }

    // moving confetti background for menus
    let dotX: number[] = []
    let dotY: number[] = []
    let dotC: number[] = []
    export function confetti(t: Image, ms: number) {
        t.fill(art.BLUE)
        if (!dotX.length)
            for (let i = 0; i < 26; i++) {
                dotX.push(Math.randomRange(0, 159))
                dotY.push(Math.randomRange(0, 119))
                dotC.push(prof.COLOURS[i % 8])
            }
        const step = Math.idiv(ms | 0, 40)
        for (let i = 0; i < dotX.length; i++) {
            const y = (dotY[i] + Math.idiv(step * (2 + i % 3), 2)) % 120
            const x = (dotX[i] + ((step + i * 7) >> 3) % 6) % 160
            t.fillRect(x, y, 2, 2, dotC[i])
        }
    }

    export function stars(t: Image, x: number, y: number, n: number) {
        for (let i = 0; i < 3; i++) t.drawTransparentImage(i < n ? art.star : art.starOff, x + i * 9, y)
    }
}

namespace ui {
    // a bar with a frame: frac = 0..1 as value / max
    export function bar(t: Image, x: number, y: number, w: number, h: number, v: number, max: number, col: number) {
        t.fillRect(x, y, w, h, art.BLACK)
        t.drawRect(x, y, w, h, art.GREY)
        const f = max > 0 ? Math.idiv(Math.max(0, v) * (w - 2), max) : 0
        t.fillRect(x + 1, y + 1, f, h - 2, col)
    }

    // a row in a menu list
    export function item(t: Image, s: string, x: number, y: number, w: number, on: boolean) {
        t.fillRect(x, y, w, 13, on ? art.YELLOW : art.BLACK)
        t.drawRect(x, y, w, 13, art.WHITE)
        t.print(s, x + (w >> 1) - s.length * 3, y + 3, on ? art.BLACK : art.WHITE, image.font8)
    }

    // "<  value  >" row with a label
    export function option(t: Image, label: string, value: string, y: number, on: boolean) {
        t.fillRect(8, y, 144, 13, on ? art.YELLOW : art.BLACK)
        t.drawRect(8, y, 144, 13, art.WHITE)
        const fg = on ? art.BLACK : art.WHITE
        t.print(label, 12, y + 4, fg, image.font5)
        t.print(value, 112 - value.length * 3, y + 3, fg, image.font8)
        if (on) {
            t.print("<", 70, y + 3, fg, image.font8)
            t.print(">", 146, y + 3, fg, image.font8)
        }
    }
}

namespace ui {
    // split text into lines of at most n characters
    export function wrap(s: string, n: number): string[] {
        const words = s.split(" ")
        const out: string[] = []
        let line = ""
        for (let i = 0; i < words.length; i++) {
            const w = words[i]
            if (line.length == 0) line = w
            else if (line.length + 1 + w.length <= n) line += " " + w
            else {
                out.push(line)
                line = w
            }
        }
        if (line.length) out.push(line)
        return out
    }
}
