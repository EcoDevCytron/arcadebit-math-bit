// ============================================================
//  MATHS MONSTER BATTLE - sounds and music (all original)
// ============================================================

namespace sfx {
    function fx(wave: WaveShape, f0: number, f1: number, vol0: number, vol1: number, ms: number): music.SoundEffect {
        return music.createSoundEffect(wave, f0, f1, vol0, vol1, ms, SoundExpressionEffect.None, InterpolationCurve.Linear)
    }
    function bg(s: music.SoundEffect) {
        music.play(s, music.PlaybackMode.InBackground)
    }

    // ---------- note queue for multi-note effects ----------
    let queue: number[] = []
    let queueRunning = false

    function runQueue() {
        while (queue.length >= 5) {
            const w = queue.removeAt(0)
            const f0 = queue.removeAt(0)
            const f1 = queue.removeAt(0)
            const v = queue.removeAt(0)
            const ms = queue.removeAt(0)
            if (f0 <= 0) pause(ms)
            else music.play(fx(w, f0, f1, v, 0, ms), music.PlaybackMode.UntilDone)
        }
        queueRunning = false
    }
    function note(w: number, f0: number, f1: number, v: number, ms: number) {
        queue.push(w)
        queue.push(f0)
        queue.push(f1)
        queue.push(v)
        queue.push(ms)
    }
    function go() {
        if (!queueRunning) {
            queueRunning = true
            control.runInParallel(runQueue)
        }
    }
    function start() {
        queue = []
    }

    const TRI = WaveShape.Triangle
    const SQR = WaveShape.Square
    const SIN = WaveShape.Sine
    const SAW = WaveShape.Sawtooth
    const NOI = WaveShape.Noise

    // ---------- interface ----------
    export function move() { bg(fx(TRI, 1400, 1500, 120, 0, 35)) }
    export function select() {
        start()
        note(SQR, 988, 988, 110, 45)
        note(SQR, 1480, 1480, 110, 70)
        go()
    }
    export function back() { bg(fx(TRI, 900, 600, 140, 0, 90)) }
    export function denied() { bg(fx(SQR, 300, 250, 120, 0, 160)) }
    export function joined() {
        start()
        note(SQR, 784, 784, 120, 70)
        note(SQR, 1047, 1047, 120, 70)
        note(SQR, 1568, 1568, 120, 120)
        go()
    }
    export function left() {
        start()
        note(SQR, 1047, 1047, 110, 70)
        note(SQR, 659, 659, 110, 120)
        go()
    }

    // ---------- battle ----------
    export function correct() {
        start()
        note(SQR, 1319, 1319, 120, 50)
        note(SQR, 1976, 1976, 120, 90)
        go()
    }
    export function wrong() {
        start()
        note(SQR, 392, 392, 150, 120)
        note(SQR, 262, 262, 150, 220)
        go()
    }
    export function slash() { bg(fx(NOI, 3000, 600, 160, 0, 160)) }
    export function fire() { bg(fx(NOI, 400, 1600, 160, 0, 300)) }
    export function zap() {
        start()
        note(SAW, 2500, 300, 170, 90)
        note(NOI, 3000, 800, 160, 200)
        go()
    }
    export function ice() { bg(fx(SIN, 3200, 1800, 150, 0, 260)) }
    export function beam() { bg(fx(SQR, 600, 2400, 120, 0, 400)) }
    export function boom() {
        start()
        note(NOI, 900, 80, 255, 400)
        go()
    }
    export function monsterHit() { bg(fx(NOI, 700, 200, 200, 0, 120)) }
    export function hurt() {
        start()
        note(SAW, 300, 120, 220, 180)
        note(NOI, 400, 100, 160, 150)
        go()
    }
    export function combo(n: number) {
        start()
        const f = 784 + Math.min(n, 12) * 80
        note(SQR, f, f, 130, 60)
        note(SQR, f * 1.5, f * 1.5, 130, 90)
        go()
    }
    export function defeat() {
        start()
        note(SQR, 1568, 400, 170, 300)
        note(NOI, 600, 100, 160, 250)
        go()
    }
    export function tick() { bg(fx(SQR, 1800, 1800, 80, 0, 25)) }
    export function countdown(last: boolean) {
        if (last) bg(fx(SQR, 1568, 1568, 170, 0, 350))
        else bg(fx(SQR, 784, 784, 150, 0, 120))
    }
    export function levelUp() {
        start()
        note(SQR, 1047, 1047, 150, 90)
        note(SQR, 1319, 1319, 150, 90)
        note(SQR, 1568, 1568, 150, 90)
        note(SQR, 2093, 2093, 170, 90)
        note(SQR, 2637, 2637, 170, 300)
        go()
    }
    export function victory() {
        start()
        note(SQR, 1047, 1047, 150, 110)
        note(SQR, 1319, 1319, 150, 110)
        note(SQR, 1568, 1568, 150, 110)
        note(SQR, 2093, 2093, 170, 400)
        go()
    }
    export function lose() {
        start()
        note(TRI, 784, 784, 200, 200)
        note(TRI, 740, 740, 200, 200)
        note(TRI, 698, 698, 200, 200)
        note(TRI, 659, 600, 200, 600)
        go()
    }
    export function star() {
        start()
        note(SIN, 1568, 1568, 220, 80)
        note(SIN, 2093, 2093, 220, 80)
        note(SIN, 2637, 2637, 200, 200)
        go()
    }

    // ---------- music ----------
    const C5 = 523, D5 = 587, E5 = 659, F5 = 698, G5 = 784, A5 = 880, B5 = 988
    const C6 = 1047, D6 = 1175, E6 = 1319, G4 = 392, A4 = 440, B4 = 494, E4 = 330, F4 = 349, D4 = 294
    const Eb5 = 622, Bb4 = 466

    // 1: menus - bright and curious
    const MENU = [
        E5, 200, G5, 200, C6, 400, B5, 200, G5, 200, A5, 400,
        F5, 200, A5, 200, C6, 400, B5, 200, A5, 200, G5, 400,
        E5, 200, G5, 200, C6, 200, D6, 200, E6, 400, D6, 200, C6, 200,
        B5, 200, G5, 200, A5, 200, B5, 200, C6, 600, 0, 200
    ]
    // 2: battle - pushing forward
    const FIGHT = [
        A4, 140, A4, 140, E5, 140, A4, 140, D5, 140, A4, 140, C5, 140, B4, 140,
        G4, 140, G4, 140, D5, 140, G4, 140, C5, 140, G4, 140, B4, 140, A4, 140,
        F4, 140, F4, 140, C5, 140, F4, 140, B4, 140, F4, 140, A4, 140, G4, 140,
        E4, 140, E4, 140, B4, 140, E4, 140, E5, 280, D5, 140, B4, 140
    ]
    // 3: boss - darker and faster
    const BOSS = [
        D4, 110, D5, 110, D4, 110, C5, 110, D4, 110, Bb4, 110, D4, 110, A4, 110,
        D4, 110, D5, 110, D4, 110, Eb5, 110, D4, 110, D5, 110, C5, 110, A4, 110,
        E4, 110, E5, 110, E4, 110, D5, 110, E4, 110, C5, 110, B4, 110, G4, 110
    ]
    // 4: radio battle lobby
    const LOBBY = [
        C5, 240, G4, 240, C5, 240, E5, 240, D5, 480, G4, 480,
        D5, 240, B4, 240, D5, 240, F5, 240, E5, 480, C5, 480
    ]
    const SONGS: number[][] = [[], MENU, FIGHT, BOSS, LOBBY]
    export const SONG_MENU = 1
    export const SONG_FIGHT = 2
    export const SONG_BOSS = 3
    export const SONG_LOBBY = 4

    let current = 0
    let wanted = 0

    export function play(song: number) {
        wanted = song
    }

    function musicLoop() {
        let i = 0
        while (true) {
            if (wanted != current) {
                current = wanted
                i = 0
            }
            const s = SONGS[current]
            if (current == 0 || prof.musicOn == 0 || s.length == 0) {
                pause(100)
                continue
            }
            const f = s[i]
            const ms = s[i + 1]
            if (f > 0) bg(fx(TRI, f, f, 140, 50, ms))
            pause(ms)
            i += 2
            if (i >= s.length) i = 0
        }
    }

    export function init() {
        control.runInParallel(musicLoop)
    }
}
