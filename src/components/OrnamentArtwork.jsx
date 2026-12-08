import { memo, useId } from 'react';

const roundGlass = 'M80 50C114 50 139 73 139 106c0 33-25 58-59 58s-59-25-59-58c0-33 25-56 59-56Z';
const glazes = [
  { body: '#a0444a', light: '#c2796d', shade: '#703744', edge: '#63353c', ink: '#fff7e9' },
  { body: '#3d6283', light: '#7991a3', shade: '#30465d', edge: '#2c414e', ink: '#fff7e9' },
  { body: '#efe8dd', light: '#faf4e7', shade: '#bcafa0', edge: '#857d72', ink: '#333b3c' },
];

// A task keeps the same enamel colour on the branch, in flight, and after a move.
function glazeForTask(id) {
  let hash = 5381;
  for (const c of id) hash = (Math.imul(hash, 33) + c.codePointAt(0)) >>> 0;
  return glazes[hash % glazes.length];
}

export default memo(function OrnamentArtwork({ task }) {
  const paint = glazeForTask(task.id);
  const uid = useId();
  const byFire = task.status === 'todo';

  return <>
    <svg className="ornament-glass" viewBox="0 0 160 176" fill="none" aria-hidden="true" focusable="false"
      strokeLinecap="round" strokeLinejoin="round">
      <defs>
        <clipPath id={uid + '-body'}><path d={roundGlass}/></clipPath>
        <linearGradient id={uid + '-wash'} x1="0%" y1="20%" x2="74%" y2="80%">
          <stop stopColor={paint.light} stopOpacity=".36"/>
          <stop offset=".83" stopColor={paint.light} stopOpacity="0"/>
        </linearGradient>
      </defs>

      <path d="M89 1c-4 12-14 19-11 32q1 3 3 3" stroke="#674f38" strokeWidth="2.8"/>
      <path d="M89 1c-4 12-14 19-11 32" stroke={byFire ? '#e0b97c' : '#c3b499'} strokeWidth="1.4"/>
      <path className="ornament-ball" d={roundGlass} fill={paint.body} stroke={paint.edge} strokeWidth="1.9"/>
      <g clipPath={`url(#${uid}-body)`} style={{ pointerEvents: 'none' }}>
        {/* The moon catches the outside shoulder. The fire picks up the opposite edge indoors. */}
        <g transform={byFire ? undefined : 'translate(160 0) scale(-1 1)'}>
          <path d={roundGlass} fill={`url(#${uid}-wash)`}/>
          <path d="M116 54c12 10 18 26 17 44-1 25-13 44-32 53-13 7-31 9-47 6-13-2-23-9-31-16l13 22 42 12 46-8 23-35-1-58Z"
            fill={paint.shade}/>
          <path d="M100 156c13-4 24-12 31-24-4 13-14 23-27 27-7 2-13 3-18 3q8-2 14-6Z"
            fill={paint.body} opacity=".63"/>
          <path d="M27 93c4-20 16-31 34-37-16 8-25 19-29 30q-2 5-5 7Z" fill={paint.light}/>
        </g>
        <path d="M65 52q14-5 30 0l1 4-6-1-5 3-6-2-4 1-6-3-3 1Z" fill={paint.shade} opacity=".72"/>
      </g>
      <g>
        <path d="M76 39c-4-8-2-13 3-13 7-1 9 7 4 13" stroke="#79583e" strokeWidth="3.3"/>
        <path d="M76 36c-2-5-1-9 3-9q4-1 6 3" stroke="#d9bb86" strokeWidth="1.3"/>
        <path d="M68 38q11-4 24-1l2 16-4-2-5 3-5-2-5 2-5-3-4 2Z" fill="#bf985d" stroke="#775739" strokeWidth="1.3"/>
        <path d="M87 38h5l2 15-4-2-5 3 1-10Z" fill="#9a7249"/>
        <path d="M68 38q11-3 24-1l.3 3q-12-2-24 .8Z" fill="#e2c48d"/>
        <path d="M72 45l-.7 4.5m6-6.2-.3 6.6m6.1-6.5.3 6.2m5.4-5.7.5 3.9" stroke="#8c6946" strokeWidth="1.2"/>
      </g>
    </svg>
    <span className="ornament-caption" style={{ color: paint.ink }}>
      <span className="ornament-rest-title">{task.title}</span>
    </span>
  </>;
});
