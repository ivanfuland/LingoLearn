import { useCallback, useEffect, useState } from 'react'
import { LearningProgress } from '../types'

const STORAGE_KEY = 'lingolearn-progress'

export default function useLocalProgress(initial: LearningProgress | null) {
  // 初始化时尝试从 localStorage 复原学习进度
  const [progress, setProgress] = useState<LearningProgress | null>(() => {
    if (typeof window === 'undefined') return initial
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return initial
    try {
      return JSON.parse(raw) as LearningProgress
    } catch (error) {
      console.warn('Failed to parse progress from storage', error)
      return initial
    }
  })

  useEffect(() => {
    if (!progress) return
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress))
  }, [progress])

  const mergeProgress = useCallback(
    (updater: (current: LearningProgress | null) => LearningProgress | null) => {
      setProgress(prev => updater(prev))
    },
    []
  )

  return { progress, setProgress, mergeProgress }
}
