import React, { useMemo } from 'react'
import { FixedSizeList as List, ListChildComponentProps } from 'react-window'
import { Box, HStack, Text } from '@chakra-ui/react'
import { LearningProgress } from '../types'

interface Props {
  stats: LearningProgress['dailyStats']
}

// react-window 渲染单行日志，避免长列表卡顿
const Row = ({ index, style, data }: ListChildComponentProps<LearningProgress['dailyStats']>) => {
  const item = data[index]
  return (
    <Box style={style} px={2} py={3} borderBottom="1px solid" borderColor="gray.100">
      <HStack justify="space-between">
        <Text fontWeight="medium">{item.date}</Text>
        <Text color="gray.600">单词 {item.words} · 分钟 {item.minutes}</Text>
      </HStack>
    </Box>
  )
}

const VirtualizedStatList = ({ stats }: Props) => {
  const itemData = useMemo(() => stats, [stats])

  return (
    <List height={200} itemCount={itemData.length} itemSize={56} width="100%" itemData={itemData}>
      {Row}
    </List>
  )
}

export default React.memo(VirtualizedStatList)
