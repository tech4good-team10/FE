import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import './App.css'
import { EPISODE_ID, getEpisodeAudioUrl, getTimeline, type Timeline } from './api'

type Page = 'home' | 'detail' | 'viewer'
const works = [
  ['마지막 숲의 아이','해모수','판타지','#b9df38','photo-1511497584788-876760111969'],
  ['파도의 기억','유월','드라마','#52c7dd','photo-1500530855697-b586d89ba3ee'],
  ['오늘도 지구','오후','일상','#ff815b','photo-1473448912268-2022ce9509d8'],
  ['별을 심는 밤','모아','로맨스','#c5a6ff','photo-1464802686167-b939a6910659'],
  ['플라스틱 섬','김해','미스터리','#f7d13d','photo-1498623116890-37e912163d5d'],
]
const episodes = ['감성세포를 찾아서','폭풍우 치는 마음','오늘은 아무것도','괜찮지 않은 날','마음의 날씨','사라진 감성','유미의 속마음','어디 아파?']
const comicCuts = [
  { src: '/webtoon/yumi/01.png', alt: "침대에 앉은 유미가 휴대폰으로 '어디 아파?'라는 메시지에 답하는 장면" },
  { src: '/webtoon/yumi/02.png', alt: '유미의 머릿속 폭풍우 치는 바다에서 세포가 패션세포를 찾는 장면' },
  { src: '/webtoon/yumi/03.png', alt: '침대에 누운 유미가 영화 제안을 거절하는 장면' },
  { src: '/webtoon/yumi/04.png', alt: '거센 폭풍 속에서 세포가 감성세포를 부르는 장면' },
]
function Icon({name}:{name:string}){const d:Record<string,React.ReactNode>={search:<><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/></>,menu:<path d="M4 7h16M4 12h16M4 17h16"/>,back:<path d="m15 18-6-6 6-6"/>,heart:<path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8l8.9 8.6 8.8-8.6a5.5 5.5 0 0 0 0-7.8Z"/>,share:<><circle cx="18" cy="5" r="2"/><circle cx="6" cy="12" r="2"/><circle cx="18" cy="19" r="2"/><path d="m8 11 8-5M8 13l8 5"/></>,home:<><path d="m3 11 9-8 9 8"/><path d="M5 10v10h14V10"/></>};return <svg viewBox="0 0 24 24">{d[name]}</svg>}
function Header({dark=false,home}:{dark?:boolean,home:()=>void}){return <header className={'topbar '+(dark?'topbar-dark':'')}><button className="brand" onClick={home}><span>EARTH</span><span>TOON</span></button><nav><button><Icon name="search"/></button><button><Icon name="menu"/></button></nav></header>}
function Home({open}:{open:()=>void}){return <main><Header home={()=>scrollTo(0,0)}/><section className="hero-main" onClick={open}><div className="hero-bg"/><div className="vertical-copy">오늘, 우리가 지켜야 할 이야기</div><div className="hero-copy"><span className="eyebrow">EARTH TOON ORIGINAL</span><h1>마지막<br/>숲의 아이</h1><p>사라지는 숲에서 시작된<br/>우리의 가장 푸른 모험</p><button>작품 보러가기 <span>→</span></button></div><div className="pager"><b>01</b><i/><span>05</span></div><div className="scroll-hint">SCROLL ↓</div></section><section className="catalog"><div className="section-head"><div><small>NOW TRENDING</small><h2>지금 뜨는 이야기</h2></div><button>전체보기 ↗</button></div><div className="card-row">{works.map((w,i)=><article className="work-card" key={w[0]} onClick={open} style={{'--accent':w[3]} as React.CSSProperties}><div className="card-image"><img src={`https://images.unsplash.com/${w[4]}?auto=format&fit=crop&w=900&q=85`} alt="" loading={i>2?'lazy':'eager'}/><span className="rank">0{i+1}</span><span className="badge">UP</span></div><small>{w[2]}</small><h3>{w[0]}</h3><p>{w[1]}</p></article>)}</div></section><section className="new-banner"><div><small>EVERY THURSDAY</small><h2>매주 목요일,<br/>새로운 지구를 만나세요.</h2></div><div className="round-arrow">↘</div></section><footer><span>EARTH TOON</span><p>우리가 사랑할 다음 이야기를 만듭니다.</p><small>© 2026 EARTH TOON</small></footer></main>}
function Detail({home,view}:{home:()=>void,view:()=>void}){return <main className="detail"><Header dark home={home}/><section className="detail-hero"><button className="back" onClick={home}><Icon name="back"/> 홈</button><div className="detail-art"/><div className="detail-info"><span className="eyebrow">EARTH TOON ORIGINAL</span><h1>마지막<br/>숲의 아이</h1><p className="meta">해모수 · 판타지 · 목요일 연재</p><p className="synopsis">나무들이 하나둘 목소리를 잃어가는 세계. 숲의 말을 들을 수 있는 마지막 아이 ‘라온’은 우연히 발견한 작은 씨앗 하나를 품고, 세상의 끝을 향해 걷기 시작한다.</p><div className="detail-actions"><button className="primary" onClick={view}>첫 화 보기 <span>→</span></button><button><Icon name="heart"/></button><button><Icon name="share"/></button></div></div></section><section className="episode-section"><div className="episode-head"><h2>전체 회차 <span>8</span></h2><button>첫화부터 ▾</button></div>{episodes.map((title,i)=><button className="episode" key={title} onClick={view}><div className="episode-thumb"><span>{String(8-i).padStart(2,'0')}</span></div><div><h3>{8-i}화. {title}</h3><p>2026. 07. {String(13-i*7).padStart(2,'0')} · 무료</p></div><span className="ep-arrow">→</span></button>)}</section></main>}
function Viewer({back,home}:{back:()=>void,home:()=>void}) {
  const [ui, setUi] = useState(true)
  const [started, setStarted] = useState(false)
  const [activeCut, setActiveCut] = useState(0)
  const [timeline, setTimeline] = useState<Timeline | null>(null)
  const [apiState, setApiState] = useState<'demo'|'loading'|'connected'|'fallback'>(EPISODE_ID ? 'loading' : 'demo')
  const [audioState, setAudioState] = useState<'idle'|'loading'|'playing'|'paused'|'error'>('idle')
  const audioRef = useRef<HTMLAudioElement>(null)
  const cutRefs = useRef<Array<HTMLElement | null>>([])
  const startedRef = useRef(false)

  useEffect(() => {
    if (!EPISODE_ID) return
    const controller = new AbortController()
    getTimeline(EPISODE_ID, controller.signal)
      .then(data => { setTimeline(data); setApiState('connected') })
      .catch(error => {
        if (error instanceof DOMException && error.name === 'AbortError') return
        console.error(error)
        setApiState('fallback')
      })
    return () => controller.abort()
  }, [])

  const audioUrls = useMemo(() => comicCuts.map((_, index) => {
    const cutIndex = index + 1
    const episodeId = timeline?.episode_id
    const remoteCut = timeline?.cuts.find(cut => cut.cut_index === cutIndex)
    return episodeId && remoteCut?.mixed_audio
      ? getEpisodeAudioUrl(episodeId, remoteCut.mixed_audio)
      : `/webtoon/yumi/audio/${String(cutIndex).padStart(2, '0')}.mp3`
  }), [timeline])

  const playCut = useCallback(async (index:number) => {
    const audio = audioRef.current
    const src = audioUrls[index]
    if (!audio || !src) return
    setAudioState('loading')
    if (audio.src !== new URL(src, window.location.href).href) {
      audio.src = src
      audio.load()
    } else {
      audio.currentTime = 0
    }
    try {
      await audio.play()
    } catch (error) {
      console.error('오디오 재생 실패:', error)
      setAudioState('error')
      setUi(true)
    }
  }, [audioUrls])

  useEffect(() => {
    const observer = new IntersectionObserver(entries => {
      let mostVisible: IntersectionObserverEntry | null = null
      for (const entry of entries) {
        if (entry.isIntersecting && (!mostVisible || entry.intersectionRatio > mostVisible.intersectionRatio)) mostVisible = entry
      }
      if (!mostVisible) return
      const nextIndex = Number((mostVisible.target as HTMLElement).dataset.cutIndex)
      setActiveCut(current => current === nextIndex ? current : nextIndex)
    }, { threshold: [0.6, 0.75, 0.9] })
    for (const element of cutRefs.current) if (element) observer.observe(element)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    if (startedRef.current) void playCut(activeCut)
  }, [activeCut, playCut])

  useEffect(() => {
    if (!started) return
    const nextUrl = audioUrls[activeCut + 1]
    if (!nextUrl) return
    const controller = new AbortController()
    void fetch(nextUrl, { cache: 'force-cache', signal: controller.signal }).catch(() => undefined)
    return () => controller.abort()
  }, [activeCut, audioUrls, started])

  useEffect(() => () => { audioRef.current?.pause() }, [])

  const startExperience = () => {
    startedRef.current = true
    setStarted(true)
    setUi(true)
    void playCut(activeCut)
  }

  const toggleAudio = () => {
    const audio = audioRef.current
    if (!audio) return
    if (audio.paused) void audio.play().catch(() => setAudioState('error'))
    else audio.pause()
  }

  return <main className="viewer" onClick={() => started && setUi(value => !value)}>
    <audio ref={audioRef} preload="auto" onPlaying={() => setAudioState('playing')} onPause={() => startedRef.current && setAudioState('paused')} onError={() => setAudioState('error')} />
    <div className={'viewer-top '+(ui ? 'visible' : '')}>
      <button onClick={event => { event.stopPropagation(); back() }} aria-label="작품 목록"><Icon name="back"/></button>
      <div><b>유미의 세포들</b><span>{activeCut + 1}컷 · {apiState === 'connected' ? 'API 오디오' : '샘플 오디오'}</span></div>
      <button aria-label="메뉴"><Icon name="menu"/></button>
    </div>
    <article className="comic comic-images" aria-label="세로 스와이프 웹툰">
      {comicCuts.map((cut,index) => <figure className="comic-cut" key={cut.src} data-cut-index={index} ref={element => { cutRefs.current[index] = element }}>
        <img src={cut.src} alt={cut.alt} loading={index > 1 ? 'lazy' : 'eager'} />
        <figcaption>CUT {String(index + 1).padStart(2,'0')}</figcaption>
        <span className="swipe-hint">{index === 0 ? '위로 밀어 다음 컷' : `${index + 1} / ${comicCuts.length}`}</span>
      </figure>)}
    </article>
    {!started ? <button className="start-experience" onClick={event => { event.stopPropagation(); startExperience() }}>
      <span className="start-icon">▶</span><b>탭하여 감상 시작</b><small>소리와 함께 한 컷씩 위로 넘겨보세요</small>
    </button> : null}
    <div className="cut-dots" aria-hidden="true">{comicCuts.map((_, index) => <i className={index === activeCut ? 'active' : ''} key={index}/>)}</div>
    <div className={'viewer-bottom '+(ui && started ? 'visible' : '')}>
      <button onClick={event => { event.stopPropagation(); home() }}><Icon name="home"/><span>홈</span></button>
      <button onClick={event => { event.stopPropagation(); back() }}><Icon name="back"/><span>목록</span></button>
      <div>{activeCut + 1} / {comicCuts.length}</div>
      <button onClick={event => { event.stopPropagation(); toggleAudio() }}><span>{audioState === 'playing' ? '일시정지' : '재생'}</span> {audioState === 'playing' ? 'Ⅱ' : '▶'}</button>
    </div>
  </main>
}
export default function App(){const[page,setPage]=useState<Page>('home');useEffect(()=>{window.scrollTo(0,0)},[page]);return page==='home'?<Home open={()=>setPage('detail')}/>:page==='detail'?<Detail home={()=>setPage('home')} view={()=>setPage('viewer')}/>:<Viewer back={()=>setPage('detail')} home={()=>setPage('home')}/>}
