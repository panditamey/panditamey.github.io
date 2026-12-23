// A garden spider (Argiope), which rests head-down with its legs paired in an X.
const LEGS = [
  "M108 176 L132 196 L150 244 M107 170 L140 186 L166 232",
  "M92 176 L68 196 L50 244 M93 170 L60 186 L34 232",
  "M109 160 L140 128 L160 40 M109 164 L150 140 L178 58",
  "M91 160 L60 128 L40 40 M91 164 L50 140 L22 58",
];

const Spider = ({ className }) => (
  <svg viewBox='0 0 200 260' className={className} aria-hidden='true'>
    <g fill='none' stroke='#14130f' strokeWidth='6' strokeLinecap='round' strokeLinejoin='round'>
      {LEGS.map((d) => (
        <path key={d} d={d} className='spider-leg' />
      ))}
    </g>
    <path
      d='M100 34 C128 34 140 66 137 96 C134 126 118 148 100 150 C82 148 66 126 63 96 C60 66 72 34 100 34Z'
      fill='#14130f'
    />
    <g fill='#ffc51f'>
      <path d='M78 52 Q100 42 122 52 L127 62 Q100 50 73 62Z' />
      <path d='M69 80 Q84 68 95 76 L95 90 Q80 84 68 94Z' />
      <path d='M131 80 Q116 68 105 76 L105 90 Q120 84 132 94Z' />
      <path d='M71 108 Q86 98 95 104 L95 116 Q84 114 76 120Z' />
      <path d='M129 108 Q114 98 105 104 L105 116 Q116 114 124 120Z' />
      <path d='M86 131 Q100 124 114 131 L107 139 Q100 136 93 139Z' />
    </g>
    <ellipse cx='100' cy='167' rx='15' ry='18' fill='#fff' stroke='#14130f' strokeWidth='6' />
    <g fill='#14130f'>
      <circle cx='94' cy='176' r='2.6' />
      <circle cx='106' cy='176' r='2.6' />
      <circle cx='97' cy='169' r='1.8' />
      <circle cx='103' cy='169' r='1.8' />
    </g>
  </svg>
);

export default Spider;
