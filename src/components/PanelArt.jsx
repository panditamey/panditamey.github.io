const INK = "#14130f";
const ORB = "#ffc51f";
const LEAF = "#1d5a40";

const Frame = ({ id, background, dots, className = "", children }) => (
  <svg
    viewBox='0 0 640 300'
    preserveAspectRatio='xMidYMid slice'
    aria-hidden='true'
    className={`block h-56 w-full border-b-4 border-ink sm:h-72 ${className}`}
  >
    <defs>
      <pattern id={id} width='12' height='12' patternUnits='userSpaceOnUse' patternTransform='rotate(35)'>
        <circle cx='6' cy='6' r='2.6' fill={dots} />
      </pattern>
    </defs>
    <rect width='640' height='300' fill={background} />
    <g stroke={INK} strokeWidth='5' strokeLinejoin='round' strokeLinecap='round'>
      {children}
    </g>
  </svg>
);

const burst = (cx, cy, outer, inner, points) =>
  Array.from({ length: points * 2 }, (_, i) => {
    const radius = i % 2 ? inner : outer * (i % 4 ? 0.82 : 1);
    const angle = (i / (points * 2)) * Math.PI * 2 - 0.2;
    return `${(cx + Math.cos(angle) * radius).toFixed(1)},${(cy + Math.sin(angle) * radius).toFixed(1)}`;
  }).join(" ");

const Ball = ({ x, y, r }) => (
  <g transform={`translate(${x} ${y}) rotate(-25)`}>
    <circle r={r} fill='#fff' />
    <path d={`M${-r * 0.25} ${-r * 0.95} Q${r * 0.2} 0 ${-r * 0.25} ${r * 0.95}`} fill='none' />
    <path
      d={`M${r * 0.15} ${-r * 0.97} Q${r * 0.6} 0 ${r * 0.15} ${r * 0.97}`}
      fill='none'
      strokeDasharray='2 9'
    />
  </g>
);

const Leaderboard = () => (
  <Frame id='dots-board' background={LEAF} dots='#2f7d5b'>
    <rect width='640' height='300' fill='url(#dots-board)' stroke='none' />
    <polygon points={burst(320, 92, 150, 84, 14)} fill='#fff' />
    <path d='M250 310V148h140v162z' fill={ORB} />
    <path d='M110 310V206h140v104z' fill='#fff' />
    <path d='M390 310V236h140v74z' fill='#fff' />
    <path d='M320 30l15 33 36 4-27 24 8 36-32-19-32 19 8-36-27-24 36-4z' fill={ORB} />
    <g fill={INK} stroke='none' fontFamily='"Bowlby One"' fontSize='60' textAnchor='middle'>
      <text x='320' y='226'>1</text>
      <text x='180' y='276'>2</text>
      <text x='460' y='292' fontSize='48'>3</text>
    </g>
  </Frame>
);

const Microphone = () => (
  <Frame id='dots-mic' background={ORB} dots='#eda500'>
    <rect width='640' height='300' fill='url(#dots-mic)' stroke='none' />
    <g transform='rotate(-28 250 190)'>
      <path d='M228 190h44l-10 170h-24z' fill={INK} />
      <rect x='206' y='160' width='88' height='34' fill='#fff' />
      <path d='M204 160V112a46 46 0 0 1 92 0v48z' fill='#fff' />
      <path d='M204 112h92M204 136h92M227 74v86M250 66v94M273 74v86' fill='none' strokeWidth='3' />
    </g>
    <path d='M300 34h188v112H352l-46 34 10-34h-16z' fill='#fff' />
    <path d='M328 90v0M350 72v36M372 58v64M394 78v24M416 62v56M438 74v32M460 88v4' fill='none' strokeWidth='9' />
  </Frame>
);

const Tracking = () => (
  <Frame id='dots-track' background='#fff' dots='#cfcdc4'>
    <rect width='640' height='170' fill='url(#dots-track)' stroke='none' />
    <path d='M0 170h640v140H0z' fill={LEAF} />
    <path d='M262 170h116l90 140H172z' fill={ORB} />
    <path d='M302 170v-52M320 170v-52M338 170v-52' strokeWidth='7' />
    <path d='M210 310Q250 150 366 92' fill='none' strokeDasharray='2 16' strokeWidth='7' />
    <Ball x={392} y={84} r={30} />
    <path d='M340 56V32h24M420 32h24v24M444 112v24h-24M364 136h-24v-24' fill='none' strokeWidth='7' />
  </Frame>
);

const Wicket = () => (
  <Frame id='dots-wicket' background={INK} dots='#3d3a30'>
    <rect width='640' height='300' fill='url(#dots-wicket)' stroke='none' />
    <polygon points={burst(230, 160, 190, 104, 13)} fill={ORB} />
    <g fill='#fff'>
      <rect x='186' y='110' width='17' height='200' transform='rotate(-16 194 310)' />
      <rect x='226' y='104' width='17' height='206' />
      <rect x='268' y='110' width='17' height='200' transform='rotate(24 276 310)' />
      <rect x='150' y='62' width='46' height='12' transform='rotate(-38 173 68)' />
      <rect x='262' y='44' width='46' height='12' transform='rotate(28 285 50)' />
    </g>
    <Ball x={318} y={138} r={27} />
    <text
      x='344'
      y='92'
      transform='rotate(-7 344 92)'
      fill='#fff'
      stroke='none'
      fontFamily='"Bowlby One"'
      fontSize='37'
    >
      Howzat!
    </text>
  </Frame>
);

// Court positions: x runs -1 to 1 across, z runs 0 (near baseline) to 1 (far), h is height.
const project = (x, z, h = 0) => {
  const depth = 1 / (1 + 2 * z);
  return { x: 320 + 262 * x * depth, y: 14 + (270 - h) * depth, depth };
};

const line = (...points) =>
  `M${points
    .map(([x, z, h]) => project(x, z, h))
    .map((p) => `${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
    .join("L")}`;

const COURT = line([-1, 0], [-1, 1], [1, 1], [1, 0]) + "Z";
const MARKINGS = [
  line([-0.75, 0], [-0.75, 1]),
  line([0.75, 0], [0.75, 1]),
  line([-0.75, 0.23], [0.75, 0.23]),
  line([-0.75, 0.77], [0.75, 0.77]),
  line([0, 0.23], [0, 0.77]),
].join("");
const NET = line([-1.1, 0.5], [-1.1, 0.5, 62], [1.1, 0.5, 62], [1.1, 0.5]) + "Z";
const NET_CORDS = [
  ...Array.from({ length: 33 }, (_, i) => -1.1 + ((i + 1) / 34) * 2.2).map((x) =>
    line([x, 0.5], [x, 0.5, 62])
  ),
  ...[16, 31, 46].map((h) => line([-1.1, 0.5, h], [1.1, 0.5, h])),
].join("");

const arc = (from, to, lift) => (t) =>
  project(
    from[0] + (to[0] - from[0]) * t,
    from[1] + (to[1] - from[1]) * t,
    from[2] + (to[2] - from[2]) * t + 4 * lift * t * (1 - t)
  );
const incoming = arc([-0.62, 1, 90], [0.24, 0.2, 0], 150);
const rebound = arc([0.24, 0.2, 0], [0.58, 0.02, 138], 34);
const steps = (path, count) =>
  Array.from({ length: count }, (_, i) => path(i / count)).map(
    (p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`
  );

const FLIGHT = [...steps(incoming, 24), ...steps(rebound, 10)].join(" ");
const REMEMBERED = [incoming(0.06), incoming(0.3), incoming(0.54), incoming(0.78), rebound(0.42)];
const BOUNCE = incoming(1);
const NOW = rebound(1);

const TennisBall = ({ x, y, r }) => (
  <g transform={`translate(${x} ${y}) rotate(-20)`}>
    <circle r={r} fill={ORB} />
    <path
      d={`M${-r * 0.72} ${-r * 0.7}Q${-r * 0.05} 0 ${-r * 0.72} ${r * 0.7}M${r * 0.72} ${-r * 0.7}Q${r * 0.05} 0 ${r * 0.72} ${r * 0.7}`}
      fill='none'
      stroke='#fff'
      strokeWidth='4'
    />
    <circle r={r} fill='none' />
  </g>
);

const corners = (x, y, half, arm) =>
  [
    [-1, -1],
    [1, -1],
    [1, 1],
    [-1, 1],
  ]
    .map(([sx, sy]) => {
      const cx = x + sx * half;
      const cy = y + sy * half;
      return `M${cx} ${cy - sy * arm}V${cy}H${cx - sx * arm}`;
    })
    .join("");

// A rally on a tennis court. White balls are the positions the tracker remembers.
const Rally = () => (
  <Frame
    id='dots-rally'
    background={LEAF}
    dots='#2f7d5b'
    className='lg:h-full lg:min-h-[20rem] lg:border-b-0 lg:border-r-4'
  >
    <rect width='640' height='300' fill='url(#dots-rally)' stroke='none' />
    <path d={COURT} fill='#3f8f68' stroke='#fff' strokeWidth='4' />
    <path d={MARKINGS} fill='none' stroke='#fff' strokeWidth='3' />
    <path d={NET_CORDS} fill='none' strokeWidth='1' />
    <path d={NET} fill='none' strokeWidth='3' />
    <path d={line([-1.1, 0.5, 62], [1.1, 0.5, 62])} stroke='#fff' strokeWidth='6' />
    <ellipse cx={BOUNCE.x} cy={BOUNCE.y} rx='24' ry='9' fill={INK} stroke='none' />
    <polyline points={FLIGHT} fill='none' stroke={INK} strokeWidth='9' />
    <polyline points={FLIGHT} fill='none' stroke={ORB} strokeWidth='4' />
    {REMEMBERED.map((p) => (
      <circle key={p.x} cx={p.x} cy={p.y} r={22 * p.depth} fill='#fff' strokeWidth='3.5' />
    ))}
    <TennisBall x={NOW.x} y={NOW.y} r={27} />
    <path d={corners(NOW.x, NOW.y, 47, 22)} fill='none' strokeWidth='15' />
    <path d={corners(NOW.x, NOW.y, 47, 22)} fill='none' stroke={ORB} strokeWidth='7' />
  </Frame>
);

export { Leaderboard, Microphone, Rally, Tracking, Wicket };
