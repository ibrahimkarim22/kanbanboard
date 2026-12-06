// Traced in the local coordinates of the painted portrait facade.
const marqueeLetters = `M10.3 147.4V133.3H20.2V135.5H13V139.7H19.4V142.2H13V147.4Z
  M35.8 140.1C35.8 144.3 32.9 147.6 28.7 147.6S21.6 144.3 21.6 140.1S24.6 133.1 28.7 133.1S35.8 136 35.8 140.1Z
  M33 140.1C33 137.4 31.2 135.6 28.7 135.6S24.4 137.4 24.4 140.1S26.1 145 28.7 145S33 143 33 140.1Z
  M35.9 133.3H39.1L41.7 137.6L44.4 133.3H47.4L43.1 140.1L47.6 147.4H44.3L41.5 142.7L38.5 147.4H35.3L39.8 140.1Z`

export default function FoxTheatreLights() {
  return <svg className="fox-sign-lights" viewBox="0 0 58 160" preserveAspectRatio="none" focusable="false">
    <defs>
      <path id="fox-marquee-letters" d={marqueeLetters} fillRule="evenodd"/>
      <filter id="fox-marquee-glow" x="-35%" y="-80%" width="170%" height="260%">
        <feGaussianBlur stdDeviation="2.3"/>
      </filter>
    </defs>
    <g strokeLinejoin="round">
      <use href="#fox-marquee-letters" fill="#ee2636" stroke="#fa2334" strokeWidth="2.2" opacity=".82" filter="url(#fox-marquee-glow)"/>
      <use href="#fox-marquee-letters" fill="#9d1925" stroke="#ff6057" strokeWidth=".85"/>
    </g>
  </svg>
}
