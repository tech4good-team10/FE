import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import './App.css'
import {
  EPISODE_ID,
  createComment,
  getEpisodeAudioUrl,
  getTimeline,
  getTopComments,
  likeComment,
  type Comment,
  type Timeline,
} from './api'

const cuts = [
  { src: '/webtoon/yumi/01.png', description: '유미가 이불 속에서 무표정한 얼굴로 휴대폰 화면을 바라본다.' },
  { src: '/webtoon/yumi/02.png', description: '거센 바람이 부는 바닷가에서 감성세포가 무언가를 찾아 나선다.' },
  { src: '/webtoon/yumi/03.png', description: '추운 날씨 속 유미의 세포들이 서로 이야기를 나눈다.' },
  { src: '/webtoon/yumi/04.png', description: '감성세포가 바람을 맞으며 유미의 마음을 향해 힘껏 외친다.' },
]

function Chevron({ direction }: { direction: 'left' | 'right' }) {
  return <svg viewBox="0 0 24 24" aria-hidden="true"><path d={direction === 'left' ? 'm15 18-6-6 6-6' : 'm9 18 6-6-6-6'} /></svg>
}

function CommentIcon() {
  return <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 15a4 4 0 0 1-4 4H9l-5 3v-7a4 4 0 0 1-1-2.6V8a4 4 0 0 1 4-4h9a4 4 0 0 1 4 4Z" /></svg>
}

function Viewer() {
  const [activeCut, setActiveCut] = useState(0)
  const [timeline, setTimeline] = useState<Timeline | null>(null)
  const [comments, setComments] = useState<Comment[]>([])
  const [commentsOpen, setCommentsOpen] = useState(false)
  const [commentsLoading, setCommentsLoading] = useState(false)
  const [submitLoading, setSubmitLoading] = useState(false)
  const [commentError, setCommentError] = useState('')
  const [author, setAuthor] = useState('')
  const [text, setText] = useState('')
  const audioRef = useRef<HTMLAudioElement>(null)

  useEffect(() => {
    if (!EPISODE_ID) return
    const controller = new AbortController()
    getTimeline(EPISODE_ID, controller.signal).then(setTimeline).catch(error => {
      if (!(error instanceof DOMException && error.name === 'AbortError')) console.error(error)
    })
    return () => controller.abort()
  }, [])

  const audioUrls = useMemo(() => cuts.map((_, index) => {
    const remoteCut = timeline?.cuts.find(cut => cut.cut_index === index + 1)
    return timeline && remoteCut?.mixed_audio
      ? getEpisodeAudioUrl(timeline.episode_id, remoteCut.mixed_audio)
      : `/webtoon/yumi/audio/${String(index + 1).padStart(2, '0')}.mp3`
  }), [timeline])

  useEffect(() => {
    const audio = audioRef.current
    if (!audio) return
    audio.src = audioUrls[activeCut]
    void audio.play().catch(() => undefined)
  }, [activeCut, audioUrls])

  const loadComments = useCallback(async () => {
    if (!EPISODE_ID) return
    setCommentsLoading(true)
    setCommentError('')
    try {
      setComments(await getTopComments(EPISODE_ID))
    } catch (error) {
      setCommentError(error instanceof Error ? error.message : '댓글을 불러오지 못했어요.')
    } finally {
      setCommentsLoading(false)
    }
  }, [])

  const openComments = () => {
    setCommentsOpen(true)
    void loadComments()
  }

  const submitComment = async (event: React.FormEvent) => {
    event.preventDefault()
    if (!EPISODE_ID || !text.trim() || submitLoading) return
    setSubmitLoading(true)
    setCommentError('')
    try {
      const created = await createComment(EPISODE_ID, { author: author.trim() || '익명', text: text.trim() })
      setComments(current => [created, ...current].slice(0, 3))
      setText('')
    } catch (error) {
      setCommentError(error instanceof Error ? error.message : '댓글을 등록하지 못했어요.')
    } finally {
      setSubmitLoading(false)
    }
  }

  const handleLike = async (commentId: string) => {
    if (!EPISODE_ID) return
    try {
      const updated = await likeComment(EPISODE_ID, commentId)
      setComments(current => current.map(comment => comment.id === updated.id ? updated : comment))
    } catch (error) {
      setCommentError(error instanceof Error ? error.message : '좋아요를 반영하지 못했어요.')
    }
  }

  const move = (amount: number) => setActiveCut(current => Math.max(0, Math.min(cuts.length - 1, current + amount)))

  return <main className="reader-shell">
    <section className="reader" aria-label="유미의 세포들 웹툰 리더">
      <audio ref={audioRef} preload="auto" />
      <header className="reader-header">
        <button className="icon-button" aria-label="뒤로 가기" onClick={() => history.back()}><Chevron direction="left" /></button>
        <div><h1>유미의 세포들</h1><p>샘플 4컷</p></div>
        <span className="cut-count">{String(activeCut + 1).padStart(2, '0')} / {String(cuts.length).padStart(2, '0')}</span>
      </header>

      <div className="genre-row"><span>현실</span></div>
      <figure className="cut-stage">
        <img key={cuts[activeCut].src} src={cuts[activeCut].src} alt={cuts[activeCut].description} />
      </figure>
      <section className="scene-description" aria-live="polite">
        <div className="description-label"><i />장면 해설 <span>STEREO</span></div>
        <p>{cuts[activeCut].description}</p>
      </section>

      <div className="progress" aria-hidden="true"><i style={{ width: `${((activeCut + 1) / cuts.length) * 100}%` }} /></div>
      <nav className="reader-nav" aria-label="컷 이동 및 댓글">
        <button onClick={() => move(-1)} disabled={activeCut === 0} aria-label="이전 컷"><Chevron direction="left" /></button>
        <button className="comment-trigger" onClick={openComments}><CommentIcon /><b>댓글</b><span>({comments.length || '-'})</span></button>
        <button onClick={() => move(1)} disabled={activeCut === cuts.length - 1} aria-label="다음 컷"><Chevron direction="right" /></button>
      </nav>

      {commentsOpen ? <div className="sheet-backdrop" onMouseDown={event => { if (event.target === event.currentTarget) setCommentsOpen(false) }}>
        <section className="comment-sheet" role="dialog" aria-modal="true" aria-labelledby="comments-title">
          <div className="sheet-handle" />
          <header><div><h2 id="comments-title">댓글</h2><p>베스트 댓글을 함께 나눠요</p></div><button onClick={() => setCommentsOpen(false)} aria-label="댓글 닫기">×</button></header>
          {!EPISODE_ID ? <p className="empty-state">댓글 API를 사용하려면 <code>VITE_EPISODE_ID</code>를 설정해 주세요.</p> : commentsLoading ? <p className="empty-state">댓글을 불러오는 중...</p> : comments.length === 0 ? <p className="empty-state">첫 번째 댓글을 남겨보세요.</p> : <ul className="comment-list">{comments.map(comment => <li key={comment.id}>
            <div><b>{comment.author}</b><time>{new Date(comment.created_at).toLocaleDateString('ko-KR')}</time></div>
            <p>{comment.text}</p>
            <button onClick={() => void handleLike(comment.id)} aria-label={`${comment.author} 댓글 좋아요`}>♡ {comment.likes}</button>
          </li>)}</ul>}
          {commentError ? <p className="form-error" role="alert">{commentError}</p> : null}
          <form className="comment-form" onSubmit={submitComment}>
            <input value={author} onChange={event => setAuthor(event.target.value)} maxLength={40} placeholder="이름 (선택)" disabled={!EPISODE_ID} aria-label="작성자" />
            <div><textarea value={text} onChange={event => setText(event.target.value)} maxLength={1000} placeholder="감상평을 남겨주세요" disabled={!EPISODE_ID} aria-label="댓글 내용" /><button disabled={!EPISODE_ID || !text.trim() || submitLoading}>{submitLoading ? '등록 중' : '등록'}</button></div>
          </form>
        </section>
      </div> : null}
    </section>
  </main>
}

export default function App() { return <Viewer /> }
