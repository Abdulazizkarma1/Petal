import {useId} from 'react'
const petal='M-5 -6 C-16 -21 -19 -43 -6 -49 C6 -54 15 -45 13 -32 C12 -22 10 -15 5 -6Z'
export function Flower({fraction}:{fraction:number}) {
 const id=useId()
 return <g stroke="#282334" strokeWidth="1.7" strokeLinejoin="round" transform="rotate(11)">
  <defs><clipPath id={id}><path d={petal}/></clipPath></defs>
  {Array.from({length:8},(_,i)=><g key={i} transform={'rotate('+45*i+')'}>
  <path d={petal} fill="var(--petal-empty)" stroke="none"/>
  <g clipPath={'url(#'+id+')'}><rect x="-20" y="-52" width="40" height="52" stroke="none" fill="var(--petal-full)" className="petal-fill" style={{transform:'translateY('+52*(1-Math.min(1,Math.max(0,fraction*8-i)))+'px)'}}/></g>
  <path d={petal} fill="none"/></g>)}
  <circle r="16" fill="#FFD658"/>
  <g fill="#282334" stroke="none"><ellipse cx="-4.75" cy="-2.5" rx="1.25" ry="2.5"/><ellipse cx="4.75" cy="-2.5" rx="1.25" ry="2.5"/></g>
  <path d="M-5 4 C-3 8 3 8 5 4" strokeLinecap="round" fill="none"/>
 </g>
}
