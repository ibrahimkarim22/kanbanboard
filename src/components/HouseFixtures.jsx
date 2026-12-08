import { useEffect, useRef } from 'react'
import WindowCityscape from './WindowCityscape.jsx'
import '../scss/_hearth-embers.scss'

// Inner lip of the brick arch in the 460 × 360 hearth drawing.
const firebox = 'M109 299v-68c0-45 51-75 120-75s115 30 115 75v68Z'

// The matched Bézier segments let the fire lean, fold back and recover.
// The main flame climbs left of center; a shorter ribbon curls up on the right.
const flameLayers = {
  outer: {
    color: '#dc522b', period: '1.92s', phase: '-.41s',
    start: 'M144 303', seam: 'C285 321 159 320 144 303Z',
    contours: [
      'C132 290 145 273 137 248 C154 255 151 273 165 277 C158 251 178 235 186 218 C192 206 190 198 186 191 C210 205 215 228 201 249 C192 262 189 275 201 281 C209 271 220 264 219 249 C236 264 225 281 238 285 C252 275 268 255 260 229 C284 245 271 272 284 278 C294 278 301 267 301 258 C315 275 318 292 304 305',
      'C131 288 138 277 142 257 C152 264 150 278 162 282 C162 255 173 244 185 230 C197 217 199 204 196 188 C217 211 209 236 195 253 C187 266 191 278 202 282 C212 276 216 262 213 246 C231 259 226 277 238 283 C261 267 256 251 250 233 C273 246 283 264 278 280 C290 281 301 276 306 267 C312 279 318 294 304 305',
      'C131 286 151 270 145 245 C158 258 153 270 167 278 C157 252 170 239 179 222 C186 211 183 203 180 196 C207 205 214 223 203 244 C194 259 195 274 207 281 C218 274 227 263 226 254 C240 267 228 281 240 287 C254 277 270 261 268 241 C289 257 273 275 289 279 C297 277 300 264 298 257 C318 273 322 294 304 305',
    ],
  },
  orange: {
    color: '#ff912e', period: '1.63s', phase: '-.77s',
    start: 'M154 301', seam: 'C274 316 167 317 154 301Z',
    contours: [
      'C145 290 151 282 148 270 C159 278 159 287 172 287 C165 266 177 253 189 238 C196 229 197 223 196 216 C211 234 190 254 192 270 C194 285 202 287 213 274 C225 281 226 291 241 289 C254 286 267 267 266 250 C281 268 265 287 286 288 C293 288 298 281 300 276 C307 288 300 301 290 305',
      'C145 293 148 282 149 276 C161 283 161 289 169 290 C167 269 179 253 190 243 C201 231 202 227 202 222 C214 242 187 252 190 275 C192 289 203 286 211 271 C229 278 224 291 240 292 C255 291 261 272 260 256 C277 272 267 287 281 290 C291 292 300 286 302 280 C308 292 299 303 290 305',
      'C146 291 154 279 151 268 C162 277 160 287 173 287 C168 262 182 249 189 234 C193 226 192 220 188 215 C210 231 193 252 195 269 C195 283 204 287 214 275 C226 282 226 292 242 289 C261 282 271 264 267 255 C283 270 272 283 284 286 C291 288 297 277 297 273 C309 285 300 301 290 305',
    ],
  },
  gold: {
    color: '#ffd065', period: '1.49s', phase: '-.24s',
    start: 'M166 300', seam: 'C253 315 178 314 166 300Z',
    contours: [
      'C159 290 167 285 165 275 C175 281 176 290 185 292 C176 273 191 258 195 244 C206 263 192 276 202 288 C215 302 221 285 227 279 C228 291 234 297 244 293 C255 290 257 279 262 271 C269 284 264 296 276 296 C271 306 260 310 250 310',
      'C158 292 162 287 163 281 C173 285 176 293 185 292 C181 277 190 266 199 251 C205 272 195 280 204 290 C213 301 221 282 223 276 C230 285 230 297 244 294 C255 291 256 283 258 274 C272 285 263 297 276 298 C272 307 262 309 250 310',
      'C158 291 170 282 167 273 C176 277 176 290 186 292 C178 270 188 255 191 242 C205 257 194 276 202 288 C213 299 225 289 229 281 C229 292 236 297 245 292 C257 287 261 276 264 269 C272 286 267 296 276 295 C270 304 260 311 250 310',
    ],
  },
  core: {
    color: '#fff0ac', period: '1.21s', phase: '-.86s',
    start: 'M182 300', seam: 'C230 310 192 311 182 300Z',
    contours: [
      'C178 293 182 284 180 278 C190 285 190 297 202 298 C214 296 216 283 217 276 C230 290 217 300 231 298 C239 296 244 289 246 286 C250 296 246 302 242 305',
      'C177 294 182 288 181 282 C195 288 188 299 204 298 C214 295 221 286 221 281 C231 291 220 298 232 299 C242 298 245 293 250 286 C252 298 247 304 242 305',
      'C179 293 186 282 184 274 C196 283 192 296 204 298 C216 296 216 282 213 276 C228 283 217 298 230 297 C237 297 242 285 244 283 C250 294 247 302 242 305',
    ],
  },
}

function FlameLayer({ layer }) {
  const poses = layer.contours.map(contour => layer.start + contour + layer.seam)
  return <path className="room-flame-layer" fill={layer.color} d={poses[0]} style={{
    '--flame-period': layer.period, '--flame-phase': layer.phase,
    '--flame-a': `path('${poses[0]}')`, '--flame-b': `path('${poses[1]}')`, '--flame-c': `path('${poses[2]}')`,
  }}/>
}

function FlameTongue({ transform, period, phase, tipOnly = false }) {
  return <g transform={transform} style={{ '--flame-period': period, '--flame-phase': phase }}>
    {!tipOnly && <g className="room-flame-neck">
      <path d="M-15 8c-4-15-2-23 7-34 6-8 10-13 6-22 13 9 13 17 6 29C0-10 1-2 11 8Z" fill={flameLayers.outer.color}/>
      <path d="M-6 7c-7-15 4-24 9-34 3 8-5 14-3 24l4 10Z" fill={flameLayers.orange.color}/>
    </g>}
    <g transform="translate(2 -39)">
      <g className="room-flame-tip">
        <path d="M-2 6C-8 2-6-4-2-10 1-15 1-20-2-24 9-17 12-11 8-3 6 2 2 6-2 6Z" fill={flameLayers.outer.color}/>
        <path d="M-3 2c-2-5 3-9 5-14 3 4 0 12-5 14Z" fill="#ffad49"/>
      </g>
    </g>
  </g>
}

// In hearth coordinates, start some sparks at the split logs and others on
// the higher tongues where a fleck first comes into view against the bricks.
const flyingEmbers = [
  { x: 157, y: 281, lift: 86, curl: -12, drift: 5, size: 1.04, period: 4.6, phase: -2.3 },
  { x: 181, y: 249, lift: 78, curl: 11, drift: -7, size: .74, period: 3.7, phase: -.5 },
  { x: 190, y: 214, lift: 48, curl: -7, drift: 12, size: 1.09, period: 5.3, phase: -3.9 },
  { x: 210, y: 277, lift: 101, curl: 15, drift: 4, size: .88, period: 6.1, phase: -1.7 },
  { x: 237, y: 271, lift: 85, curl: -5, drift: -17, size: 1.16, period: 4.9, phase: -3.3 },
  { x: 259, y: 244, lift: 63, curl: -13, drift: 7, size: .82, period: 3.4, phase: -1.2 },
  { x: 277, y: 277, lift: 84, curl: 7, drift: -10, size: .98, period: 5.8, phase: -4.1 },
]

function FlyingEmbers() {
  return <g aria-hidden="true" pointerEvents="none">
    {flyingEmbers.map(({ x, y, lift, curl, drift, size, period, phase }) =>
      <g key={x} transform={`translate(${x} ${y}) scale(${size})`}>
        <g className="hearth-ember" style={{
          '--lift': -lift + 'px', '--curl': curl + 'px', '--drift': drift + 'px',
          '--period': period + 's', '--phase': phase + 's',
        }}>
          <circle r="4.2" fill="url(#hearth-ember-glow)"/>
          <path d="M-.9 1.6Q-1.8-.1.5-2.6 2.1-.5.5 1.7L0 2.2Z" fill="#ffda8b"/>
        </g>
      </g>
    )}
  </g>
}

function Fire() {
  return <g>
    <defs>
      <clipPath id="common-room-firebox"><path d={firebox}/></clipPath>
      <radialGradient id="hearth-ember-glow">
        <stop stopColor="#ff9c43" stopOpacity=".8"/>
        <stop offset="1" stopColor="#ff782f" stopOpacity="0"/>
      </radialGradient>
      <radialGradient id="common-room-firelight" cx=".48" cy=".92" r=".72">
        <stop stopColor="#ff9c35" stopOpacity=".8"/>
        <stop offset=".42" stopColor="#ed662a" stopOpacity=".54"/>
        <stop offset="1" stopColor="#df4631" stopOpacity="0"/>
      </radialGradient>
    </defs>
    <g clipPath="url(#common-room-firebox)">
      <path className="room-firelight-pulse hearth-reflection" d={firebox} fill="url(#common-room-firelight)"/>
      <ellipse cx="226" cy="295" rx="96" ry="8" fill="#392024"/>
      <ellipse className="room-ember-bed" cx="226" cy="294" rx="84" ry="6" fill="#ff852f" opacity=".56"/>
      <g transform="translate(0 -12)">
        <g className="room-firelight-pulse hearth-flames">
          <FlameLayer layer={flameLayers.outer}/>
          <FlameTongue tipOnly transform="translate(189 235) rotate(10) scale(.84 .83)" period="1.73s" phase="-.54s"/>
          <FlameTongue transform="translate(267 265) rotate(-16) scale(.64 .71)" period="1.37s" phase="-.83s"/>
          <FlameLayer layer={flameLayers.orange}/>
          <FlameLayer layer={flameLayers.gold}/>
          <FlameLayer layer={flameLayers.core}/>
        </g>
      </g>
      <FlyingEmbers/>
      {/* Two split logs cross over the coals. The cut face catches the firelight. */}
      <g strokeLinejoin="round" strokeLinecap="round">
        <path d="M182 286q1-5 8-7l78-14q9-2 13 3l1 7q-1 3-7 5l-80 15-12-3Z"
          fill="#4b2e29" stroke="#302224" strokeWidth="2"/>
        <path d="m190 280 78-14 8 .6-12 4-18 1-20 6-29 4Z" fill="#d98743"/>
        <path d="m205 285 17-3 7 .6 10-3m13-3 15-3" fill="none" stroke="#976142" strokeWidth="1.8"/>
        <path d="m154 280 9-3 39 5 7 3 43 4q7 3 6 8l-3 5-98-10Z"
          fill="#58342a" stroke="#302024" strokeWidth="2.2"/>
        <path d="m162 278 39 5 9 3 35 4-15 1-29-4-9 .5-25-4Z" fill="#e39850"/>
        <path d="m157 280 6-1 5 5-.4 6-5 3-8-2-3-5Z" fill="#a2633e" stroke="#49302c" strokeWidth="1.6"/>
        <path d="m157 285 4-3 4 3-1 4-3 .5-3-2 2-2" fill="none" stroke="#e79a54" strokeWidth="1.3"/>
        <path d="m180 287 14 1 6 3 12 1m12 1 16 2" fill="none" stroke="#382624" strokeWidth="1.7"/>
        <path d="m141 293 4-3 7 2 2 4-10 1Zm36 4 4-3 9 1-4 3Zm85-6 7-3 8 3-4 4-9-1Zm25-3 8-2 3 3-8 3Z" fill="#ae4c2c"/>
        <path d="m143 292 5-.5m32 4 6-.5m82-5 5 .4m17-2 4-.8" fill="none" stroke="#ffb34e" strokeWidth="1.6"/>
      </g>
    </g>
  </g>
}

function MantelStocking({ transform, felt, shadow, trim, children }) {
  const silhouette = 'M-25 20Q-13 17 1 19L2 43Q2 48 5 53C10 64 3 72-6 75L-23 81C-33 86-43 82-44 74c-1-6 4-11 11-12l8-2q6-2 5-8Z'
  return <g transform={transform} strokeLinejoin="round" strokeLinecap="round">
    <path d={silhouette} transform="translate(2.4 2.7)" fill="#2d2023" opacity=".42"/>
    <path d="M-4 17C-6 11-6-1-.6-2 5-3 4 8 1 17" fill="none" stroke="#442a28" strokeWidth="4.8"/>
    <path d="M-4 17C-6 11-6-1-.6-2 5-3 4 8 1 17" fill="none" stroke={trim} strokeWidth="2.4"/>
    <circle r="2.6" fill="#e7b05b" stroke="#62412b" strokeWidth="1.3"/>
    <path d={silhouette} fill={felt} stroke="#38282a" strokeWidth="2.1"/>
    <path d="M1 26 2 44q0 4 2 8c-7 0-12 5-13 12 0-10 5-16 5-24V27Z" fill={shadow}/>
    <path d="M-43 73q0-9 12-11c5 2 8 9 8 17-10 6-20 4-20-6Zm47-20c6 10 0 19-10 21-2-9 1-17 10-21Z" fill={trim}/>
    {children}
    <path d="M-27 13q13 3 28-1 3 0 3 4l1 7q1 3-3 4-11 4-27 0-3 0-3-4l-1-7q0-3 2-3Z"
      fill="#f7e5bf" stroke="#422e2b" strokeWidth="2"/>
    <path d="M-26 24q11 3 28-.4m-23-7 .6 4m5-3.5 .4 4m6-4.3 .4 4m6-4.7 .3 4" fill="none" stroke="#d3b18d" strokeWidth="1.5"/>
  </g>
}

function FireplaceArt() {
  return <svg viewBox="0 0 460 360" focusable="false">
    <defs>
      <radialGradient id="common-room-hearthstone">
        <stop stopColor="#ffc16b" stopOpacity=".46"/>
        <stop offset="1" stopColor="#fba95e" stopOpacity="0"/>
      </radialGradient>
    </defs>
    <ellipse cx="229" cy="341" rx="208" ry="9" fill="#231a20" opacity=".54"/>
    <image href="/tiled-fireplace-cel.webp" x="8" y="5" width="444" height="337" preserveAspectRatio="none"/>
    <g className="mantel-books" transform="translate(148 39)" strokeLinejoin="round" strokeLinecap="round">
      <ellipse cx="34" cy="1" rx="36" ry="2.2" fill="#593224" opacity=".46"/>
      {/* The green book faces page-edge out. Its ribbon falls over the cover. */}
      <path d="M0-9 8-15l58 1-2 4 .5 9-58 2Q0 1 0-3Z" fill="#325752" stroke="#392e2c" strokeWidth="1.5"/>
      <path d="M6-8l57-1q-1.5 3-.3 6.8L7-.7Q4-3 6-8Z" fill="#e2be87"/>
      <path d="m12-5 22-.5m11 .6 13-.3" stroke="#bd986b" fill="none" strokeWidth="1"/>
      <path d="m1-9 8-6 57 1-5 5-56 2Z" fill="#52796b" stroke="#374f43" strokeWidth="1.2"/>
      <path d="m46-3.6 5.2-.3-.8 9.5-2.5-2-2.3 2.4Z" fill="#b04c41" stroke="#673831" strokeWidth=".8"/>
      {/* A smaller volume is turned spine-out on top. */}
      <g transform="rotate(3 31 -12)">
        <path d="M7-21l6-5 44 1 1 4-.5 10-46 1Q6-10 6-14Z" fill="#873e4a" stroke="#422b31" strokeWidth="1.5"/>
        <path d="m7-21 6-5 45 1-5 4.5-43 1Z" fill="#ad6267" stroke="#633a3f" strokeWidth="1"/>
        <path d="m54-20 3-2v10l-3 1Z" fill="#d5b17c"/>
        <path d="m13-18 .2 6m31-6 .2 5.5m3.1-5.5.2 5.5m-23-2.4 5.3-1.6 5.3 1.5-5.2 1.6Z" fill="none" stroke="#d9ad6d" strokeWidth="1.3"/>
      </g>
    </g>
    <g className="mantel-stockings" aria-hidden="true" pointerEvents="none">
      <MantelStocking transform="translate(120 63) rotate(-6)" felt="#ae394a" shadow="#802c40" trim="#d88570">
        <path d="m-11 32 2 6 5 2-5 2-2 6-2-6-5-2 5-2Z" fill="#f9d391"/>
        <path d="m-32 65 2 2m2 3 1 2m1 3 .5 2" stroke="#f7c7a0" strokeWidth="1.4"/>
      </MantelStocking>
      <MantelStocking transform="translate(182 64) rotate(4) scale(.94)" felt="#326966" shadow="#224b4b" trim="#87a68a">
        <path d="M-21 34q10 3 19-1m-17 7q9 2 16-1" fill="none" stroke="#e5c782" strokeWidth="2.7"/>
      </MantelStocking>
    </g>
    <Fire/>
    <ellipse className="room-firelight-pulse hearth-reflection" cx="227" cy="311" rx="125" ry="10" fill="url(#common-room-hearthstone)"/>
  </svg>
}

export function Fireplace() {
  const hearth = useRef(null)
  useEffect(() => {
    const node = hearth.current
    const room = node.closest('.tree-zone')
    const cast = room.querySelector('.room-firelight-cast')
    if (!cast?.getAnimations) return
    const local = [...node.querySelectorAll('.room-firelight-pulse')]
    const pulse = element => element.getAnimations().find(a => a.animationName === 'hearth-draft')
    const visible = () => !document.hidden && !node.hasAttribute('data-scenery-offscreen')
    let frame, revision = 0
    // The browser can defer the SVG's animation start while skipping its
    // contents. Rejoin the visible room light once, then let CSS run it.
    function align() {
      const version = ++revision
      cancelAnimationFrame(frame)
      if (!visible()) return
      frame = requestAnimationFrame(() => {
        const master = pulse(cast), flames = local.map(pulse).filter(Boolean)
        if (!master || !flames.length) return
        Promise.allSettled([master, ...flames].map(a => a.ready)).then(() => {
          if (version !== revision || !visible() || master.playState !== 'running' || master.startTime == null) return
          for (const a of flames) {
            if (a.playState === 'running' && a.startTime !== master.startTime) a.startTime = master.startTime
          }
        })
      })
    }
    function started(event) { if (event.animationName === 'hearth-draft') align() }
    const observer = new MutationObserver(align)
    observer.observe(node, { attributes: true, attributeFilter: ['data-scenery-offscreen'] })
    room.addEventListener('animationstart', started)
    document.addEventListener('visibilitychange', align)
    align()
    return () => {
      ++revision
      cancelAnimationFrame(frame)
      observer.disconnect()
      room.removeEventListener('animationstart', started)
      document.removeEventListener('visibilitychange', align)
    }
  }, [])
  return <div ref={hearth} className="room-hearth"><FireplaceArt/></div>
}

function CurtainPanel() {
  return <g>
    <g fill="none" stroke="#c39764" strokeWidth="2.8">
      <path d="M-1 9V-1a3 3 0 0 1 6 0v10m12 0V-1a3 3 0 0 1 6 0v10m12 0V-1a3 3 0 0 1 6 0v10m10-1V-1a3 3 0 0 1 6 0v9"/>
    </g>
    {/* Gathered wool falls loosely below the tie. The inner edge leaves the view open. */}
    <path d="M-5 7q5-4 12 0 7 3 13-1 7-4 13 0 6 4 13 0 6-4 14 0
      C57 92 49 161 30 236Q19 274 17 297
      C16 398 28 569 40 654q-6 8-14 5-5-2-10 2-6 4-13 1-8-4-15 0
      C-6 562-1 413-3 298-8 210-7 91-5 7Z" fill="#4e345e" stroke="#2a1d35" strokeWidth="2"/>
    <path d="M2 8q4 2 7 2C13 116 11 215 4 288 7 196 5 86 2 8Z" fill="#70517e"/>
    <path d="M18 8q4-4 10-3C29 110 18 218 7 289 15 206 21 101 18 8Z" fill="#33233f"/>
    <path d="M38 9q5 0 8-2C41 127 25 234 12 290 22 213 34 105 38 9Z" fill="#61416f"/>
    <path d="M54 6q3-2 6 0C57 95 45 185 28 242l-11 47c9-72 27-126 37-283Z" fill="#3b2849"/>
    <path d="M3 304C8 410 4 566-1 660l-9 1c7-99 13-251 13-357Z" fill="#382640"/>
    <path d="M10 306c1 104 3 259 9 353l6-1c-8-102-13-245-15-352Z" fill="#71517b"/>
    <path d="M16 308c1 99 12 254 23 346l-6 4c-11-90-17-250-17-350Z" fill="#3b2949"/>
    {/* Woven selvedge stripes follow the scallops of the sewn hem. */}
    <path d="M-10 637q8-4 15 0 6 3 12-1 4-3 10-1 5 2 10-3m-47 13q8-4 15 0 6 3 12-1 4-3 10-1 5 2 11-3"
      fill="none" stroke="#a085ab" strokeWidth="2.3"/>
    <path d="M-4 287q10 7 23 4l-2 8q-11 3-20-4Z" fill="#bf946a" stroke="#67483e" strokeWidth="1.4"/>
    <path d="M-2 290q9 6 18 4" stroke="#e1b78c" strokeWidth="1.5" fill="none"/>
    <path d="M17 295q9 12 4 28" stroke="#b18961" strokeWidth="2.4" fill="none"/>
    <path d="M21 319q4 2 5 11l-8-1q0-7 3-10Z" fill="#c69a6d"/>
  </g>
}

function WindowCurtains() {
  // Hang the rod clear of the upper railway.
  return <g className="window-curtains" transform="translate(0 -24) scale(1 1.045)" strokeLinecap="round" strokeLinejoin="round">
    <path d="M-6 0h302" stroke="#483139" strokeWidth="7"/>
    <path d="M-6-1h302" stroke="#ab8059" strokeWidth="3"/>
    <g fill="#bb9166" stroke="#604535" strokeWidth="1.5">
      <circle cx="-7" cy="-.5" r="4.2"/><circle cx="297" cy="-.5" r="4.2"/>
    </g>
    <CurtainPanel/>
    <g transform="translate(290 0) scale(-.85 .985)"><CurtainPanel/></g>
  </g>
}

export function RoomWindow() {
  return <div className="room-window">
    <svg viewBox="0 0 290 550" focusable="false">
      <defs>
        <clipPath id="common-room-glass"><rect x="16" y="14" width="258" height="518"/></clipPath>
        <linearGradient id="common-room-night-glass" x1="0%" y1="100%" x2="95%" y2="15%">
          <stop stopColor="#30232e" stopOpacity=".39"/>
          <stop offset=".52" stopColor="#182334" stopOpacity=".26"/>
          <stop offset="1" stopColor="#101b2e" stopOpacity=".23"/>
        </linearGradient>
      </defs>
      <rect x="6" y="4" width="278" height="538" fill="#644a40" stroke="#30252b" strokeWidth="3"/>
      <g clipPath="url(#common-room-glass)">
        <rect x="16" y="14" width="258" height="518" fill="#0c2530"/>
        <WindowCityscape/>
      </g>
    </svg>
    <div className="room-snow-aperture"><div className="room-snow"/></div>
    <svg viewBox="0 0 290 550" focusable="false">
      <rect x="15" y="13" width="260" height="520" fill="none" stroke="#343439" strokeWidth="5"/>
      <path d="M16 143h258" stroke="#353539" strokeWidth="5"/>
      <path d="M16 145.5h258" stroke="#826c5a" strokeWidth="1.5"/>
      <path d="M8 537V6h273" fill="none" stroke="#a47f62" strokeWidth="1.7"/>
      <path d="M2 538h286v7H2Z" fill="#836351"/>
      <path d="M5 545h280v3H5Z" fill="#402f32"/>
      <WindowCurtains/>
    </svg>
  </div>
}
