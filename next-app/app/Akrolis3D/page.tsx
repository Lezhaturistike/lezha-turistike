import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Akrolis 3D',
  description: 'Web GIS interaktiv 2D/3D për strukturat arkeologjike të Akropolit.',
  alternates: { canonical: '/Akrolis3D' },
};

export default function Akrolis3DPage() {
  return (
    <main style={{ position: 'fixed', inset: 0, zIndex: 2147483000, background: '#101b23' }}>
      <iframe
        title="Akrolis 3D – GIS i trashëgimisë"
        src="/akrolis3d-app/index.html"
        allowFullScreen
        style={{ width: '100%', height: '100%', border: 0, display: 'block' }}
      />
    </main>
  );
}
