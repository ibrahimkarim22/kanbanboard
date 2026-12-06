export function WindowSeat() {
  return <svg className="window-seat" viewBox="0 0 252 148" aria-hidden="true" focusable="false"
    strokeLinecap="round" strokeLinejoin="round">
    {/* A low oak footstool sets both cushions just above the floor. */}
    <ellipse cx="131" cy="137" rx="108" ry="6" fill="#261a24" opacity=".52"/>
    <path className="window-stool-legs" d="m28 106 199-3-2 15-9 1 1 17q-4 4-10 1l-4-18-150 3-3 14q-4 4-10 1l2-16-14-1Z"
      fill="#825244" stroke="#35232a" strokeWidth="2.7"/>
    <g className="window-stool-top">
      <g stroke="#35232a" strokeWidth="2.7">
        <path d="m29 106 198-3-2 9q-90 9-195 4Z" fill="#b67950"/>
      </g>
      {/* The back pillow leans into the lower one. Its stitched border turns with the corners. */}
      <g transform="rotate(9 177 62)">
        <path d="M128 27q3-5 12-2c21-7 49-9 66-6q10 1 15-3 3-1 2 5c-2 6-1 12 2 21q11 25 2 41
          0 6 4 11-5 2-12-1-35 11-73 5l-15 3q-4-2 0-10-12-28-2-52Z" fill="#804657" stroke="#452c38" strokeWidth="2.5"/>
        <path d="M136 30q40-11 77-9m-77 12q41-11 69-9m13 6q-1 7 3 18m2 25q0 8-4 13-16 5-29 6"
          fill="none" stroke="#bf8675" strokeWidth="1.8"/>
        <path d="m193 49 5 7 8 1-6 5 1 8-7-5-7 4 2-8-5-5 8-1Z" fill="none" stroke="#d19d76" strokeWidth="1.8"/>
        <path d="m192 60 4-3 2 3-4 3Z" fill="#dba779"/>
      </g>
      <path d="M12 89q2-4 11-2c30-8 65-12 99-8q47 6 92-4 11-2 22-8 3 2-1 10
        7 10 3 18-2 6 2 10-4 4-15 2c-49 15-120 19-181 10q-13-3-27-2-6 0-3-5 3-6 1-12Z"
        fill="#4c7870" stroke="#302d32" strokeWidth="2.8"/>
      <path d="M16 101c63 11 145 13 219-10l2-6q3 6-1 12-1 5 2 8l-14-.2c-65 17-129 17-181 10l-26-2q3-5-1-12Z" fill="#355654"/>
      <path d="M20 103q104 22 211-8" fill="none" stroke="#c8a574" strokeWidth="2.2"/>
      <path d="m22 90 9 4-13 1m216-19-9 9 8-1" fill="none" stroke="#344d50" strokeWidth="1.8"/>
    </g>
  </svg>
}

export default function SleepingCat() {
  return <svg className="hearth-cat" viewBox="36 23 172 91" overflow="visible" aria-hidden="true" focusable="false"
    strokeLinecap="round" strokeLinejoin="round">
    <g className="hearth-cat-cushion">
      <ellipse cx="122" cy="113" rx="88" ry="6" fill="#38202a" opacity=".38"/>
      <path d="M28 94C29 83 56 78 83 79c27 3 51 3 80-1 23-3 47 1 51 12
        4 11-4 20-20 23-36 7-110 8-144 1-14-3-23-10-22-20Z"
        fill="#733549" stroke="#462b36" strokeWidth="2.6"/>
      <path d="M29 94c-1-9 20-16 53-15 30 3 52 3 82-1 24-3 46 2 49 12
        2 8-13 13-31 15-34 4-89 7-120 3-19-2-31-6-33-14Z" fill="#ab5d69"/>
      <path d="M30 96c9 12 39 15 74 15 37 0 69-3 87-6 11-2 18-5 22-10"
        fill="none" stroke="#d7a66f" strokeWidth="1.7"/>
      <path d="m38 90 9 3-6 1m159-7-7 5 8-1" fill="none" stroke="#814254" strokeWidth="1.8"/>
      <ellipse cx="120" cy="98" rx="75" ry="8" fill="#512d38" opacity=".45"/>
    </g>
    <g className="sleeping-cat-ribs">
      <path d="M46 77c-3-18 9-36 30-44 17-7 37-6 53 1 13 6 20 17 32 23
        20 11 23 25 12 34-12 10-31 11-55 9-41 3-69-1-72-23Z"
        fill="#ca8751" stroke="#432e2e" strokeWidth="2.8"/>
      <path d="M49 67c3-17 16-30 35-34 9-2 20-2 27 0-25-1-50 9-62 34Z" fill="#e5a669"/>
      <path d="M73 36q-4 7-3 18 4-13 12-21Zm18-5q-4 6-1 18 2-10 8-18Zm18 1q-2 7 2 14 1-7 5-12Z" fill="#946042"/>
      <path d="M60 87c-2-12 2-25 14-32 13-8 30-7 42 3-16-6-28-3-34 3-10 8-8 20 1 27Z" fill="#b3744d"/>
      <path d="M143 52c2 13 3 21-5 28-12 10-28 11-48 10 26 10 71 12 85-1 9-12-2-23-15-29Z" fill="#a76342"/>
    </g>
    {/* The tail curls back across the flank while the muzzle rests on the paws. */}
    <path d="M46 70c-5 8-4 19 5 26 12 9 38 12 62 6 12-3 24-8 34-8
      4 0 6-2 6-4-1-7-14-8-26-5-19 6-44 11-58 5-7-2-12-7-14-13"
      fill="#cd8752" stroke="#50332f" strokeWidth="2.5"/>
    <path d="M62 94q5-1 7-4l6 2q-2 5-7 8Zm20 2q5-1 7-4h7q-1 4-7 9Zm23-4 7-2q-.4 6-5 11l-6 1q5-5 4-10Z" fill="#985e40"/>
    <path d="M129 86q12-4 20-1 6 2 3 6-2 2-7 2l-15 2q4-4-1-9Z" fill="#edd0a0"/>
    <path d="M155 84q12-5 23 2 5 3 5 7-2 6-18 7-13 1-17-3-5-6 7-13Z"
      fill="#f0d2a6" stroke="#614337" strokeWidth="2"/>
    <path d="M170 92q4-1 6 2m-13 0q4-1 5 3" fill="none" stroke="#b88c68" strokeWidth="1.5"/>
    <g transform="rotate(10 165 73)">
      <path d="M137 76c-5-4-7-9-6-16l-5-18q0-4 4-3l18 9q10-5 23-3l15-12
        q4-2 4 3l1 22q6 6 5 14l4 1-6 6 1 4-7-1c-7 10-18 14-29 12-10-2-17-6-22-13l-7-1Z"
        fill="#db995f" stroke="#49312e" strokeWidth="2.6"/>
      <path d="m132 45 11 6-8 6Zm46 2 8-9 .2 14Z" fill="#b96e61"/>
      <path d="m150 48 4 11 2-13Zm9-2 4 9 3-10Zm12 2 2 8 5-9Z" fill="#9f6242"/>
      <path d="m134 65 10 3-11 1Zm54-3-9 6 13-3Z" fill="#a56a49"/>
      <path d="M144 77q5-7 12-5l9 5q7-6 16-4l7 4q-7 13-23 14-14-1-21-14Z" fill="#f3d8ae"/>
      <path d="M143 67q4 6 11 3m17-3q6 4 12-3" fill="none" stroke="#462f30" strokeWidth="2.4"/>
      <path d="M158 77q4-2 8-1 1 2-4 5-4-1-4-4Z" fill="#815350"/>
      <path d="m148 78-12-1m12 5-11 2m42-8 13-4m-12 8 14-1" fill="none" stroke="#865f4d" strokeWidth="1.3"/>
    </g>
  </svg>
}
