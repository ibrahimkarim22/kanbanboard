import { useId } from 'react'

// In the forest painting the viaduct passes behind a pine on the left
// and a pair of birches on the right. Trace the gaps in artwork coordinates.
const bridgeOpenings = `
  M68 692H805Q807 722 811 750H49Q50 726 68 692Z
  M830 692H850Q839 716 853 750H836Z
  M878 692H887V750H880Z
`
const paintingToGlass = `translate(16 14) scale(${258 / 887} ${518 / 1774})`
const trackY = 14 + 750 * 518 / 1774

function NightTrain() {
  const headbeam = useId()
  return <g className="window-night-train" transform="translate(292 0)" strokeLinejoin="round" strokeLinecap="round">
    <defs>
      <linearGradient id={headbeam} x1="1" x2="0" y1="0" y2="0">
        <stop stopColor="#f5cb89" stopOpacity=".36"/>
        <stop offset=".42" stopColor="#dbab72" stopOpacity=".15"/>
        <stop offset="1" stopColor="#ffc276" stopOpacity="0"/>
      </linearGradient>
    </defs>
    <path d="M2.2-6.2-10-7.1v4.8L2.2-4.6Z" fill={`url(#${headbeam})`}/>
    <path d="M2-2h75" stroke="#182837" strokeWidth="1.4"/>
    <path d="M2-3v-2h1q0-3.8 3-3.8h11v-3.1l8-.1v9Z" fill="#263c48" stroke="#142632"/>
    <path d="M5-8.7v-2.7l-1.2-2h5.4l-1.4 2v2.7Zm6.3.2q.4-4 3-1.9l.7 1.9Z" fill="#172b37"/>
    <path d="M16.4-12.3q5.1-2 10.2-.2" fill="none" stroke="#172935" strokeWidth="1.7"/>
    <rect x="19.4" y="-10.6" width="3.1" height="3.2" rx=".4" fill="#d4ac79"/>
    <path d="M4.8-7.4h10" fill="none" stroke="#52717b"/>
    <circle cx="2.2" cy="-5.4" r="1.2" fill="#ebd5a7"/>
    <path d="M27.5-6.9q2.6-2.3 4-1.4 2.2-2.1 4.4.6l2.3.1-.4 4.6h-10Z" fill="#40353c" stroke="#182b36"/>
    <path d="M5-1.6h14m10 0h6" stroke="#132630" strokeWidth="2.8"/>
    {[40, 60].map(x => <g key={x} transform={`translate(${x} 0)`}>
      <path d="M0-3v-5.6q0-1.6 2-1.6h13.4q2.2 0 2.2 1.6V-3Z" fill="#775152" stroke="#1a2b37"/>
      <path d="M-.4-8.9q.3-2.1 3.2-2.1h11.4q3.1 0 4 2.1Z" fill="#43525c"/>
      <path d="M2.2-8.1h2.8v2.6H2.2Zm5.2 0h2.8v2.6H7.4Zm5.2 0h2.8v2.6h-2.8Z" fill="#d8b483"/>
      <path d="M2-1.5h2.8m8.1 0h2.8" stroke="#142833" strokeWidth="2.7"/>
    </g>)}
  </g>
}

export default function WindowTrain() {
  const clip = useId()
  return <>
    <defs><clipPath id={clip}><path d={bridgeOpenings} transform={paintingToGlass}/></clipPath></defs>
    <g clipPath={`url(#${clip})`}>
      <g transform={`translate(0 ${trackY})`}><NightTrain/></g>
    </g>
  </>
}
