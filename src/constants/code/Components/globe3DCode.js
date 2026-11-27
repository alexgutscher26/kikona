import code from '@content/Components/Globe3D/Globe3D.jsx?raw';
import css from '@content/Components/Globe3D/Globe3D.css?raw';
import tailwind from '@tailwind/Components/Globe3D/Globe3D.jsx?raw';
import tsCode from '@ts-default/Components/Globe3D/Globe3D.tsx?raw';
import tsTailwind from '@ts-tailwind/Components/Globe3D/Globe3D.tsx?raw';

export const globe3D = {
  dependencies: `three
@react-three/fiber
motion`,
  usage: `import Globe3D from './Globe3D';

const team = [
  { name: 'Maya Chen', label: 'San Francisco', lat: 37.77, lng: -122.42 },
  { name: 'Ava Patel', label: 'London', lat: 51.51, lng: -0.13 },
  { name: 'Kenji Sato', label: 'Tokyo', lat: 35.68, lng: 139.69 }
];

<Globe3D markers={team} />

// Show photos on the pins and react to a click
<Globe3D
  markers={team.map(member => ({ ...member, src: \`/avatars/\${member.name.split(' ')[0].toLowerCase()}.jpg\` }))}
  size={420}
  markerSize={44}
  atmosphereColor="#6366f1"
  onMarkerClick={marker => console.log(marker.name, marker.label)}
  dark
/>`,
  code,
  css,
  tailwind,
  tsCode,
  tsTailwind
};
