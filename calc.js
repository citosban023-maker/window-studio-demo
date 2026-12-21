import {limits,rates,colors,glass,services,sashes,note} from './config'
export const money=n=>n==null?'—':n.toLocaleString('ru-RU')+' ₽'
export const invalid=(o,k)=>!Number.isInteger(+o[k])||+o[k]<limits[k][1]||+o[k]>limits[k][2]
export const area=o=>o.w*o.h/1e6
export const nameOf=o=>o.name.trim()||'Окно'
export function cost(o){
 if(['w','h',...(o.sill?['depth']:[])].some(k=>invalid(o,k)))return {rows:[],total:null}
 // За м² рамы и за каждую перегородку. Остальные строки округляем отдельно.
 const perArea=rate=>Math.round(area(o)*rate)
 const rows=[
 ['Конструкция',perArea(rates.frame)+(o.parts.length-1)*rates.divider],
 ...o.parts.map((v,i)=>['Створка '+(i+1)+' · '+sashes[v][0],sashes[v][1]]),
 ['Стекло · '+glass[o.g][0],perArea(glass[o.g][1])],
 ['Профиль · '+colors[o.color][0],perArea(colors[o.color][2])]]
 // Площадь подоконника, сетки поштучно и фиксированная ставка за услугу на окно.
 if(o.sill)rows.push(['Подоконник '+o.depth+' мм',Math.round(o.w*o.depth*rates.sill/1e6)])
 for(const i of o.nets)rows.push(['Сетка · створка '+(i+1),rates.net])
 for(const k in services)if(o[k])rows.push(services[k])
 return {rows,total:rows.reduce((s,row)=>s+row[1],0)}
}
export function summary(items,total){
 return items.map(o=>[nameOf(o)+' · '+o.w+' × '+o.h+' мм',...cost(o).rows.map(([t,v])=>t+' — '+money(v)),'Итого '+money(cost(o).total)].join('\n')).join('\n\n')+'\n\nВсего '+money(total)+'\n'+note
}
