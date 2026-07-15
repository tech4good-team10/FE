export type TimelineEvent = {
  type: 'narration' | 'dialogue' | 'sfx' | 'ambience'
  speaker?: string | null
  text?: string | null
  audio?: string | null
}

export type TimelineCut = {
  cut_index: number
  mixed_audio: string | null
  events: TimelineEvent[]
}

export type Timeline = {
  episode_id: string
  cuts: TimelineCut[]
}

export type Comment = {
  id: string
  author: string
  text: string
  likes: number
  created_at: string
}

export type CommentCreate = Pick<Comment, 'author' | 'text'>

export const API_BASE = (import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000').replace(/\/$/, '')
export const EPISODE_ID = import.meta.env.VITE_EPISODE_ID || ''

export async function getTimeline(episodeId: string, signal?: AbortSignal): Promise<Timeline> {
  const response = await fetch(`${API_BASE}/api/episodes/${encodeURIComponent(episodeId)}/timeline`, { signal })
  if (!response.ok) throw new Error(`타임라인 요청 실패 (${response.status})`)
  return response.json() as Promise<Timeline>
}

export function getEpisodeAudioUrl(episodeId: string, filename: string) {
  return `${API_BASE}/api/episodes/${encodeURIComponent(episodeId)}/audio/${encodeURIComponent(filename)}`
}

async function parseResponse<T>(response: Response, fallbackMessage: string): Promise<T> {
  if (response.ok) return response.json() as Promise<T>
  let message = fallbackMessage
  try {
    const body = await response.json() as { detail?: string }
    if (body.detail) message = body.detail
  } catch { /* The API may return an empty or non-JSON error response. */ }
  throw new Error(`${message} (${response.status})`)
}

export async function getTopComments(episodeId: string): Promise<Comment[]> {
  const response = await fetch(`${API_BASE}/api/episodes/${encodeURIComponent(episodeId)}/comments/top`)
  return parseResponse<Comment[]>(response, '댓글을 불러오지 못했어요.')
}

export async function createComment(episodeId: string, body: CommentCreate): Promise<Comment> {
  const response = await fetch(`${API_BASE}/api/episodes/${encodeURIComponent(episodeId)}/comments`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
  return parseResponse<Comment>(response, '댓글을 등록하지 못했어요.')
}

export async function likeComment(episodeId: string, commentId: string): Promise<Comment> {
  const response = await fetch(`${API_BASE}/api/episodes/${encodeURIComponent(episodeId)}/comments/${encodeURIComponent(commentId)}/like`, { method: 'POST' })
  return parseResponse<Comment>(response, '좋아요를 반영하지 못했어요.')
}
