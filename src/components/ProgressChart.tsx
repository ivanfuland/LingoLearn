import React from 'react'
import { Box, Flex, Text, useColorModeValue } from '@chakra-ui/react'
import { LearningProgress } from '../types'

interface Props {
  stats: LearningProgress['dailyStats']
}

const ProgressChart = ({ stats }: Props) => {
  // 通过简单柱状图呈现每日词汇数量
  const barColor = useColorModeValue('purple.400', 'purple.200')
  const maxWords = Math.max(...stats.map(item => item.words), 1)

  return (
    <Flex align="end" justify="space-between" gap={2} h="180px">
      {stats.map(item => {
        const height = (item.words / maxWords) * 140
        return (
          <Flex key={item.date} direction="column" align="center" gap={2} flex={1}>
            <Box
              w="100%"
              h={`${height}px`}
              bg={barColor}
              borderRadius="md"
              transition="all 0.2s ease"
            />
            <Text fontSize="xs" color="gray.500">
              {item.date.slice(5)}
            </Text>
          </Flex>
        )
      })}
    </Flex>
  )
}

export default React.memo(ProgressChart)
