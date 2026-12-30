import React from 'react';
import {createRoot} from 'react-dom/client';
import 'maplibre-gl/dist/maplibre-gl.css';
import './style.css';
import Atlas from './components/Atlas';
createRoot(document.getElementById('root')!).render(<Atlas/>);
