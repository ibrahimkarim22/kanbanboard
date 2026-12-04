function WrappedGift({ x, y, width, height, paper, ribbon, tilt = 0, knot = .40, folded = false, onFloor = true }) {
  const tie = width * knot
  const band = Math.max(6, width * .105)
  const bowScale = Math.min(1.36, width / 61)
  return <g className="wrapped-gift" transform={`translate(${x} ${y})`}>
    {onFloor && <ellipse cx={width / 2} cy="1" rx={width * .51} ry="3.4" fill="#4b302c" opacity=".2"/>}
    <g transform={`rotate(${tilt} ${width / 2} 0)`} strokeLinejoin="round">
      <g fill={paper} stroke="#533b44" strokeOpacity=".75" strokeWidth="1.6">
        <path d={`M2 ${-height + 3} H${width - 1} L${width - 3} -2 Q${width - 3} 0 ${width - 6} 0 L6 1 Q3 1 3 -2Z`}/>
        <path d={`M0 ${-height} L${width} ${-height - 2} l1 8 L0 ${-height + 9}Z`}/>
      </g>
      <path d={`M${tie - band / 2} ${-height - 1} h${band} l-1 ${height + 1} h${-band}Z`} fill={ribbon}/>
      <g transform={`translate(${tie} ${-height - 1}) scale(${bowScale})`} fill={ribbon}>
        {folded
          ? <path d="M0-1C-5-5-13-11-18-10q-3 4-1 13C-12 3-6 1 0-1Zm1 0C5-5 12-12 17-11q3 3 2 13C11 4 5 1 1-1Z"/>
          : <path d="M1-1C-7-5-19-3-18-12c1-9 13-5 19 11Zm0 0c-1-9 3-21 10-19 7 2 5 11-10 19Z"
              stroke={ribbon} strokeWidth="3.8" fill="none"/>}
        <path d="M0-2q-5 8-14 10l1-4-4-1Q-8 2-2-3Zm1-1q6 5 13 5l-3 3 2 3Q6 6 0-1Z"/>
        <rect x="-3.7" y="-3.8" width="7.4" height="6.7" rx="2.5"/>
      </g>
    </g>
  </g>
}

function GiftCluster({ children }) {
  return <svg className="gift-cluster" viewBox="0 0 220 138" aria-hidden="true" focusable="false">
    {children}
  </svg>
}

export default function TreePresents({ onNewTask, disabled }) {
  return <div className="gift-pile">
    <GiftCluster>
      <WrappedGift x={128} y={97} width={78} height={55} tilt={3} paper="#a94c68" ribbon="#ffd391" folded/>
      <WrappedGift x={57} y={100} width={63} height={69} tilt={-3} paper="#8e89cc" ribbon="#ffd0bd"/>
      <WrappedGift x={8} y={115} width={89} height={34} tilt={-3} paper="#e9ad50" ribbon="#2c796a" folded/>
      <WrappedGift x={86} y={132} width={80} height={45} tilt={2} paper="#57a993" ribbon="#f9db93"/>
      <WrappedGift x={166} y={124} width={48} height={30} tilt={-4} paper="#f2d5a8" ribbon="#af4e58"/>
    </GiftCluster>
    <button type="button" className="tree-gift-add" onClick={onNewTask} disabled={disabled} aria-label="Add task">
      <span className="main-parcel">
        <svg viewBox="0 0 200 106" aria-hidden="true" focusable="false">
          <WrappedGift x={9} y={98} width={182} height={61} knot={.23} tilt={-2}
            paper="#f26c69" ribbon="#ffd16a"/>
        </svg>
        <span className="gift-label"><b aria-hidden="true">+</b> Add task</span>
      </span>
    </button>
    <GiftCluster>
      <WrappedGift x={12} y={105} width={52} height={69} tilt={3} paper="#4a8c83" ribbon="#ffcb83"/>
      <WrappedGift x={92} y={95} width={89} height={44} paper="#e7b954" ribbon="#9c4561" knot={.27} folded/>
      <WrappedGift x={134} y={49} width={42} height={27} tilt={-2} paper="#da817e" ribbon="#fae3b0" onFloor={false}/>
      <WrappedGift x={47} y={130} width={92} height={39} tilt={-2} paper="#7198c3" ribbon="#f7d094"/>
      <WrappedGift x={149} y={126} width={60} height={45} tilt={4} paper="#ac88b8" ribbon="#ffcad0" folded/>
    </GiftCluster>
  </div>
}
