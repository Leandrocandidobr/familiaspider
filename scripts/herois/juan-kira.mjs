// The bodies of Juan (from Rafael's) and of Kira, the robot (from Bruna's): art/herois.
// Their pictures, and those of the suits, are taken in the game itself: retratos.mjs.
import fs from 'node:fs'
import path from 'node:path'
import sharp from 'sharp'

const ROOT = path.resolve(import.meta.dirname, '../..')
const HEROIS = path.join(ROOT, 'art/herois')

function readBin(file) {
  const buf = fs.readFileSync(file)
  const h = buf.readUInt32LE(0)
  const meta = JSON.parse(buf.subarray(4, 4 + h).toString('utf8'))
  let at = 4 + h
  const take = (Typed, count) => {
    const arr = new Typed(buf.buffer.slice(buf.byteOffset + at, buf.byteOffset + at + count * Typed.BYTES_PER_ELEMENT))
    at += count * Typed.BYTES_PER_ELEMENT
    return arr
  }
  const n = meta.n
  const P = take(Int16Array, 4 * n)
  const N = take(Int8Array, 4 * n)
  const U = take(Uint16Array, 2 * n)
  const C = take(Uint8Array, 4 * n)
  const SI = take(Uint8Array, 4 * n)
  const SW = take(Uint8Array, 4 * n)
  const T = take(Uint8Array, 4 * n)
  const pisca = meta.pisca ? take(Int8Array, 4 * n) : null
  const I = take(n > 65535 ? Uint32Array : Uint16Array, 3 * meta.m)
  return { meta, P, N, U, C, SI, SW, T, pisca, I }
}

function writeBin(file, data) {
  const { meta, P, N, U, C, SI, SW, T, pisca, I } = data
  const n = P.length / 4
  const m = I.length / 3
  const headerObj = { ...meta, n, m, pisca: pisca ? 1 : 0 }
  let headerBytes = Buffer.from(JSON.stringify(headerObj), 'utf8')
  while ((4 + headerBytes.length) % 4 !== 0) {
    headerBytes = Buffer.concat([headerBytes, Buffer.from(' ')])
  }
  const idxArray = n > 65535 ? new Uint32Array(I) : new Uint16Array(I)
  const parts = [
    Buffer.alloc(4),
    headerBytes,
    Buffer.from(P.buffer, P.byteOffset, P.byteLength),
    Buffer.from(N.buffer, N.byteOffset, N.byteLength),
    Buffer.from(U.buffer, U.byteOffset, U.byteLength),
    Buffer.from(C.buffer, C.byteOffset, C.byteLength),
    Buffer.from(SI.buffer, SI.byteOffset, SI.byteLength),
    Buffer.from(SW.buffer, SW.byteOffset, SW.byteLength),
    Buffer.from(T.buffer, T.byteOffset, T.byteLength),
    ...(pisca ? [Buffer.from(pisca.buffer, pisca.byteOffset, pisca.byteLength)] : []),
    Buffer.from(idxArray.buffer, idxArray.byteOffset, idxArray.byteLength)
  ]
  parts[0].writeUInt32LE(headerBytes.length, 0)
  fs.writeFileSync(file, Buffer.concat(parts))
}

// Helper to create a clean box mesh (24 verts, 12 tris) rigged to a single bone
function makeRiggedBox(cx, cy, cz, sx, sy, sz, boneIdx, rgb, tipo = 5, brilho = 180, rz = 0, rx = 0) {
  const faces = [
    { n: [0, 0, 1], v: [[-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1]] },
    { n: [0, 0, -1], v: [[1, -1, -1], [-1, -1, -1], [-1, 1, -1], [1, 1, -1]] },
    { n: [1, 0, 0], v: [[1, -1, 1], [1, -1, -1], [1, 1, -1], [1, 1, 1]] },
    { n: [-1, 0, 0], v: [[-1, -1, -1], [-1, -1, 1], [-1, 1, 1], [-1, 1, -1]] },
    { n: [0, 1, 0], v: [[-1, 1, 1], [1, 1, 1], [1, 1, -1], [-1, 1, -1]] },
    { n: [0, -1, 0], v: [[-1, -1, -1], [1, -1, -1], [1, -1, 1], [-1, -1, 1]] }
  ]
  const cz_ = Math.cos(rz), sz_ = Math.sin(rz), cx_ = Math.cos(rx), sx_ = Math.sin(rx)
  const rot = ([x, y, z]) => {
    const x1 = x * cz_ - y * sz_, y1 = x * sz_ + y * cz_
    const y2 = y1 * cx_ - z * sx_, z2 = y1 * sx_ + z * cx_
    return [x1, y2, z2]
  }
  const verts = [], norms = [], tris = []
  let base = 0
  for (const f of faces) {
    const rn = rot(f.n)
    for (const [vx, vy, vz] of f.v) {
      const [rx0, ry0, rz0] = rot([vx * sx * 0.5, vy * sy * 0.5, vz * sz * 0.5])
      verts.push([cx + rx0, cy + ry0, cz + rz0])
      norms.push(rn)
    }
    tris.push([base, base + 1, base + 2], [base, base + 2, base + 3])
    base += 4
  }
  return { verts, norms, tris, boneIdx, rgb, tipo, brilho }
}

function appendParts(src, parts) {
  const esc = src.meta.esc
  const addV = parts.reduce((s, p) => s + p.verts.length, 0)
  const addT = parts.reduce((s, p) => s + p.tris.length, 0)
  const n0 = src.P.length / 4
  const m0 = src.I.length / 3
  const n = n0 + addV
  const P = new Int16Array(4 * n); P.set(src.P)
  const N = new Int8Array(4 * n); N.set(src.N)
  const U = new Uint16Array(2 * n); U.set(src.U)
  const C = new Uint8Array(4 * n); C.set(src.C)
  const SI = new Uint8Array(4 * n); SI.set(src.SI)
  const SW = new Uint8Array(4 * n); SW.set(src.SW)
  const T = new Uint8Array(4 * n); T.set(src.T)
  const pisca = src.pisca ? new Int8Array(4 * n) : null; if (pisca) pisca.set(src.pisca)
  const I = new (n > 65535 ? Uint32Array : Uint16Array)(3 * (m0 + addT)); I.set(src.I)

  let vi = n0, ti = m0
  for (const part of parts) {
    const startV = vi
    for (let k = 0; k < part.verts.length; k++) {
      const [x, y, z] = part.verts[k]
      const [nx, ny, nz] = part.norms[k]
      P[4 * vi] = Math.round(x * esc)
      P[4 * vi + 1] = Math.round(y * esc)
      P[4 * vi + 2] = Math.round(z * esc)
      P[4 * vi + 3] = 0
      N[4 * vi] = Math.max(-127, Math.min(127, Math.round(nx * 127)))
      N[4 * vi + 1] = Math.max(-127, Math.min(127, Math.round(ny * 127)))
      N[4 * vi + 2] = Math.max(-127, Math.min(127, Math.round(nz * 127)))
      N[4 * vi + 3] = 0
      C[4 * vi] = part.rgb[0]
      C[4 * vi + 1] = part.rgb[1]
      C[4 * vi + 2] = part.rgb[2]
      C[4 * vi + 3] = 245
      SI[4 * vi] = part.boneIdx
      SW[4 * vi] = 255
      T[4 * vi] = part.tipo
      T[4 * vi + 1] = part.brilho
      vi++
    }
    for (const [a, b, c] of part.tris) {
      I[3 * ti] = startV + a
      I[3 * ti + 1] = startV + b
      I[3 * ti + 2] = startV + c
      ti++
    }
  }
  return { meta: { ...src.meta, n, m: m0 + addT }, P, N, U, C, SI, SW, T, pisca, I }
}

// 1. Build JUAN (Blue Hero & Blue Casual) from rafael base with tailored proportions & dark indigo hair
function buildJuan() {
  for (const casual of [false, true]) {
    const suffix = casual ? '-casual' : ''
    const d = readBin(path.join(HEROIS, `rafael${suffix}.bin`))
    const n = d.P.length / 4
    for (let i = 0; i < n; i++) {
      const tp = d.T[4 * i]
      if (tp === 2) {
        // Dark midnight-navy hair
        d.C[4 * i] = 22
        d.C[4 * i + 1] = 28
        d.C[4 * i + 2] = 46
      } else if (tp === 3) {
        // Deep cobalt-amber iris
        d.C[4 * i] = 36
        d.C[4 * i + 1] = 98
        d.C[4 * i + 2] = 196
      }
    }
    d.meta.alto = 0.99
    d.meta.tons = casual
      ? { a: 0x1e5cc4, b: 0x18253e, c: 0x5cc8ff, d: 0xf2f7ff }
      : { a: 0x185adb, b: 0x0e234c, c: 0x4fd4ff, d: 0xf5f9ff }
    writeBin(path.join(HEROIS, `juan${suffix}.bin`), d)
    for (const tex of ['cor', 'relevo', 'pele']) {
      fs.copyFileSync(
        path.join(HEROIS, `rafael${suffix}-${tex}.webp`),
        path.join(HEROIS, `juan${suffix}-${tex}.webp`)
      )
    }
  }
}

// 2. Build KIRA (Female Android / Yellow Robot Hero & Yellow Casual Techwear) from bruna base
async function buildKira() {
  // Neutral white/flat skin map so metallic android chassis isn't tinted peach
  const neutralSkin = await sharp({
    create: { width: 64, height: 64, channels: 3, background: { r: 128, g: 128, b: 132 } }
  }).webp({ quality: 90 }).toBuffer()

  for (const casual of [false, true]) {
    const suffix = casual ? '-casual' : ''
    const src = readBin(path.join(HEROIS, `bruna${suffix}.bin`))
    const n0 = src.P.length / 4

    // Remove organic curly hair triangles (tipo === 2) above neck while keeping eyebrows & body/mask
    const keepTri = []
    for (let t = 0; t < src.I.length; t += 3) {
      const a = src.I[t], b = src.I[t + 1], c = src.I[t + 2]
      const isHair = (v) => src.T[4 * v] === 2 && (src.P[4 * v + 1] / src.meta.esc < 1.56 || Math.abs(src.P[4 * v] / src.meta.esc) > 0.065 || src.P[4 * v + 2] / src.meta.esc < 0.03)
      if (isHair(a) || isHair(b) || isHair(c)) continue
      keepTri.push(a, b, c)
    }
    src.I = new (n0 > 65535 ? Uint32Array : Uint16Array)(keepTri)
    src.meta.m = keepTri.length / 3

    // Convert organic skin -> Pearlescent Titanium-Silver & Gold Cybernetic Android Chassis!
    for (let i = 0; i < n0; i++) {
      const tp = src.T[4 * i]
      const y = src.P[4 * i + 1] / src.meta.esc
      const x = Math.abs(src.P[4 * i] / src.meta.esc)
      if (tp === 1) {
        // Android synthetic titanium faceplate & hands with subtle cyber panel lines
        const seam = Math.abs(y - 1.505) < 0.004 || Math.abs(x - 0.052) < 0.003 && y > 1.51 && y < 1.61
        src.C[4 * i] = seam ? 52 : 218
        src.C[4 * i + 1] = seam ? 58 : 223
        src.C[4 * i + 2] = seam ? 74 : 235
        src.T[4 * i] = 5
        src.T[4 * i + 1] = seam ? 90 : 185
      } else if (tp === 2) {
        // Metallic gold cyber-brows
        src.C[4 * i] = 242
        src.C[4 * i + 1] = 188
        src.C[4 * i + 2] = 34
        src.T[4 * i] = 4
        src.T[4 * i + 1] = 210
      } else if (tp === 3) {
        // Luminous cyber-gold/cyan LED eyes
        src.C[4 * i] = 255
        src.C[4 * i + 1] = 214
        src.C[4 * i + 2] = 42
      }
    }

    // Add 3D sculpted Female Android Cranial Dome, Valkyrie Ear-Fins, Optic Visor, and Chest Core!
    const J = src.meta.juntas // flat 3*52
    const headY = J[3 * 5 + 1], headZ = J[3 * 5 + 2]
    const spineY = J[3 * 3 + 1], spineZ = J[3 * 3 + 2]
    const gold = [246, 192, 32], dark = [30, 34, 48], pearl = [232, 236, 245], glow = [255, 230, 75]

    const cyberParts = [
      // Sleek cybernetic crown & cranial cap plates (Head bone 5)
      makeRiggedBox(0, headY + 0.175, headZ - 0.015, 0.148, 0.075, 0.175, 5, dark, 5, 190),
      makeRiggedBox(0, headY + 0.212, headZ - 0.008, 0.056, 0.032, 0.185, 5, gold, 5, 215),
      makeRiggedBox(0, headY + 0.125, headZ - 0.075, 0.144, 0.105, 0.085, 5, pearl, 5, 185),
      // Cybernetic visor frame + glowing golden LED optic strip across eyes
      makeRiggedBox(0, headY + 0.104, headZ + 0.084, 0.132, 0.032, 0.024, 5, dark, 5, 220),
      makeRiggedBox(0, headY + 0.104, headZ + 0.094, 0.112, 0.014, 0.012, 5, glow, 4, 252),
      // Left & Right Valkyrie Cyber-Ear Pods + Swept Antennae
      makeRiggedBox(0.082, headY + 0.106, headZ - 0.004, 0.024, 0.064, 0.058, 5, gold, 5, 210),
      makeRiggedBox(-0.082, headY + 0.106, headZ - 0.004, 0.024, 0.064, 0.058, 5, gold, 5, 210),
      makeRiggedBox(0.090, headY + 0.168, headZ - 0.032, 0.012, 0.105, 0.028, 5, pearl, 5, 210, -0.14, -0.38),
      makeRiggedBox(-0.090, headY + 0.168, headZ - 0.032, 0.012, 0.105, 0.028, 5, pearl, 5, 210, 0.14, -0.38),
      makeRiggedBox(0.098, headY + 0.218, headZ - 0.054, 0.014, 0.022, 0.022, 5, glow, 4, 252),
      makeRiggedBox(-0.098, headY + 0.218, headZ - 0.054, 0.014, 0.022, 0.022, 5, glow, 4, 252),
      // Chest cyber-reactor core (spine_03 bone 3)
      makeRiggedBox(0, spineY + 0.095, spineZ + 0.128, 0.068, 0.068, 0.022, 3, dark, 5, 210),
      makeRiggedBox(0, spineY + 0.095, spineZ + 0.138, 0.042, 0.042, 0.014, 3, glow, 4, 252)
    ]

    const out = appendParts(src, cyberParts)
    out.meta.alto = 0.97
    out.meta.tons = casual
      ? { a: 0xf2b818, b: 0x222634, c: 0xffe875, d: 0xf7f9fc }
      : { a: 0xf5be1b, b: 0x1e222f, c: 0xfff08a, d: 0xffffff }
    writeBin(path.join(HEROIS, `kira${suffix}.bin`), out)

    fs.copyFileSync(path.join(HEROIS, `bruna${suffix}-cor.webp`), path.join(HEROIS, `kira${suffix}-cor.webp`))
    fs.copyFileSync(path.join(HEROIS, `bruna${suffix}-relevo.webp`), path.join(HEROIS, `kira${suffix}-relevo.webp`))
    fs.writeFileSync(path.join(HEROIS, `kira${suffix}-pele.webp`), neutralSkin)
  }
}

buildJuan()
await buildKira()
