import React from 'react'
import {colors,sashes} from './config'
import {invalid} from './calc'
export default function Drawing({o,mini=false}){
 if(invalid(o,'w')||invalid(o,'h'))return <p>Проверьте размеры окна</p>
 const scale=Math.min(420/o.w,255/o.h),w=o.w*scale,h=o.h*scale,n=o.parts.length
 const frame=colors[o.color],f=Math.min(11,w/(n*6),h/6),a=(w-2*f)/n
 const desc=o.w+' × '+o.h+' мм. Профиль — '+frame[0]+'. '+o.parts.map((v,i)=>i+1+' — '+sashes[v][0]).join(', ')
 return <svg viewBox={mini?'0 0 '+w+' '+h:'-270 -170 540 340'} role="img" aria-label={desc}>
 <g transform={mini?'':'translate('+(-w/2+13)+' '+(-h/2+15)+')'} stroke="#78868a" strokeWidth="1.2" fill={frame[1]}>
 <rect width={w} height={h}/>
 {o.parts.map((v,i)=>{
 const b=v?f:2,W=a-2*b,H=h-2*f-2*b,right=i===n-1&&n>1
 return <g key={i} transform={'translate('+(f+i*a)+' '+f+')'}>
 <rect width={a} height={h-2*f}/>
 <g transform={'translate('+b+' '+b+')'}>
 <rect width={W} height={H} fill={['#dbe7ed','#d5e6e2','#cedde8'][o.g]}/>
 <path d={'M0 0H'+W*.75+'L0 '+H*.72+'Z'} fill="#fff" opacity=".34" stroke="none"/>
 {v>0&&<g fill="none" stroke="#405966" strokeWidth="1.8">
 <path d={'M'+(right?W:0)+' 0 L'+(right?0:W)+' '+H/2+' L'+(right?W:0)+' '+H}/>
 {v===2&&<path d={'M0 '+H+' L'+W/2+' 0 L'+W+' '+H} strokeDasharray="6 4"/>}
 <path d={'M'+(right?-b/2:W+b/2)+' '+(H/2-3)+'v12'} strokeWidth="3" strokeLinecap="round"/></g>}
 </g></g>})}
 {!mini&&<g fill="none"><path d={'M0 -7v-18M0 -17H'+w+'M'+w+' -7v-18M-7 0h-18M-17 0V'+h+'M-7 '+h+'h-18'}/>
 <g stroke="none" fill="#334955" textAnchor="middle" fontSize="17"><text x={w/2} y="-26">{o.w} мм</text><text transform={'translate(-27 '+h/2+') rotate(-90)'}>{o.h} мм</text></g></g>}
 </g></svg>
}
