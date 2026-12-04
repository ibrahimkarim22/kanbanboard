const marks = {
  gift: <><rect x="3" y="8.5" width="18" height="4.5" rx="1.2" /><path d="M5 13v7h14v-7m-7-4.5V20m0-11.5c-1.5-6.5-6.5-6.3-6-2.8.3 1.6 2.2 2.7 6 2.8Zm0 0c1.5-6.5 6.5-6.3 6-2.8-.3 1.6-2.2 2.7-6 2.8Z"/></>,
  star: <path d="m12 3 2.9 5.9 6.5 1-4.7 4.6 1.1 6.5-5.8-3.1-5.8 3.1 1.1-6.5L2.6 9.9l6.5-1z" />,
  plus: <path d="M12 5v14M5 12h14" />,
  close: <path d="m6 6 12 12M18 6 6 18" />,
  search: <><circle cx="10.5" cy="10.5" r="6.5" /><path d="m16 16 4.5 4.5" /></>,
  filter: <><path d="M3 6h4m4 0h10M3 12h10m4 0h4M3 18h4m4 0h10" /><circle cx="9" cy="6" r="2" /><circle cx="15" cy="12" r="2" /><circle cx="9" cy="18" r="2" /></>,
  sun: <><circle cx="12" cy="12" r="4" /><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19m0-14-1.5 1.5m-11 11L5 19" /></>,
  moon: <path d="M20.8 14.2A8.8 8.8 0 0 1 9.8 3.1a9 9 0 1 0 11 11.1Z" />,
  user: <><circle cx="12" cy="8" r="3.3" /><path d="M4.5 20v-1c0-4 3.7-6 7.5-6s7.5 2 7.5 6v1" /></>,
  calendar: <><rect x="3.5" y="5.5" width="17" height="15" rx="2" /><path d="M7.5 3v5m9-5v5M3.5 10.5h17M8 15h2" /></>,
  book: <><path d="M3 5.5C6.8 4.8 9.5 5.4 12 7c2.5-1.6 5.2-2.2 9-1.5v13c-4-.8-6.5 0-9 1.5-2.5-1.5-5-2.3-9-1.5zM12 7v13" /><path d="M6 9c1.3-.1 2.1.1 3.3.6m5.5.1 3-.7" /></>,
  board: <><rect x="2.5" y="4.5" width="19" height="15" rx="1.5" /><path d="M9 5v14m6-14v14M5 8h1.5m5 0h1.5m5 0h1" /></>,
  dots: <g fill="currentColor" stroke="none"><circle cx="12" cy="5" r="1.5" /><circle cx="12" cy="12" r="1.5" /><circle cx="12" cy="19" r="1.5" /></g>,
  feather: <><path d="M4 21c4-7 8-12 14-16M7 16c-1-6 3-12 13-13 1 9-4 15-13 13Z" /><path d="m10 12 3 .2m1-5 .2 3" /></>,
  edit: <><path d="m4 20 4.5-1 12-12a1.5 1.5 0 0 0 0-2l-1.6-1.6a1.5 1.5 0 0 0-2 0l-12 12zM15 5.8l3.2 3.3" /></>,
  tag: <><path d="M3.5 4h7l10 10-6.5 6.5-10.5-10Z" /><circle cx="8" cy="8" r="1" /></>,
  trash: <><path d="M3 6h18M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7m4-7v7" /></>,
  'arrow-up': <path d="M12 20V4m-7 7 7-7 7 7" />,
  'arrow-down': <path d="M12 4v16m-7-7 7 7 7-7" />,
  sparkle: <><path d="m10 3 1.8 6.7 6.2 2.1-6.2 2L10 21l-2-7.2-6-2 6-2.1zM19 2l.8 3.2L23 6l-3.2.8L19 10l-.8-3.2L15 6l3.2-.8Z" /></>,
  sprig: <><path d="M5 21c4-5 9-12 11-18M11 12c-5 0-7-3-7-7 4 0 7 2 7 7Zm1-1c1-5 5-6 9-6-1 5-4 7-9 6Zm-4 6c4-5 7-5 11-5-2 5-6 7-11 5Z" /></>,
  hourglass: <><path d="M5 3h14M5 21h14M7 3c0 5 1 6 5 9-4 3-5 5-5 9m10-18c0 5-1 6-5 9 4 3 5 5 5 9M8 7h8" /></>,
  cloud: <><path d="M6.5 17.5a5 5 0 0 1-1-9.8 6.5 6.5 0 0 1 12.3-1.2 5.5 5.5 0 0 1 .7 11" /><path d="m8.5 15 2.5 2.5 4.8-5" /></>,
}

export default function Icon({ name, size = 18, ...props }) {
  return <svg aria-hidden="true" focusable="false" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.55" strokeLinecap="round" strokeLinejoin="round" {...props}>{marks[name]}</svg>
}
