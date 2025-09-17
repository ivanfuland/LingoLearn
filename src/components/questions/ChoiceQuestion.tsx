import React, { useState } from 'react'
import { Badge, Box, Button, VStack } from '@chakra-ui/react'
import { QuizChoiceQuestion } from '../../types'

interface Props {
  question: QuizChoiceQuestion
  onAnswer: (isCorrect: boolean) => void
}

const ChoiceQuestion = ({ question, onAnswer }: Props) => {
  const [selected, setSelected] = useState<number | null>(null)

  // 选项点击后立即给出颜色反馈
  const handleSelect = (index: number) => {
    setSelected(index)
    const correct = index === question.answer
    onAnswer(correct)
  }

  return (
    <Box>
      <Badge colorScheme="purple" mb={3}>
        选择题
      </Badge>
      <Box fontSize="lg" fontWeight="semibold" mb={4}>
        {question.question}
      </Box>
      <VStack spacing={3} align="stretch">
        {question.options.map((option, index) => {
          const isSelected = index === selected
          const intent = isSelected
            ? index === question.answer
              ? 'green'
              : 'red'
            : 'gray'
          return (
            <Button
              key={option}
              variant="outline"
              borderColor={`${intent}.300`}
              colorScheme={intent}
              onClick={() => handleSelect(index)}
            >
              {option}
            </Button>
          )
        })}
      </VStack>
    </Box>
  )
}

export default React.memo(ChoiceQuestion)
