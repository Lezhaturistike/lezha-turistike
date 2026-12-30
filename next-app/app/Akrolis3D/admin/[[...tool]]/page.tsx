'use client';
import {NextStudio} from 'next-sanity/studio';
import config from '../config';
export default function AkrolisAdmin(){return <div style={{position:'fixed',inset:0,zIndex:2147483000,overflow:'auto',background:'#fff'}}><NextStudio config={config}/></div>;}
