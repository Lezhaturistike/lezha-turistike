import StudioClient from '../StudioClient';
export default function AkrolisAdmin(){return <StudioClient preview={process.env.VERCEL_ENV==='preview'||process.env.NEXT_PUBLIC_VERCEL_ENV==='preview'}/>;}
