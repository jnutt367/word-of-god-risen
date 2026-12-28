"use client";
/** Golden light motes fixed site-wide (Jason, Dec 28, 2026):
 * like the Christmas snow that travelled through the scroll,
 * motes rise through every page. Decorative, pointer-events-none,
 * transform/opacity only, reduced-motion hides them entirely. */
function seeded(seed:number){let s=seed>>>0;return()=>{s=(s*1664525+1013904223)>>>0;return s/4294967296;};}
const MOTES=(()=>{const rnd=seeded(20261228);return Array.from({length:28},()=>({left:rnd()*100,size:2+rnd()*3,duration:14+rnd()*12,delay:-rnd()*26,sway:(rnd()-0.5)*44,opacity:0.2+rnd()*0.4}));})();
export default function GoldenMotes(){return(<div aria-hidden="true" className="pointer-events-none fixed inset-0 z-[55] overflow-hidden">{MOTES.map((m,i)=>(<span key={i} className="vine-mote absolute bottom-0 rounded-full" style={{left:`${m.left}%`,width:m.size,height:m.size,opacity:m.opacity,background:"radial-gradient(circle, #ffe9a8 0%, #d4af37 55%, transparent 75%)",boxShadow:"0 0 8px 2px rgba(212,175,55,0.45)",animationDuration:`${m.duration}s`,animationDelay:`${m.delay}s`,"--vine-sway":`${m.sway}px`} as React.CSSProperties}/>))}</div>);}
