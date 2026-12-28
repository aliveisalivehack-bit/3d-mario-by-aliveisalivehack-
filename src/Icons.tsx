const shapes = {
  castle: <path fillRule="evenodd" d="M10 1.3h4l.4 2.5L21 6h-7v2.1h-4V1.3ZM1 5h2v2.5h2V5h2v2.5h2v3h6v-3h2V5h2v2.5h2V5h2v6h-1.3v9H23v2H14v-5a2 2 0 0 0-4 0v5H1v-2h1.3v-9H1zm3.5 7v3H6v-3zm13.5 0v3h1.5v-3z" />,
  check: <path d="m4 12 5 5L20 6" fill="none" stroke="currentColor" strokeWidth="4.5" />,
  crown: <path d="M2 6.3c-.8-.8-2-.2-1.7.9l2.7 11h18l2.7-11c.3-1.1-.8-1.7-1.7-.9L17.1 10 13 3a1.16 1.16 0 0 0-2 0l-4.1 7L2 6.3ZM3 20h18v2.2H3z" />,
  star: <path d="M11 2q1-2 2 0l2.8 5.8 6.6 1q2.2.3.5 2L18 15.3l1.1 6.3q.4 1.8-1.4 1L12 19.3l-5.7 3.3q-1.8.8-1.4-1L6 15.3l-4.9-4.5q-1.7-1.7.5-2l6.6-1Z" />,
  map: <path d="M1 5 7.4 2.4v16.9L1 22zm8-2.6 6 2.3v16.9l-6-2.3zm7.6 2.3L23 2.1V19l-6.4 2.6z" />,
  play: <path d="M7.6 3.1c-1.6-1-3.6-.1-3.6 2v13.8c0 2.1 2 3 3.6 2l12.1-7c1.8-1 1.8-2.8 0-3.8z" />,
  pause: <path d="M4 5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2zm10 0a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-2a2 2 0 0 1-2-2z" />,
  sound: <>
    <path d="M2.5 7.8H6l4.5-4.1q2-1.6 2 1.1v14.4q0 2.7-2 1.1L6 16.2H2.5Q1 16 1 14.6V9.4q0-1.6 1.5-1.6" />
    <path d="M16 8q3.3 4 0 8m3-11.6q6.8 7.6 0 15.2" fill="none" stroke="currentColor" strokeWidth="2.5" />
  </>,
  silent: <>
    <path d="M2.5 7.8H6l4.5-4.1q2-1.6 2 1.1v14.4q0 2.7-2 1.1L6 16.2H2.5Q1 16 1 14.6V9.4q0-1.6 1.5-1.6" />
    <path d="m16.5 9 5.5 6m-5.5 0L22 9" fill="none" stroke="currentColor" strokeWidth="2.6" />
  </>,
  expand: <path d="M3.5 9V4h5m7 0h5v5m0 6v5h-5m-7 0h-5v-5" fill="none" stroke="currentColor" strokeWidth="3.1" />,
  contract: <path d="M8.5 4v5h-5m17 0h-5V4m0 16v-5h5m-17 0h5v5" fill="none" stroke="currentColor" strokeWidth="3.1" />,
  close: <path d="m5.5 5.5 13 13m-13 0 13-13" fill="none" stroke="currentColor" strokeWidth="4" />,
  pad: <>
    <path d="M1.6 9.8q1.2-6.6 6.6-5.3 4 .8 7.6 0 5.4-1.3 6.6 5.3l1.4 6.7c.6 3.8-2.8 5.4-5.3 2.8l-2.8-2.9H8.3l-2.8 2.9c-2.5 2.6-5.9 1-5.3-2.8z" />
    <path d="M4.2 10.5h5M6.7 8v5" stroke="white" strokeWidth="1.9" />
    <circle fill="white" cx="15.35" cy="11.9" r="1.25" />
    <circle fill="white" cx="18.45" cy="9.1" r="1.25" />
  </>,
  retry: <path d="M4.3 10A8.1 8.1 0 1 1 6 17M4 4v6h6" fill="none" stroke="currentColor" strokeWidth="3.5" />,
  home: <path d="m1.4 10.6 9.4-8.2q1.2-1 2.4 0l9.4 8.2c1 .9.4 2.4-1 2.4h-1.3v7q0 1.6-1.7 1.6h-4.2v-6.1H9.6v6.1H5.4q-1.7 0-1.7-1.6v-7H2.4c-1.4 0-2-1.5-1-2.4" />,
  left: <path d="m5 12 9-9q1-1 2 .1l2.7 2.7L12.5 12l6.2 6.2L16 21q-1 1-2 0z" />,
  right: <path d="m19 12-9-9q-1-1-2 .1L5.3 5.8l6.2 6.2-6.2 6.2L8 21q1 1 2 0z" />,
  jump: <path d="m2 11 8.5-8q1.5-1.5 3 0l8.5 8q1.2 2-1.2 2h-5v7Q15.8 22 14 22h-4q-1.8 0-1.8-2v-7h-5Q.8 13 2 11" />,
  flag: <path d="M2.5 3Q2.5 1.5 4 1.5T5.5 3v.8c5-4 9.5 3 16 0v11c-7 3-10.5-4-16 0V21Q5.5 22.5 4 22.5T2.5 21z" />,
  trophy: <path fillRule="evenodd" d="M6 2h12v2.5h4.1Q23 4.5 23 6q0 7-7 7.5c-.5.9-1.5 1.6-2.7 1.9V19H17q1.5 0 1.5 1.5V22h-13v-1.5Q5.5 19 7 19h3.7v-3.6A5 5 0 0 1 8 13.5Q1 13 1 6q0-1.5.9-1.5H6zm0 5H3.6q.4 3 2.9 3.8zm12 0-.5 3.8q2.5-.8 2.9-3.8z" />,
  heart: <>
    <path d="M12 22.5C7 19 1 14.6 1 8.6 1 2.1 8-1 12 5 16-1 23 2.1 23 8.6c0 6-6 10.4-11 13.9" stroke="#a9164a" strokeWidth="1.2" />
    <path d="M4 8.5q.3-3 3-3.1" fill="none" stroke="white" strokeWidth="2.2" />
  </>,
  timer: <>
    <path d="M10 2h4m-2 0v3m6 2 2-2" fill="none" stroke="currentColor" strokeWidth="2.6" />
    <circle cx="12" cy="13.5" r="8.4" stroke="currentColor" strokeWidth="2.6" fill="white" />
    <path d="M12 9v4.5l2.5 1.5" fill="none" stroke="currentColor" strokeWidth="2.2" />
  </>,
}

export type IconName = keyof typeof shapes

export function Icon({ name }: { name: IconName }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" width="1em" height="1em" fill="currentColor" strokeLinecap="round" strokeLinejoin="round">
      {shapes[name]}
    </svg>
  )
}