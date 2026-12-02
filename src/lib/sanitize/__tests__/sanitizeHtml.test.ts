import { expect, test, describe } from 'bun:test'
import { sanitizeHtml, sanitizeCss } from '../sanitizeHtml'

describe('sanitizeHtml', () => {
  test('membuang tag <script>', () => {
    const dirty = '<div>hello</div><script>alert(1)</script>'
    expect(sanitizeHtml(dirty)).not.toContain('<script')
    expect(sanitizeHtml(dirty)).toContain('hello')
  })

  test('membuang atribut event handler inline (onerror, onclick, dst)', () => {
    const dirty = '<img src="x" onerror="alert(1)"><button onclick="steal()">klik</button>'
    const clean = sanitizeHtml(dirty)
    expect(clean).not.toContain('onerror')
    expect(clean).not.toContain('onclick')
  })

  test('membuang href/src berskema javascript:', () => {
    const dirty = '<a href="javascript:alert(1)">klik</a>'
    const clean = sanitizeHtml(dirty)
    expect(clean).not.toContain('javascript:')
  })

  test('membuang tag <link> -- tidak diizinkan default DOMPurify, mencegah tarik CSS eksternal sembarangan', () => {
    const dirty = '<link rel="stylesheet" href="https://attacker.example/x.css">'
    expect(sanitizeHtml(dirty)).not.toContain('<link')
  })

  test('meloloskan tag & atribut HTML biasa yang aman (struktur & style inline)', () => {
    const clean = '<div class="card"><span style="color:red">teks</span></div>'
    expect(sanitizeHtml(clean)).toContain('class="card"')
    expect(sanitizeHtml(clean)).toContain('style="color:red"')
    expect(sanitizeHtml(clean)).toContain('teks')
  })

  test('extraAllowedTags mengizinkan tag custom (mis. deweb-block) tanpa melonggarkan larangan dasar', () => {
    const dirty = '<deweb-block name="hero"></deweb-block><script>alert(1)</script>'
    const clean = sanitizeHtml(dirty, { extraAllowedTags: ['deweb-block'] })
    expect(clean).toContain('<deweb-block')
    expect(clean).not.toContain('<script')
  })

  test('TANPA extraAllowedTags, tag custom deweb-* dibuang (bukti allowlist benar-benar terkontrol per-pemanggil)', () => {
    const dirty = '<deweb-block name="hero"></deweb-block>'
    expect(sanitizeHtml(dirty)).not.toContain('<deweb-block')
  })
})

describe('sanitizeCss', () => {
  test('membuang @import', () => {
    const dirty = "@import url('https://attacker.example/evil.css'); .card { color: red; }"
    const clean = sanitizeCss(dirty)
    expect(clean).not.toContain('@import')
    expect(clean).toContain('.card')
  })

  test('menetralkan url(javascript:...)', () => {
    const dirty = ".x { background: url('javascript:alert(1)'); }"
    const clean = sanitizeCss(dirty)
    expect(clean).not.toContain('javascript:')
  })

  test('membuang penutup </style> di tengah teks (cegah pemutusan konteks tag)', () => {
    const dirty = '.x { color: red; } </style><script>alert(1)</script>'
    const clean = sanitizeCss(dirty)
    expect(clean).not.toContain('</style>')
  })

  test('membuang expression() (vektor CSS lama)', () => {
    const dirty = '.x { width: expression(alert(1)); }'
    expect(sanitizeCss(dirty)).not.toContain('expression(')
  })

  test('meloloskan CSS biasa apa adanya', () => {
    const clean = '.card { color: red; padding: 8px; background: url(/local-asset.png); }'
    expect(sanitizeCss(clean)).toContain('.card')
    expect(sanitizeCss(clean)).toContain('url(/local-asset.png)')
  })
})
