import React,{useState,useEffect,useRef} from 'react'
import {createRoot} from 'react-dom/client'
import {brand,title,intro,note,limits,rates,colors,glass,services,sashes,initial,examples,steps} from './config'
import {area,cost,invalid,money,nameOf,summary} from './calc'
import Drawing from './Drawing'
import './style.css'

const key='window-studio-v1'
function load(){
 try{const saved=JSON.parse(localStorage.getItem(key));if(saved?.items?.length&&saved.items[saved.id])return saved}catch{}
 return {items:[initial()],id:0}
}
function Request({items,total,close}){
 const ref=useRef(),[done,finish]=useState(false),[copy,setCopy]=useState('')
 const text=summary(items,total)
 useEffect(()=>{ref.current.showModal()},[])
 async function clipboard(){
 try{await navigator.clipboard.writeText(text);setCopy('Скопировано')}catch{setCopy('Выделите и скопируйте текст вручную')}
 }
 return <dialog ref={ref} onClose={close} aria-label="Демонстрационная заявка"><button className="close" aria-label="Закрыть" onClick={()=>ref.current.close()}>×</button>
 {done?<><h3>Демонстрационная заявка сформирована</h3><p>Данные остались на странице.</p><button className="primary" onClick={clipboard}>Скопировать расчёт</button><p role="status">{copy}</p>{copy&&copy!=='Скопировано'&&<textarea aria-label="Текст расчёта" readOnly onFocus={e=>e.target.select()} value={text} rows="10"/>}</>:
 <form autoComplete="off" onSubmit={e=>{e.preventDefault();finish(true)}}>
 <h3>Обсудить расчёт</h3>
 <label>Имя<input required pattern=".*\S.*" maxLength="70"/></label>
 <label>Телефон или Telegram<input required pattern=".*\S.*" placeholder="+7 … или @username"/></label>
 <label>Удобный способ связи<select required defaultValue=""><option disabled value="">Выберите способ</option><option>Телефон</option><option>Telegram</option></select></label>
 <label>Комментарий (необязательно)<textarea rows="2"/></label>
 {items.map((o,i)=><p key={i}>{nameOf(o)} · {o.w} × {o.h} мм — {money(cost(o).total)}</p>)}
 <strong>Всего {money(total)}</strong><small>{note}</small>
 <p>Это демо. Заявка никуда не отправляется</p><button className="primary">Сформировать заявку</button></form>}
 </dialog>
}
function App(){
 const [{items,id},set]=useState(load),[open,show]=useState(false),[menu,toggle]=useState(false),[msg,notify]=useState(''),[group,choose]=useState(0)
 const o=items[id],bills=items.map(cost),total=bills.some(b=>b.total===null)?null:bills.reduce((s,b)=>s+b.total,0)
 useEffect(()=>{try{localStorage.setItem(key,JSON.stringify({items,id}))}catch{}},[items,id])
 useEffect(()=>{if(msg){let t=setTimeout(()=>notify(''),3600);return ()=>clearTimeout(t)}},[msg])
 function update(patch){
 const next={...o,...patch}
 next.nets=next.nets.filter(i=>next.parts[i])
 if(patch.parts&&!patch.label&&next.nets.length<o.nets.length)notify('Сетка снята с недоступной створки')
 set({id,items:items.map((v,i)=>i===id?next:v)})
 }
 function add(copy){
 set({id:items.length,items:[...items,copy?{...o,name:nameOf(o)+' · копия'}:initial('Окно '+(items.length+1))]});choose(0)
 }
 function field(k){
 const [label,min,max]=limits[k],bad=invalid(o,k)
 return <label key={k}>{label}, мм<input type="number" min={min} max={max} step="1" value={o[k]} aria-invalid={bad} onChange={e=>update({[k]:e.target.value})}/>{bad&&<small role="alert">Введите целое число от {min} до {max} мм</small>}</label>
 }
 const link=<a className="primary" href="#config" onClick={()=>toggle(false)}>Рассчитать окно <span>↘</span></a>
 const links=<nav onClick={()=>toggle(false)}><a href="#config">Конфигуратор</a><a href="#variants">Варианты</a><a href="#how">Как это работает</a></nav>
 const logo=<a href="#top" className="logo">{brand}</a>
 const order=<button className="primary" disabled={total===null} onClick={()=>show(true)}>Обсудить расчёт <span>↗</span></button>
 const groups=['Конструкция','Размеры','Стекло','Дополнительно']
 const check=(text,on,fn)=><label className="check" key={text}><input type="checkbox" checked={!!on} onChange={e=>fn(e.target.checked)}/>{text}</label>
 return <><header className={menu?'open':''}>{logo}<div className="demo">Демонстрационная версия</div>{links}{link}<button aria-label="Меню" aria-expanded={menu} className="menu" onClick={()=>toggle(!menu)}>{menu?'×':'☰'}</button></header>
 <main id="top"><div className="hero"><div><div className="eyebrow">Окна для вашего дома</div><h1>{title}</h1><p>{intro}</p>{link}<small>Демонстрационный расчёт · без обязательств</small></div><img src="./home.webp" alt="Демо-иллюстрация гостиной с большим окном на озеро"/></div>
 <section id="config"><div className="row"><h2>Конфигуратор окон</h2><button className="reset" onClick={()=>{if(confirm('Сбросить расчёт всех окон?')){set({items:[initial()],id:0});choose(0);notify('Расчёт сброшен')}}}>↺ Сбросить расчёт</button></div>
 <div className="tabs">{items.map((v,i)=><button key={i} aria-pressed={i===id} onClick={()=>set({items,id:i})}>{nameOf(v)} · {money(bills[i].total)}</button>)}<button onClick={()=>add(false)}>＋ Добавить окно</button></div>
 <div className="grid">
 <div className="settings"><div className="tools"><label>Название окна<input maxLength="35" placeholder="Например, кухня" value={o.name} onChange={e=>update({name:e.target.value})}/></label>
 <button onClick={()=>add(true)}>Копировать</button><button disabled={items.length===1} onClick={()=>set({items:items.filter((_,i)=>id!==i),id:Math.max(0,id-1)})}>Удалить</button></div>
 {groups.map((label,j)=><div className="group" key={j}><button className="head" aria-expanded={group===j} onClick={()=>choose(group===j?-1:j)}><small>0{j+1}</small>{label}{(j===1&&(invalid(o,'w')||invalid(o,'h'))||j===3&&o.sill&&invalid(o,'depth'))&&' ⚠'}<span>{group===j?'−':'+'}</span></button>
 {group===j&&<div className="body">
 {j===0&&<><div className="types">{[1,2,3].map(n=><button key={n} aria-pressed={o.parts.length===n} onClick={()=>update({parts:Array.from({length:n},(_,i)=>o.parts[i]??0)})}><Drawing mini o={{...initial(),w:700*n,parts:Array(n).fill(0)}}/>{n} {n===1?'створка':'створки'}</button>)}</div>
 {o.parts.map((v,i)=><label className="part" key={i}>Створка {i+1}<select value={v} onChange={e=>update({parts:o.parts.map((p,k)=>i===k?+e.target.value:p)})}>{sashes.map(([t],k)=><option key={k} value={k}>{t}</option>)}</select></label>)}
 <h4>Цвет профиля</h4><div className="colors">{colors.map(([t,c],k)=><button key={k} aria-pressed={o.color===k} onClick={()=>update({color:k})}><i style={{background:c}}/>{t}</button>)}</div></>}
 {j===1&&<><div className="fields">{field('w')}{field('h')}</div><small>Примерные границы для демо. Возможность изготовления проверяют после замера.</small></>}
 {j===2&&glass.map(([t,v,d],i)=><button key={t} className="glass" aria-pressed={o.g===i} onClick={()=>update({g:i})}>{t} · +{money(v)}/м²<small>{d}</small></button>)}
 {j===3&&<>{check('Подоконник',o.sill,v=>update({sill:v}))}{o.sill&&field('depth')}<h4>Москитная сетка · {money(rates.net)} за шт.</h4>
 {!o.parts.some(Boolean)&&<p>Выберите открывающуюся створку для сетки.</p>}
 {o.parts.map((v,i)=>v?check('Сетка на створку '+(i+1),o.nets.includes(i),on=>update({nets:on?[...o.nets,i]:o.nets.filter(n=>n!==i)})):null)}
 <h4>Услуги</h4>{Object.entries(services).map(([k,[t,v]])=>check(t+' · '+money(v),o[k],on=>update({[k]:on})))}</>}
 </div>}</div>)}</div>
 <aside><div className="preview"><div className="row"><b>{nameOf(o)} · {money(bills[id].total)}</b><span>{invalid(o,'w')||invalid(o,'h')?'—':area(o).toLocaleString('ru',{maximumFractionDigits:4})+' м²'}</span></div>
 <Drawing o={o}/><div className="legend">□ Глухая　〈 Поворотная　〈 + ∧ Поворотно-откидная</div></div>
 <div className="bill">{items.map((a,i)=><details key={i} open={i===id}><summary>{nameOf(a)} · {a.w} × {a.h} мм <b>{money(bills[i].total)}</b></summary>{bills[i].rows.map(([t,v])=><div className="row" key={t}>{t}<span>{money(v)}</span></div>)}</details>)}
 <div className="row"><h3>Всего</h3><strong aria-live="polite">{money(total)}</strong></div>{total===null&&<p role="alert">Проверьте размеры в окнах с прочерком.</p>}<small>{note}</small>{order}</div></aside></div>
 <div className="bar"><b aria-live="polite">{money(total)}</b>{order}<small>{note}</small></div></section>
 <section id="variants"><h2>Варианты окон</h2><p>Примеры для демо. Конструкцию нужно согласовать после замера.</p><div className="cards">{examples.map(a=><div key={a.name}><Drawing o={a}/><h3>{a.label}</h3><p>{colors[a.color][0]} профиль · {glass[a.g][0]}</p><button onClick={()=>{update(a);choose(0);document.querySelector('#config').scrollIntoView();notify('Применён вариант «'+a.label+'»')}}>Попробовать ↗</button></div>)}</div></section>
 <section id="how"><h2>Как это работает</h2><div className="cards">{steps.map((s,i)=><div key={i}><small>0{i+1}</small><h3>{s}</h3></div>)}</div></section></main>
 <footer>{logo} Демонстрационный проект{links}</footer>
 {open&&<Request items={items} total={total} close={()=>show(false)}/>}
 {msg&&<div className="toast" role="status">{msg}</div>}</>
}
createRoot(document.getElementById('root')).render(<App/>)

