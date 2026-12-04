import { memo, useId } from 'react';
import Icon from './Icon.jsx';

// Each task keeps its own glass, paint and silhouette as it moves through the tree.
const glazes = [
  ['#b6fff0', '#2ec6bc', '#006d76', '#034450', '#ffeabd'],
  ['#ffa4af', '#f6657d', '#b7345c', '#721d48', '#ffe1a5'],
  ['#efc7ff', '#bb8aef', '#8056b9', '#52357b', '#ffdfad'],
  ['#b6d8ff', '#589ff3', '#3663c0', '#213e8b', '#fff3b9'],
  ['#e7ffb1', '#9fd878', '#479866', '#246749', '#ffe7ad'],
  ['#fff3b6', '#ffcd61', '#e58b38', '#995328', '#fff4cd'],
  ['#ffd1ab', '#ff936e', '#da594f', '#973c52', '#fff3bc'],
];
const silhouettes = [
  'M80 50C114 50 139 73 139 106c0 33-25 58-59 58s-59-25-59-58c0-33 25-56 59-56Z',
  'M80 50c9 9 16 13 29 21 17 10 25 23 25 39 0 24-21 39-40 47-8 4-12 8-14 13-3-5-8-9-15-13-21-9-39-23-39-47 0-16 8-29 25-39 13-8 20-12 29-21Z',
  'M80 48c10 23 49 38 49 72 0 22-16 42-49 47-32-5-49-25-49-47 0-34 40-51 49-72Z',
];
const star = 'M0-7 1.8-2 7 0 1.9 1.8 0 7-1.8 1.9-7 0-1.8-2Z';
const motifs = [
  <g key="ribbons" fill="none" stroke="currentColor">
    <path d="M7 89q70 34 146 0m-146 30q74 33 146 0" strokeWidth="2.1"/>
    <path d="M7 98q72 34 146 0" strokeWidth="7.5" opacity=".77"/>
    <path d="M19 111q58 23 122 0" strokeWidth="2.8" strokeDasharray="1 5" strokeLinecap="round"/>
  </g>,
  <g key="stars" fill="currentColor">
    {[[46,89,1.05],[92,100,1.4],[116,80,.65],[59,130,.88],[106,140,.7],[36,111,.48],[77,70,.47]].map(([x,y,s]) =>
      <path key={x} d={star} transform={`translate(${x} ${y}) scale(${s})`}/>)}
    <circle cx="66" cy="99" r="2"/><circle cx="80" cy="136" r="1.8"/><circle cx="117" cy="119" r="2.2"/>
  </g>,
  <g key="spirals" fill="none" stroke="currentColor">
    {[0, 1, 2, 3, 4].map(i => <g key={i} transform={`translate(${(i - 2) * 32} 0)`}>
      <path d="M106 48c6 30-7 71-72 113" strokeWidth="6.5" opacity=".83"/>
      <path d="M113 48c7 33-7 78-70 118" strokeWidth="1.6"/>
    </g>)}
  </g>,
  <g key="flowers" fill="currentColor">
    {[[48,86,.76],[94,119,1],[120,84,.58],[49,142,.58],[79,69,.48]].map(([x,y,s]) =>
      <g key={x} transform={`translate(${x} ${y}) scale(${s})`}>
        {[0,60,120,180,240,300].map(angle => <ellipse key={angle} cx="0" cy="-7" rx="2.6" ry="5.7" transform={`rotate(${angle})`}/>)}
        <circle r="2.3"/>
      </g>)}
  </g>,
];

const Glass = memo(function Glass({ id }) {
  const uid = 'glass-' + useId().replace(/[^a-z0-9_-]/gi, '');
  let hash = 5381;
  for (const c of id) hash = (Math.imul(hash, 33) + c.codePointAt(0)) >>> 0;
  const [light, base, shadow, edge, paint] = glazes[hash % glazes.length];
  const shape = silhouettes[(hash >>> 20) % silhouettes.length];
  const motif = motifs[(hash >>> 15) % motifs.length];
  return <svg className="ornament-glass" viewBox="0 0 160 176" fill="none" aria-hidden="true" focusable="false">
    <defs>
      <radialGradient id={uid + '-glaze'} cx=".29" cy=".24" r=".86">
        <stop stopColor={light}/><stop offset=".36" stopColor={base}/><stop offset=".8" stopColor={shadow}/><stop offset="1" stopColor={edge}/>
      </radialGradient>
      <linearGradient id={uid + '-brass'}>
        <stop stopColor="#b87532"/><stop offset=".25" stopColor="#ffeea7"/><stop offset=".46" stopColor="#edbf62"/><stop offset=".8" stopColor="#b87b35"/><stop offset="1" stopColor="#f7cb74"/>
      </linearGradient>
      <clipPath id={uid + '-shape'}><path d={shape}/></clipPath>
    </defs>
    <path d="M90 1C85 13 74 21 79 36" stroke="#5f472f" strokeOpacity=".5" strokeWidth="2.6" strokeLinecap="round"/>
    <path d="M89 1c-5 13-15 21-10 35" stroke="#f8d895" strokeWidth="1.3" strokeLinecap="round"/>
    <path d={shape} fill={`url(#${uid}-glaze)`} stroke={edge} strokeWidth="1.6"/>
    <g clipPath={`url(#${uid}-shape)`}>
      <g color={paint}>{motif}</g>
      <path d="M110 46c50 63 13 122-65 110 54 38 120-4 113-63Z" fill={edge} opacity=".27"/>
      <path d="M35 92c2-8 7-16 14-21" stroke="#fff8e2" strokeWidth="5" strokeLinecap="round" opacity=".74"/>
      <ellipse cx="44" cy="96" rx="3" ry="5.4" fill="#fff8e2" opacity=".6" transform="rotate(27 44 96)"/>
      <path d="M52 151q22 12 41 6" stroke={light} opacity=".55" strokeWidth="1.6" strokeLinecap="round"/>
    </g>
    <path d="M76 39c-4-10 1-13 4-13 6 0 9 8 3 13" stroke="#efc76f" strokeWidth="2.3"/>
    <path d="M68 38q12-4 24 0l2 16-6-2-4 3-4-2-5 2-4-3-5 2Z" fill={`url(#${uid}-brass)`} stroke="#9d642c" strokeWidth=".9"/>
    <path d="M71 41h18m-17 4-.6 5m5-6-.3 6m5-6v6m5-6 .4 5" stroke="#8e612f" strokeWidth="1.25" opacity=".85"/>
  </svg>;
});

export default function TaskOrnament({ task, disabled, onEdit, onActions, menuOpen, onPointerDown, onPickUp, dragging, deleting, celebrating, preview = false }) {
  function activateGrip(event) {
    if (event.detail === 0) onPickUp(task, event.currentTarget);
    else onEdit(task);
  }
  const ornament = <article className="task-ornament" data-dragging={dragging || undefined}
      data-celebrating={celebrating || undefined} data-deleting={deleting || undefined}
      onPointerDown={preview ? undefined : event => onPointerDown(event, task)}
      onDragStart={event => event.preventDefault()} aria-label={task.title}>
    <h3>
      <button type="button" className="ornament-open" onClick={preview ? undefined : () => onEdit(task)} disabled={disabled} title={preview ? undefined : task.title} aria-label={`Edit ${task.title}`}>
        <Glass id={task.id} />
        <span className="ornament-caption">
          <span className="ornament-rest-title">{task.title}</span>
        </span>
      </button>
    </h3>
    <button id={preview ? undefined : `task-handle-${task.id}`} type="button" className="task-drag-handle"
      aria-label={`Move ${task.title}`} aria-describedby="task-drag-instructions" title="Drag to move this ornament"
      disabled={disabled} onClick={preview ? undefined : activateGrip}>
      <svg viewBox="0 0 14 15" width="13" height="14" fill="currentColor" aria-hidden="true">
        {[3,7.5,12].map(y => <g key={y}><circle cx="4.5" cy={y} r="1.35"/><circle cx="9.5" cy={y} r="1.35"/></g>)}
      </svg>
    </button>
    <button id={preview ? undefined : `task-options-${task.id}`} type="button" className="task-options"
      aria-label={`Actions for ${task.title}`} aria-haspopup="menu" aria-expanded={menuOpen} aria-controls={menuOpen ? 'task-actions' : undefined}
      disabled={disabled} onClick={preview ? undefined : event => onActions(task.id, event.currentTarget)}>
      <Icon name="dots" size={16} />
    </button>
  </article>;
  if (preview) return ornament;
  return <div className="task-slot" data-card-id={task.id}>{ornament}</div>;
}
