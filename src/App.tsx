import React, { Suspense } from 'react'
import {
  Box,
  Tab,
  TabList,
  TabPanel,
  TabPanels,
  Tabs,
  useColorModeValue
} from '@chakra-ui/react'
import WordLearningPage from './pages/WordLearningPage'
import QuizPage from './pages/QuizPage'
import ProgressPage from './pages/ProgressPage'

const App = () => {
  const bg = useColorModeValue('gray.50', 'gray.800')

  return (
    <Box minH="100vh" bg={bg}>
      {/* 底部固定标签页，模拟移动端底部导航栏体验 */}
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
