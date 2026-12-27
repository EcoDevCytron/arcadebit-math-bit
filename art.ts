// ============================================================
//  MATH:BIT - pixel art
//  Colours are the Cytron Education palette (same as THINK:LAB
//  and BIT:QUEST, so the logo in logo.ts keeps its colours),
//  plus a skin tone.
//  Letters:  W white  R red     O orange  Y yellow  G green
//            c sky    B blue    P purple  p pink    K skin
//            N hair (dark grey)  L light grey  D grey  X black
//            Q = the player's chosen colour   . = see-through
// ============================================================

namespace art {
    export const WHITE = 1
    export const RED = 2
    export const BLUE = 3        // Cytron blue
    export const YELLOW = 4
    export const GREEN = 5
    export const PINK = 6
    export const ORANGE = 7      // Cytron orange
    export const PURPLE = 8
    export const GREY = 9
    export const LTGREY = 10
    export const PANEL = 11      // panels on the navy background
    export const BG = 12         // Cytron Education navy
    export const CYAN = 13       // sky blue
    export const SKIN = 14
    export const BLACK = 15

    // index = palette colour
    const KEYS = ".WRBYGpOPDL..cKX"

    export function pic(rows: string[], custom: number): Image {
        const h = rows.length
        let w = 0
        for (let i = 0; i < h; i++) w = Math.max(w, rows[i].length)
        const im = image.create(w, h)
        for (let y = 0; y < h; y++) {
            const r = rows[y]
            for (let x = 0; x < w; x++) {
                const ch = r.charAt(x)
                if (ch == "Q") im.setPixel(x, y, custom)
                else if (ch == "N") im.setPixel(x, y, GREY)
                else {
                    const c = KEYS.indexOf(ch)
                    if (c > 0) im.setPixel(x, y, c)
                }
            }
        }
        return im
    }

    export function scale(src: Image, k: number): Image {
        const out = image.create(src.width * k, src.height * k)
        for (let y = 0; y < src.height; y++)
            for (let x = 0; x < src.width; x++) {
                const c = src.getPixel(x, y)
                if (c) out.fillRect(x * k, y * k, k, k, c)
            }
        return out
    }

    // ---------------- characters (10 x 12, two walking frames) ----------------
    const KID = [[
        "...NNNN...",
        "..NNNNNN..",
        "..NKKKKN..",
        "..KXKKXK..",
        "..KKKKKK..",
        "...KppK...",
        "..QQQQQQ..",
        ".KQQQQQQK.",
        ".KQQQQQQK.",
        "..BBBBBB..",
        "..BB..BB..",
        "..XX..XX.."
    ], [
        "...NNNN...",
        "..NNNNNN..",
        "..NKKKKN..",
        "..KXKKXK..",
        "..KKKKKK..",
        "...KppK...",
        "..QQQQQQ..",
        ".KQQQQQQK.",
        ".KQQQQQQK.",
        "..BBBBBB..",
        "...BB.BB..",
        "...XX.XX.."
    ]]
    const ROBOT = [[
        "....Q.....",
        "....D.....",
        "..LLLLLL..",
        "..LcLLcL..",
        "..LLLLLL..",
        "..LDDDDL..",
        ".DQQQQQQD.",
        ".DQLQQLQD.",
        ".DQQQQQQD.",
        "..DDDDDD..",
        "..DD..DD..",
        "..XX..XX.."
    ], [
        ".....Q....",
        "....D.....",
        "..LLLLLL..",
        "..LcLLcL..",
        "..LLLLLL..",
        "..LDDDDL..",
        ".DQQQQQQD.",
        ".DQLQQLQD.",
        ".DQQQQQQD.",
        "..DDDDDD..",
        "...DD.DD..",
        "...XX.XX.."
    ]]
    const CAT = [[
        "..Q....Q..",
        "..QQ..QQ..",
        "..QQQQQQ..",
        ".QQXQQXQQ.",
        ".QQQpQQQQ.",
        "..QWWWWQ..",
        "...QQQQ...",
        "..QQQQQQ..",
        ".QQQWWQQQQ",
        ".QQQWWQQ.Q",
        "..QQ..QQ..",
        "..QQ..QQ.."
    ], [
        "..Q....Q..",
        "..QQ..QQ..",
        "..QQQQQQ..",
        ".QQXQQXQQ.",
        ".QQQpQQQQ.",
        "..QWWWWQ..",
        "...QQQQ...",
        "..QQQQQQ.Q",
        ".QQQWWQQQQ",
        ".QQQWWQQ..",
        "...QQ.QQ..",
        "...QQ.QQ.."
    ]]
    const BLOB = [[
        "..........",
        "..........",
        "...QQQQ...",
        "..QQQQQQ..",
        ".QQWXQWXQ.",
        ".QQWXQWXQ.",
        "QQQQQQQQQQ",
        "QQQQXXQQQQ",
        "QQQQQQQQQQ",
        "QQQQQQQQQQ",
        ".QQQQQQQQ.",
        "..Q.QQ.Q.."
    ], [
        "..........",
        "..........",
        "..........",
        "...QQQQ...",
        "..QQQQQQ..",
        ".QQWXQWXQ.",
        "QQQWXQWXQQ",
        "QQQQXXQQQQ",
        "QQQQQQQQQQ",
        "QQQQQQQQQQ",
        "QQQQQQQQQQ",
        ".Q.QQQQ.Q."
    ]]
    const CHARS = [KID, ROBOT, CAT, BLOB]
    // top row of each character's head, so hats sit on it
    const HEAD_TOP = [0, 2, 1, 2]

    const HATS = [
        null,
        ["..RRRR..",
            ".RRRRRR.",
            ".RWRRRR.",
            "RRRRRRRR"],
        ["Y..YY..Y",
            "YY.YY.YY",
            "YYYYYYYY",
            "YRYYBYRY"],
        ["...pp...",
            "..pYYp..",
            "...pp...",
            "...GG..."]
    ]

    // dark edge all round, so every colour shows on every floor
    function outline(src: Image): Image {
        const out = image.create(src.width + 2, src.height + 2)
        for (let y = 0; y < src.height; y++)
            for (let x = 0; x < src.width; x++)
                if (src.getPixel(x, y)) out.fillRect(x, y, 3, 3, BLACK)
        out.drawTransparentImage(src, 1, 1)
        return out
    }

    // [right a, right b, left a, left b], each 12 x 18 (outline + hat space)
    export function player(ch: number, col: number, hat: number): Image[] {
        const out: Image[] = []
        for (let f = 0; f < 2; f++) {
            const body = pic(CHARS[ch][f], col)
            const im = image.create(10, 16)
            im.drawTransparentImage(body, 0, 4)
            if (hat > 0) {
                const h = pic(HATS[hat], col)
                // hats bob with the walking frame of the blob
                im.drawTransparentImage(h, 1, 4 + HEAD_TOP[ch] - 3 + (ch == 3 ? f : 0))
            }
            out.push(outline(im))
        }
        const l0 = out[0].clone()
        l0.flipX()
        const l1 = out[1].clone()
        l1.flipX()
        out.push(l0)
        out.push(l1)
        return out
    }

    // ---------------- monsters (Q = the world's colour) ----------------
    const SLIME = [
        "........XXXX........",
        "......XXQQQQXX......",
        ".....XQQQQQQQQX.....",
        "....XQQWWQQQQQQX....",
        "...XQQWWQQQQQQQQX...",
        "...XQQQQQQQQQQQQX...",
        "..XQQQWWXQQWWXQQQX..",
        "..XQQQWXXQQWXXQQQX..",
        ".XQQQQWXXQQWXXQQQQX.",
        ".XQQQQQQQQQQQQQQQQX.",
        ".XQQQQQXXXXXXQQQQQX.",
        "XQQQQQQXRRRRXQQQQQQX",
        "XQQQQQQQXXXXQQQQQQQX",
        "XQQQQQQQQQQQQQQQQQQX",
        ".XQQXQQQQXQQQQXQQQX.",
        "..XX.XXXX.XXXX.XXX.."
    ]
    const BAT = [
        "X..................X",
        "XX......X..X......XX",
        "XQX.....XQQX.....XQX",
        "XQQX...XQQQQX...XQQX",
        "XQQQXXXQQQQQQXXXQQQX",
        "XQQQQQQQWXXWQQQQQQQX",
        "XQQQQQQQWXXWQQQQQQQX",
        ".XQQQQQQQQQQQQQQQQX.",
        ".XQQXQQQXWWXQQQXQQX.",
        "..XX.XQQQQQQQQX.XX..",
        "......XQQXXQQX......",
        ".......XX..XX......."
    ]
    const SHROOM = [
        "....XXXXXXXX....",
        "..XXQQQQWWQQXX..",
        ".XQQWWQQWWQQQQX.",
        "XQQQWWQQQQQWWQQX",
        "XQQQQQQQQQQWWQQX",
        "XQWWQQQQWWQQQQQX",
        "XQWWQQQQWWQQQQQX",
        ".XXXXXXXXXXXXXX.",
        "...XKKKKKKKKX...",
        "...XKXXKKXXKX...",
        "...XKXXKKXXKX...",
        "...XKKKKKKKKX...",
        "...XKKXXXXKKX...",
        "...XKKKKKKKKX...",
        "..XXKKKKKKKKXX..",
        "..XNNNXXXXNNNX..",
        "..XXXX....XXXX.."
    ]
    const GHOST = [
        ".....XXXXXX.....",
        "...XXWWWWWWXX...",
        "..XWWWWWWWWWWX..",
        ".XWWWWWWWWWWWWX.",
        ".XWWXXWWWWXXWWX.",
        "XWWWXXWWWWXXWWWX",
        "XWWWWWWWWWWWWWWX",
        "XWWQQWWXXWWQQWWX",
        "XWWWWWXQQXWWWWWX",
        "XWWWWWWXXWWWWWWX",
        "XWWWWWWWWWWWWWWX",
        "XWWWWWWWWWWWWWWX",
        "XWWXWWWXXWWWXWWX",
        "XWX.XWX..XWX.XWX",
        ".X...X....X...X."
    ]
    const MECHA = [
        "........Y.........",
        "........X.........",
        "....XXXXXXXXXX....",
        "....XLLLLLLLLX....",
        "....XLRRLLRRLX....",
        "....XLRRLLRRLX....",
        "....XLLLLLLLLX....",
        "....XLXXXXXXLX....",
        "....XXXXXXXXXX....",
        ".XXXXQQQQQQQQXXXX.",
        "XLLXQQQQQQQQQQXLLX",
        "XLLXQQYYQQYYQQXLLX",
        "XLLXQQYYQQYYQQXLLX",
        "XLLXQQQQQQQQQQXLLX",
        ".XX.XQQQQQQQQX.XX.",
        "....XDDX..XDDX....",
        "....XDDX..XDDX....",
        "...XXXXX..XXXXX..."
    ]
    const DRAGON = [
        "......XX........XX......",
        ".....XYYX......XYYX.....",
        ".....XYQXXXXXXXXQYX.....",
        "......XQQQQQQQQQQX......",
        ".....XQQQQQQQQQQQQX.....",
        "....XQQWXXQQQQWXXQQX....",
        "....XQQWXRQQQQWXRQQX....",
        "....XQQQQQQQQQQQQQQX....",
        "XX..XQQQQQQQQQQQQQQX..XX",
        "XQX.XQQXWXWXXWXWXQQX.XQX",
        "XQQXXQQQXXXXXXXXQQQXXQQX",
        "XQQQQXQQQQQQQQQQQQXQQQQX",
        "XQQQQQXQQYYYYYYQQXQQQQQX",
        ".XQQQQQXQYYYYYYQXQQQQQX.",
        "..XXXQQQQYYYYYYQQQQXXX..",
        "....XQQQQYYYYYYQQQQX....",
        "....XQQQQQYYYYQQQQQX....",
        "....XQQQQQQQQQQQQQQX....",
        "...XQQQXQQQQQQXQQQQX....",
        "...XQQX.XQQQQX.XQQX.....",
        "..XWXWX..XWWX..XWXWX....",
        "..XXXXX..XXXX..XXXXX...."
    ]
    const MONSTERS: string[][] = [SLIME, BAT, SHROOM, GHOST, MECHA, DRAGON]
    export const BOSS = 5

    // a monster, made twice as big for the battle screen
    export function monster(kind: number, col: number, boss: boolean): Image {
        return scale(pic(MONSTERS[kind], col), boss ? 3 : 2)
    }

    // ---------------- small things ----------------
    export let heart: Image
    export let heartOff: Image
    export let star: Image
    export let starOff: Image
    export let lock: Image
    export let crown: Image

    export function init() {
        heart = pic([
            ".XX.XX.",
            "XRRXRRX",
            "XRWRRRX",
            "XRRRRRX",
            ".XRRRX.",
            "..XRX..",
            "...X..."
        ], 0)
        heartOff = heart.clone()
        heartOff.replace(RED, GREY)
        heartOff.replace(WHITE, GREY)
        star = pic([
            "...Y...",
            "..YYY..",
            "YYYYYYY",
            ".YYYYY.",
            ".YY.YY.",
            "Y.....Y"
        ], 0)
        starOff = star.clone()
        starOff.replace(YELLOW, GREY)
        lock = pic([
            "..XXX..",
            ".X...X.",
            ".X...X.",
            "XYYYYYX",
            "XYYXYYX",
            "XYYXYYX",
            "XYYYYYX",
            "XXXXXXX"
        ], 0)
        crown = pic([
            "Y.Y.Y",
            "YYYYY",
            "YRYBY"
        ], 0)
    }
}
