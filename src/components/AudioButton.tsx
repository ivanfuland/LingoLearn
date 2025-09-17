import { IconButton, Tooltip, useToast } from '@chakra-ui/react'
import { useCallback, useRef } from 'react'
import { FiVolume2 } from 'react-icons/fi'

interface Props {
  src: string
}

const AudioButton = ({ src }: Props) => {
  const audioRef = useRef<HTMLAudioElement | null>(null)
  const toast = useToast()

  // 懒加载 audio 实例，避免重复创建
  const handlePlay = useCallback(() => {
    if (!audioRef.current) {
      audioRef.current = new Audio(src)
    }
    audioRef.current
      .play()
      .catch(() => {
        toast({
          status: 'error',
          title: '播放失败',
          description: '请检查音频资源或稍后再试',
          duration: 2000
        })
      })
  }, [src, toast])

  return (
    <Tooltip label="播放发音" hasArrow>
      <IconButton
        aria-label="播放发音"
        icon={<FiVolume2 />}
        variant="ghost"
        onClick={handlePlay}
        rounded="full"
        size="sm"
      />
    </Tooltip>
  )
}

export default AudioButton
