import {
  Box,
  Button,
  Card,
  CardBody,
  Checkbox,
  Flex,
  FormControl,
  FormLabel,
  Heading,
  Input,
  InputGroup,
  InputRightElement,
  Link,
  Stack,
  Text,
  useColorModeValue,
  useToast
} from '@chakra-ui/react'
import React, { useMemo, useState } from 'react'
import { HiOutlineEye, HiOutlineEyeOff } from 'react-icons/hi'
import useAuth from '../hooks/useAuth'

const initialFormState = {
  username: '',
  password: '',
  confirmPassword: '',
  rememberMe: true
}

type FormState = typeof initialFormState

const AuthPage: React.FC = () => {
  const { login, register } = useAuth()
  const [mode, setMode] = useState<'login' | 'register'>('login')
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [formState, setFormState] = useState<FormState>(initialFormState)
  const toast = useToast()
  const background = useColorModeValue('gray.50', 'gray.900')
  const cardBackground = useColorModeValue('white', 'gray.800')

  const pageTitle = mode === 'login' ? '欢迎回来' : '创建新账户'

  const toggleModeText = useMemo(
    () =>
      mode === 'login'
        ? {
            question: '还没有账户？',
            action: '立即注册'
          }
        : {
            question: '已经有账户？',
            action: '直接登录'
          },
    [mode]
  )

  const handleInputChange: React.ChangeEventHandler<HTMLInputElement> = (
    event
  ) => {
    const { name, value, type, checked } = event.target
    setFormState((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }))
  }

  const resetPasswordVisibility = () => {
    setShowPassword(false)
    setShowConfirmPassword(false)
  }

  const handleSubmit: React.FormEventHandler<HTMLFormElement> = async (
    event
  ) => {
    event.preventDefault()
    setIsSubmitting(true)

    try {
      if (mode === 'register' && formState.password !== formState.confirmPassword) {
        throw new Error('两次输入的密码不一致')
      }

      if (mode === 'login') {
        await login(formState.username, formState.password, formState.rememberMe)
        toast({
          title: '登录成功',
          status: 'success',
          duration: 2000,
          isClosable: true
        })
      } else {
        await register(formState.username, formState.password, formState.rememberMe)
        toast({
          title: '注册成功',
          description: '已自动登录，欢迎加入 LingoLearn！',
          status: 'success',
          duration: 2500,
          isClosable: true
        })
      }
      resetPasswordVisibility()
    } catch (error) {
      const message =
        error instanceof Error ? error.message : '操作失败，请稍后再试'
      toast({
        title: '操作失败',
        description: message,
        status: 'error',
        duration: 2500,
        isClosable: true
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <Flex
      minH="100vh"
      align="center"
      justify="center"
      bg={background}
      px={4}
    >
      <Card maxW="md" w="full" bg={cardBackground} boxShadow="xl" borderRadius="2xl">
        <CardBody py={12} px={{ base: 6, md: 10 }}>
          <form onSubmit={handleSubmit}>
            <Stack spacing={8}>
              <Box textAlign="center">
                <Heading size="lg" mb={2}>
                  {pageTitle}
                </Heading>
                <Text color="gray.500">
                  登录后即可解锁您的个性化语言学习之旅
                </Text>
              </Box>

              <Stack spacing={5}>
                <FormControl isRequired>
                  <FormLabel>用户名</FormLabel>
                  <Input
                    name="username"
                    placeholder="请输入用户名"
                    autoComplete="username"
                    value={formState.username}
                    onChange={handleInputChange}
                  />
                </FormControl>

                <FormControl isRequired>
                  <FormLabel>密码</FormLabel>
                  <InputGroup>
                    <Input
                      name="password"
                      type={showPassword ? 'text' : 'password'}
                      placeholder="不少于 6 位"
                      autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                      value={formState.password}
                      onChange={handleInputChange}
                    />
                    <InputRightElement width="3rem">
                      <Button
                        variant="ghost"
                        h="1.75rem"
                        size="sm"
                        onClick={() => setShowPassword((prev) => !prev)}
                        aria-label={showPassword ? '隐藏密码' : '显示密码'}
                      >
                        {showPassword ? <HiOutlineEyeOff /> : <HiOutlineEye />}
                      </Button>
                    </InputRightElement>
                  </InputGroup>
                </FormControl>

                {mode === 'register' && (
                  <FormControl isRequired>
                    <FormLabel>确认密码</FormLabel>
                    <InputGroup>
                      <Input
                        name="confirmPassword"
                        type={showConfirmPassword ? 'text' : 'password'}
                        placeholder="再次输入密码"
                        autoComplete="new-password"
                        value={formState.confirmPassword}
                        onChange={handleInputChange}
                      />
                      <InputRightElement width="3rem">
                        <Button
                          variant="ghost"
                          h="1.75rem"
                          size="sm"
                          onClick={() =>
                            setShowConfirmPassword((prev) => !prev)
                          }
                          aria-label={
                            showConfirmPassword ? '隐藏密码' : '显示密码'
                          }
                        >
                          {showConfirmPassword ? (
                            <HiOutlineEyeOff />
                          ) : (
                            <HiOutlineEye />
                          )}
                        </Button>
                      </InputRightElement>
                    </InputGroup>
                  </FormControl>
                )}

                <Checkbox
                  name="rememberMe"
                  isChecked={formState.rememberMe}
                  onChange={handleInputChange}
                >
                  记住我，下次免登录
                </Checkbox>
              </Stack>

              <Stack spacing={4}>
                <Button
                  type="submit"
                  colorScheme="purple"
                  size="lg"
                  isLoading={isSubmitting}
                >
                  {mode === 'login' ? '登录' : '注册并登录'}
                </Button>

                <Text textAlign="center" color="gray.500">
                  {toggleModeText.question}{' '}
                  <Link
                    color="purple.500"
                    fontWeight="semibold"
                    onClick={() => {
                      setMode((prev) => (prev === 'login' ? 'register' : 'login'))
                      setFormState((prev) => ({
                        ...prev,
                        password: '',
                        confirmPassword: ''
                      }))
                      resetPasswordVisibility()
                    }}
                  >
                    {toggleModeText.action}
                  </Link>
                </Text>
              </Stack>
            </Stack>
          </form>
        </CardBody>
      </Card>
    </Flex>
  )
}

export default AuthPage
