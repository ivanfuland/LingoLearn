import React, { useRef, useState } from 'react'
import { Badge, Box, Button, HStack, IconButton, VStack } from '@chakra-ui/react'
import { FiVolume2 } from 'react-icons/fi'
import { QuizAudioQuestion } from '../../types'

interface Props {
  question: QuizAudioQuestion
  onAnswer: (isCorrect: boolean) => void
}

const AudioQuestion = ({ question, onAnswer }: Props) => {
  const audioRef = useRef<HTMLAudioElement | null>(null)
  const [selected, setSelected] = useState<number | null>(null)

  // 播放听力题音频
  const handlePlay = () => {
    if (!audioRef.current) {
      audioRef.current = new Audio(question.audioUrl)
    }
    audioRef.current.play()
  }

  const handleSelect = (index: number) => {
    setSelected(index)
    onAnswer(index === question.answer)
  }

  return (
    <Box>
      <Badge colorScheme="pink" mb={3}>
        听力题
      </Badge>
      <Box fontSize="lg" fontWeight="semibold" mb={4}>
        {question.question}
      </Box>
      <HStack mb={4}>
        <IconButton aria-label="播放音频" icon={<FiVolume2 />} onClick={handlePlay} />
        <audio ref={audioRef} hidden />
      </HStack>
      <VStack spacing={3} align="stretch">
        {question.options.map((option, index) => (
          <Button
            key={option}
            variant="outline"
            borderColor={selected === index ? 'purple.400' : 'gray.200'}
            onClick={() => handleSelect(index)}
          >
            {option}
          </Button>
        ))}
      </VStack>
    </Box>
  )
}

export default React.memo(AudioQuestion)
