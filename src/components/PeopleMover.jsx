// Each car is drawn in profile, with a little of the silver cab visible at the front.
function MoverCar({ lead = false }) {
  return <g strokeLinejoin="round" strokeLinecap="round">
    <path d="M7-6h56l-2.2 3.2H10Z" fill="#333943"/>
    {[15, 54].map(x => <g key={x} transform={`translate(${x} 0)`}>
      <path d="M-4.8-4.1h9.6l-.7 2.9h-8.2Z" fill="#252831"/>
      <circle cx="-2.4" cy="-1.8" r="1.8" fill="#1e2128"/><circle cx="2.4" cy="-1.8" r="1.8" fill="#1e2128"/>
    </g>)}
    <path d="M5-23.1 60.4-23.1Q63-23.1 64-20.4l.3 13.9q0 2.3-2.8 2.6H5Z"
      fill="#a4a6ab" stroke="#343b42" strokeWidth="1"/>
    <path d="m5-23.1 2-2h50.8l3.6 1.8Z" fill="#898e96" stroke="#505961" strokeWidth=".6"/>
    <path d="M5.5-21.9h56" stroke="#bebfc1" strokeWidth=".9"/>
    <path d="M5.5-7.2h58.3v2.3H5.5Z" fill="#757b84"/>
    <path d="M5.5-7.5h57.6" stroke="#aeb1b6" strokeWidth=".65"/>
    {/* Recessed paired doors break up the dark ribbon of passenger windows. */}
    {[15.7, 44.9].map(x => <g key={x} transform={`translate(${x} 0)`}>
      <rect x="0" y="-20.2" width="9.4" height="14.6" rx=".7" fill="#95999f" stroke="#70747d" strokeWidth=".6"/>
      <path d="M4.7-19.9v14" stroke="#656f75" strokeWidth=".65"/>
      <path d="M1.1-18.9h2.7v6.6H1.1Zm4.4 0h2.8v6.6H5.5Z" fill="#404b51"/>
    </g>)}
    <g stroke="#4e575b" strokeWidth=".65">
      <rect x="6.3" y="-19.8" width="7.5" height="8.1" rx="1" fill="#37444d"/>
      <rect x="26.7" y="-19.8" width="7.3" height="8.1" rx="1" fill="#928a7d"/>
      <rect x="35.1" y="-19.8" width="7.8" height="8.1" rx="1" fill="#404d55"/>
      <rect x="55.9" y="-19.8" width="6.3" height="8.1" rx="1" fill="#827d75"/>
    </g>
    <path d="M27.7-18.7h5m3.5 0h5.3m15.5 0h4" stroke="#b9ad95" strokeWidth="1.25"/>
    <path d="m8.8-10.1 3.2 0" stroke="#40556c" strokeWidth="1.25"/>
    {lead && <g>
      <path d="M5.5-23.4 2-21.5Q.2-20-.4-16l-1 9.1q-.1 1.4 1.6 2.1l4.9 1.2 2.3-1.1.1-15q0-2.5-2-3.7Z"
        fill="#afb0b3" stroke="#3a3f45" strokeWidth=".9"/>
      <path d="M1.1-18.4 5.4-20l.2 7.6-5.3 1.1Z" fill="#263744"/>
      <path d="m1.8-17.5 2.6-1-2.8 4.4Z" fill="#73838a"/>
      <path d="m-.7-7.5 6.4-1.3-.1 3.7-6.2-.6Z" fill="#888d95"/>
      <path d="m.1-8.4 1.3-.2m2.4-.5 1.3-.3" stroke="#cdc2a8" strokeWidth="1.2"/>
    </g>}
  </g>
}

export default function PeopleMover({ rightEdge }) {
  const pierX = 16 + (rightEdge - 16) * .47
  return <g className="people-mover-crossing" transform="translate(0 404)">
    <g transform={`translate(${pierX} 9)`}>
      <path d="M-17-2H17l-2.5 6.5-6 2.7L7.8 254H-7.8L-8 7l-6.4-2.4Z" fill="#68635e" stroke="#37363b" strokeWidth="1"/>
      <path d="M7.5 7 14.5 4.5 17-2h-5l-2.8 5.7-5.1 2.6L3.5 254h4.3Z" fill="#4a494c"/>
      <path d="m-6.8 8 .5 246" fill="none" stroke="#898077" strokeWidth=".9"/>
    </g>
    <path d="M6-1.1h278v3H6Z" fill="#403f43"/>
    <g className="people-mover" transform={`translate(${Math.max(16, rightEdge - 135)} 0)`}
      style={{ '--mover-entry': (rightEdge + 8) + 'px' }}>
      <path d="M62.8-18.9h7.4v11h-7.4Z" fill="#42464a"/>
      <path d="M65-18.3v9.6m2-9.6v9.6" stroke="#767472" strokeWidth=".8"/>
      <path d="M61-6.8h9.2" stroke="#47474a" strokeWidth="2"/>
      <MoverCar lead/>
      <g transform="translate(64 0)"><MoverCar/></g>
    </g>
    <path d="M6 .4h278v8.4l-2 2.6H7.5Z" fill="#797578" stroke="#484549" strokeWidth=".8"/>
    <path d="M6.5 .2h277" stroke="#a09a95" strokeWidth="1.4"/>
    <path d="M7 8.3h276.5l-1.5 3H7.5Z" fill="#545052"/>
    <path d="m44 1.5 1.2 6.1m57-6.1 1.2 6.1m57-6.1 1.2 6.1m57-6.1 1.2 6.1"
      fill="none" stroke="#675f5c" strokeWidth=".7"/>
  </g>
}
