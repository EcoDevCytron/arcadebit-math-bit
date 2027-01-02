// ============================================================
//  MATH:BIT - drawing helpers in the Cytron Education style:
//  navy background, slate panels, Cytron blue for the chosen
//  row, white header text and a tiny help line at the bottom.
//  Screen: 160x120 on the ARCADE:BIT (measured on the console)
//  and in the simulator. Nothing may be drawn at y 120 or below:
//  it is never seen. The help line is the strip at y 110-119.
// ============================================================

namespace ui {
    export const K_UP = 0
    export const K_DOWN = 1
    export const K_LEFT = 2
    export const K_RIGHT = 3
    export const K_A = 4
    export const K_B = 5
    export const K_MENU = 6

    export const BIG = image.scaledFont(image.font8, 2)

    export function center(t: Image, s: string, y: number, c: number) {
        t.print(s, 80 - s.length * 3, y, c, image.font8)
    }
    export function centerAt(t: Image, s: string, cx: number, y: number, c: number) {
        t.print(s, cx - s.length * 3, y, c, image.font8)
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
    export function smallCenter(t: Image, s: string, y: number, c: number) {
        t.print(s, 80 - s.length * 3, y, c, image.font5)
    }

    /** a slate box with rounded corners */
    export function box(t: Image, x: number, y: number, w: number, h: number, fill: number) {
        t.fillRect(x + 1, y, w - 2, h, fill)
        t.fillRect(x, y + 1, w, h - 2, fill)
    }
    export function frame(t: Image, x: number, y: number, w: number, h: number, col: number) {
        t.drawLine(x + 1, y, x + w - 2, y, col)
        t.drawLine(x + 1, y + h - 1, x + w - 2, y + h - 1, col)
        t.drawLine(x, y + 1, x, y + h - 2, col)
        t.drawLine(x + w - 1, y + 1, x + w - 1, y + h - 2, col)
    }
    export function panel(t: Image, x: number, y: number, w: number, h: number) {
        box(t, x, y, w, h, art.PANEL)
    }

    export function header(t: Image, title: string) {
        t.fillRect(0, 0, 160, 12, art.PANEL)
        t.fillRect(0, 12, 160, 1, art.BLUE)
        t.print(title, 3, 2, art.WHITE, image.font8)
    }

    /** the help line: a black strip at the bottom of the screen (y 110-119) with a
     *  blue line on top, in the tiny font. A screen keeps its own drawing above
     *  HINT_Y; a screen with no room there shows it only after a while with no
     *  key pressed (main.ts: idleHint) */
    export const HINT_Y = 110
    export function hint(t: Image, s: string) {
        t.fillRect(0, HINT_Y, 160, 1, art.BLUE)
        t.fillRect(0, HINT_Y + 1, 160, 9, art.BLACK)
        tinyCenter(t, s, HINT_Y + 3, art.LTGREY)
    }

    // a big blocky word, made once
    export function bigText(s: string, col: number, k: number): Image {
        const w = s.length * 6
        const im = image.create(w, 8)
        im.print(s, 0, 0, col, image.font8)
        return art.scale(im, k)
    }

    // the menu background: navy with maths signs drifting slowly up
    const SIGNS = [
        [0, 1, 0, 1, 1, 1, 0, 1, 0],     // +
        [0, 0, 0, 1, 1, 1, 0, 0, 0],     // -
        [1, 0, 1, 0, 1, 0, 1, 0, 1],     // x
        [0, 1, 0, 0, 0, 0, 0, 1, 0]      // : (divide dots)
    ]
    export function backdrop(t: Image, ms: number) {
        t.fill(art.BG)
        const step = Math.idiv(ms | 0, 90)
        for (let i = 0; i < 14; i++) {
            const x = (i * 47 + 11) % 156
            const y = 119 - ((i * 29 + step) % 128)
            const g = SIGNS[i % 4]
            for (let k = 0; k < 9; k++)
                if (g[k] && y + Math.idiv(k, 3) >= 0 && y + Math.idiv(k, 3) < 120) t.setPixel(x + k % 3, y + Math.idiv(k, 3), art.PANEL)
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
        box(t, x, y, w, 13, on ? art.BLUE : art.PANEL)
        if (on) t.print(">", x + 3, y + 3, art.YELLOW, image.font8)
        t.print(s, x + (w >> 1) - s.length * 3, y + 3, on ? art.WHITE : art.LTGREY, image.font8)
    }

    // "<  value  >" row with a label
    export function option(t: Image, label: string, value: string, y: number, on: boolean) {
        box(t, 8, y, 144, 13, on ? art.BLUE : art.PANEL)
        t.print(label, 12, y + 4, on ? art.WHITE : art.LTGREY, image.font5)
        t.print(value, 112 - value.length * 3, y + 3, on ? art.WHITE : art.LTGREY, image.font8)
        if (on) {
            t.print("<", 70, y + 3, art.YELLOW, image.font8)
            t.print(">", 146, y + 3, art.YELLOW, image.font8)
        }
    }
}

namespace ui {
    export function wrap(s: string, n: number): string[] {
        return txt.wrap(s, n)
    }

    // ---------- tiny 3x5 font (upper case, digits, a few signs) ----------
    const TINY_CHARS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789.:-/+()!?,"
    const TINY = [
        0x2BED, 0x6BAE, 0x3923, 0x6B6E, 0x79A7, 0x79A4, 0x396B, 0x5BED, 0x7497, 0x126A,
        0x5BAD, 0x4927, 0x5FED, 0x6B6D, 0x2B6A, 0x6BA4, 0x2B73, 0x6BAD, 0x388E, 0x7492,
        0x5B6F, 0x5B6A, 0x5BFD, 0x5AAD, 0x5A92, 0x72A7, 0x7B6F, 0x2C97, 0x62A7, 0x628E,
        0x5BC9, 0x798E, 0x39EF, 0x7292, 0x7BEF, 0x7BCE, 0x0002, 0x0410, 0x01C0, 0x12A4,
        0x05D0, 0x2922, 0x224A, 0x2482, 0x6282, 0x0014
    ]

    export function tinyWidth(s: string): number {
        let w = 0
        for (let i = 0; i < s.length; i++) w += s.charCodeAt(i) == 169 ? 8 : 4
        return w
    }

    export function tiny(c: Image, s: string, x: number, y: number, col: number) {
        for (let i = 0; i < s.length; i++) {
            const code = s.charCodeAt(i)
            if (code == 169) {
                // copyright sign: a ring with a small C inside
                c.drawCircle(x + 3, y + 2, 3, col)
                c.setPixel(x + 3, y + 1, col)
                c.setPixel(x + 4, y + 1, col)
                c.setPixel(x + 2, y + 2, col)
                c.setPixel(x + 3, y + 3, col)
                c.setPixel(x + 4, y + 3, col)
                x += 8
                continue
            }
            let ch = s.charAt(i)
            if (code >= 97 && code <= 122) ch = String.fromCharCode(code - 32)
            const g = TINY_CHARS.indexOf(ch)
            if (g >= 0) {
                const bits = TINY[g]
                for (let r = 0; r < 5; r++)
                    for (let k = 0; k < 3; k++)
                        if ((bits >> (14 - r * 3 - k)) & 1) c.setPixel(x + k, y + r, col)
            }
            x += 4
        }
    }

    export function tinyCenter(c: Image, s: string, y: number, col: number) {
        tiny(c, s, 80 - Math.idiv(tinyWidth(s), 2), y, col)
    }
}
