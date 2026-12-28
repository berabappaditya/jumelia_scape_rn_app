import React from 'react';
import Svg, { Circle, Ellipse, G, Path, Rect } from 'react-native-svg';
import type { ItemName } from '../../content/compost';

/**
 * The things that go into a compost, drawn on a 48 × 48 grid.
 *
 * Used in two places on purpose: large in the "what you need" grid and small as
 * they fall into the pot. Meeting the same drawing twice is what lets a reader
 * follow the steps without reading ingredient names.
 *
 * These hues are illustration only, like the botanical ones in gen-plants.py.
 * They never reach `colour`.
 */

const INK = '#1A2E1A';

const face = (x: number, y: number) => (
  <G>
    <Circle cx={x - 3.5} cy={y} r={1.3} fill={INK} />
    <Circle cx={x + 3.5} cy={y} r={1.3} fill={INK} />
    <Path d={`M${x - 2.4} ${y + 3} q2.4 2.4 4.8 0`} stroke={INK} strokeWidth={1.2} fill="none" strokeLinecap="round" />
  </G>
);

const ART: Record<ItemName, React.ReactNode> = {
  dryLeaf: (
    <G>
      <Path d="M8 40 C6 20 20 7 42 6 C43 27 31 43 8 40Z" fill="#C98A3D" />
      <Path d="M8 40 L36 12 M18 30 L17 19 M25 23 L24 13 M19 29 L31 31 M26 22 L37 23" stroke="#8C5A22" strokeWidth={1.8} fill="none" strokeLinecap="round" />
    </G>
  ),
  greenLeaf: (
    <G>
      <Path d="M8 40 C6 20 20 7 42 6 C43 27 31 43 8 40Z" fill="#6FA55F" />
      <Path d="M8 40 L36 12 M18 30 L17 19 M26 22 L37 23" stroke="#3F6B3F" strokeWidth={1.8} fill="none" strokeLinecap="round" />
    </G>
  ),
  sickLeaf: (
    <G>
      <Path d="M8 40 C6 20 20 7 42 6 C43 27 31 43 8 40Z" fill="#B9B45A" />
      <Path d="M8 40 L36 12" stroke="#7F7A2E" strokeWidth={1.8} strokeLinecap="round" />
      <Circle cx={20} cy={20} r={3.6} fill="#5B4326" />
      <Circle cx={31} cy={25} r={3} fill="#5B4326" />
      <Circle cx={30} cy={12} r={2.2} fill="#5B4326" />
      <Circle cx={19} cy={33} r={2.2} fill="#5B4326" />
    </G>
  ),
  peel: (
    <G>
      <Path d="M24 6 C27 14 27 18 25 23 C34 23 41 29 43 38 C35 37 29 34 25 29 C24 35 20 40 12 43 C11 35 14 29 20 24 C14 25 9 24 5 20 C11 15 17 15 21 18 C20 14 21 9 24 6Z" fill="#F0C541" />
      <Path d="M24 12 C25 18 24 22 23 25 M27 26 C32 28 36 31 39 35 M21 28 C18 32 16 36 15 39" stroke="#C99A1F" strokeWidth={1.6} fill="none" strokeLinecap="round" />
    </G>
  ),
  eggshell: (
    <G>
      <Path d="M9 25 L15 20 L20 26 L25 19 L31 26 L36 20 L40 25 C40 36 33 42 24 42 C15 42 9 36 9 25Z" fill="#F6E9DA" stroke="#D3BCA2" strokeWidth={1.5} />
      <Path d="M15 32 C17 36 20 38 24 38" stroke="#D3BCA2" strokeWidth={1.5} fill="none" strokeLinecap="round" />
    </G>
  ),
  paper: (
    <G>
      <Path d="M10 8 H32 L39 15 V41 H10Z" fill="#EDEAE2" stroke="#C6C0B2" strokeWidth={1.5} />
      <Path d="M15 18 H33 M15 24 H33 M15 30 H27" stroke="#A9A394" strokeWidth={1.8} strokeLinecap="round" />
    </G>
  ),
  cocopeat: (
    <G>
      <Path d="M5 40 C8 26 16 19 24 19 C33 19 41 27 43 40Z" fill="#A0693B" />
      <Path d="M13 33 l6 -3 M22 27 l5 3 M29 34 l6 -2 M19 37 l5 -2 M31 26 l3 3" stroke="#D09A64" strokeWidth={1.8} strokeLinecap="round" />
    </G>
  ),
  soil: (
    <G>
      <Path d="M5 40 C8 26 16 18 24 18 C33 18 41 27 43 40Z" fill="#6B4A30" />
      <Circle cx={18} cy={30} r={2} fill="#8D6848" />
      <Circle cx={28} cy={26} r={1.7} fill="#8D6848" />
      <Circle cx={32} cy={35} r={2.2} fill="#8D6848" />
      <Circle cx={23} cy={36} r={1.5} fill="#4C3320" />
    </G>
  ),
  compost: (
    <G>
      <Path d="M5 41 C8 27 16 20 24 20 C33 20 41 28 43 41Z" fill="#3E2B1E" />
      <Circle cx={17} cy={33} r={2} fill="#5E4531" />
      <Circle cx={30} cy={34} r={2.2} fill="#5E4531" />
      <Path d="M24 21 C24 15 24 13 24 11 M24 14 C19 14 17 11 17 7 C22 7 24 10 24 14 C24 9 27 6 32 6 C32 11 29 14 24 14" stroke="#4F8A45" strokeWidth={1.6} fill="#7DB56B" strokeLinejoin="round" />
    </G>
  ),
  dung: (
    <G>
      <Ellipse cx={24} cy={36} rx={18} ry={7} fill="#6E5434" />
      <Ellipse cx={24} cy={28} rx={13.5} ry={6.5} fill="#7E6240" />
      <Ellipse cx={24} cy={21} rx={8.5} ry={5} fill="#8F724D" />
      <Path d="M17 20 C20 17 26 17 30 19" stroke="#A98C64" strokeWidth={1.6} fill="none" strokeLinecap="round" />
    </G>
  ),
  urine: (
    <G>
      <Path d="M19 6 H29 V14 L36 21 V40 Q36 43 33 43 H15 Q12 43 12 40 V21 L19 14Z" fill="#EEF3EE" stroke="#A9BBAA" strokeWidth={1.5} />
      <Path d="M14 25 H34 V39 Q34 41 32 41 H16 Q14 41 14 39Z" fill="#E6B93C" />
      <Rect x={17.5} y={4} width={13} height={6} rx={1.5} fill="#5C8A5C" />
    </G>
  ),
  ghee: (
    <G>
      <Path d="M10 16 H38 L36 39 Q35.6 43 32 43 H16 Q12.4 43 12 39Z" fill="#F4C64A" />
      <Path d="M10 16 H38 L37.4 23 C31 28 28 21 22 25 C17 28 14 25 10.7 24Z" fill="#FBE291" />
      <Rect x={8} y={10} width={32} height={7} rx={3} fill="#A04826" />
    </G>
  ),
  milk: (
    <G>
      <Path d="M15 18 L12 24 V39 Q12 43 16 43 H32 Q36 43 36 39 V24 L33 18Z" fill="#FFFFFF" stroke="#B9C6D2" strokeWidth={1.6} />
      <Rect x={15} y={9} width={18} height={9} rx={2} fill="#7FA8C9" />
      <Path d="M24 26 C28 31 28 36 24 36 C20 36 20 31 24 26Z" fill="#7FA8C9" />
    </G>
  ),
  curd: (
    <G>
      <Path d="M6 22 H42 C42 34 35 42 24 42 C13 42 6 34 6 22Z" fill="#B85C38" />
      <Ellipse cx={24} cy={22} rx={18} ry={6} fill="#FFFDF6" stroke="#E4D9C4" strokeWidth={1.2} />
      <Path d="M16 22 C19 19 23 25 27 21 C29 19 31 20 33 22" stroke="#DCD0B8" strokeWidth={1.6} fill="none" strokeLinecap="round" />
    </G>
  ),
  coconut: (
    <G>
      <Path d="M24 11 C36 11 43 19 42 29 C41 38 33 43 24 43 C15 43 7 38 6 29 C5 19 12 11 24 11Z" fill="#7DB04F" />
      <Ellipse cx={24} cy={16} rx={10} ry={4.2} fill="#FBF7EA" />
      <Ellipse cx={24} cy={16.4} rx={6} ry={2.3} fill="#CFE3E6" />
      <Path d="M28 16 L34 3" stroke="#D96A72" strokeWidth={2.6} strokeLinecap="round" />
      <Path d="M12 27 C13 33 16 37 20 39" stroke="#A7D07A" strokeWidth={2} fill="none" strokeLinecap="round" />
    </G>
  ),
  jaggery: (
    <G>
      <Path d="M8 38 L12 17 Q13 13 17 13 H31 Q35 13 36 17 L40 38 Q40 41 37 41 H11 Q8 41 8 38Z" fill="#C5822B" />
      <Path d="M12 17 Q13 13 17 13 H31 Q35 13 36 17 L35 20 H13Z" fill="#E0A24A" />
      <Path d="M17 28 h5 M27 33 h5 M28 25 h3" stroke="#8F5A17" strokeWidth={1.8} strokeLinecap="round" />
    </G>
  ),
  banana: (
    <G>
      <Path d="M12 8 L17 6 C18 20 27 30 42 32 L42 36 C24 42 8 28 12 8Z" fill="#F4CF4A" />
      <Path d="M15 12 C17 25 27 34 40 34" stroke="#CDA023" strokeWidth={1.5} fill="none" strokeLinecap="round" />
      <Path d="M12 8 L17 6 L16 2 L12 3Z" fill="#6B5A2A" />
      <Path d="M20 27 l2 2 M27 33 l2 1 M16 21 l1 2" stroke="#8C6A1C" strokeWidth={2} strokeLinecap="round" />
    </G>
  ),
  besan: (
    <G>
      <Path d="M10 24 C13 13 19 10 24 10 C29 10 35 13 38 24Z" fill="#F3D77C" />
      <Path d="M6 24 H42 C42 35 35 42 24 42 C13 42 6 35 6 24Z" fill="#8FA6B2" />
      <Path d="M11 29 C13 34 16 37 20 38" stroke="#C4D2DA" strokeWidth={2} fill="none" strokeLinecap="round" />
    </G>
  ),
  khali: (
    <G>
      <Path d="M5 30 L19 23 L30 30 L16 39Z" fill="#A98B3A" />
      <Path d="M5 30 V35 L16 44 V39Z M30 30 V35 L16 44 V39Z" fill="#7F6724" />
      <Path d="M20 17 L32 9 L43 16 L31 25Z" fill="#BD9F4B" />
      <Path d="M20 17 V21 L31 30 V25Z M43 16 V21 L31 30 V25Z" fill="#8E742C" />
      <Circle cx={31} cy={16} r={1.4} fill="#6B561A" />
      <Circle cx={17} cy={31} r={1.4} fill="#6B561A" />
    </G>
  ),
  feed: (
    <G>
      <Path d="M18 6 H30 V13 L37 20 V40 Q37 43 34 43 H14 Q11 43 11 40 V20 L18 13Z" fill="#CB9437" />
      <Rect x={16.5} y={4} width={15} height={6} rx={1.5} fill="#A04826" />
      <Rect x={11} y={23} width={26} height={14} fill="#FBF3DC" />
      <Path d="M18 34 C17 28 22 25 30 25 C30 31 26 35 18 34Z" fill="#6FA55F" />
    </G>
  ),
  water: (
    <G>
      <Path d="M24 5 C33 17 38 23 38 30 C38 38 32 43 24 43 C16 43 10 38 10 30 C10 23 15 17 24 5Z" fill="#6FB3D2" />
      <Path d="M16 30 C16 35 19 38 23 38.5" stroke="#CBE6F1" strokeWidth={2.6} fill="none" strokeLinecap="round" />
    </G>
  ),
  worm: (
    <G>
      <Path d="M6 36 C12 22 18 44 25 32 C31 21 33 24 36 16" stroke="#C9606E" strokeWidth={8} fill="none" strokeLinecap="round" />
      <Path d="M16 29 l3 5 M27 24 l5 4" stroke="#E79AA2" strokeWidth={2} strokeLinecap="round" />
      <Circle cx={36} cy={15} r={7} fill="#D8707D" />
      {face(36, 13)}
    </G>
  ),
  meat: (
    <G>
      <Path d="M6 24 C12 12 28 12 35 24 L43 16 V33 L35 25 C28 37 12 37 6 24Z" fill="#8FB0C0" />
      <Circle cx={14} cy={22} r={2} fill={INK} />
      <Path d="M20 18 C22 22 22 27 20 31 M27 19 C29 22 29 27 27 30" stroke="#5F8496" strokeWidth={1.7} fill="none" strokeLinecap="round" />
    </G>
  ),
  oil: (
    <G>
      <Path d="M20 4 H28 V12 C34 15 36 19 36 24 V40 Q36 43 33 43 H15 Q12 43 12 40 V24 C12 19 14 15 20 12Z" fill="#E9A92F" />
      <Rect x={18.5} y={3} width={11} height={5} rx={1.5} fill="#A04826" />
      <Rect x={12} y={25} width={24} height={11} fill="#FBF3DC" />
      <Path d="M24 26.5 C27 30 27 34 24 34 C21 34 21 30 24 26.5Z" fill="#E9A92F" />
    </G>
  ),
  citrus: (
    <G>
      <Circle cx={24} cy={25} r={17} fill="#F2A23A" />
      <Circle cx={24} cy={25} r={13.6} fill="#FCE3B4" />
      <Path d="M24 25 L24 13 A12 12 0 0 1 34 19Z M24 25 L35 22 A12 12 0 0 1 33 33Z M24 25 L31 35 A12 12 0 0 1 19 36Z M24 25 L16 34 A12 12 0 0 1 12 25Z M24 25 L12.5 21 A12 12 0 0 1 21 13.5Z" fill="#F5B451" />
    </G>
  ),
  plastic: (
    <G>
      <Path d="M12 18 H36 L39 42 H9Z" fill="#BFD8DE" stroke="#86AAB4" strokeWidth={1.5} strokeLinejoin="round" />
      <Path d="M17 18 C17 5 31 5 31 18" stroke="#86AAB4" strokeWidth={2.4} fill="none" strokeLinecap="round" />
      <Path d="M18 26 L20 37 M29 25 L28 34" stroke="#EAF4F6" strokeWidth={2.2} strokeLinecap="round" />
    </G>
  ),
};

export const ItemArt = ({ name, size = 48 }: { name: ItemName; size?: number }) => (
  <Svg width={size} height={size} viewBox="0 0 48 48">
    {ART[name]}
  </Svg>
);
