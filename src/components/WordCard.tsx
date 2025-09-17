import React from 'react'
import {
  Badge,
  Box,
  Drawer,
  DrawerBody,
  DrawerCloseButton,
  DrawerContent,
  DrawerHeader,
  DrawerOverlay,
  Flex,
  HStack,
  IconButton,
  Image,
  Text,
  useDisclosure,
  useToast
} from '@chakra-ui/react'
import { motion, useMotionValue, useTransform } from 'framer-motion'
import { useCallback, useMemo, useState } from 'react'
import { FiBookmark, FiRotateCw } from 'react-icons/fi'
import { useSwipeable } from 'react-swipeable'
import { Word } from '../types'
import useLongPress from '../hooks/useLongPress'
import AudioButton from './AudioButton'

interface Props {
  word: Word
  onSwipe: (direction: 'left' | 'right') => void
  onToggleFavorite: (id: string) => void
  isFavorite: boolean
}

const MotionBox = motion(Box)

const WordCard = ({ word, onSwipe, onToggleFavorite, isFavorite }: Props) => {
  const [flipped, setFlipped] = useState(false)
  const toast = useToast()
  const { isOpen, onOpen, onClose } = useDisclosure()
  const x = useMotionValue(0)
  const rotate = useTransform(x, [-200, 0, 200], [-10, 0, 10])

  // 使用 react-swipeable 支持左右滑动切换单词
  const handlers = useSwipeable({
    onSwipedLeft: () => onSwipe('left'),
    onSwipedRight: () => onSwipe('right'),
    trackMouse: true,
    delta: 20
  })

  // 长按展示抽屉详情并弹出轻提示
  const longPressHandlers = useLongPress(
    () => {
      onOpen()
      toast({
        title: word.text,
        description: word.example,
        status: 'info',
        duration: 2000
      })
    },
    { delay: 600 }
  )

  const front = useMemo(
    () => (
      <Flex direction="column" gap={4} align="center" justify="center" h="full">
        <Image
          src={word.image}
          alt={word.text}
          borderRadius="xl"
          objectFit="cover"
          w="full"
          maxH="180px"
          loading="lazy"
        />
        <Box textAlign="center">
          <Text fontSize="3xl" fontWeight="bold">
            {word.text}
          </Text>
          <Text color="gray.500">/{word.phonetic}/</Text>
        </Box>
        <Badge colorScheme="purple" textTransform="capitalize">
          {word.level}
        </Badge>
      </Flex>
    ),
    [word.image, word.level, word.phonetic, word.text]
  )

  const back = useMemo(
    () => (
      <Flex direction="column" h="full" justify="space-between" gap={4}>
        <Box>
          <Text fontSize="lg" fontWeight="semibold">
            {word.translation}
          </Text>
          <Text mt={2} color="gray.600">
            {word.example}
          </Text>
          <Text mt={1} fontSize="sm" color="gray.500">
            {word.exampleTranslation}
          </Text>
        </Box>
        <Flex gap={2} flexWrap="wrap">
          {word.tags.map(tag => (
            <Badge key={tag} colorScheme="teal">
              {tag}
            </Badge>
          ))}
        </Flex>
      </Flex>
    ),
    [word.example, word.exampleTranslation, word.tags, word.translation]
  )

  const toggleFavoriteHandler = useCallback(() => {
    onToggleFavorite(word.id)
  }, [onToggleFavorite, word.id])

  return (
    <>
      <MotionBox
        {...handlers}
        {...longPressHandlers}
        style={{ rotateY: flipped ? 180 : 0, rotate, x }}
        transition={{ duration: 0.6 }}
        p={4}
        borderRadius="2xl"
        bgGradient="linear(to-br, purple.100, white)"
        boxShadow="lg"
        minH="400px"
        onClick={() => setFlipped(prev => !prev)}
      >
        <Flex justify="space-between" align="center" mb={2}>
          <AudioButton src={word.audioUrl} />
          <HStack spacing={2}>
            <IconButton
              aria-label="收藏单词"
              icon={<FiBookmark />}
              variant="ghost"
              color={isFavorite ? 'yellow.400' : 'inherit'}
              onClick={toggleFavoriteHandler}
            />
            <IconButton
              aria-label="翻转卡片"
              icon={<FiRotateCw />}
              variant="ghost"
              onClick={event => {
                event.stopPropagation()
                setFlipped(prev => !prev)
              }}
            />
          </HStack>
        </Flex>
        <Box
          position="relative"
          h="calc(100% - 40px)"
          sx={{ transformStyle: 'preserve-3d' }}
        >
          <Box
            position="absolute"
            inset={0}
            sx={{ backfaceVisibility: 'hidden' }}
          >
            {front}
          </Box>
          <Box
            position="absolute"
            inset={0}
            transform="rotateY(180deg)"
            sx={{ backfaceVisibility: 'hidden' }}
          >
            {back}
          </Box>
        </Box>
      </MotionBox>
      <Drawer placement="bottom" isOpen={isOpen} onClose={onClose} size="sm">
        <DrawerOverlay />
        <DrawerContent borderTopRadius="2xl">
          <DrawerCloseButton />
          <DrawerHeader>{word.text} 详细信息</DrawerHeader>
          <DrawerBody>
            <Text fontWeight="bold">词义</Text>
            <Text mb={3}>{word.translation}</Text>
            <Text fontWeight="bold">例句</Text>
            <Text>{word.example}</Text>
            <Text color="gray.500">{word.exampleTranslation}</Text>
            <Flex mt={4} gap={2} flexWrap="wrap">
              {word.tags.map(tag => (
                <Badge key={tag} colorScheme="purple">
                  {tag}
                </Badge>
              ))}
            </Flex>
          </DrawerBody>
        </DrawerContent>
      </Drawer>
    </>
  )
}

export default React.memo(WordCard)
