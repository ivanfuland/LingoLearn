import React, { Suspense } from 'react'
import {
  Avatar,
  Box,
  Button,
  Center,
  Flex,
  Spinner,
  Tab,
  TabList,
  TabPanel,
  TabPanels,
  Tabs,
  Text,
  useColorModeValue
} from '@chakra-ui/react'
import useAuth from './hooks/useAuth'
import AuthPage from './pages/AuthPage'
import WordLearningPage from './pages/WordLearningPage'
import QuizPage from './pages/QuizPage'
import ProgressPage from './pages/ProgressPage'

const App = () => {
  const bg = useColorModeValue('gray.50', 'gray.800')
  const headerBg = useColorModeValue('white', 'gray.900')
  const { user, loading, logout } = useAuth()

  if (loading) {
    return (
      <Center minH="100vh" bg={bg}>
        <Spinner size="lg" color="purple.500" thickness="4px" label="正在加载" />
      </Center>
    )
  }

  if (!user) {
    return <AuthPage />
  }

  return (
    <Box minH="100vh" bg={bg} pb={20}>
      <Flex
        position="sticky"
        top={0}
        zIndex={10}
        bg={headerBg}
        px={{ base: 4, md: 8 }}
        py={4}
        align="center"
        justify="space-between"
        borderBottom="1px solid"
        borderColor={useColorModeValue('gray.100', 'gray.700')}
      >
        <Box>
          <Text fontSize="lg" fontWeight="bold">
            LingoLearn
          </Text>
          <Text fontSize="sm" color="gray.500">
            欢迎回来，{user.username}
          </Text>
        </Box>
        <Flex align="center" gap={3}>
          <Avatar name={user.username} size="sm" />
          <Button variant="ghost" colorScheme="purple" size="sm" onClick={logout}>
            退出登录
          </Button>
        </Flex>
      </Flex>

      <Tabs variant="soft-rounded" colorScheme="purple" isFitted>
        <TabPanels>
          <TabPanel px={0} py={6}>
            <Suspense fallback={<div>加载中...</div>}>
              <WordLearningPage />
            </Suspense>
          </TabPanel>
          <TabPanel px={0} py={6}>
            <Suspense fallback={<div>加载中...</div>}>
              <QuizPage />
            </Suspense>
          </TabPanel>
          <TabPanel px={0} py={6}>
            <Suspense fallback={<div>加载中...</div>}>
              <ProgressPage />
            </Suspense>
          </TabPanel>
        </TabPanels>
        <TabList
          position="fixed"
          bottom={0}
          left={0}
          right={0}
          bg={useColorModeValue('white', 'gray.900')}
          borderTop="1px solid"
          borderColor="gray.100"
          px={4}
          py={2}
          boxShadow="0 -4px 12px rgba(0,0,0,0.05)"
        >
          <Tab>单词</Tab>
          <Tab>练习</Tab>
          <Tab>进度</Tab>
        </TabList>
      </Tabs>
    </Box>
  )
}

export default App
