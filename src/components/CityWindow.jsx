export default function CityWindow() {
  return <div className="city-window-cat">
    <div className="city-cat-flank"/>
    <svg className="city-cat-eyes" viewBox="0 0 300 113" focusable="false">
      {/* Each local x-axis follows the resting lid in the painted face. */}
      <g transform="translate(32.6 75.2) rotate(11)">
        <g className="city-cat-lid">
          <path d="M0 0Q6-7 13-5.8q6 .6 9 6.5C14-2 8 4 0 0Z" fill="#b49a68" stroke="#181417" strokeWidth="1.3"/>
          <path d="M8.4-5.2q2.8-.9 5.3-.2.4 4-1.9 6-2.9-.6-3.4-5.8Z" fill="#302824"/>
        </g>
      </g>
      <g transform="translate(71.7 76.8) rotate(-34)">
        <g className="city-cat-lid">
          <path d="M0 0Q3-5.9 10-6.1q6.5-.4 12.5 5.3C15 3 7-3 0 0Z" fill="#b49a68" stroke="#181417" strokeWidth="1.3"/>
          <path d="M8.8-5.4q2.9-.6 5.2.2-1.1 4.4-4.2 5.1-1.9-2-1-5.3Z" fill="#302824"/>
        </g>
      </g>
    </svg>
  </div>
}
