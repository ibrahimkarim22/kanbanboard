export default function RoomTrestle({ x, endX, railY, groundY, scale }) {
  const width = (endX - x) / scale
  const floor = (groundY - railY) / scale
  const beamTop = 3
  const beamBottom = Math.min(9, floor * .39)
  const bays = Math.max(2, Math.min(5, Math.round(width / 74)))
  const inset = Math.min(10, width / 12)
  const pitch = (width - 2 * inset) / bays
  const brace = Math.min(15, pitch * .26, (floor - beamBottom) * .85)

  return <g className="room-trestle" aria-hidden="true" pointerEvents="none"
    transform={`translate(${x} ${railY}) scale(${scale})`} strokeLinejoin="round">
    {Array.from({ length: bays + 1 }, (_, i) =>
      <g key={i} transform={`translate(${inset + pitch * i} 0)`}>
        <ellipse cx="2" cy={floor} rx="10" ry="1.8" fill="#3c2326" opacity=".32"/>
        <path d={`M${i ? -brace : -4} ${beamBottom - 1} H${i < bays ? brace : 4}
          Q6 ${beamBottom + 2} 3 ${beamBottom + brace * .72} H-3
          Q-6 ${beamBottom + 2} ${i ? -brace : -4} ${beamBottom - 1}Z`}
          fill="#b88352" stroke="#64453b" strokeWidth="1"/>
        <path d={`M-3.5 ${beamBottom} H3.5 L6 ${floor - 1} Q0 ${floor + 1} -6 ${floor - 1}Z`}
          fill="#a84f43" stroke="#573936" strokeWidth="1.2"/>
        <path d={`M2 ${beamBottom + 1} H3.4 L5.1 ${floor - 2} H2.8Z`} fill="#813e3a"/>
      </g>
    )}
    <path d={`M0 ${beamTop} H${width} L${width - 2} ${beamBottom} H2Z`}
      fill="#c28c56" stroke="#63443b" strokeWidth="1.4"/>
    <path d={`M2 ${beamTop + 1} H${width - 2}`} stroke="#efc68a" strokeWidth="1.2"/>
    {Array.from({ length: bays + 1 }, (_, i) =>
      <circle key={i} cx={inset + pitch * i} cy={(beamTop + beamBottom) / 2} r="1" fill="#68473c"/>
    )}
  </g>
}
