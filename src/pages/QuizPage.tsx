import React, { useCallback, useEffect, useMemo, useState } from 'react'
import {
  Box,
  Center,
  HStack,
  Progress,
  Spinner,
  Text,
  VStack
} from '@chakra-ui/react'
import { useQuery } from '@tanstack/react-query'
import { QuizQuestion } from '../types'
import ChoiceQuestion from '../components/questions/ChoiceQuestion'
import FillQuestion from '../components/questions/FillQuestion'
import AudioQuestion from '../components/questions/AudioQuestion'
import OrderQuestion from '../components/questions/OrderQuestion'

const fetchQuizzes = async (): Promise<QuizQuestion[]> => {
  const response = await fetch('/data/quizzes.json')
  if (!response.ok) throw new Error('无法加载练习数据')
  return response.json()
}

const QuizPage = () => {
  const {
    data: questions = [],
    isLoading
  } = useQuery<QuizQuestion[]>({
    queryKey: ['quizzes'],
    queryFn: fetchQuizzes
  })
  const [currentIndex, setCurrentIndex] = useState(0)
  const [score, setScore] = useState(0)
  const [timeLeft, setTimeLeft] = useState(60)
  const [feedback, setFeedback] = useState<string | null>(null)

  // 简单倒计时逻辑，超时后给出提醒
  useEffect(() => {
    if (!questions.length) return
    const timer = window.setInterval(() => {
      setTimeLeft(prev => Math.max(prev - 1, 0))
    }, 1000)
    return () => window.clearInterval(timer)
  }, [questions.length])

  useEffect(() => {
    if (timeLeft === 0) {
      setFeedback('时间到！请总结本轮学习再尝试。')
    }
  }, [timeLeft])

  // 答题后实时反馈并跳转至下一题
  const handleAnswer = useCallback(
    (isCorrect: boolean) => {
      setFeedback(isCorrect ? '回答正确！' : '再想想～')
      setScore(prev => (isCorrect ? prev + 10 : prev - 2))
      window.setTimeout(() => {
        setFeedback(null)
        setCurrentIndex(prev => Math.min(prev + 1, questions.length - 1))
      }, 800)
    },
    [questions.length]
  )

  const progress = useMemo(() => {
    if (!questions.length) return 0
    return ((currentIndex + 1) / questions.length) * 100
  }, [currentIndex, questions.length])

  // 根据题型渲染对应组件
  const renderQuestion = useCallback(() => {
    const question = questions[currentIndex]
    if (!question) return null
    switch (question.type) {
      case 'choice':
        return <ChoiceQuestion question={question} onAnswer={handleAnswer} />
      case 'fill':
        return <FillQuestion question={question} onAnswer={handleAnswer} />
      case 'audio':
        return <AudioQuestion question={question} onAnswer={handleAnswer} />
      case 'order':
        return <OrderQuestion question={question} onAnswer={handleAnswer} />
      default:
        return null
    }
  }, [currentIndex, handleAnswer, questions])

  if (isLoading) {
    return (
      <Center h="full">
        <Spinner />
      </Center>
    )
  }

  const timePercent = (timeLeft / 60) * 100

  return (
    <VStack align="stretch" spacing={4} px={4} pb={8} pt={2}>
      <HStack justify="space-between">
        <Text fontSize="2xl" fontWeight="bold">
          练习测试
        </Text>
        <Text color={timeLeft < 10 ? 'red.400' : 'gray.500'}>剩余 {timeLeft} 秒</Text>
      </HStack>
      <Progress value={timePercent} size="sm" colorScheme={timeLeft < 10 ? 'red' : 'purple'} rounded="full" />
      <Box rounded="2xl" bg="white" p={4} boxShadow="md">
        {renderQuestion()}
      </Box>
      <HStack justify="space-between">
        <Text>题目 {currentIndex + 1}/{questions.length}</Text>
        <Text fontWeight="bold">得分：{score}</Text>
      </HStack>
      {feedback && (
        <Box
          bg={feedback.includes('正确') ? 'green.50' : 'orange.50'}
          color={feedback.includes('正确') ? 'green.600' : 'orange.600'}
          p={3}
          rounded="lg"
        >
          {feedback}
        </Box>
      )}
    </VStack>
  )
}

export default QuizPage
