import { useState } from 'react'
import { original, photoMeta, showroomPhoto } from './OriginalMedia'
import './original-media.css'

function Film({id,poster}: {id:'materials-film'; poster?:string}) {
 const [open,setOpen]=useState(false)
 const label='Materials and finishes'
 return <figure className={'orig-film orig-vertical'}>{open ?
 <video src={original(id)} controls playsInline autoPlay preload="none" aria-label={label} /> :
 <button type="button" onClick={()=>setOpen(true)}>{poster&&<img src={original(poster)} alt="" loading="lazy"/>}<span>Play {label}</span></button>}
 <figcaption>{label}</figcaption></figure>
}
export function MaterialsPreview(){
 return <section className="orig-section" aria-labelledby="materials-title"><p className="orig-kicker">INSIDE THE SHOWROOM</p><h2 id="materials-title">Materials &amp; finishes</h2>
 <p>Explore the wood, stone and finishes on display in Addis Ababa.</p><img className="orig-lead" {...showroomPhoto('materials-wide','(max-width: 650px) 90vw, 1000px')} alt={photoMeta['materials-wide'].alt} loading="lazy"/>
 <div className="orig-grid">{(['materials-timber','materials-stone'] as const).map(id=><img key={id} {...showroomPhoto(id,'(max-width: 650px) 90vw, 500px')} alt={photoMeta[id].alt} loading="lazy"/>)}</div><Film id="materials-film"/></section>
}
