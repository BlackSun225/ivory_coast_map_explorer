import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Ivory Coast Map Explorer',
  description:
    'Interactive map of Côte d\'Ivoire for comparing free tile/vector providers (OSM, MapTiler, Stadia Maps, Protomaps) and inspecting clicked locations via Nominatim/Overpass.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
