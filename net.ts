// ============================================================
//  MATH:BIT - radio battles (2 to 4 players)
//
//  Every packet is a radio buffer of at most 19 bytes:
//     [0] MAGIC   [1] type   [2] room   [3...] data
//
//  The HOST owns the room: who is in it, the settings, the
//  random seed (so everyone gets the SAME questions), the clock
//  and the winner. Each player sends their own progress 3 times
//  a second, and a combo sends an ATTACK to all rivals.
// ============================================================

namespace net {
    const MAGIC = 0xB6      // not 0xB5, so it never mixes with the old Maths Monster Battle
    const GROUP = 84

    const T_ANN = 1
    const T_JOIN = 2
    const T_ROSTER = 3
    const T_LEAVE = 4
    const T_STATE = 5
    const T_PROG = 6
    const T_ATK = 7
    const T_CLOSE = 8

    export const NONE = 0
    export const HOST = 1
    export const CLIENT = 2
    export const JOINING = 3

    export const P_LOBBY = 0
    export const P_COUNT = 1
    export const P_PLAY = 2
    export const P_RESULT = 3

    export const MAX = 4
    export const MATCH_SECONDS = 180
    const DROP_MS = 9000
    const LOST_HOST_MS = 6000

    export let role = NONE
    export let room = 0
    export let mySlot = -1
    export let hostLast = 0
    export let kicked = ""
    export let heard = 0

    // ---------------- roster ----------------
    export let used: boolean[] = [false, false, false, false]
    export let ids: number[] = [0, 0, 0, 0]
    export let names: string[] = ["", "", "", ""]
    export let bodies: number[] = [0, 0, 0, 0]
    export let cols: number[] = [0, 0, 0, 0]
    export let hats: number[] = [0, 0, 0, 0]
    export let levels: number[] = [1, 1, 1, 1]
    export let last: number[] = [0, 0, 0, 0]
    export let looks: Image[] = [null, null, null, null]

    // ---------------- live progress ----------------
    export let defeated: number[] = [0, 0, 0, 0]
    export let score: number[] = [0, 0, 0, 0]
    export let hp: number[] = [0, 0, 0, 0]
    export let rightN: number[] = [0, 0, 0, 0]
    export let askedN: number[] = [0, 0, 0, 0]
    export let done: boolean[] = [false, false, false, false]

    // ---------------- match settings (host decides) ----------------
    export let phase = P_LOBBY
    export let topic = 0
    export let level = 1
    export let goal = 5
    export let timerIdx = 2
    export let seed = 1
    export let round = 0
    export let timeLeft = 0
    export let winner = -1
    export let countMs = 0

    // attacks that arrived (read by the game)
    export let atkFrom: number[] = []
    export let atkPower: number[] = []
    let atkSeqIn: number[] = [-1, -1, -1, -1]
    let atkSeqOut = 0

    // rooms heard while looking
    export let roomIds: number[] = []
    export let roomNames: string[] = []
    export let roomCount: number[] = []
    export let roomPhase: number[] = []
    export let roomSeen: number[] = []

    // my own progress (copied from the battle each frame)
    export let myDefeated = 0
    export let myScore = 0
    export let myHp = 0
    export let myRight = 0
    export let myAsked = 0
    export let myDone = false

    let sendState = false
    let tickN = 0
    let rosterCursor = 0
    let joinStart = 0
    let secAcc = 0

    // ============================================================
    //  helpers
    // ============================================================
    function pkt(type: number): Buffer {
        const b = control.createBuffer(19)
        b[0] = MAGIC
        b[1] = type
        b[2] = room
        return b
    }
    function putName(b: Buffer, off: number, s: string) {
        for (let i = 0; i < 6; i++) b[off + i] = i < s.length ? s.charCodeAt(i) : 0
    }
    function getName(b: Buffer, off: number): string {
        let s = ""
        for (let i = 0; i < 6; i++) {
            const c = b[off + i]
            if (c >= 32 && c < 127) s += String.fromCharCode(c)
        }
        return s
    }
    /** my name as it goes by radio: the first 6 characters, as in every
     *  MATH:BIT so far (names can be up to 10 long on the console itself) */
    export function radioName(): string {
        let s = prof.name.substr(0, 6)
        while (s.length > 0 && s.charAt(s.length - 1) == " ") s = s.substr(0, s.length - 1)
        return s
    }
    function cap(v: number): number {
        return v > 255 ? 255 : v < 0 ? 0 : v
    }

    export function slotCount(): number {
        let n = 0
        for (let i = 0; i < MAX; i++) if (used[i]) n++
        return n
    }

    function makeLook(i: number) {
        looks[i] = art.player(bodies[i], prof.COLOURS[cols[i]], hats[i])[0]
    }

    function setSlot(i: number, id: number, nm: string, bd: number, cl: number, ht: number, lv: number) {
        const changed = !used[i] || ids[i] != id || bodies[i] != bd || cols[i] != cl || hats[i] != ht
        if (!used[i] || ids[i] != id) last[i] = game.runtime()
        used[i] = true
        ids[i] = id
        names[i] = nm
        bodies[i] = Math.clamp(0, 3, bd)
        cols[i] = Math.clamp(0, 7, cl)
        hats[i] = Math.clamp(0, 3, ht)
        levels[i] = lv
        if (changed || !looks[i]) makeLook(i)
    }

    function clearSlot(i: number) {
        used[i] = false
        ids[i] = 0
        looks[i] = null
    }

    export function resetProgress() {
        for (let i = 0; i < MAX; i++) {
            defeated[i] = 0
            score[i] = 0
            hp[i] = 100
            rightN[i] = 0
            askedN[i] = 0
            done[i] = false
        }
        myDefeated = 0
        myScore = 0
        myHp = 100
        myRight = 0
        myAsked = 0
        myDone = false
        atkFrom = []
        atkPower = []
        winner = -1
    }

    function resetRoom() {
        for (let i = 0; i < MAX; i++) clearSlot(i)
        resetProgress()
        mySlot = -1
        phase = P_LOBBY
        atkSeqIn = [-1, -1, -1, -1]
    }

    // ============================================================
    //  host / join / leave
    // ============================================================
    export function hostRoom() {
        resetRoom()
        role = HOST
        room = (myId() & 0xFF) | 1
        mySlot = 0
        setSlot(0, myId(), radioName(), prof.body, prof.colour, prof.hat, prof.level)
        sendState = true
    }

    // the unit's radio id: the profile slot mixed with a per-console number
    let uid = 0
    export function myId(): number {
        if (uid == 0) {
            if (!settings.exists("mb_uid")) settings.writeNumber("mb_uid", Math.randomRange(1, 16000))
            uid = (settings.readNumber("mb_uid") * 4 + prof.slot) & 0xFFFF
            if (uid == 0) uid = 1
        }
        return uid
    }
    export function profileChanged() {
        uid = 0
    }

    export function startScan() {
        role = NONE
        room = 0
        roomIds = []
        roomNames = []
        roomCount = []
        roomPhase = []
        roomSeen = []
    }

    export function freshRooms(): number[] {
        const now = game.runtime()
        const out: number[] = []
        for (let i = 0; i < roomIds.length; i++) if (now - roomSeen[i] < 3000) out.push(i)
        return out
    }

    export function joinRoom(r: number) {
        resetRoom()
        room = r
        role = JOINING
        joinStart = game.runtime()
        hostLast = game.runtime()
    }

    export function leave() {
        if (role == HOST) {
            for (let k = 0; k < 3; k++) radio.sendBuffer(pkt(T_CLOSE))
        } else if (role == CLIENT || role == JOINING) {
            const b = pkt(T_LEAVE)
            b[3] = myId() & 0xFF
            b[4] = myId() >> 8
            for (let k = 0; k < 3; k++) radio.sendBuffer(b)
        }
        role = NONE
        resetRoom()
    }

    // host: start a match with the current settings
    export function hostStart() {
        resetProgress()
        seed = Math.randomRange(1, 65000)
        round = (round + 1) & 0xFF
        phase = P_COUNT
        countMs = 3000
        timeLeft = MATCH_SECONDS
        secAcc = 0
        sendState = true
    }

    export function hostToLobby() {
        phase = P_LOBBY
        sendState = true
    }

    export function settingsChanged() {
        sendState = true
    }

    export function sendAttack(power: number) {
        if (mySlot < 0) return
        atkSeqOut = (atkSeqOut + 1) & 0xFF
        const b = pkt(T_ATK)
        b[3] = mySlot
        b[4] = cap(power)
        b[5] = atkSeqOut
        b[6] = round
        // twice, in case one gets lost
        radio.sendBuffer(b)
        radio.sendBuffer(b)
    }

    // ============================================================
    //  receiving
    // ============================================================
    function onPacket(b: Buffer) {
        if (b.length < 3 || b[0] != MAGIC) return
        heard++
        const t = b[1]
        const now = game.runtime()

        if (t == T_ANN) {
            const hid = b[3] | (b[4] << 8)
            if (hid == myId()) return
            if (role == NONE) {
                let k = roomIds.indexOf(b[2])
                if (k < 0) {
                    roomIds.push(b[2])
                    roomNames.push("")
                    roomCount.push(0)
                    roomPhase.push(0)
                    roomSeen.push(0)
                    k = roomIds.length - 1
                }
                roomNames[k] = getName(b, 7)
                roomCount[k] = b[5]
                roomPhase[k] = b[6]
                roomSeen[k] = now
            }
            if ((role == CLIENT || role == JOINING) && b[2] == room) hostLast = now
            return
        }
        if (role == NONE || b[2] != room) return

        // ---- progress and attacks: everybody listens ----
        if (t == T_PROG) {
            const s = b[3]
            if (s >= MAX || s == mySlot || !used[s] || ids[s] != (b[12] | (b[13] << 8))) return
            last[s] = now
            if (s == 0) hostLast = now
            if (b[14] != round) return
            defeated[s] = b[4]
            score[s] = b[5] | (b[6] << 8)
            hp[s] = b[7]
            rightN[s] = b[8]
            askedN[s] = b[9]
            done[s] = b[10] != 0
            if (role == HOST && done[s] && winner < 0 && phase == P_PLAY) endMatch(s)
            return
        }
        if (t == T_ATK) {
            const s = b[3]
            if (s >= MAX || s == mySlot || b[6] != round) return
            if (atkSeqIn[s] == b[5]) return       // the repeat
            atkSeqIn[s] = b[5]
            if (phase == P_PLAY) {
                atkFrom.push(s)
                atkPower.push(b[4])
            }
            return
        }

        if (role == HOST) {
            if (t == T_JOIN) hostOnJoin(b, now)
            else if (t == T_LEAVE) {
                const id = b[3] | (b[4] << 8)
                for (let i = 1; i < MAX; i++)
                    if (used[i] && ids[i] == id) {
                        clearSlot(i)
                        sfx.left()
                    }
            }
            return
        }

        // ---- client / joining ----
        if (t != T_JOIN && t != T_LEAVE) hostLast = now
        switch (t) {
            case T_ROSTER: {
                const s = b[3]
                if (s >= MAX) return
                const id = b[4] | (b[5] << 8)
                if (b[9]) {
                    if (id == myId() && mySlot != s) {
                        mySlot = s
                        role = CLIENT
                        sfx.joined()
                    }
                    if (s == mySlot && id != myId()) {
                        kicked = txt.T("Your place was taken", "Tempat anda diambil")
                        role = NONE
                        resetRoom()
                        return
                    }
                    setSlot(s, id, getName(b, 11), b[6], b[7], b[8], b[10])
                } else {
                    if (s == mySlot && role == CLIENT) {
                        kicked = txt.T("Removed from the room", "Dikeluarkan dari bilik")
                        role = NONE
                        resetRoom()
                        return
                    }
                    clearSlot(s)
                }
                break
            }
            case T_STATE: {
                if (role != CLIENT) return
                const newRound = b[10] != round
                phase = b[3]
                topic = b[4]
                level = b[5]
                goal = b[6]
                timerIdx = b[7]
                seed = b[8] | (b[9] << 8)
                round = b[10]
                timeLeft = b[11]
                winner = b[12] == 255 ? -1 : b[12]
                countMs = b[13] * 100
                if (newRound && phase != P_LOBBY) resetProgress()
                if (b[12] != 255) winner = b[12]
                break
            }
            case T_CLOSE:
                kicked = txt.T("Host closed the room", "Hos menutup bilik")
                role = NONE
                resetRoom()
                break
        }
    }

    function hostOnJoin(b: Buffer, now: number) {
        const id = b[3] | (b[4] << 8)
        const nm = getName(b, 9)
        for (let i = 1; i < MAX; i++)
            if (used[i] && ids[i] == id) {
                setSlot(i, id, nm, b[5], b[6], b[7], b[8])
                last[i] = now
                sendRoster(i)
                return
            }
        if (phase != P_LOBBY) return
        for (let i = 1; i < MAX; i++)
            if (!used[i]) {
                setSlot(i, id, nm, b[5], b[6], b[7], b[8])
                last[i] = now
                sendRoster(i)
                sfx.joined()
                return
            }
    }

    function endMatch(w: number) {
        winner = w
        phase = P_RESULT
        sendState = true
    }

    // ============================================================
    //  sending
    // ============================================================
    function sendRoster(i: number) {
        const b = pkt(T_ROSTER)
        b[3] = i
        b[4] = ids[i] & 0xFF
        b[5] = ids[i] >> 8
        b[6] = bodies[i]
        b[7] = cols[i]
        b[8] = hats[i]
        b[9] = used[i] ? 1 : 0
        b[10] = cap(levels[i])
        putName(b, 11, names[i])
        radio.sendBuffer(b)
    }

    function sendStateNow() {
        const b = pkt(T_STATE)
        b[3] = phase
        b[4] = topic
        b[5] = level
        b[6] = goal
        b[7] = timerIdx
        b[8] = seed & 0xFF
        b[9] = seed >> 8
        b[10] = round
        b[11] = cap(timeLeft)
        b[12] = winner < 0 ? 255 : winner
        b[13] = cap(Math.idiv(countMs, 100))
        radio.sendBuffer(b)
    }

    function sendProg() {
        const b = pkt(T_PROG)
        b[3] = mySlot
        b[4] = cap(myDefeated)
        b[5] = myScore & 0xFF
        b[6] = (myScore >> 8) & 0xFF
        b[7] = cap(myHp)
        b[8] = cap(myRight)
        b[9] = cap(myAsked)
        b[10] = myDone ? 1 : 0
        b[12] = myId() & 0xFF
        b[13] = myId() >> 8
        b[14] = round
        radio.sendBuffer(b)
    }

    function sendAnn() {
        const b = pkt(T_ANN)
        b[3] = myId() & 0xFF
        b[4] = myId() >> 8
        b[5] = slotCount()
        b[6] = phase == P_LOBBY ? 0 : 1
        putName(b, 7, radioName())
        radio.sendBuffer(b)
    }

    function sendJoin() {
        const b = pkt(T_JOIN)
        b[3] = myId() & 0xFF
        b[4] = myId() >> 8
        b[5] = prof.body
        b[6] = prof.colour
        b[7] = prof.hat
        b[8] = cap(prof.level)
        putName(b, 9, radioName())
        radio.sendBuffer(b)
    }

    function netLoop() {
        while (true) {
            pause(50)
            tickN++
            const t = tickN
            if (role == HOST) {
                if (t % 6 == 0) sendProg()
                if (sendState || t % 4 == 1) {
                    sendState = false
                    sendStateNow()
                }
                if (t % 5 == 2) {
                    rosterCursor = (rosterCursor + 1) % MAX
                    sendRoster(rosterCursor)
                }
                if (t % 20 == 9) sendAnn()
            } else if (role == CLIENT) {
                if (t % 6 == 3) sendProg()
                if (t % 40 == 13) sendJoin()
            } else if (role == JOINING) {
                if (t % 8 == 0) sendJoin()
            }
        }
    }

    // ============================================================
    //  every frame
    // ============================================================
    export function update(dt: number) {
        const now = game.runtime()
        if (mySlot >= 0) {
            defeated[mySlot] = myDefeated
            score[mySlot] = myScore
            hp[mySlot] = myHp
            rightN[mySlot] = myRight
            askedN[mySlot] = myAsked
            done[mySlot] = myDone
        }
        if (role == HOST) {
            if (phase == P_LOBBY) {
                for (let i = 1; i < MAX; i++)
                    if (used[i] && now - last[i] > DROP_MS) {
                        clearSlot(i)
                        sfx.left()
                    }
            } else if (phase == P_COUNT) {
                countMs -= dt * 1000
                if (countMs <= 0) {
                    countMs = 0
                    phase = P_PLAY
                    sendState = true
                }
            } else if (phase == P_PLAY) {
                if (myDone && winner < 0) endMatch(0)
                secAcc += dt * 1000
                while (secAcc >= 1000) {
                    secAcc -= 1000
                    if (timeLeft > 0) timeLeft--
                    sendState = true
                }
                if (timeLeft <= 0 && winner < 0) endMatch(ranking()[0])
            }
        } else if (role == CLIENT) {
            if (phase == P_COUNT && countMs > 0) countMs -= dt * 1000
            if (now - hostLast > LOST_HOST_MS) {
                kicked = txt.T("Lost the host's signal", "Isyarat hos hilang")
                role = NONE
                resetRoom()
            }
        } else if (role == JOINING) {
            if (now - joinStart > 6000) {
                kicked = txt.T("No answer from room", "Tiada jawapan dari bilik")
                role = NONE
                resetRoom()
            }
        }
    }

    // best first: the winner, then most monsters, then most points
    export function ranking(): number[] {
        const out: number[] = []
        for (let i = 0; i < MAX; i++) if (used[i]) out.push(i)
        for (let a = 1; a < out.length; a++) {
            const v = out[a]
            let b = a - 1
            while (b >= 0 && better(v, out[b])) {
                out[b + 1] = out[b]
                b--
            }
            out[b + 1] = v
        }
        return out
    }

    function better(a: number, b: number): boolean {
        if (a == winner) return true
        if (b == winner) return false
        if (defeated[a] != defeated[b]) return defeated[a] > defeated[b]
        return score[a] > score[b]
    }

    export function init() {
        radio.setGroup(GROUP)
        radio.setTransmitPower(7)
        radio.onReceivedBuffer(onPacket)
        control.runInParallel(netLoop)
    }
}
