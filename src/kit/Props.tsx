import React from "react";
import { Dustrat } from "./Monsters";
import { C } from "./style";

/**
 * Props. Units are character units (a person is about 680 tall). Origin = where the hand grips it.
 * box = [left, top, right, bottom] around the grip, used to stand a prop on the floor and to feed it to Nibs.
 */
export const PROP_NAMES = ["mop", "broom", "bucket", "keys", "sword", "shield", "belt", "phone", "caution_sign", "core", "pipe", "puddle", "lantern", "claw", "talon", "badge", "name_badge", "watch", "boot", "dead_rat", "table", "plate_full", "plate_half", "plate_empty", "plate_covered", "coffee", "coins", "book", "cap", "pen", "dragon", "mic", "portrait", "glove", "sandwich", "claw_cut", "wheel_bucket", "slime", "chair", "helmet", "spoon", "old_badge", "sleeve", "goose"] as const;
export type PropName = (typeof PROP_NAMES)[number];

export const PROP_BOX: Record<PropName, [number, number, number, number]> = {
  mop: [-60, -260, 60, 236],
  broom: [-60, -260, 60, 236],
  bucket: [-66, 0, 66, 150],
  keys: [-30, -10, 34, 80],
  sword: [-46, -330, 46, 60],
  shield: [-84, -96, 84, 116],
  belt: [-74, -16, 74, 16],
  phone: [-26, -70, 26, 26],
  caution_sign: [-92, -10, 92, 250],
  core: [-54, -64, 54, 64],
  pipe: [-190, -26, 190, 26],
  puddle: [-230, -26, 230, 26],
  lantern: [-36, 0, 36, 120],
  claw: [-330, -150, 330, 150],
  talon: [-30, -44, 210, 40],
  badge: [-74, -104, 74, 104],
  name_badge: [-74, -10, 74, 150],
  watch: [-34, -10, 34, 92],
  boot: [-60, -120, 76, 0],
  dead_rat: [-190, -150, 190, 0],
  table: [-250, -230, 250, 0],
  plate_full: [-84, -70, 84, 14],
  plate_half: [-84, -54, 84, 14],
  plate_empty: [-84, -14, 84, 14],
  plate_covered: [-84, -84, 84, 14],
  coffee: [-44, -110, 60, 44],
  coins: [-90, -60, 90, 12],
  book: [-70, -50, 70, 50],
  cap: [-80, -50, 100, 24],
  pen: [-90, -12, 90, 12],
  dragon: [-90, -150, 100, 0],
  mic: [-60, -430, 60, 0],
  portrait: [-190, -560, 190, 0],
  glove: [-150, -230, 170, 230],
  sandwich: [-80, -60, 80, 24],
  claw_cut: [-330, -150, 330, 150],
  wheel_bucket: [-90, -190, 90, 0],
  slime: [-200, -60, 200, 20],
  chair: [-80, -330, 80, 0],
  helmet: [-100, -110, 100, 10],
  spoon: [-26, -120, 26, 50],
  old_badge: [-120, -170, 120, 0],
  sleeve: [-70, -50, 70, 40],
  goose: [-130, -330, 130, 0],
};

const ink = { stroke: C.ink, strokeWidth: 7, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };

export const PropArt: React.FC<{ kind: PropName; frame?: number }> = ({ kind, frame = 0 }) => {
  switch (kind) {
    case "mop":
      return (
        <g {...ink}>
          <rect x={-8} y={-260} width={16} height={430} rx={7} fill="#c98f52" />
          <path d="M-34,164 L34,164 L40,190 L-40,190Z" fill="#6b7783" />
          <path d="M-38,190 Q-72,226 -60,236 L-34,226 L-22,238 L0,226 L22,238 L34,226 L60,236 Q72,226 38,190Z" fill="#eee7d6" />
          <path d="M-20,194 L-28,224 M0,194 L0,220 M20,194 L28,224" strokeWidth={4} fill="none" />
        </g>
      );
    case "broom":
      return (
        <g {...ink}>
          <rect x={-8} y={-260} width={16} height={400} rx={7} fill="#a8703f" />
          <path d="M-26,136 L26,136 L56,234 L-56,234Z" fill="#8f9f5a" />
          <path d="M-30,156 L30,156 M-18,170 L-26,226 M0,170 L0,226 M18,170 L26,226" strokeWidth={4} fill="none" />
        </g>
      );
    case "bucket":
      return (
        <g {...ink}>
          <path d="M-56,48 Q0,-46 56,48" fill="none" strokeWidth={6} />
          <path d="M-64,46 L64,46 L48,150 L-48,150Z" fill="#8895a1" />
          <ellipse cx={0} cy={46} rx={64} ry={14} fill="#5a6671" />
          <path d="M-54,78 L54,78" stroke="#c5ced6" strokeWidth={6} />
        </g>
      );
    case "keys":
      return (
        <g {...ink} strokeWidth={5}>
          <circle cx={0} cy={6} r={16} fill="none" stroke={C.ink} strokeWidth={12} />
          <circle cx={0} cy={6} r={16} fill="none" stroke="#c4ccd3" strokeWidth={5} />
          {[-24, 4, 30].map((a, i) => (
            <g key={i} transform={`rotate(${a + 5 * Math.sin(frame / 7 + i)} 0 20)`}>
              <path d="M-5,20 h10 v40 h10 v8 h-10 v10 h-10Z" fill={["#b8894a", "#c4ccd3", "#8d6f57"][i]} strokeWidth={4} />
            </g>
          ))}
        </g>
      );
    case "sword":
      return (
        <g {...ink}>
          <path d="M-17,-40 L-17,-290 L0,-330 L17,-290 L17,-40Z" fill="#dfe6ec" />
          <path d="M0,-296 L0,-52" stroke="#9fb0bd" strokeWidth={6} />
          <rect x={-46} y={-42} width={92} height={18} rx={6} fill="#8d97a1" />
          <rect x={-10} y={-24} width={20} height={64} rx={6} fill="#6a3f28" />
          <circle cx={0} cy={48} r={13} fill="#8d97a1" />
        </g>
      );
    case "shield":
      return (
        <g {...ink}>
          <path d="M-80,-84 Q0,-112 80,-84 L78,16 Q66,82 0,116 Q-66,82 -78,16Z" fill="#a23b32" />
          <path d="M-56,-62 Q0,-82 56,-62 L55,10 Q46,58 0,84 Q-46,58 -55,10Z" fill="#c9d0d7" strokeWidth={5} />
          <circle cx={0} cy={-2} r={24} fill="#8d97a1" strokeWidth={5} />
        </g>
      );
    case "belt":
      return (
        <g {...ink} strokeWidth={6}>
          <rect x={-72} y={-14} width={144} height={28} rx={5} fill="#5a3a22" />
          <rect x={-20} y={-19} width={40} height={38} rx={5} fill="#c4ccd3" />
          <rect x={-9} y={-9} width={18} height={18} fill="#5a3a22" strokeWidth={4} />
        </g>
      );
    case "phone":
      return (
        <g {...ink} strokeWidth={6}>
          <rect x={-26} y={-70} width={52} height={96} rx={9} fill="#20242e" />
          <rect x={-18} y={-58} width={36} height={70} rx={3} fill="#5fe3d0" strokeWidth={3} />
        </g>
      );
    case "caution_sign":
      return (
        <g {...ink}>
          <path d="M40,20 L92,250 L60,250 L10,40Z" fill="#c99a1c" />
          <path d="M-52,-6 L52,-6 L84,246 L-84,246Z" fill="#ffd447" />
          <text x={0} y={52} textAnchor="middle" fontFamily="sans-serif" fontWeight={900} fontSize={27} fill={C.ink} stroke="none">CAUTION</text>
          <g strokeWidth={9} fill="none">
            <circle cx={-16} cy={86} r={11} fill={C.ink} strokeWidth={3} />
            <path d="M-12,102 L14,130 L44,118 M14,130 L-10,158 L-38,150 M-6,110 L26,96" />
          </g>
          <text x={0} y={200} textAnchor="middle" fontFamily="sans-serif" fontWeight={900} fontSize={25} fill={C.ink} stroke="none">WET FLOOR</text>
        </g>
      );
    case "core": {
      const p = 0.7 + 0.3 * Math.sin(frame / 6);
      return (
        <g {...ink}>
          <circle r={92} fill="#ff8a5c" opacity={0.18 * p} stroke="none" />
          <path d="M0,-64 L48,-20 L30,54 L-30,54 L-48,-20Z" fill="#ff7a59" />
          <path d="M0,-64 L14,-12 L30,54 M14,-12 L48,-20 M14,-12 L-48,-20 M14,-12 L-30,54" strokeWidth={4} fill="none" />
        </g>
      );
    }
    case "pipe":
      return (
        <g {...ink}>
          <rect x={-180} y={-17} width={360} height={34} fill="#8c9aa3" />
          <rect x={-190} y={-26} width={36} height={52} rx={5} fill="#a9b6be" />
          <rect x={154} y={-26} width={36} height={52} rx={5} fill="#a9b6be" />
          <path d="M-140,-7 L140,-7" stroke="#cfd9de" strokeWidth={6} />
        </g>
      );
    case "puddle":
      return (
        <g>
          <ellipse rx={230} ry={26} fill="#7fd6e8" opacity={0.65} stroke={C.ink} strokeWidth={5} />
          <path d="M-130,-6 Q-60,-18 10,-10 M60,6 Q110,0 150,6" stroke="#ffffff" strokeWidth={7} strokeLinecap="round" fill="none" opacity={0.9} />
        </g>
      );
    case "claw":
    case "claw_cut": {
      // One hand of the pit boss, reaching in from the right: scaly knuckles, hooked nails. claw_cut = the front half wiped clean away, a shiny stump left.
      const cut = kind === "claw_cut";
      const flex = Math.sin(frame / 7) * 5;
      return (
        <g {...ink}>
          {cut ? <defs><clipPath id="clawCut"><path d="M20,-400 L34,-80 L18,0 L32,80 L20,400 H1500 V-400Z" /></clipPath></defs> : null}
          <g clipPath={cut ? "url(#clawCut)" : undefined}>
            {[[-70, 17], [0, 0], [70, -17]].map(([y, a], i) => (
              <g key={y} transform={`translate(-30,${y}) rotate(${a + flex * (i - 1)})`}>
                <path d="M-190,-6 Q-262,-40 -330,38 Q-250,24 -180,40Z" fill="#d8c79a" />
                <path d="M-226,-10 Q-262,-10 -286,8" fill="none" stroke="#f4ead0" strokeWidth={7} />
                <path d="M70,-36 H-96 Q-128,-54 -156,-30 L-196,-22 Q-214,14 -190,38 L-150,36 Q-124,52 -96,38 H70Z" fill="#5f566d" />
                <path d="M-104,-28 q-20,30 0,58" fill="none" stroke="#332d3d" strokeWidth={6} />
              </g>
            ))}
            <path d="M-40,-96 Q120,-126 330,-96 L1400,-120 V130 L330,106 Q120,126 -40,92 Q-96,0 -40,-96Z" fill="#4d4658" />
            <path d="M70,-108 L112,-168 L138,-112Z M190,-114 L236,-176 L258,-108Z M320,-98 L366,-158 L388,-100Z" fill="#332d3d" />
            {[[70, -40], [150, 20], [230, -44], [300, 30], [110, 66], [390, -20]].map(([cx, cy], i) => <path key={i} d={`M${cx - 24},${cy} l24,-18 l24,18`} fill="none" stroke="#6b6279" strokeWidth={8} />)}
          </g>
          {cut ? <><path d="M29,-108 L34,-80 L18,0 L32,80 L28,100" fill="none" stroke="#5fe3d0" strokeWidth={34} opacity={0.75} /><path d="M29,-108 L34,-80 L18,0 L32,80 L28,100" fill="none" stroke="#eafffb" strokeWidth={14} /><path d="M-40,-60 l30,-34 M-64,6 h40 M-44,66 l30,30" stroke="#eafffb" strokeWidth={12} /></> : null}
        </g>
      );
    }
    case "wheel_bucket": {
      // mop bucket on four little wheels, the front one bent and wobbling
      const roll = frame * 14;
      const wheel = (cx: number, bent: boolean) => (
        <g transform={`translate(${cx},-20) skewX(${bent ? 14 * Math.sin(frame / 2.2) : 0}) scale(${bent ? 0.78 : 1},1) rotate(${roll})`}><circle r={20} fill="#2d2420" /><path d="M-12,0 H12 M0,-12 V12" stroke="#c5ced6" strokeWidth={5} /></g>
      );
      return (
        <g {...ink}>
          <path d="M-72,-176 L72,-176 L56,-44 L-56,-44Z" fill="#e0b13a" />
          <ellipse cx={0} cy={-176} rx={72} ry={14} fill="#5a6671" />
          <path d="M-30,-190 h64 l-8,30 h-48Z" fill="#8895a1" />
          <path d="M-62,-120 H62" stroke="#f6dc8a" strokeWidth={7} />
          {wheel(-42, false)}{wheel(42, true)}
        </g>
      );
    }
    case "helmet":
      return (
        <g {...ink}>
          <path d="M-96,4 Q-104,-108 0,-112 Q104,-108 96,4 Q50,-16 0,-16 Q-50,-16 -96,4Z" fill="#c3cdd8" />
          <path d="M-12,-110 V-18 H12 V-110Z" fill="#8d97a1" strokeWidth={5} /><path d="M-70,-40 Q-68,-80 -36,-92" fill="none" stroke="#eef3f7" strokeWidth={9} />
          <path d="M0,-112 q-8,-40 34,-54 q-10,30 6,50Z" fill="#c4442f" />
        </g>
      );
    case "spoon":
      return <g {...ink}><path d="M-6,46 L-5,-60 H5 L6,46Z" fill="#c4ccd3" /><ellipse cy={-88} rx={23} ry={32} fill="#dfe6ec" /><ellipse cx={-4} cy={-90} rx={11} ry={19} fill="#a9b6c0" strokeWidth={3} /></g>;
    case "old_badge":
      // A lost work badge. Same man as the "portrait" prop; nobody mentions him.
      return (
        <g {...ink}>
          <path d="M-30,-168 Q-60,-230 20,-236 Q90,-238 40,-168" fill="none" stroke="#7c5a3a" strokeWidth={12} />
          <rect x={-116} y={-168} width={232} height={166} rx={12} fill="#e9dfc4" /><path d="M-116,-132 H116" strokeWidth={5} /><text x={0} y={-138} textAnchor="middle" fontFamily="sans-serif" fontWeight={900} fontSize={28} fill="#c43a3a" stroke="none">STAFF</text>
          <rect x={-100} y={-122} width={104} height={108} fill="#a9c4cf" strokeWidth={5} />
          <g transform="translate(-48,-10) scale(0.31)"><path d="M-110,-10 Q-100,-90 0,-90 Q100,-90 110,-10Z" fill="#4c6f8f" /><circle cy={-178} r={84} fill="#e8b48c" /><path d="M-88,-204 Q-80,-284 0,-284 Q80,-284 88,-204 H128 V-188 H-88Z" fill="#35516b" /><path d="M-52,-144 q24,-30 52,0 q28,-30 52,0 q-22,30 -52,14 q-30,16 -52,-14Z" fill="#8d8a86" /><circle cx={-30} cy={-184} r={10} fill={C.ink} /><circle cx={34} cy={-184} r={10} fill={C.ink} /></g>
          <path d="M24,-98 H96 M24,-74 H84 M24,-50 H96" stroke="#9c9072" strokeWidth={9} />
          <path d="M-116,-30 L-70,-2 H-116Z M60,-168 L116,-120 V-168Z" fill="#6b5a4a" opacity={0.75} strokeWidth={0} />
        </g>
      );
    case "goose": {
      const n = 7 * Math.sin(frame / 3);
      return (
        <g {...ink}>
          <path d="M-10,-40 V-4 h-26 M40,-40 V-4 h-26" fill="none" stroke={C.ink} strokeWidth={18} /><path d="M-10,-40 V-4 h-26 M40,-40 V-4 h-26" fill="none" stroke="#e8862e" strokeWidth={9} />
          <path d="M130,-130 Q80,-30 0,-34 Q-92,-40 -84,-120 Q-60,-170 10,-150 Q70,-150 130,-130Z" fill="#f6f3ea" />
          <path d={`M10,-120 Q${70},${-190 - 6 * n} 120,${-200 - 5 * n} Q110,-110 50,-78Z`} fill="#dcd8ca" />
          <path d={`M-34,-110 Q-96,-160 ${-66 + n},-262 L${-26 + n},-262 Q-46,-180 10,-140Z`} fill="#f6f3ea" /><circle cx={-48 + n} cy={-276} r={36} fill="#f6f3ea" />
          <path d={`M${-78 + n},-288 L${-136 + n},-286 L${-82 + n},-270Z M${-80 + n},-268 L${-126 + n},-256 L${-70 + n},-254Z`} fill="#e8862e" />
          <circle cx={-56 + n} cy={-282} r={8} fill={C.ink} /><path d={`M${-78 + n},-304 L${-44 + n},-292`} strokeWidth={9} />
        </g>
      );
    }
    case "sleeve":
      return <g {...ink}><path d="M-66,-20 Q-20,-52 60,-38 L70,18 L44,8 L34,30 L14,10 L-4,34 L-20,12 Q-50,20 -62,26Z" fill="#4c6f8f" /><path d="M-44,-30 L-36,20" stroke="#e9e4d2" strokeWidth={13} /></g>;
    case "slime":
      return (
        <g {...ink}>
          <path d="M-196,10 Q-206,-22 -150,-20 Q-130,-58 -84,-34 Q-30,-74 26,-36 Q76,-60 104,-26 Q190,-34 198,6 Q150,26 60,16 Q-60,30 -196,10Z" fill="#8fae3a" />
          <path d="M-120,-10 q30,-14 60,-2 M20,-16 q34,-10 60,4" fill="none" stroke="#d5ea7c" strokeWidth={8} />
          <circle cx={-20} cy={-58 - 4 * Math.sin(frame / 9)} r={13} fill="#b4d04f" /><circle cx={130} cy={-46 + 4 * Math.sin(frame / 11)} r={9} fill="#b4d04f" />
        </g>
      );
    case "chair":
      return <g {...ink}><path d="M-62,-330 V0 M62,-150 V0" stroke={C.ink} strokeWidth={26} /><path d="M-62,-330 V0 M62,-150 V0" stroke="#7a4f2c" strokeWidth={13} /><rect x={-76} y={-168} width={152} height={26} rx={6} fill="#96653b" /><path d="M-62,-318 V-190" stroke="#96653b" strokeWidth={20} /></g>;
    case "talon":
      // One claw bitten off the pit boss, with the torn end
      return (
        <g {...ink} strokeWidth={12}>
          <path d="M-20,-34 Q120,-50 200,26 Q110,14 -20,34Z" fill="#dcc48c" />
          <path d="M-24,-40 L20,-38 L6,-18 L24,-2 L4,14 L18,34 L-24,38Z" fill="#5d5868" />
        </g>
      );
    case "badge":
      return (
        <g {...ink}>
          <path d="M-14,-104 L-40,-160 M14,-104 L40,-160" stroke="#5fa8c9" strokeWidth={10} />
          <rect x={-74} y={-104} width={148} height={208} rx={14} fill="#f2f0e6" />
          <rect x={-22} y={-94} width={44} height={12} rx={6} fill={C.ink} />
          <path d="M-74,-66 H74 V-26 H-74Z" fill="#c43a3a" />
          <text x={0} y={-37} textAnchor="middle" fontFamily="sans-serif" fontWeight={900} fontSize={26} fill="#fff" stroke="none">STAFF</text>
          <text x={0} y={26} textAnchor="middle" fontFamily="sans-serif" fontWeight={900} fontSize={19} fill={C.ink} stroke="none">EXPENDABLE</text>
          <path d="M-50,52 H50 M-50,72 H20" strokeWidth={6} stroke="#9aa3ab" />
        </g>
      );
    case "name_badge":
      // The second staff card: this one has Milo's name on it. Hangs from the grip, so Nibs can hold it in his mouth
      return (
        <g {...ink}>
          <path d="M0,-6 L-34,34 M0,-6 L34,34" stroke="#5fa8c9" strokeWidth={10} />
          <rect x={-92} y={30} width={184} height={128} rx={14} fill="#f2f0e6" />
          <path d="M-92,46 H92 V84 H-92Z" fill="#c43a3a" />
          <text x={0} y={76} textAnchor="middle" fontFamily="sans-serif" fontWeight={900} fontSize={32} fill="#fff" stroke="none">STAFF</text>
          <text x={0} y={140} textAnchor="middle" fontFamily="sans-serif" fontWeight={900} fontSize={54} fill={C.ink} stroke="none">MILO</text>
        </g>
      );
    case "table":
      return (
        <g {...ink}>
          <path d="M-206,-200 V0 M206,-200 V0" strokeWidth={34} /><path d="M-206,-200 V-6 M206,-200 V-6" stroke="#6e4e38" strokeWidth={20} />
          <rect x={-250} y={-230} width={500} height={34} rx={6} fill="#9a7250" />
        </g>
      );
    case "plate_full":
    case "plate_half":
    case "plate_empty":
    case "plate_covered":
      return (
        <g {...ink}>
          {kind === "plate_full" ? <><path d="M-56,-4 Q-62,-62 -14,-62 Q4,-74 26,-58 Q62,-54 56,-4Z" fill="#e2a24a" /><circle cx={-26} cy={-28} r={13} fill="#c4503c" strokeWidth={5} /><path d="M10,-50 Q34,-40 30,-14" fill="none" stroke="#6f9a4a" strokeWidth={13} /></> : null}
          {kind === "plate_half" ? <><path d="M0,-4 L-6,-54 Q32,-68 56,-4Z" fill="#e2a24a" /><circle cx={24} cy={-26} r={11} fill="#c4503c" strokeWidth={5} /></> : null}
          <path d="M-84,-8 H84 Q66,14 40,14 H-40 Q-66,14 -84,-8Z" fill="#f4f1e6" />
          {kind === "plate_covered" ? <path d="M-64,-8 Q-60,-70 -22,-70 V-84 H22 V-70 Q60,-70 64,-8Z" fill="#8fb0c4" /> : null}
        </g>
      );
    case "coffee":
      return (
        <g {...ink}>
          {[-14, 12].map((x, i) => <path key={x} d={`M${x},-52 q${14 * Math.sin(frame / 9 + i)},-20 0,-36 q${-14 * Math.sin(frame / 9 + i)},-14 0,-26`} fill="none" stroke="#ffffff" strokeWidth={9} opacity={0.75} />)}
          <path d="M38,-20 q34,0 22,30 q-8,14 -26,10" fill="none" strokeWidth={13} />
          <path d="M-42,-36 H42 L34,44 H-34Z" fill="#f4f1e6" /><ellipse cy={-36} rx={42} ry={10} fill="#5a3a22" />
        </g>
      );
    case "coins":
      return <g {...ink} strokeWidth={5}>{[[-58, 0], [-10, 0], [-10, -14], [42, 0], [42, -14], [42, -28]].map(([x, y], i) => <ellipse key={i} cx={x} cy={y} rx={30} ry={12} fill="#e2b84a" />)}</g>;
    case "book":
      return <g {...ink}><path d="M0,-34 Q-36,-54 -70,-40 V40 Q-36,28 0,46 Q36,28 70,40 V-40 Q36,-54 0,-34Z" fill="#f6f1e2" /><path d="M0,-34 V46" /><path d="M-54,-18 h36 M-54,0 h36 M20,-18 h34 M20,0 h34" strokeWidth={4} stroke="#8a8398" /></g>;
    case "cap":
      return <g {...ink}><path d="M-70,6 Q-74,-56 0,-56 Q66,-56 66,6Z" fill="#35516b" /><path d="M-72,4 H60 Q104,6 100,24 H-50Z" fill="#28405a" /><circle cx={0} cy={-24} r={15} fill="#f2f0e6" strokeWidth={5} /></g>;
    case "pen":
      return <g {...ink}><path d="M-60,-10 H80 V10 H-60 L-92,0Z" fill="#2f6fd6" /><path d="M-60,-10 L-92,0 L-60,10Z" fill="#f4f1e6" /></g>;
    case "dragon": {
      const f = 14 * Math.sin(frame / 3);
      return (
        <g {...ink}>
          <path d="M-60,-20 Q-120,-30 -100,-70" fill="none" strokeWidth={22} /><path d="M-60,-20 Q-120,-30 -100,-70" fill="none" stroke="#7fc06a" strokeWidth={10} />
          <path d={`M-20,-70 Q-60,${-150 - f} -96,${-128 - f} Q-70,-90 -40,-50Z`} fill="#e2a24a" />
          <ellipse cx={-16} cy={-36} rx={58} ry={36} fill="#7fc06a" /><ellipse cx={-10} cy={-22} rx={34} ry={18} fill="#f3e3a4" strokeWidth={4} />
          <circle cx={46} cy={-86} r={44} fill="#7fc06a" /><path d="M26,-124 l-6,-26 l24,16 M54,-128 l10,-24 l12,28" fill="#f3e3a4" strokeWidth={5} />
          <circle cx={56} cy={-94} r={11} fill={C.ink} /><path d="M44,-66 q20,12 40,-2" fill="none" />
        </g>
      );
    }
    case "mic":
      return <g {...ink}><path d="M0,-370 V-10" strokeWidth={14} /><ellipse cy={-6} rx={58} ry={12} fill="#4b4f58" /><circle cy={-392} r={34} fill="#8895a1" /><path d="M-30,-398 H30 M-26,-380 H26" strokeWidth={4} /></g>;
    case "portrait":
      // The wrong janitor, on an easel, with flowers
      return (
        <g {...ink}>
          <path d="M-110,-180 L-150,0 M110,-180 L150,0" strokeWidth={16} />
          <rect x={-170} y={-560} width={340} height={400} fill="#c9a24a" /><rect x={-138} y={-528} width={276} height={336} fill="#a9c4cf" />
          <path d="M-110,-192 Q-100,-290 0,-290 Q100,-290 110,-192Z" fill="#4c6f8f" /><circle cy={-370} r={84} fill="#e8b48c" />
          <path d="M-88,-396 Q-80,-476 0,-476 Q80,-476 88,-396 H128 V-380 H-88Z" fill="#35516b" />
          <path d="M-46,-336 q22,-26 46,0 q24,-26 46,0 q-20,26 -46,12 q-26,14 -46,-12Z" fill="#8d8a86" /><circle cx={-30} cy={-376} r={8} fill={C.ink} /><circle cx={34} cy={-376} r={8} fill={C.ink} />
          {[-150, -92, -34, 30, 92, 150].map((x, i) => <g key={x}><path d={`M${x},-20 V-76`} stroke="#5f8a4a" strokeWidth={9} /><circle cx={x} cy={-92 - (i % 2) * 22} r={28} fill={["#f3a8b4", "#fff3b0", "#ffffff"][i % 3]} /><circle cx={x} cy={-92 - (i % 2) * 22} r={9} fill="#e2b84a" strokeWidth={4} /></g>)}
        </g>
      );
    case "glove": {
      const tug = Math.min(1, frame / 22);
      return (
        <g {...ink} strokeWidth={10}>
          <path d="M-70,230 V60 H78 V230Z" fill="#332c40" />
          <g transform={`translate(0,${26 - 40 * tug})`}>
            <path d="M-86,150 V20 Q-140,-20 -150,-84 Q-136,-112 -110,-90 L-74,-34 V-180 Q-58,-206 -38,-180 V-70 V-212 Q-18,-236 4,-212 V-70 V-200 Q24,-222 44,-200 V-64 V-160 Q62,-180 82,-160 V60 L92,150Z" fill="#5a5370" />
            <path d="M-86,116 H90" stroke="#e2b84a" strokeWidth={14} /><path d="M-52,-20 Q0,6 60,-18" fill="none" strokeWidth={6} />
          </g>
        </g>
      );
    }
    case "sandwich":
      return <g {...ink}><path d="M-76,-40 Q0,-70 44,-44 q-22,16 0,30 q-20,14 -4,30 H-70Z" fill="#e0b070" /><path d="M-74,-14 H40" stroke="#6f9a4a" strokeWidth={14} /><path d="M-74,2 H34" stroke="#c4503c" strokeWidth={9} /></g>;
    case "watch":
      return (
        <g {...ink} strokeWidth={6}>
          <path d="M0,0 V20" stroke="#e2b84a" strokeWidth={8} />
          <circle cx={0} cy={56} r={36} fill="#e2b84a" />
          <circle cx={0} cy={56} r={25} fill="#f6f1e2" strokeWidth={4} />
          <path d="M0,56 V38 M0,56 L13,62" strokeWidth={5} fill="none" />
        </g>
      );
    case "boot":
      return (
        <g {...ink}>
          <path d="M-46,-116 H18 L16,-54 Q74,-44 76,-12 H-46Z" fill="#3a3f47" />
          <rect x={-52} y={-14} width={132} height={16} rx={5} fill="#23262c" />
          <ellipse cx={-14} cy={-116} rx={33} ry={10} fill="#1a1413" />
          <path d="M-4,-88 h18 M-4,-70 h18" strokeWidth={5} stroke="#d9c3a5" />
        </g>
      );
    case "dead_rat":
      // A dustrat on its back, feet up
      return <g transform="scale(1,-1) translate(0,150)"><Dustrat x={0} floor={0} frame={0} angry={false} dead /></g>;
    case "lantern":
      return (
        <g {...ink}>
          <path d="M-22,34 Q0,-26 22,34" fill="none" strokeWidth={5} />
          <circle cx={0} cy={76} r={110} fill="#ffb45c" opacity={0.2 + 0.03 * Math.sin(frame / 4)} stroke="none" />
          <rect x={-28} y={40} width={56} height={72} rx={10} fill="#ffd98a" />
          <rect x={-34} y={30} width={68} height={14} rx={4} fill="#4b4f58" />
          <rect x={-34} y={106} width={68} height={14} rx={4} fill="#4b4f58" />
        </g>
      );
  }
};

/** How a prop sits in a hand: rotation in degrees for a right facing character. */
export const HOLD_ANGLE: Partial<Record<PropName, number>> = { sword: 24, pipe: -20, mop: 4, broom: 4 };
/** Long props lie flat when dropped. */
export const LONG: PropName[] = ["mop", "broom", "sword"];

/** A prop resting on the floor at x. state broken = snapped in two pieces, dropped = lying flat. */
export const PlacedProp: React.FC<{ kind: PropName; x: number; floor: number; scale: number; lift?: number; state?: "whole" | "dropped" | "broken"; frame: number; flip?: boolean; angle?: number }> = ({
  kind, x, floor, scale, lift = 0, state = "whole", frame, flip, angle = 0,
}) => {
  const [l, t, r, b] = PROP_BOX[kind];
  const lying = state !== "whole" && LONG.includes(kind);
  const h = lying ? r - l : b - t;
  const cy = lying ? -h / 2 : -b;
  const shift = lying ? `rotate(90) translate(0,${-(t + b) / 2})` : "";
  const id = `brk-${kind}-${Math.round(x)}`;
  const art = <PropArt kind={kind} frame={frame} />;
  const mid = lying ? (t + b) / 2 : (l + r) / 2;
  return (
    <g transform={`translate(${x},${floor - lift}) scale(${(flip ? -1 : 1) * scale},${scale}) rotate(${angle})`}>
      {state === "broken" ? (
        <g transform={`translate(0,${cy})`}>
          <defs>
            <clipPath id={`${id}a`}>{lying ? <path d={`M-400,-400 H400 V${mid - 12} L30,${mid + 16} L-10,${mid - 16} L-60,${mid + 10} L-400,${mid}Z`} /> : <path d={`M-400,-400 H${mid - 8} L${mid + 14},-20 L${mid - 14},30 L${mid + 8},400 H-400Z`} />}</clipPath>
            <clipPath id={`${id}b`}>{lying ? <path d={`M-400,400 H400 V${mid - 12} L30,${mid + 16} L-10,${mid - 16} L-60,${mid + 10} L-400,${mid}Z`} /> : <path d={`M400,-400 H${mid - 8} L${mid + 14},-20 L${mid - 14},30 L${mid + 8},400 H400Z`} />}</clipPath>
          </defs>
          <g transform="translate(-34,0) rotate(-9)"><g transform={shift}><g clipPath={`url(#${id}b)`}>{art}</g></g></g>
          <g transform="translate(38,6) rotate(12)"><g transform={shift}><g clipPath={`url(#${id}a)`}>{art}</g></g></g>
        </g>
      ) : (
        <g transform={`translate(0,${cy}) ${shift}`}>{art}</g>
      )}
    </g>
  );
};

export const EAT_FLY = 9;
export const EAT_FRAMES = 32;

/** A prop flying from (x0,y0) into Nibs's mouth at (mx,my), then sliding in, bite by bite. t = frames since the bite started. */
export const EatenProp: React.FC<{ kind: PropName; t: number; x0: number; y0: number; mx: number; my: number; facing: number; scale: number; id: string }> = ({ kind, t, x0, y0, mx, my, facing, scale, id }) => {
  if (t < 0 || t > EAT_FRAMES + 14) return null;
  const [l, top, r, b] = PROP_BOX[kind];
  const vertical = b - top > r - l;
  const len = (vertical ? b - top : r - l) * scale;
  const cx = (l + r) / 2;
  const cy = (top + b) / 2;
  const fly = Math.min(1, t / EAT_FLY);
  const chewT = Math.max(0, Math.min(1, (t - EAT_FLY) / (EAT_FRAMES - EAT_FLY)));
  const eaten = Math.min(1, Math.ceil(chewT * 4) / 4) * 0.6 + chewT * 0.4; // four visible gulps
  // centre of the prop, long axis level with the mouth
  const px = x0 + (mx + (facing * len) / 2 - x0) * fly - facing * len * eaten;
  const py = y0 + (my - y0) * fly - Math.sin(Math.PI * fly) * 70 * scale;
  const rot = (vertical ? 90 * facing : 0) * fly + (1 - fly) * 200 * (fly > 0 ? 1 : 0) * 0.3;
  return (
    <g>
      <defs>
        <clipPath id={id}><rect x={facing > 0 ? mx : mx - 9000} y={-9000} width={9000} height={20000} /></clipPath>
      </defs>
      {chewT < 1 ? (
        <g clipPath={fly >= 1 ? `url(#${id})` : undefined}>
          <g transform={`translate(${px},${py}) rotate(${rot}) scale(${scale}) translate(${-cx},${-cy})`}><PropArt kind={kind} /></g>
        </g>
      ) : null}
      {t > EAT_FLY
        ? Array.from({ length: 12 }, (_, i) => {
            const born = EAT_FLY + (i % 4) * 6;
            const a = t - born;
            if (a < 0 || a > 16) return null;
            const vx = facing * (3 + ((i * 7) % 9)) * scale * 2.4;
            const vy = (-9 - ((i * 5) % 8)) * scale * 2;
            const sz = (9 + ((i * 3) % 8)) * scale * 1.3;
            return <rect key={i} x={mx + vx * a} y={my + vy * a + 1.5 * scale * a * a} width={sz} height={sz} fill={["#dfe6ec", "#ffd98a", "#8d97a1"][i % 3]} stroke={C.ink} strokeWidth={2} transform={`rotate(${a * 25} ${mx + vx * a} ${my + vy * a})`} />;
          })
        : null}
    </g>
  );
};
