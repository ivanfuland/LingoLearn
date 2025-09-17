import React, { useState } from 'react'
import {
  Badge,
  Box,
  SimpleGrid,
  useColorModeValue
} from '@chakra-ui/react'
import {
  DndContext,
  DragEndEvent,
  PointerSensor,
  useSensor,
  useSensors
} from '@dnd-kit/core'
import {
  SortableContext,
  arrayMove,
  horizontalListSortingStrategy
} from '@dnd-kit/sortable'
import SortableChip from '../SortableChip'
import { QuizOrderQuestion } from '../../types'

interface Props {
  question: QuizOrderQuestion
  onAnswer: (isCorrect: boolean) => void
}

const OrderQuestion = ({ question, onAnswer }: Props) => {
  const [items, setItems] = useState(() => [...question.segments])
  const [status, setStatus] = useState<'idle' | 'correct' | 'incorrect'>('idle')
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 8 } }))
  const correctBg = useColorModeValue('green.50', 'green.900')
  const incorrectBg = useColorModeValue('red.50', 'red.900')

  // 拖拽排序后更新顺序并判断正确性
  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event
    if (!over || active.id === over.id) return
    setItems(current => {
      const oldIndex = current.indexOf(active.id as string)
      const newIndex = current.indexOf(over.id as string)
      const next = arrayMove(current, oldIndex, newIndex)
      const isCorrect = next.join(' ') === question.answer.join(' ')
      setStatus(isCorrect ? 'correct' : 'incorrect')
      onAnswer(isCorrect)
      return next
    })
  }

  return (
    <Box>
      <Badge colorScheme="orange" mb={3}>
        排序题
      </Badge>
      <Box fontSize="lg" fontWeight="semibold" mb={4}>
        {question.question}
      </Box>
      <DndContext sensors={sensors} onDragEnd={handleDragEnd}>
        <SortableContext items={items} strategy={horizontalListSortingStrategy}>
          <SimpleGrid columns={{ base: 2, md: items.length }} spacing={3}>
            {items.map(item => (
              <SortableChip
                key={item}
                id={item}
                variant={status === 'idle' ? 'outline' : status}
                correctBg={correctBg}
                incorrectBg={incorrectBg}
              >
                {item}
              </SortableChip>
            ))}
          </SimpleGrid>
        </SortableContext>
      </DndContext>
    </Box>
  )
}

export default React.memo(OrderQuestion)
