import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { chakra } from '@chakra-ui/react'
import React from 'react'

interface Props {
  id: string
  children: React.ReactNode
  variant: 'outline' | 'correct' | 'incorrect'
  correctBg: string
  incorrectBg: string
}

const SortableChip = ({ id, children, variant, correctBg, incorrectBg }: Props) => {
  // useSortable 提供 drag handle 与动画样式
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    touchAction: 'none'
  }

  const bg = variant === 'correct' ? correctBg : variant === 'incorrect' ? incorrectBg : 'transparent'

  return (
    <chakra.button
      ref={setNodeRef}
      {...attributes}
      {...listeners}
      style={style}
      px={4}
      py={2}
      borderRadius="full"
      border="1px solid"
      borderColor="purple.200"
      backgroundColor={bg}
      opacity={isDragging ? 0.7 : 1}
      fontWeight="semibold"
    >
      {children}
    </chakra.button>
  )
}

export default React.memo(SortableChip)
