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
