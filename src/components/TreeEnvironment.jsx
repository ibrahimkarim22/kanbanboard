import '../scss/_environments.scss'

function NightSky() {
  return <>
    <svg className="sky-constellation" data-parallax="12" viewBox="0 0 215 124">
      <path d="m12 95 47-37 31 14 42-49 40 10 30-22" fill="none" stroke="#b1b9f1" strokeWidth="1.2" strokeDasharray="3 5" />
      <g fill="#d7daf8">
        <circle cx="12" cy="95" r="2.8"/><circle cx="59" cy="58" r="3.5"/><circle cx="90" cy="72" r="2.5"/>
        <circle cx="172" cy="33" r="3"/><circle cx="202" cy="11" r="2.5"/>
        <path d="m132 14 2.8 6.2 5.4 2.3-5.4 2.5-2.8 7.3-2.6-7.2-5.7-2.6 5.7-2.5Z"/>
      </g>
    </svg>
    <svg className="sky-moon" data-parallax="27" viewBox="0 0 170 164">
      <defs>
        <radialGradient id="moon-halo">
          <stop offset=".34" stopColor="#dde9ff" stopOpacity=".17"/>
          <stop offset=".74" stopColor="#c6d9ff" stopOpacity=".055"/>
          <stop offset="1" stopColor="#c6d9ff" stopOpacity="0"/>
        </radialGradient>
        <linearGradient id="moon-paper" x2=".7" y2="1" gradientUnits="objectBoundingBox">
          <stop stopColor="#fff9d6"/><stop offset=".65" stopColor="#f8eac5"/><stop offset="1" stopColor="#d8dced"/>
        </linearGradient>
      </defs>
      <circle cx="85" cy="82" r="81" fill="url(#moon-halo)"/>
      <path d="M104 24C75 15 43 31 33 61c-11 33 9 64 41 71 28 6 56-11 65-34-21 12-45 11-62-3-25-20-20-53 7-66 6-3 12-4 20-5Z" fill="url(#moon-paper)"/>
      <path d="M33 61c-8 35 12 60 42 67 20 4 42-2 56-15-15 17-36 24-57 19-32-7-52-38-41-71Z" fill="#c4cbdc"/>
      <g fill="#d8cbaa" opacity=".7">
        <ellipse cx="55" cy="101" rx="4.5" ry="3.4" transform="rotate(38 55 101)"/>
        <circle cx="47" cy="89" r="1.8"/><ellipse cx="74" cy="117" rx="3" ry="1.8"/>
      </g>
      <path d="M44 48q5-8 14-13m-17 20 1-3" fill="none" stroke="#fffcef" strokeWidth="2" strokeLinecap="round"/>
    </svg>
  </>
}

function Clouds() {
  return <svg className="city-clouds" data-parallax="-24" viewBox="0 0 960 165">
    <g fill="var(--cloud-face)">
      <path d="M16 110c6-8 15-12 27-10 1-18 17-26 30-20 6-21 39-26 53-9 10 0 17 5 21 15 14-4 27 2 31 12 15 1 21 4 25 11-45 7-137 8-187 1Z"/>
      <path d="M356 39c5-7 14-9 23-7 8-16 29-17 36-1 11-5 24-1 31 8-17 4-72 5-90 0Z"/>
      <path d="M713 77c5-10 14-14 25-13 4-15 20-21 33-15 11-25 45-23 57 0 10-1 17 5 20 11 18-2 30 5 35 15-39 6-121 9-170 2Z"/>
    </g>
    <path d="M17 121h42m10 0 20-.5m661-33 56-1m10-1h15" stroke="var(--cloud-face)" strokeWidth="3" strokeLinecap="round"/>
  </svg>
}

function Uptown() {
  return <svg className="city-uptown" viewBox="0 0 322 245">
    <path fill="var(--city-far)" d="M0 101h33v14h12V78h31v14h12v57h13v-42h32V84h15V64h21v18h9v39h18v-17h21v10h17V78h15V62h20v18h15v37h9V99h31v146H0Z"/>
    <path fill="var(--city-mid)" d="M0 142h22v-35h20v-9h21v9h13v46h29V89h10V67h11V55h17v12h12v22h9v62h20v-34h12v-11h21v11h11v44h18v-22h14v-20h30v11h14v24h18v91H0Z"/>
    <g stroke="var(--city-window)" strokeWidth="3.5" strokeLinecap="round">
      <path d="M121 87v5m11-10v8m12 9v5m-26 13v4m-65-4v4m11 9v4m145-9v5m51 12v5"/>
    </g>
    <path fill="var(--city-near)" d="M0 196h17v-36h52v10h19v36h14v-22h38v-13l24 1v14h9v14h17v-35h37v-6h16v29h19v-28h48v15h12v70H0Z"/>
    <g fill="var(--city-near)">
      <path d="m34 137 13-8 14 8Zm3 2h21l-1 14H38Z"/><path d="m39 152-3 9h3l3-9Zm13 0 3 9h3l-3-9Z"/>
    </g>
    <path fill="none" stroke="var(--city-window)" strokeWidth="4" strokeLinecap="round" d="M28 173v4m12-5v4m12 9v4m64 5v4m12-3v3m75-20v4m13-6v4m62-9v4m12 10v4"/>
  </svg>
}

function Midtown() {
  return <svg className="city-midtown" viewBox="0 0 294 270">
    <path fill="var(--city-far)" d="M0 165h22v-32h18v-15h21v13h14v26h12v-53h19v-8h15v11h20v36h19v-29h13v-8h25v16h12v13h14V93h18v-9h20v16h16v51h16v119H0Z"/>
    <path fill="var(--city-mid)" d="M0 183h15v-30h29v14h18v-51h11v-9h25v9h10v52h12v-17h22v-8h21v28h13v-31h34v-11h9v-18h18v-9h19v9h14v23h18v-5h6v141H0Z"/>
    <g fill="var(--city-near)">
      <path d="M94 230v-91h10v-33h9V85h10V74h7V61h7V43h7v17h7v14h7v12h10v22h9v32h9v90Z"/>
      <path d="m138 44 2.5-35 2.5 35Z"/>
      <path d="M0 218h11v-32h21v-9h22v14h16v23h15v-30h24v17h24v-10h27v5h13v-32h38v21h12v-25h14v-20h17v-12h21v12h19v130H0Z"/>
    </g>
    <path d="M130 77h20m-21 9h22m-22 8h22" fill="none" stroke="var(--city-reflection)" strokeWidth="2.6" strokeLinecap="round"/>
    <g fill="none" stroke="var(--city-reflection)" strokeWidth="3">
      <path d="M121 109v45m10-54v65m10-66v60m11-56v50m10-39v37"/>
    </g>
    <path fill="none" stroke="var(--city-window)" strokeWidth="4" strokeLinecap="round" d="M120 121v6m11 17v6m11-39v6m10 16v5m34 41v5m14 1v5m47-31v5m19 3v5m9-20v6m-238 44v5m12-12v5"/>
  </svg>
}

function City() {
  return <div className="city-view">
    <Clouds/>
    <svg className="city-distance" data-parallax="-7" viewBox="0 0 1200 100" preserveAspectRatio="none">
      <path d="M0 38h29v14h18V22h23v13h12v48h34V58h31V36h17V14h22v18h20v39h34V48h16V36h23v20h19V28h34v34h17V45h21v-9h16v28h17v14h31V61h23v-7h17v20h24V51h28v7h17V33h28v10h20v14h33v10h15V28h30v14h21v22h19V45h19v10h30V35h12V20h29v27h28v20h34V52h18V36h26v22h18V26h22v12h16v34h35V49h15V36h32v12h14v14h23V34h27v10h21v28h19V49h15V20h25v26h32v18h22V34h19v13h26v11h17V37h18v12h55v51H0Z" />
    </svg>
    <Uptown/><Midtown/>
  </div>
}

function Fireplace() {
  return <svg className="room-hearth" viewBox="0 0 294 202">
    <ellipse cx="147" cy="192" rx="144" ry="9" fill="#512f3c" opacity=".29"/>
    <path d="m34 49 226-1-4 128-220 2Z" fill="#994f47"/>
    <path d="m43 55 207-1-3 121-204-1Z" fill="#bc7360"/>
    <g stroke="#a65e50" strokeWidth="3" fill="none" opacity=".82">
      <path d="m44 76 202-2m-204 24 204-1m-205 25 204-1m-204 26 204-1"/>
      <path d="m74 55 1 19m37-19 1 19m49-21v20m53-20-1 21M56 76v21m39-22v17m99-19 1 17m35-16v23M71 99l-1 22m143-23v22m-157 4v21m176-22-1 21m-162 4v27m148-28v26"/>
    </g>
    <path d="M82 176v-49c0-29 24-51 62-54 37-2 67 20 69 49l1 54Z" fill="#d39573"/>
    <path d="M95 176v-48c0-23 20-41 50-43 28-2 52 15 54 40l1 51Z" fill="#5b3540"/>
    <path d="M104 175v-45c0-20 17-34 39-37 22-2 37 7 44 19-23-7-56 2-61 31l-2 33Z" fill="#4b3240"/>
    <path d="m83 122 13 2m-6-25 11 7m7-24 8 11m14-17 3 11m17-13-.3 11m21-8-4 13m22-5-8 12m21 3-11 7m17 11-13 3" stroke="#b0715d" strokeWidth="2.6" strokeLinecap="round"/>
    <path d="m19 46 253-3 8 5-3 10-257 3-8-5Z" fill="#824a45"/>
    <path d="m12 45 252-3 16 5-260 7-10-4Z" fill="#e1aa81"/>
    <path d="m24 178 242-2 13 6-2 9-255 3-14-8Z" fill="#8a534a"/>
    <path d="m24 173 237-2 18 9-257 5-14-3Z" fill="#dda17a"/>
    <path d="M120 159c-10-12-9-24 0-37 0 8 3 13 8 16-1-17 15-28 17-44 5 11 11 15 13 27 7-4 10-9 11-15 9 10 14 25 7 38 6-2 8-6 10-11 3 16-8 32-27 35-17 3-31-1-39-9Z" fill="#ef894a"/>
    <path d="M129 156c-5-5-6-12-3-19 2 6 4 8 8 10-2-12 11-19 13-31 5 9 9 19 6 30 7-4 10-9 12-15 6 10 6 21 0 27-8 8-28 8-36-2Z" fill="#ffc765"/>
    <path d="M141 158c-2-8 5-11 7-19 1 6 7 10 5 17l5-6c3 9-10 16-17 8Z" fill="#ffe5a2"/>
    <g stroke="#623b3e" strokeWidth="9" strokeLinecap="round">
      <path d="m114 164 51 5m-35 1 47-13"/>
    </g>
    <path d="m116 163 23 3m1-1 26-7" stroke="#d18b60" strokeWidth="2.5" strokeLinecap="round"/>
    <g fill="#f3c893"><path d="M55 43V27l8-1v17ZM222 42V21l8 1-1 20Z"/><path d="m64 41 1-11h7v12Z" fill="#db997d"/></g>
    <path d="M58 24c-2-3 2-7 3-9 2 4 2 7-1 10Zm166-6c-2-3 2-7 3-9 2 4 2 7-1 10Z" fill="#ffdb8b"/>
  </svg>
}

function RoomWindow() {
  return <svg className="room-window" viewBox="0 0 120 144">
    <path d="M13 128V63C13 30 32 10 60 10s47 19 47 51v67Z" fill="#895953"/>
    <path d="M19 125V62c0-29 17-46 41-46s41 16 41 45v64Z" fill="#57677c"/>
    <path d="M23 124V62c0-26 14-40 35-42-18 11-19 22-19 39v65Z" fill="#485b73"/>
    <path d="M22 104 36 90l12 9 15-21 21 16 15-8v38H22Z" fill="#819299"/>
    <path d="m68 41 2 5 5 2-5 2-2 6-2-6-5-2 5-2Z" fill="#f7db99"/>
    <path d="M60 16v110m-41-62 82-1" fill="none" stroke="#c88a6a" strokeWidth="6"/>
    <path d="m8 125 103-1 3 7-105 2Z" fill="#d69b77"/>
  </svg>
}

function Room() {
  return <div className="room-view">
    <div className="room-floor" />
    <RoomWindow/>
    <Fireplace/>
  </div>
}

export default function TreeEnvironment({ status }) {
  return <div className={'tree-environment environment-' + status} aria-hidden="true">
    {status === 'done' ? <NightSky/> : status === 'progress' ? <City/> : <Room/>}
  </div>
}
