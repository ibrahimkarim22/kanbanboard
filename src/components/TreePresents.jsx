function RibbonBow({ folded }) {
  return <g stroke="var(--ribbon-ink)" strokeWidth="1" strokeLinejoin="round">
    {/* Two cut tails tuck under the knot and curl over the front of the lid. */}
    <path fill="var(--ribbon-shadow)" d="M0-3C-4 1-9 8-16 8l2-4-5-1C-12 3-9-2-3-4Zm2 0c5 6 9 3 15 7l-5 1 1 4C6 7 3 6 0 0Z"/>
    {folded ? <>
      <path fill="var(--ribbon)" d="M0-2C-7-5-13-13-19-10q-3 2-2 11 10 3 21-2Zm1 0c5-6 10-11 16-10 4 1 3 9 2 13-8 1-13-1-18-3Z"/>
      <path fill="var(--ribbon-shadow)" stroke="none" d="M-19-5q9 1 16 5-11 2-17 0Zm36-1Q8-4 3-1l15 2Z"/>
      <path fill="none" stroke="var(--ribbon-light)" d="M-17-9q5 0 10 5m13-1q6-6 10-6"/>
    </> : <>
      <path fill="var(--ribbon)" d="M1-1C-8 1-21-2-23-11c-2-7 5-10 11-7C-5-15-1-7 1-1Zm0 0c-2-9 1-22 9-24 6-2 10 4 8 10C16-8 8-3 1-1Z"/>
      <path fill="var(--ribbon-shadow)" d="M-18-12c3-3 10 2 15 8-7-1-12-3-15-8ZM4-5c1-6 4-14 8-14 5 2-2 10-8 14Z"/>
      <path fill="none" stroke="var(--ribbon-light)" strokeWidth="1.5" d="M-20-13c0-4 5-5 9-2m17-4q4-6 8-3"/>
    </>}
    <path fill="var(--ribbon)" d="M-4-5q3-3 7-1l2 5q-2 4-7 3l-3-3Z"/>
    <path fill="none" stroke="var(--ribbon-light)" d="M-2-5q2-1 4 0"/>
  </g>
}

function WrappedGift({ x, y, width, height, paper, ribbon, tilt = 0, knot = .40, folded = false, onFloor = true }) {
  const depth = Math.min(15, width * .14)
  const rise = Math.min(10, height * .18)
  const face = width - depth
  const frontHeight = height - rise
  const lid = Math.min(7, height * .13)
  const tie = face * knot
  const halfBand = Math.max(3, face * .06)
  const bowScale = Math.min(1.36, width / 61)
  return <g className="wrapped-gift" transform={`translate(${x} ${y})`} style={{ '--paper': paper, '--ribbon': ribbon }}>
    {onFloor && <ellipse cx={width * .5} cy="0" rx={width * .5} ry="3.4" fill="#3e2830" opacity=".26"/>}
    <g transform={`rotate(${tilt} ${width / 2} 0) translate(0 ${-frontHeight})`} strokeLinejoin="round" strokeLinecap="round">
      <path fill={paper} stroke="var(--paper-ink)" strokeWidth="2"
        d={`M1 0 ${depth} ${-rise} H${width} v${frontHeight} l${-depth} ${rise} H3 Q1 ${frontHeight} 1 ${frontHeight - 2}Z`}/>
      <path fill="var(--paper-shadow)" stroke="var(--paper-ink)" strokeWidth="1.3"
        d={`M${face} 0 l${depth} ${-rise} v${frontHeight} l${-depth} ${rise}Z`}/>
      {folded
        ? <path fill="none" stroke="var(--paper-ink)" opacity=".65" d={`M${face + 1} 1 l${depth * .65} ${height * .36} ${depth * .3} ${-height * .47} m${-depth * .3} ${height * .47} v${height * .4}`}/>
        : <path fill="var(--paper-shadow)" d={`M2 ${lid} H${face} v3 Q${face * .56} ${lid + 7} 2 ${lid + 3}Z`}/>}
      <path fill="var(--paper-light)" stroke="var(--paper-ink)" strokeWidth="1.5"
        d={`M0 0 ${depth} ${-rise} H${width} L${face} 0Z`}/>
      {!folded && <path fill={paper} stroke="var(--paper-ink)" strokeWidth="1.4"
        d={`M0 0 H${face} l${depth} ${-rise} v${lid} l${-depth} ${rise} H0Z`}/>}
      <path fill={ribbon} stroke="var(--ribbon-ink)" strokeWidth="1"
        d={`M${tie - halfBand + depth} ${-rise} h${2 * halfBand} l${-depth} ${rise} v${frontHeight} h${-2 * halfBand} V0Z`}/>
      <path fill="var(--ribbon-light)" d={`M${tie - halfBand + 1} 0 l${depth} ${-rise} h${halfBand * .55} l${-depth} ${rise}Z`}/>
      <path fill="var(--ribbon-shadow)" d={`M${tie - halfBand + .5} ${frontHeight - 3} q${halfBand} 1.5 ${2 * halfBand - 1} -1 v3.5 h${1 - 2 * halfBand}Z`}/>
      <path fill="none" stroke="var(--paper-light)" strokeWidth="1.5" d={`M4 ${lid + 5} v${height * .22}`}/>
      <g transform={`translate(${tie + depth * .35} ${-rise * .35}) scale(${bowScale})`}>
        <RibbonBow folded={folded}/>
      </g>
    </g>
  </g>
}

function GiftCluster({ children, placement, viewBox = '0 0 220 138' }) {
  return <svg className="gift-cluster" data-placement={placement} viewBox={viewBox} aria-hidden="true" focusable="false">
    {children}
  </svg>
}

export default function TreePresents({ onNewTask, disabled }) {
  return <div className="gift-pile">
    <GiftCluster placement="left">
      <WrappedGift x={128} y={97} width={78} height={55} tilt={3} paper="#a94c68" ribbon="#ffd391" folded/>
      <WrappedGift x={57} y={100} width={63} height={69} tilt={-3} paper="#8e89cc" ribbon="#ffd0bd"/>
      <WrappedGift x={8} y={115} width={89} height={34} tilt={-3} paper="#e9ad50" ribbon="#2c796a" folded/>
      <WrappedGift x={86} y={132} width={80} height={45} tilt={2} paper="#57a993" ribbon="#f9db93"/>
      <WrappedGift x={166} y={124} width={48} height={30} tilt={-4} paper="#f2d5a8" ribbon="#af4e58"/>
    </GiftCluster>
    <GiftCluster placement="center" viewBox="0 0 306 112">
      <WrappedGift x={4} y={85} width={63} height={54} tilt={2} paper="#ae4857" ribbon="#f2c987" folded/>
      <WrappedGift x={233} y={87} width={66} height={54} tilt={3} paper="#658db3" ribbon="#f2d6a3"/>
      <WrappedGift x={155} y={96} width={96} height={40} tilt={-2} knot={.65} paper="#946286" ribbon="#f3c1b3" folded/>
      <WrappedGift x={32} y={99} width={103} height={31} tilt={-3} knot={.27} paper="#e8c795" ribbon="#498c80"/>
      <WrappedGift x={147} y={102} width={50} height={29} tilt={3} paper="#487965" ribbon="#eca16a" folded/>
      <WrappedGift x={101} y={106} width={60} height={27} tilt={-4} paper="#e5a956" ribbon="#a84b5e" folded/>
    </GiftCluster>
    <button type="button" className="tree-gift-add" onClick={onNewTask} disabled={disabled} aria-label="Add task"
      onTouchEnd={event => {
        // Mobile browsers can redirect a tap on a neighboring parcel to this
        // button. Check the original finger position before the synthetic click.
        const touch = event.changedTouches[0]
        if (touch && !event.currentTarget.contains(document.elementFromPoint(touch.clientX, touch.clientY))) {
          event.preventDefault()
        }
      }}>
      <span className="main-parcel">
        <svg viewBox="0 0 200 106" aria-hidden="true" focusable="false">
          <WrappedGift x={9} y={98} width={182} height={61} knot={.23} tilt={-2}
            paper="#f26c69" ribbon="#ffd16a"/>
        </svg>
        <span className="gift-label"><b aria-hidden="true">+</b> Add task</span>
      </span>
    </button>
    <GiftCluster placement="right">
      <WrappedGift x={12} y={105} width={52} height={69} tilt={3} paper="#4a8c83" ribbon="#ffcb83"/>
      <WrappedGift x={82} y={95} width={89} height={44} paper="#e7b954" ribbon="#9c4561" knot={.27} folded/>
      <WrappedGift x={124} y={49} width={42} height={27} tilt={-2} paper="#da817e" ribbon="#fae3b0" onFloor={false}/>
      <WrappedGift x={47} y={130} width={92} height={39} tilt={-2} paper="#7198c3" ribbon="#f7d094"/>
      <WrappedGift x={131} y={126} width={60} height={45} tilt={4} paper="#ac88b8" ribbon="#ffcad0" folded/>
    </GiftCluster>
  </div>
}
