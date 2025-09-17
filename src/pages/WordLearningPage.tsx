import React, { useCallback, useEffect, useMemo, useState } from 'react'
import {
  Box,
  Center,
  HStack,
  IconButton,
  Spinner,
  Text,
  VStack
} from '@chakra-ui/react'
import PullToRefresh from 'react-simple-pull-to-refresh'
import { useQuery } from '@tanstack/react-query'
import { FiChevronLeft, FiChevronRight, FiRefreshCcw } from 'react-icons/fi'
import WordCard from '../components/WordCard'
import { Word } from '../types'

const FAVORITE_KEY = 'lingolearn-favorites'

const fetchWords = async (): Promise<Word[]> => {
  const response = await fetch('/data/words.json')
  if (!response.ok) throw new Error('无法加载单词数据')
  return response.json()
}

const WordLearningPage = () => {
  // 通过 react-query 拉取本地 JSON 单词数据
  const {
    data: words = [],
    isLoading,
    isFetching,
    refetch
  } = useQuery<Word[]>({
    queryKey: ['words'],
    queryFn: fetchWords
  })
  const [activeIndex, setActiveIndex] = useState(0)
  // 使用本地存储记住收藏单词标记
  const [favorites, setFavorites] = useState<string[]>(() => {
    if (typeof window === 'undefined') return []
    const raw = window.localStorage.getItem(FAVORITE_KEY)
    return raw ? JSON.parse(raw) : []
  })

  useEffect(() => {
    if (typeof window === 'undefined') return
    window.localStorage.setItem(FAVORITE_KEY, JSON.stringify(favorites))
  }, [favorites])

  // 左右滑动切换单词卡片
  const handleSwipe = useCallback(
    (direction: 'left' | 'right') => {
      setActiveIndex(current => {
        if (!words.length) return current
        if (direction === 'left') {
          return (current + 1) % words.length
        }
        return (current - 1 + words.length) % words.length
      })
    },
    [words.length]
  )

  const handleToggleFavorite = useCallback((id: string) => {
    setFavorites(prev =>
      prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id]
    )
  }, [])

  const currentWord = useMemo(() => words[activeIndex], [words, activeIndex])

  if (isLoading) {
    return (
      <Center h="full">
        <Spinner size="lg" />
      </Center>
    )
  }

  if (!currentWord) {
    return (
      <Center h="full">
        <Text>暂无单词，请下拉刷新</Text>
      </Center>
    )
  }

  return (
    <PullToRefresh onRefresh={refetch} pullingContent={<Text>下拉刷新</Text>}>
      <VStack spacing={4} px={4} pb={8} pt={2} align="stretch">
        <HStack justify="space-between">
          <Text fontSize="2xl" fontWeight="bold">
            单词学习
          </Text>
          <IconButton
            aria-label="刷新"
            icon={<FiRefreshCcw />}
            isLoading={isFetching}
            onClick={() => refetch()}
          />
        </HStack>
        <Box>
          <WordCard
            key={currentWord.id}
            word={currentWord}
            onSwipe={handleSwipe}
            onToggleFavorite={handleToggleFavorite}
            isFavorite={favorites.includes(currentWord.id)}
          />
          <HStack justify="space-between" mt={4}>
            <IconButton
              aria-label="上一个单词"
              icon={<FiChevronLeft />}
              onClick={() => handleSwipe('right')}
            />
            <Text>
              {activeIndex + 1}/{words.length}
            </Text>
            <IconButton
              aria-label="下一个单词"
              icon={<FiChevronRight />}
              onClick={() => handleSwipe('left')}
            />
          </HStack>
        </Box>
      </VStack>
    </PullToRefresh>
  )
}

export default WordLearningPage
