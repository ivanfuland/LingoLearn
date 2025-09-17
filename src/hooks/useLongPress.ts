import { useCallback, useEffect, useRef } from 'react'

export default function useLongPress<T extends HTMLElement>(
  onLongPress: () => void,
  { delay = 500 }: { delay?: number } = {}
) {
  // 借助定时器实现长按触发
  const timer = useRef<NodeJS.Timeout | null>(null)

  const start = useCallback(() => {
    timer.current = setTimeout(() => {
      onLongPress()
    }, delay)
  }, [delay, onLongPress])

  const clear = useCallback(() => {
    if (timer.current) {
      clearTimeout(timer.current)
      timer.current = null
    }
  }, [])

  useEffect(() => clear, [clear])

  return {
    onPointerDown: start,
    onPointerUp: clear,
    onPointerLeave: clear
  }
}
