import React, { useMemo, useState } from 'react'
import { Badge, Box, Input, InputGroup, InputRightElement, Text } from '@chakra-ui/react'
import { QuizFillQuestion } from '../../types'

interface Props {
  question: QuizFillQuestion
  onAnswer: (isCorrect: boolean) => void
}

const FillQuestion = ({ question, onAnswer }: Props) => {
  const [value, setValue] = useState('')
  const [touched, setTouched] = useState(false)

  // 忽略大小写比较用户答案
  const isCorrect = useMemo(() => {
    return value.trim().toLowerCase() === question.answer.trim().toLowerCase()
  }, [question.answer, value])

  const handleBlur = () => {
    setTouched(true)
    if (value.trim().length === 0) return
    onAnswer(isCorrect)
  }

  return (
    <Box>
      <Badge colorScheme="blue" mb={3}>
        填空题
      </Badge>
      <Box fontSize="lg" fontWeight="semibold" mb={4}>
        {question.question}
      </Box>
      <InputGroup>
        <Input
          placeholder="输入答案"
          value={value}
          onChange={event => setValue(event.target.value)}
          onBlur={handleBlur}
          variant="filled"
        />
        <InputRightElement>
          {touched && value && (
            <Text color={isCorrect ? 'green.500' : 'red.500'} fontWeight="bold">
              {isCorrect ? '✔' : '✘'}
            </Text>
          )}
        </InputRightElement>
      </InputGroup>
      <Text mt={2} fontSize="sm" color="gray.500">
        提示：{question.hint}
      </Text>
    </Box>
  )
}

export default React.memo(FillQuestion)
