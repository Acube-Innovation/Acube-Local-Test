export function Gathering() {
  return (
    <svg
      className="gathering"
      viewBox="0 0 480 240"
      preserveAspectRatio="xMidYMax meet"
      fill="none"
      aria-hidden="true"
    >
      <defs>
        <pattern id="dots" width="10" height="10" patternUnits="userSpaceOnUse">
          <circle cx="3" cy="3" r="1.3" fill="#cbdcff" />
        </pattern>
        <path
          id="star"
          d="M0-13Q1 0 13 0Q1 1 0 13Q-1 1-13 0Q-1-1 0-13"
          fill="#f9ff97"
        />
      </defs>
      <circle cx="268" cy="181" r="164" fill="#6981ff" />
      <circle
        cx="268"
        cy="181"
        r="139"
        stroke="#a2b6ff"
        strokeDasharray="5 7"
      />
      <path fill="url(#dots)" d="M32 111h68v88H32zM391 38h55v50h-55z" />
      <use href="#star" x="79" y="62" />
      <use href="#star" x="420" y="133" />
      <g
        stroke="#172556"
        strokeWidth="2.5"
        strokeLinejoin="round"
        strokeLinecap="round"
      >
        <g transform="rotate(-9 140 60)">
          <path
            d="M118 38h47q9 0 9 10v18q0 9-9 9h-7l-3 12-14-12h-23q-10 0-10-9V48q0-10 10-10"
            fill="#fff"
          />
          <path
            d="m129 50-7 6 7 6m21-12 7 6-7 6m-8-15-5 18"
            stroke="#405adc"
            strokeWidth="3"
          />
        </g>
        <g transform="rotate(9 350 45)">
          <path
            d="M323 27h35q10 0 10 10v15q0 9-9 9h-18l-10 11V61h-8q-8 0-8-9V36q0-9 8-9"
            fill="#d5fa86"
          />
          <path d="m333 44 6 6 12-14" strokeWidth="4" />
        </g>
        <path
          d="M211 127c-16-8-8-27-6-36-4-44 61-51 64-1 0 17 22 33-1 46z"
          fill="#19264c"
        />
        <path d="M167 194q6-69 48-77l36-4q46 4 55 81" fill="#ff966c" />
        <path d="M224 102v17q14 23 29 1l-8-24" fill="#f7aa7a" />
        <path
          d="M221 89q1 27 19 26 21-1 20-30-19 1-28-17-3 14-11 15-11-6-8 5 1 6 8 6"
          fill="#ffca98"
        />
        <path d="M239 88v2m14-2v2m-7 1 2 5-3 1m-7 3q4 5 9 2" />
        <path
          d="M279 157l24-43-3-18 4-19q4-6 6 0l-1 12q10-4 12 3l-1 10-10 15-9 44"
          fill="#ffcb98"
        />
        <path d="M273 133l8 14 12-23 22 11-12 36q-8 15-27 5" fill="#ff966c" />
        <path
          d="M105 151q-15-49 35-47 32 2 27 40l-6 22-6 20-32 1"
          fill="#b86b49"
        />
        <path
          d="M104 154q-20 2-19-15-16-14 3-27-1-17 19-16 9-18 23-8 19-12 28 7 23-1 16 19-3 16-33 10l-6 18q-14-10-13 3l1 8-10 11z"
          fill="#1c284e"
        />
        <path d="M161 133v2m-13-2v2m7 1 2 6-3 1m-6 5q5 4 10 0" />
        <path d="M53 240q1-64 63-75 12 16 42 10 35 7 55 65" fill="#adf4dd" />
        <path d="M75 220q7-12 18-16m18-31q20 19 44 11" />
        <path
          d="M326 144q-6-40 24-44 42-5 42 45l-16 36-36-7-2-14q-12-2-12-16"
          fill="#ffca9f"
        />
        <path
          d="M323 116q-10-28 22-28 40-25 52 20 7 12 2 34 26 1 17 23 22 11 8 29-4 20-53-1l-12-47q13 1 9-10-3-8-10-1-5-12-9-24-12 7-26 5"
          fill="#172556"
        />
        <path d="M332 129v2m13-2v2m-7 2-2 5 3 1m-3 6q5 3 10-1" />
        <circle cx="362" cy="148" r="4" fill="#f8ec75" />
        <path d="M286 240q6-58 51-71 21 12 35-8 52 5 71 79" fill="#dee889" />
        <path d="M332 181q34 13 49-12m23 38 10 25" />
        <path d="M16 229h449l12 15H5z" fill="#f5cc9d" />
        <path
          d="M180 221l-16-61h103l18 61h28q4 9-7 9H184q-10 0-4-9Z"
          fill="#ecf3ff"
        />
        <path d="M180 221h105" />
        <circle cx="224" cy="192" r="7" fill="#7494ff" />
        <path
          d="M345 206q28-9 6 15m-36-21h33v21q0 8-8 8h-16q-9 0-9-8z"
          fill="#fff"
        />
      </g>
    </svg>
  );
}
