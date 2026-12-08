import { useId } from 'react'

function RibbonBow({ folded }) {
  return <g stroke="var(--ribbon-ink)" strokeWidth="1" strokeLinejoin="round">
    {/* Two cut tails tuck under the knot and curl over the front of the lid. */}
    <path fill="var(--ribbon-shadow)" d="M0-3C-4 1-9 8-16 8l2-4-5-1C-12 3-9-2-3-4Zm2 0c5 6 9 3 15 7l-5 1 1 4C6 7 3 6 0 0Z"/>
    {folded ? <>
      <path fill="var(--ribbon)" d="M0-2C-7-5-13-13-19-10q-3 2-2 11 10 3 21-2Zm1 0c5-6 10-11 16-10 4 1 3 9 2 13-8 1-13-1-18-3Z"/>
      <path fill="var(--ribbon-shadow)" stroke="none" d="M-19-5q9 1 16 5-11 2-17 0Zm36-1Q8-4 3-1l15 2Z"/>
      <path fill="none" stroke="var(--ribbon-light)" d="M-17-9q5 0 10 5m13-1q6-6 10-6"/>
    </> : <>
      <path fill="var(--ribbon)" d="M1-1c-5 1-16 2-22-2-4-2-6-7-4-10 3-4 8-3 13 0C-6-10-3-5 1-1Zm0 0c3-11 8-18 16-19 5-1 8 2 7 7C22-6 11-3 1-1Z"/>
      <path fill="var(--ribbon-shadow)" d="M-21-9c5-2 12 3 17 7-9 0-15-1-18-4Zm26 5c4-7 10-12 15-11 1 5-8 9-15 11Z"/>
      <path fill="none" stroke="var(--ribbon-light)" strokeWidth="1.4" d="M-22-12q5-3 11 2m20-2q5-7 10-6"/>
    </>}
    <path fill="var(--ribbon)" d="M-4-5q3-3 7-1l2 5q-2 4-7 3l-3-3Z"/>
    <path fill="none" stroke="var(--ribbon-light)" d="M-2-5q2-1 4 0"/>
  </g>
}

function TwineKnot() {
  return <g stroke="#715139" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
    <path fill="#ede0bc" d="m1 0 6 5 11 4-2 8-12-5-4-6Z"/>
    <path fill="none" stroke="#b98c61" d="m5 10 7 3"/>
    <path fill="none" d="M1-1c-6 1-15-1-13-5s11-1 13 5c3-9 9-12 11-9 3 4-4 8-11 9Zm0 0q-1 8-8 11m8-11 4 6"/>
  </g>
}

function ParcelLabel({ x, y, width, height }) {
  return <g transform={`translate(${x} ${y})`}>
    <path d={`M6 1 Q${width * .45} 2 ${width - 1} 0 l1 ${height - 2} Q${width * .55} ${height + 1} 6 ${height} L0 ${height * .55}Z`}
      fill="#f4daad" stroke="#86563e" strokeWidth="1.1"/>
    <path fill="none" stroke="#fff0ca" d={`M9 3q${width * .4} 1 ${width - 12} -1`}/>
    <path fill="none" stroke="#e2bf88" strokeWidth="1.3" d={`M6.5 ${height * .54}Q-9 ${height * .57} -12 -10`}/>
  </g>
}

function WrappedGift({ x, y, width, height, paper, ribbon, tilt = 0, knot = .40, folded = false,
  round = false, twine = false, label = false, onFloor = true }) {
  const paperPaint = useId()
  const depth = Math.min(15, width * .14)
  const rise = Math.min(10, height * .18)
  const face = width - depth
  const frontHeight = height - rise
  const lid = Math.min(7, height * .13)
  const tie = face * knot
  const halfBand = twine ? 1.2 : Math.max(3, face * .065)
  const bowScale = Math.min(1.2, width / 65)
  const rim = frontHeight - rise * .45
  const bottom = round ? frontHeight + rise * .24 : frontHeight
  return <g className="wrapped-gift" transform={`translate(${x} ${y})`} style={{ '--paper': paper, '--ribbon': ribbon }}>
    <defs>
      <linearGradient id={paperPaint} x1="0" y1="0" x2="1" y2=".72">
        <stop stopColor="var(--paper-light)"/>
        <stop offset=".32" stopColor={paper}/>
        <stop offset=".73" stopColor={paper}/>
        <stop offset="1" stopColor="var(--paper-shadow)"/>
      </linearGradient>
    </defs>
    {onFloor && <ellipse cx={width * .54} cy="0" rx={width * .52} ry="3.4" fill="#38262b" opacity=".37"/>}
    <g transform={`rotate(${tilt} ${width / 2} 0) translate(0 ${-frontHeight})`} strokeLinejoin="round" strokeLinecap="round">
      {round ? <>
        <path fill={`url(#${paperPaint})`} stroke="var(--paper-ink)" strokeWidth="1.9"
          d={`M1 0 H${width - 1} v${rim} C${width} ${frontHeight + rise * .6} 0 ${frontHeight + rise * .6} 1 ${rim}Z`}/>
        <path fill="var(--paper-shadow)" d={`M2 ${lid * .5}q${width * .5} ${rise * 1.15} ${width - 4} 0v3q${-width * .5} ${rise * 1.4} ${4 - width} 0Z`}/>
        <ellipse cx={width / 2} cy="0" rx={width / 2} ry={rise * .8} fill="var(--paper-light)" stroke="var(--paper-ink)" strokeWidth="1.6"/>
        <path fill="none" stroke="var(--paper-light)" d={`M4 ${rim - 2}q${width * .16} ${rise * .7} ${width * .35} ${rise * .6}`}/>
      </> : <>
        <path fill={`url(#${paperPaint})`} stroke="var(--paper-ink)" strokeWidth="1.9"
          d={`M1 0 ${depth} ${-rise} H${width} v${frontHeight} l${-depth} ${rise} H3 Q1 ${frontHeight} 1 ${frontHeight - 2}Z`}/>
        <path fill="var(--paper-shadow)" stroke="var(--paper-ink)" strokeWidth="1.1"
          d={`M${face} 0 l${depth} ${-rise} v${frontHeight} l${-depth} ${rise}Z`}/>
        <path fill="var(--paper-ink)" opacity=".24"
          d={`M${width - 1} ${-rise + 2} l${-depth * .58} ${frontHeight * .56} ${-depth * .35} ${frontHeight * .5} ${depth * .93} ${-rise}Z`}/>
        <path fill="none" stroke="var(--paper-ink)" opacity=".62"
          d={`M${face + 1} 2 l${depth * .45} ${frontHeight * .45} ${depth * .43} ${-frontHeight * .48} m${-depth * .43} ${frontHeight * .48} l${depth * .12} ${frontHeight * .32}`}/>
        <path fill="var(--paper-light)" stroke="var(--paper-ink)" strokeWidth="1.3"
          d={`M0 0 ${depth} ${-rise} H${width} L${face} 0Z`}/>
        {folded ? <path fill="none" stroke="var(--paper-light)" strokeWidth="1.2"
          d={`M3 ${frontHeight - 2} l${face * .14} ${-height * .19}m${-face * .13} ${-frontHeight * .55} l1 6`}/> : <>
          <path fill="var(--paper-shadow)" d={`M2 ${lid} H${face} v2 Q${face * .56} ${lid + 6} 2 ${lid + 3}Z`}/>
          <path fill={`url(#${paperPaint})`} stroke="var(--paper-ink)" strokeWidth="1.2"
            d={`M0 0 H${face} l${depth} ${-rise} v${lid} l${-depth} ${rise} H0Z`}/>
        </>}
      </>}
      <path fill={ribbon} stroke="var(--ribbon-ink)" strokeWidth=".9"
        d={`M${tie - halfBand + depth} ${-rise * .72} h${2 * halfBand} l${-depth} ${rise * .72} v${bottom} q${-halfBand} 1 ${-2 * halfBand} 0 V0Z`}/>
      {!twine && <>
        <path fill="var(--ribbon-light)" d={`M${tie - halfBand + .7} 0 l${depth} ${-rise * .72} h${halfBand * .7} l${-depth} ${rise * .72} v${bottom * .65} l-1.4 ${bottom * .19}Z`}/>
        <path fill="var(--ribbon-shadow)" d={`M${tie + halfBand - 2} 1.5q-1.6 ${bottom * .55} -.2 ${bottom - 2}h2V0Z`}/>
      </>}
      {label && <ParcelLabel x={face * .33} y={frontHeight * .16} width={face * .65} height={frontHeight * .70}/>}
      <g transform={`translate(${tie + depth * .35} ${-rise * .35}) scale(${bowScale})`}>
        {twine ? <TwineKnot/> : <RibbonBow folded={folded}/>}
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
  return <>
    <div className="gift-pile">
      <GiftCluster placement="left">
        <WrappedGift x={128} y={97} width={78} height={55} tilt={3} paper="#9a4855" ribbon="#deab68" folded/>
        <WrappedGift x={57} y={100} width={63} height={69} tilt={-3} paper="#807a91" ribbon="#cc9e89"/>
        <WrappedGift x={8} y={115} width={89} height={34} tilt={-3} paper="#c99752" ribbon="#3d7164" folded/>
        <WrappedGift x={86} y={132} width={80} height={45} tilt={2} paper="#507d70" ribbon="#d2ae71" round/>
        <WrappedGift x={166} y={124} width={48} height={30} tilt={-4} paper="#c7a983" ribbon="#caa472" twine folded/>
      </GiftCluster>
      <GiftCluster placement="center" viewBox="0 0 306 112">
        <WrappedGift x={4} y={85} width={63} height={54} tilt={2} paper="#ad5959" ribbon="#d7b17c" folded/>
        <WrappedGift x={233} y={87} width={66} height={54} tilt={3} paper="#687e90" ribbon="#debd97"/>
        <WrappedGift x={155} y={96} width={96} height={40} tilt={-2} knot={.65} paper="#875c73" ribbon="#d0a28c" folded/>
        <WrappedGift x={32} y={99} width={103} height={31} tilt={-3} knot={.27} paper="#cfac78" ribbon="#4a7567"/>
        <WrappedGift x={147} y={102} width={50} height={29} tilt={3} paper="#4e6e60" ribbon="#c39c64" twine folded/>
        <WrappedGift x={101} y={106} width={60} height={27} tilt={-4} paper="#c49357" ribbon="#924d53" folded/>
      </GiftCluster>
      <GiftCluster placement="right">
        <WrappedGift x={12} y={105} width={52} height={69} tilt={3} paper="#547d74" ribbon="#d5aa69"/>
        <WrappedGift x={82} y={95} width={89} height={44} paper="#c5a060" ribbon="#8a4659" knot={.27} folded/>
        <WrappedGift x={124} y={49} width={42} height={27} tilt={-2} paper="#bc7767" ribbon="#d6b98d" onFloor={false} twine/>
        <WrappedGift x={47} y={130} width={92} height={39} tilt={-2} paper="#637d8c" ribbon="#d4b184"/>
        <WrappedGift x={138} y={126} width={60} height={45} tilt={4} paper="#937483" ribbon="#cc9b91" round folded/>
      </GiftCluster>
    </div>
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
        <svg viewBox="0 16 200 90" aria-hidden="true" focusable="false">
          <WrappedGift x={9} y={98} width={182} height={61} knot={.23} tilt={-2}
            paper="#a74c44" ribbon="#dfb363" label/>
        </svg>
        <span className="gift-label"><b aria-hidden="true">+</b> Add task</span>
      </span>
    </button>
  </>
}
