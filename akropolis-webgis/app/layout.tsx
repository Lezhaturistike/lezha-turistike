import type {Metadata} from 'next';
import 'maplibre-gl/dist/maplibre-gl.css';
import './globals.css';
export const metadata:Metadata={title:'Akropolis | GIS i Trashëgimisë',description:'Hartë interaktive e strukturave arkeologjike dhe të dhënave LiDAR.'};
export default function RootLayout({children}:{children:React.ReactNode}){return <html lang="sq"><body>{children}</body></html>}
