'use client';
import {useMemo} from 'react';
import {NextStudio} from 'next-sanity/studio';
import makeConfig from './config';
export default function StudioClient({preview}:{preview:boolean}){const config=useMemo(()=>makeConfig(preview),[preview]);return <div style={{position:'fixed',inset:0,zIndex:2147483000,overflow:'auto',background:'#fff'}}><NextStudio config={config}/></div>;}
