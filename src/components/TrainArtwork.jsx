const iron = '#28272e'
const brass = '#e8b972'

export function TrainWheelArtwork({ id }) {
  return <>
    <g id={id + '-driver'}>
      <circle r="8" fill={iron}/>
      <circle r="6.6" fill="#352b32" stroke="#d4b99a" strokeWidth="1.25"/>
      <path d="M6 0H0l1.9-5.8M0 0l-4.9-3.6M0 0l-4.9 3.6M0 0l1.9 5.8"
        fill="none" stroke="#de7c60" strokeWidth="1.6"/>
      <path d="M-5.4-2.7q-1.4 2.6.1 5.4l2.7-1.2q-.9-1.6-.1-3.1Z" fill="#e5b47e"/>
      <circle r="1.5" fill={brass}/>
    </g>
    <g id={id + '-wheel'}>
      <circle r="5" fill={iron}/>
      <circle r="3.95" fill="#46383c" stroke="#bb9e87" strokeWidth="1"/>
      <path d="M0-3.5V0l3.1 1.8M0 0l-3.1 1.8" fill="none" stroke="#d0aa82" strokeWidth="1.5"/>
      <path d="M.7-3.4q2 .3 2.7 2.4l-1.7.4Q1.2-2 .4-2Z" fill="#e6ba84"/>
      <circle r="1.1" fill="#a17e6b"/>
    </g>
  </>
}

function Wheel({ x, radius, href }) {
  return <g transform={`translate(${x} ${-radius})`}>
    <use data-wheel-radius={radius} href={href}/>
  </g>
}

function Locomotive({ id }) {
  const beam = id + '-headlamp-beam'
  const halo = id + '-headlamp-halo'
  const penumbra = id + '-headlamp-penumbra'
  return <g strokeLinejoin="round" strokeLinecap="round">
    <defs>
      <linearGradient id={beam}>
        <stop stopColor="#fff5d0" stopOpacity=".92"/>
        <stop offset=".32" stopColor="#ffe1a0" stopOpacity=".48"/>
        <stop offset=".68" stopColor="#ffc779" stopOpacity=".14"/>
        <stop offset="1" stopColor="#ffc779" stopOpacity="0"/>
      </linearGradient>
      <radialGradient id={halo}>
        <stop stopColor="#fff5d3" stopOpacity=".88"/>
        <stop offset=".38" stopColor="#ffd27a" stopOpacity=".46"/>
        <stop offset="1" stopColor="#ffb759" stopOpacity="0"/>
      </radialGradient>
      <filter id={penumbra} filterUnits="userSpaceOnUse" x="-4" y="-20" width="104" height="40">
        <feGaussianBlur stdDeviation="1.5"/>
      </filter>
    </defs>
    {/* The lamp and its dipped beam share the engine's track tangent. */}
    <g transform="translate(47 -23) rotate(6)" fill={`url(#${beam})`}>
      <path d="M0-2.2 90-15Q98 0 90 15L0 2.2Z" filter={`url(#${penumbra})`} opacity=".66"/>
      <path d="M0-1.7 79-7.4Q83 0 79 7.4L0 1.7Z" opacity=".62"/>
    </g>
    <path d="M-46-13h-3m92 1h6" stroke={iron} strokeWidth="3"/>
    <path d="M-47-16h91v5h-5v-2h-86Z" fill="#ba4542" stroke={iron} strokeWidth="1.2"/>
    <path d="M-40-16h-5v8h5m-4-4h4" fill="none" stroke="#9a8074" strokeWidth="1.6"/>
    <path d="M-43-40h24v25h-24v-9h5v-9h-5Z" fill="#a73238" stroke={iron} strokeWidth="1.5"/>
    <path d="M-36-25v-9q0-3 3-3h6q3 0 3 3v9Z" fill={`url(#${id}-compartment-light)`} fillOpacity=".7" stroke="#4d3733" strokeWidth="1.5"/>
    <path d="M-36-24.1h11.8" stroke="#ffd98b" strokeOpacity=".48" strokeWidth=".8"/>
    <path d="M-45-38q12-3 27-1l1-3q-12-4-28 0l-2 2Z" fill="#39383d" stroke={iron} strokeWidth="1.5"/>
    <path d="M-42-41q9-2 19-1" fill="none" stroke="#a89782" strokeWidth="1.2"/>
    <path d="M-39-21h11" stroke={brass} strokeWidth="1.3"/>
    <path d="M-22-32q4-3 11-3h34q6 0 8 4v11q-2 3-8 3h-45Z" fill="#bb3839" stroke={iron} strokeWidth="1.6"/>
    <path d="M-20-24q24 3 48 0l-1 5h-47Z" fill="#91313b"/>
    <path d="M-16-31q19-2 38-1" fill="none" stroke="#eb7660" strokeWidth="1.8"/>
    <path d="M-12-34q2 9 0 15M3-34q2 9 0 15m14-15q2 9 0 15" fill="none" stroke={brass} strokeWidth="1.55"/>
    <path d="M-7-35q1-8 5-8t5 8Z" fill="#ae3838" stroke={iron} strokeWidth="1.3"/>
    <path d="M-6-35H5" stroke={brass} strokeWidth="1.7"/>
    <path d="M13-35v-4h3v4m3 0v-5h2v5" fill={brass} stroke="#714536" strokeWidth=".7"/>
    <path d="M25-32h14q6 1 6 8t-6 8H25q2-8 0-16Z" fill="#3c3b40" stroke={iron} strokeWidth="1.5"/>
    <path d="M40-31q5 7 0 14m-12-12h8" fill="none" stroke="#747378" strokeWidth="1.4"/>
    <path d="M30-32v-7l-3-4v-3h13v3l-3 4v7Z" fill="#323239" stroke={iron} strokeWidth="1.4"/>
    <path d="M27-45h13v3H27Z" fill="#bb8b5e"/>
    <path d="M41-16v-4h4v4m-4-11h5v8h-5q-3-3 0-8Z" fill="#ab764b" stroke={iron} strokeWidth="1.1"/>
    <ellipse cx="47.2" cy="-23" rx="10" ry="10" fill={`url(#${halo})`}/>
    <ellipse cx="46.5" cy="-23" rx="2.6" ry="4.2" fill="#fff4cb" stroke="#c08c52" strokeWidth="1"/>
    <ellipse cx="47" cy="-23.3" rx="1.3" ry="2.5" fill="#fffdf1"/>
    <path d="M-23-23q17-3 35-3" fill="none" stroke="#633038" strokeWidth="1.5"/>
  </g>
}

function DriveGear({ id }) {
  return <>
    {[-28, -11, 6].map(x => <Wheel key={x} x={x} radius={8} href={'#' + id + '-driver'}/>)}
    <path d="M-36-12q8-11 16 0m1 0q8-11 16 0m1 0q8-11 16 0"
      fill="#b63b3f" stroke={iron} strokeWidth="1.25"/>
    <g data-coupling-rod="" transform="translate(3.6 0)">
      <path d="M-28-8H6" fill="none" stroke={iron} strokeWidth="3.7"/>
      <path d="M-28-8H6" fill="none" stroke="#dfc4a0" strokeWidth="2"/>
      {[-28, -11, 6].map(x => <circle key={x} cx={x} cy="-8" r="1.35" fill={brass} stroke="#695142" strokeWidth=".55"/>)}
    </g>
    <line data-piston-link="" x1="9.6" y1="-8" x2="24.8" y2="-13" stroke="#dac1a4" strokeWidth="2.1"/>
    <path d="m17-14 6-3 6 4-1 4-7-1Z" fill="#655354" stroke={iron} strokeWidth="1.3"/>
  </>
}

function Tender() {
  return <g strokeLinejoin="round">
    <path d="M-23-15h46v7h-46Z" fill="#48333b" stroke={iron} strokeWidth="1.5"/>
    <path d="m-22-26 4-5 3 1 3-4 6 1 6-3 5 2 3-2 5 3 4-1 5 7Z" fill="#3a363b" stroke={iron} strokeWidth="1.7"/>
    <path d="m-13-30 3-2 4 1m10-1 4 1" fill="none" stroke="#777078" strokeWidth="1.2"/>
    <path d="M-24-28h48v14l-4 2h-42Z" fill="#a9343a" stroke={iron} strokeWidth="1.6"/>
    <path d="M-21-26h42v10h-42Z" fill="none" stroke="#d99c65" strokeWidth="1.15"/>
    <path d="M-24-28h48" stroke="#e2a375" strokeWidth="1.5"/>
  </g>
}

function Coach({ id }) {
  const compartment = id + '-compartment-light'
  const sill = id + '-window-spill'
  return <g strokeLinejoin="round">
    <defs>
      <linearGradient id={compartment} x2="0%" y2="100%">
        <stop stopColor="#ffe49b"/>
        <stop offset=".32" stopColor="#fff5c4"/>
        <stop offset="1" stopColor="#f6bb62"/>
      </linearGradient>
      <radialGradient id={sill}>
        <stop stopColor="#ffca77" stopOpacity=".78"/>
        <stop offset="1" stopColor="#ffae56" stopOpacity="0"/>
      </radialGradient>
    </defs>
    <path d="M-38-14h76v5H16l-3 3h-27l-3-3h-21Z" fill="#4f3941" stroke={iron} strokeWidth="1.5"/>
    <rect x="-42" y="-33" width="84" height="20" rx="2.5" fill="#a6333d" stroke={iron} strokeWidth="1.6"/>
    <path d="M-42-29v-5q2-5 10-5h64q8 0 10 5v5Z" fill="#454249" stroke={iron} strokeWidth="1.4"/>
    <path d="M-35-36q20-2 63-1" fill="none" stroke="#928377" strokeWidth="1.3"/>
    <path d="M-41-29h82v10h-82Z" fill="#d2ad82"/>
    {[-35, -23, -11, 1, 13, 25].map(x =>
      <g key={x} transform={'translate(' + x + ' -28)'}>
        <ellipse cx="4.75" cy="7.6" rx="7" ry="3.6" fill={`url(#${sill})`}/>
        <rect width="9.5" height="7.5" rx="1.1" fill="#4d3733"/>
        <rect x=".85" y=".8" width="7.8" height="5.8" rx=".55" fill={`url(#${compartment})`}/>
        <path d="M1.2 7.9h7.2" stroke="#ffd98b" strokeWidth=".8"/>
      </g>)}
    <path d="M-39-16h78" stroke={brass} strokeWidth="1.2"/>
    <path d="M-36-14v-5m72 5v-5" stroke="#69323a" strokeWidth="1.3"/>
  </g>
}

export function TrainArtwork({ kind, id }) {
  if (kind === 'engine') return <Locomotive id={id}/>
  if (kind === 'tender') return <Tender/>
  if (kind === 'coach') return <Coach id={id}/>
  return null
}

const runningAxles = { engine: [25, 37], tender: [-16, 0, 16], coach: [-32, -23, 23, 32] }

export function TrainCarArtwork({ id, kind }) {
  return <g strokeLinejoin="round" strokeLinecap={kind === 'engine' ? 'round' : undefined}>
    {kind === 'engine' && <path d="M-45-17h88v7l-10 4H21l-8-5h-48l-6 4h-4Z" fill="#422d35" stroke={iron} strokeWidth="1.5"/>}
    {kind === 'tender' && <path d="M-28-11h56" stroke={iron} strokeWidth="3"/>}
    {kind === 'coach' && <path d="M-47-11h94" stroke={iron} strokeWidth="2.8"/>}
    {runningAxles[kind].map(x => <Wheel key={x} x={x} radius={5} href={'#' + id + '-wheel'}/>)}
    <use href={'#' + id + '-' + kind}/>
    {kind === 'engine' && <DriveGear id={id}/>}
  </g>
}

function PlatformSignal() {
  return <g className="station-signal" data-aspect="red" transform="translate(81 0)">
    <path d="M-2.5-46h5v41l2 2v3h-9v-3l2-2Z" fill="#536267" stroke="#322a2e" strokeWidth="1.5"/>
    <path d="M-1-43v36" stroke="#c0ab83" strokeWidth="1"/>
    <rect x="-8" y="-76" width="16" height="32" rx="7" fill="#303a3e" stroke="#30272b" strokeWidth="1.6"/>
    <path d="M-6-64v-5q0-5 5-5" fill="none" stroke="#ad9471" strokeWidth="1.1"/>
    {['red', 'green'].map((aspect, index) => <g key={aspect} transform={`translate(0 ${-67 + index * 14})`}>
      <circle className={'signal-' + aspect} r="5.4" stroke="#171f21" strokeWidth="1.2"/>
      <path className={'signal-glint-' + aspect} d="M-3 0q.1-2.3 2.6-2.8" fill="none" stroke="#fff4cd" strokeWidth="1.4"/>
      <path d="M-6-2q.9-6 6-6t6 5Q0-7-6-2Z" fill="#51575a" stroke="#27282b" strokeWidth=".8"/>
    </g>)}
  </g>
}

export function StationArtwork() {
  return <g strokeLinejoin="round" strokeLinecap="round">
    <image href="/hearth-station.webp" x="-94" y="-95" width="111" height="97"/>

    {/* The canopy is open so the room shows through the ironwork. */}
    <g fill="#67473f" stroke="#34292d" strokeWidth="1.1">
      {[11, 52].map(x => <g key={x} transform={`translate(${x} 0)`}>
        <path d="M-2-34h4v5l-1 2v22l1 1v4h-4v-4l1-1v-22l-1-2Z"/>
        <path d="M-.7-26v19" fill="none" stroke="#bf8b59" strokeWidth=".8"/>
      </g>)}
      <path d="M12-23q1-7 10-10h-10Zm39 0q-1-7-10-10h10Z" fill="#976943"/>
      <path d="M14-28q1-2 4-3m31 3q-1-2-4-3" fill="none" stroke="#e4b982"/>
    </g>
    <path d="m4-35 9-10h34l11 10-3 3H6Z" fill="#454653" stroke="#352c32" strokeWidth="1.6"/>
    <path d="m7-36 7-8h31l8 8Z" fill="#606572"/>
    <path d="m12-39 37 .3m-29-5-3 4m17-4 1 4m7 .5 2.5 3" fill="none" stroke="#40424c" strokeWidth=".9"/>
    <path d="M6-35h49l-1 2H7Z" fill="#ddb77c"/>

    <g stroke="#452d31" strokeWidth="1.2">
      <path d="M21-9h20v3H21Z" fill="#b36b47"/>
      <path d="M20-6h22v2H20Zm3 2-1 4m17-4 1 4" fill="#774337"/>
    </g>
    <path d="M-92 0h194v6l-6 3H-87l-5-3Z" fill="#946e55" stroke="#493735" strokeWidth="1.5"/>
    <path d="M-91 .5h192l-4 2.4H-87Z" fill="#e9c18c"/>
    <path d="m-73 3-2 4m44-4v5m39-5 1 5m43-5 2 4m31-4 2 4" fill="none" stroke="#6e4f40" strokeWidth="1.2"/>
    <PlatformSignal/>
  </g>
}
