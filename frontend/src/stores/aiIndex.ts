import { defineStore } from 'pinia'
import { ref, reactive } from 'vue'
import axios from 'axios'

interface IndexJob {
  status: 'running' | 'done' | 'error' | 'idle'
  phase: string
  text: string
  percent: number
  success: boolean
  map_generated: boolean
  explain_generated: boolean
}

export const useAiIndexStore = defineStore('aiIndex', () => {
  const jobs = reactive<Record<number, IndexJob>>({})
  const pollingTimers = reactive<Record<number, ReturnType<typeof setInterval>>>({})

  function getJob(projectId: number): IndexJob {
    if (!jobs[projectId]) {
      jobs[projectId] = { status: 'idle', phase: '', text: '', percent: 0, success: false, map_generated: false, explain_generated: false }
    }
    return jobs[projectId]
  }

  function isIndexing(projectId: number): boolean {
    return jobs[projectId]?.status === 'running'
  }

  function hasActiveJobs(): boolean {
    return Object.values(jobs).some(j => j.status === 'running')
  }

  function activeJobsCount(): number {
    return Object.values(jobs).filter(j => j.status === 'running').length
  }

  function anyJobRunning(): { projectId: number; job: IndexJob } | null {
    for (const [id, job] of Object.entries(jobs)) {
      if (job.status === 'running') return { projectId: Number(id), job }
    }
    return null
  }

  async function startIndex(projectId: number) {
    const job = getJob(projectId)
    if (job.status === 'running') return

    job.status = 'running'
    job.phase = 'starting'
    job.text = '启动中...'
    job.percent = 0
    job.success = false

    try {
      const res = await axios.post(`/api/projects/${projectId}/ai-index`)
      if (!res.data.data?.started) {
        // Already running or error
        if (res.data.status) {
          Object.assign(job, res.data.status)
          if (res.data.status.status === 'running') {
            startPolling(projectId)
          }
          return
        }
        job.status = 'error'
        job.text = '启动失败'
        return
      }
      // Started successfully, start polling
      startPolling(projectId)
    } catch {
      job.status = 'error'
      job.text = '网络错误'
    }
  }

  function startPolling(projectId: number) {
    stopPolling(projectId)
    let attempts = 0
    const maxAttempts = 120 // 2 minutes max

    pollingTimers[projectId] = setInterval(async () => {
      attempts++
      if (attempts > maxAttempts) {
        stopPolling(projectId)
        const job = getJob(projectId)
        if (job.status === 'running') {
          job.status = 'error'
          job.text = '索引超时'
        }
        return
      }

      try {
        const res = await axios.get(`/api/projects/${projectId}/ai-index/status`)
        const data = res.data.data
        if (data) {
          const job = getJob(projectId)
          Object.assign(job, data)
          if (data.status === 'done' || data.status === 'error') {
            stopPolling(projectId)
          }
        }
      } catch {
        // Network error, keep polling
      }
    }, 1500)
  }

  function stopPolling(projectId: number) {
    if (pollingTimers[projectId]) {
      clearInterval(pollingTimers[projectId])
      delete pollingTimers[projectId]
    }
  }

  function refreshStatus(projectId: number) {
    return axios.get(`/api/projects/${projectId}/ai-index/status`).then(res => {
      const job = getJob(projectId)
      if (res.data.data) {
        Object.assign(job, res.data.data)
      }
      return job
    }).catch(() => {})
  }

  return {
    jobs,
    getJob,
    isIndexing,
    hasActiveJobs,
    activeJobsCount,
    anyJobRunning,
    startIndex,
    startPolling,
    stopPolling,
    refreshStatus,
  }
})
