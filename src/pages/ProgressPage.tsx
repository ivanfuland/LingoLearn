import React, { useEffect, useMemo } from 'react'
import {
  Avatar,
  Badge,
  Box,
  Grid,
  GridItem,
  HStack,
  SimpleGrid,
  Spinner,
  Stat,
  StatLabel,
  StatNumber,
  Text,
  VStack
} from '@chakra-ui/react'
import { useQuery } from '@tanstack/react-query'
import { LearningProgress } from '../types'
import ProgressChart from '../components/ProgressChart'
import VirtualizedStatList from '../components/VirtualizedStatList'
import useLocalProgress from '../hooks/useLocalProgress'

const fetchProgress = async (): Promise<LearningProgress> => {
  const response = await fetch('/data/progress.json')
  if (!response.ok) throw new Error('无法加载进度数据')
  return response.json()
}

const ProgressPage = () => {
  // 从本地 JSON 获取进度数据并写入本地存储
  const { data, isLoading } = useQuery<LearningProgress>({
    queryKey: ['progress'],
    queryFn: fetchProgress
  })
  const { progress, mergeProgress } = useLocalProgress(data ?? null)

  useEffect(() => {
    if (data) {
      mergeProgress(() => data ?? null)
    }
  }, [data, mergeProgress])

  const snapshot = progress ?? data ?? null
  const badges = useMemo<LearningProgress['badges']>(
    () => snapshot?.badges ?? [],
    [snapshot]
  )

  if (isLoading || !snapshot) {
    return (
      <Box display="flex" alignItems="center" justifyContent="center" h="full">
        <Spinner />
      </Box>
    )
  }

  return (
    <VStack align="stretch" spacing={4} px={4} pb={8} pt={2}>
      <Text fontSize="2xl" fontWeight="bold">
        学习进度
      </Text>
      <SimpleGrid columns={{ base: 1, md: 3 }} spacing={4}>
        <Stat bg="white" p={4} rounded="2xl" boxShadow="md">
          <StatLabel>连续天数</StatLabel>
          <StatNumber>{snapshot.streakDays}</StatNumber>
        </Stat>
        <Stat bg="white" p={4} rounded="2xl" boxShadow="md">
          <StatLabel>已掌握词汇</StatLabel>
          <StatNumber>{snapshot.masteredWords}</StatNumber>
        </Stat>
        <Stat bg="white" p={4} rounded="2xl" boxShadow="md">
          <StatLabel>累计学习</StatLabel>
          <StatNumber>{snapshot.learnedWords}</StatNumber>
        </Stat>
      </SimpleGrid>
      <Box bg="white" p={4} rounded="2xl" boxShadow="md">
        <Text fontWeight="semibold" mb={4}>
          每日词汇趋势
        </Text>
        <ProgressChart stats={snapshot.dailyStats} />
      </Box>
      <Grid templateColumns={{ base: '1fr', md: '1fr 1fr' }} gap={4}>
        <GridItem>
          <Box bg="white" p={4} rounded="2xl" boxShadow="md">
            <Text fontWeight="semibold" mb={4}>
              学习日志
            </Text>
            {/* 通过 react-window 虚拟滚动展示日常统计，保证性能 */}
            <VirtualizedStatList stats={snapshot.dailyStats} />
          </Box>
        </GridItem>
        <GridItem>
          <Box bg="white" p={4} rounded="2xl" boxShadow="md">
            <Text fontWeight="semibold" mb={4}>
              成就徽章
            </Text>
            <VStack align="stretch" spacing={4} maxH="240px" overflowY="auto">
              {badges.map(badge => (
                <HStack key={badge.id} spacing={3} align="center">
                  <Avatar src={badge.icon} name={badge.title} loading="lazy" />
                  <Box>
                    <Text fontWeight="medium">{badge.title}</Text>
                    <Text fontSize="sm" color="gray.500">
                      {badge.description}
                    </Text>
                  </Box>
                  <Badge colorScheme="purple">已获得</Badge>
                </HStack>
              ))}
            </VStack>
          </Box>
        </GridItem>
      </Grid>
    </VStack>
  )
}

export default ProgressPage
