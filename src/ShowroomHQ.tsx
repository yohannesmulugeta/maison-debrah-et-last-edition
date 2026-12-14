import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { original, photoMeta, showroomPhoto } from './OriginalMedia'
import './showroom-hq.css'

type Photo = keyof typeof photoMeta
const rooms: Array<{ id: string; title:string; line:string; intro:string; photos:Photo[] }> = [
  { id: 'living', title: 'Living', line: 'Soft curves, sculptural light.', intro: 'A generous curved sofa sets the rhythm of the room. Mirrors, sculptural chandeliers and soft upholstery bring warmth without crowding the space.', photos:['living-chandeliers','living-sofa','living-detail','living-dark','living-lamp','living-wide','living-glass'] },
  { id: 'dining', title: 'Dining', line: 'A reason to linger.', intro: 'A sculptural table anchors the setting. Look closely at the upholstered chairs, the soft light above them, and the warm finish of the sideboard.', photos:['dining-wide','dining-sideboard','dining-ring','dining-chair-detail'] },
  { id: 'bedroom', title: 'Bedroom', line: 'A quieter kind of luxury.', intro: 'Layered fabrics and bedside pendants soften the room. A curved screen brings shape to a palette of warm neutrals.', photos:['bedroom-screen','bedroom-detail','bedroom-wide','bedroom-pendants'] },
  { id: 'materials', title: 'Materials', line: 'Details worth a closer look.', intro: 'See timber, stone and finish samples together. Each surface looks a little different as the light moves across it.', photos:['materials-wide','materials-stone','materials-timber','materials-wall'] },
]
const filmPosters = import.meta.glob<string>('./showroom-film-posters/*.jpg',{eager:true,query:'?url',import:'default'})
const portraitClips = [
  {id:'living-film',label:'Inside the living room',length:'0:21'},
  {id:'materials-film',label:'Materials and finishes',length:'0:17'},
  {id:'bedroom-film',label:'Bedroom details',length:'0:18'},
  {id:'extra-a',label:'Living and dining details',length:'0:33'},
  {id:'extra-b',label:'Lounge styling',length:'0:29'},
  {id:'extra-c',label:'Finishes and styling',length:'0:27'},
] as const
const filmPoster = (id: string) => filmPosters['./showroom-film-posters/'+id+'.jpg']
type FilmId = (typeof portraitClips)[number]['id']
const roomNumber = (i: number) => String(i + 1).padStart(2, '0')
const go = (id: string) => {
  const target = document.getElementById(id)
  target?.focus({preventScroll:true})
  target?.scrollIntoView({block:'start',behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'})
}
function LandscapeFilm({suspended}: {suspended:boolean}){
  const ref = useRef<HTMLVideoElement>(null)
  const userPaused = useRef(false)
  const visible = useRef(false)
  const suspendedRef = useRef(suspended)
  const [playing, setPlaying] = useState(false)

  useEffect(()=>{
    const video = ref.current
    if(!video) return
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
    let scrolled = window.scrollY>6
    const sync = () => {
      const shouldPlay = scrolled && !reduced.matches && visible.current && !document.hidden && !suspendedRef.current
      if(!shouldPlay) {
        if(!visible.current || document.hidden || suspendedRef.current || reduced.matches) video.pause()
      } else if(!userPaused.current) {
        video.muted = true
        if(video.paused) void video.play().catch(()=>{})
      }
    }
    const observer = new IntersectionObserver(([entry])=>{
      visible.current = entry.intersectionRatio >= .5
      document.body.classList.toggle('mdhq-film-in-view', entry.intersectionRatio >= .92)
      sync()
    },{threshold:[.5,.92]})
    observer.observe(video)
    const beginOnScroll = () => {
      if(window.scrollY<=6)return
      scrolled=true
      window.removeEventListener('scroll',beginOnScroll)
      sync()
    }
    if(!scrolled)window.addEventListener('scroll',beginOnScroll,{passive:true})
    document.addEventListener('visibilitychange',sync)
    reduced.addEventListener('change',sync)
    return ()=>{
      observer.disconnect()
      window.removeEventListener('scroll',beginOnScroll)
      document.body.classList.remove('mdhq-film-in-view')
      document.removeEventListener('visibilitychange',sync)
      reduced.removeEventListener('change',sync)
      video.pause()
    }
  },[])
  useEffect(()=>{
    suspendedRef.current = suspended
    const video = ref.current
    if(suspended) video?.pause()
    else if(video && window.scrollY>6 && visible.current && !document.hidden && !userPaused.current && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      video.muted = true
      void video.play().catch(()=>{})
    }
  },[suspended])
  const toggle = () => {
    const video = ref.current
    if(!video) return
    userPaused.current = !video.paused
    if(!video.paused) video.pause()
    else {
      video.muted = true
      void video.play().catch(()=>{})
    }
  }
  return <section className="mdhq-film" aria-labelledby="mdhq-film-title">
    <div className="mdhq-film-copy mdhq-wrap">
      <p className="mdhq-kicker">The showroom film</p>
      <h2 id="mdhq-film-title">See how it all comes together.</h2>
      <p>Take a short walk through the rooms, from the first view to the smallest details.</p>
    </div>
    <div className="mdhq-landscape">
      <video ref={ref} src={original('tour')} poster={original('living-dark')} muted playsInline loop preload="none"
        aria-label="Addis Ababa showroom walkthrough, muted"
        onPlaying={()=>setPlaying(true)} onPause={()=>setPlaying(false)} onError={()=>setPlaying(false)}/>
      <button type="button" className="mdhq-film-toggle" onClick={toggle}>
        <span aria-hidden="true">{playing ? 'Ⅱ' : '▶'}</span>{playing ? 'Pause film' : 'Play film'}
      </button>
    </div>
  </section>
}
export function ShowroomFilms({suspended=false}: {suspended?:boolean}){
  const [watching,setWatching]=useState<FilmId|null>(null)
  const filmStrip=useRef<HTMLDivElement>(null)
  const film=useRef<HTMLDialogElement>(null)
  const closeFilm=useRef<HTMLButtonElement>(null)
  const opener=useRef<HTMLElement|null>(null)
  const restore=()=>requestAnimationFrame(()=>opener.current?.focus({preventScroll:true}))
  useEffect(()=>{
    if(watching && !film.current?.open) {
      film.current?.showModal()
      closeFilm.current?.focus()
    }
  },[watching])
  return <>
    <LandscapeFilm suspended={suspended||Boolean(watching)}/>
    <section className="mdhq-shorts" aria-labelledby="mdhq-shorts-title">
      <div className="mdhq-wrap">
        <div className="mdhq-shorts-head">
          <div><p className="mdhq-kicker">Short films / Addis Ababa</p><h2 id="mdhq-shorts-title">From the showroom.</h2></div>
          <div className="mdhq-strip-buttons" aria-label="Browse short films">
            <button type="button" aria-label="Scroll films left" onClick={()=>filmStrip.current?.scrollBy({left:-Math.max(210,filmStrip.current.clientWidth*.69),behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'})}>&#8592;</button>
            <button type="button" aria-label="Scroll films right" onClick={()=>filmStrip.current?.scrollBy({left:Math.max(210,filmStrip.current.clientWidth*.69),behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'})}>&#8594;</button>
          </div>
        </div>
        <div ref={filmStrip} className="mdhq-short-strip" role="group" aria-label="Portrait showroom films">
          {portraitClips.map(clip=><div key={clip.id} className="mdhq-short-item">
            <button type="button" className="mdhq-short-card" aria-label={'Play '+clip.label} onClick={event=>{opener.current=event.currentTarget;setWatching(clip.id)}}>
              <img src={filmPoster(clip.id)} alt="" loading="lazy" decoding="async"/>
              <span className="mdhq-short-play" aria-hidden="true">&#9654;</span>
              <span className="mdhq-short-time" aria-hidden="true">{clip.length}</span>
            </button>
            <p>{clip.label}</p>
          </div>)}
        </div>
      </div>
    </section>
    <dialog className="mdhq-dialog mdhq-film-dialog mdhq-portrait-dialog" ref={film} aria-label="Showroom film" onClose={()=>{setWatching(null);restore()}} onClick={event=>{if(event.target===event.currentTarget)film.current?.close()}}>
      {watching && <div className="mdhq-dialog-inner"><button type="button" ref={closeFilm} className="mdhq-dialog-close" aria-label="Close showroom film" onClick={()=>film.current?.close()}>&#215;</button><video src={original(watching)} poster={filmPoster(watching)} controls playsInline autoPlay preload="metadata" aria-label={portraitClips.find(clip=>clip.id===watching)?.label}/></div>}
    </dialog>
  </>
}
export default function ShowroomHQ(){
  const [selection, setSelection] = useState<{room: number; photo: number} | null>(null)
  const viewer = useRef<HTMLDialogElement>(null)
  const opener = useRef<HTMLElement | null>(null)
  const closeImage = useRef<HTMLButtonElement>(null)
  const finger = useRef<{x:number;y:number} | null>(null)
  const currentRoom = selection === null ? null : rooms[selection.room]
  const photo = selection === null || currentRoom === null ? null : currentRoom.photos[selection.photo]
  useEffect(()=>{
    if(selection && !viewer.current?.open){
      viewer.current?.showModal()
      closeImage.current?.focus()
    }
  },[selection])
  const step = (by: number) => setSelection(value=>value&&({room:value.room,photo:(value.photo+by+rooms[value.room].photos.length)%rooms[value.room].photos.length}))
  const restore = () => requestAnimationFrame(()=>opener.current?.focus({preventScroll:true}))
  const card = (roomIndex: number, index: number, className: string) => {
    const id = rooms[roomIndex].photos[index]
    return <button type="button" className={'mdhq-photo '+className} aria-label={'View photograph: '+photoMeta[id].alt} onClick={event=>{opener.current=event.currentTarget;setSelection({room:roomIndex,photo:index})}}>
      <img {...showroomPhoto(id,className.endsWith("wide")?"(max-width: 650px) 94vw, (max-width: 1400px) 58vw, 830px":"(max-width: 650px) 55vw, 430px")} alt={photoMeta[id].alt} loading="lazy" decoding="async"/>
      <span aria-hidden="true" className="mdhq-zoom">&#8599;</span>
    </button>
  }
  return <main id="main-content" className="mdhq">
    <section className="mdhq-hero" aria-labelledby="mdhq-title">
      <img {...showroomPhoto('living-wide','(orientation: portrait) 1150px, 100vw')} alt="Curved sofa and sculptural chandeliers in the Addis Ababa showroom" fetchPriority="high" decoding="async"/>
      <div className="mdhq-scrim"></div>
      <div className="mdhq-hero-copy">
        <p className="mdhq-kicker">Maison Debrah Ethiopia <span></span> Addis Ababa</p>
        <h1 id="mdhq-title">Inside the<br/>showroom.</h1>
        <p className="mdhq-lead">Furniture, lighting and materials, brought together room by room.</p>
        <div className="mdhq-actions">
          <button type="button" className="mdhq-cta mdhq-cta-light" onClick={()=>go('mdhq-index')}>Explore the rooms <span aria-hidden="true">&#8595;</span></button>
          <Link to="/contact" className="mdhq-link mdhq-link-light">Plan your visit <span aria-hidden="true">&#8599;</span></Link>
        </div>
      </div>
      <p className="mdhq-hero-caption"><span>Maison Debrah showroom</span><span>Bole, Addis Ababa</span></p>
    </section>
    <section id="mdhq-index" className="mdhq-index mdhq-wrap" tabIndex={-1} aria-labelledby="mdhq-index-title">
      <div className="mdhq-intro">
        <div><p className="mdhq-kicker">The showroom journal</p><h2 id="mdhq-index-title">A room-by-room look</h2></div>
        <p>Start with a complete room, then look closer at the surfaces, fabrics and lighting that give it its character.</p>
      </div>
      <div className="mdhq-chapters">
        {rooms.map((room,i)=><button type="button" key={room.id} className="mdhq-chapter" onClick={()=>go('mdhq-'+room.id)}>
          <span className="mdhq-chapter-image"><img {...showroomPhoto(room.photos[0],"(max-width: 650px) 46vw, 320px")} alt="" loading="lazy" decoding="async"/></span>
          <span className="mdhq-chapter-label"><small>{roomNumber(i)}</small> <span>{room.title}</span> <b aria-hidden="true">&#8599;</b></span>
        </button>)}
      </div>
    </section>
    <div className="mdhq-spreads mdhq-wrap">
      {rooms.map((room,i)=><section key={room.id} className={'mdhq-spread'+(i%2?' mdhq-spread-flip':'')} id={'mdhq-'+room.id} tabIndex={-1} aria-labelledby={'mdhq-heading-'+room.id}>
        <div className="mdhq-spread-copy">
          <p className="mdhq-kicker">{roomNumber(i)} / {room.title}</p>
          <h2 id={'mdhq-heading-'+room.id}>{room.line}</h2>
          <p>{room.intro}</p>
        </div>
        <div className="mdhq-spread-wide">{card(i,0,'mdhq-photo-wide')}</div>
        <figure className="mdhq-spread-detail">{card(i,1,'mdhq-photo-detail')}<figcaption>Showroom detail / {room.title}</figcaption></figure>
        <details className="mdhq-more">
          <summary><span>More {room.title.toLowerCase()} photos</span><span aria-hidden="true">+</span></summary>
          <div className="mdhq-more-grid">{room.photos.slice(2).map((id,j)=><div key={id}>{card(i,j+2,'mdhq-photo-tile')}</div>)}</div>
        </details>
      </section>)}
    </div>
    <ShowroomFilms suspended={Boolean(selection)}/>
    <section className="mdhq-visit" aria-labelledby="mdhq-visit-title">
      <div className="mdhq-wrap">
        <p className="mdhq-kicker">Bole / Addis Ababa</p>
        <h2 id="mdhq-visit-title">See the details in person.</h2>
        <p>Visit the Addis Ababa showroom to explore the furniture, lighting and finishes.</p>
        <Link to="/contact" className="mdhq-cta mdhq-cta-light">Showroom directions &amp; contact <span aria-hidden="true">&#8599;</span></Link>
      </div>
    </section>
    <dialog className="mdhq-dialog" ref={viewer} aria-label="Showroom photo viewer" onClose={()=>{setSelection(null);restore()}} onClick={event=>{if(event.target===event.currentTarget)viewer.current?.close()}}
      onKeyDown={event=>{if(event.key==='ArrowLeft'||event.key==='ArrowRight'){event.preventDefault();step(event.key==='ArrowLeft'?-1:1)}}}>
      {photo && selection && currentRoom && <div className="mdhq-dialog-inner">
        <button type="button" ref={closeImage} className="mdhq-dialog-close" aria-label="Close photograph" onClick={()=>viewer.current?.close()}>&#215;</button>
        <img key={photo} className="mdhq-dialog-photo" {...showroomPhoto(photo,"(max-width: 720px) 94vw, 1050px")} alt={photoMeta[photo].alt}
          onTouchStart={event=>{finger.current=event.touches.length===1?{x:event.touches[0].clientX,y:event.touches[0].clientY}:null}}
          onTouchCancel={()=>{finger.current=null}}
          onTouchEnd={event=>{const point=finger.current;finger.current=null;const end=event.changedTouches[0];if(!point||!end||event.touches.length)return;const dx=end.clientX-point.x,dy=end.clientY-point.y;if(Math.abs(dx)>45&&Math.abs(dx)>1.4*Math.abs(dy))step(dx<0?1:-1)}}/>
        <div className="mdhq-dialog-controls"><button type="button" onClick={()=>step(-1)} aria-label="Previous photograph">&#8592;</button><p aria-live="polite">{currentRoom.title} / {selection.photo+1} of {currentRoom.photos.length}</p><button type="button" onClick={()=>step(1)} aria-label="Next photograph">&#8594;</button></div>
      </div>}
    </dialog>
  </main>
}