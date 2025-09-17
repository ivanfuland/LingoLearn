export type AuthUser = {
  username: string
  createdAt: string
  lastLoginAt?: string
}

export type StoredUser = AuthUser & {
  passwordHash: string
}

export type AuthContextValue = {
  user: AuthUser | null
  loading: boolean
  login: (username: string, password: string) => Promise<void>
  register: (username: string, password: string) => Promise<void>
  logout: () => void
}

export type Word = {
  id: string
  text: string
  phonetic: string
  translation: string
  example: string
  exampleTranslation: string
  audioUrl: string
  image: string
  level: 'beginner' | 'intermediate' | 'advanced'
  tags: string[]
}

export type QuizChoiceQuestion = {
  id: string
  type: 'choice'
  question: string
  options: string[]
  answer: number
  explanation: string
}

export type QuizFillQuestion = {
  id: string
  type: 'fill'
  question: string
  answer: string
  hint: string
}

export type QuizAudioQuestion = {
  id: string
  type: 'audio'
  question: string
  audioUrl: string
  options: string[]
  answer: number
}

export type QuizOrderQuestion = {
  id: string
  type: 'order'
  question: string
  segments: string[]
  answer: string[]
}

export type QuizQuestion =
  | QuizChoiceQuestion
  | QuizFillQuestion
  | QuizAudioQuestion
  | QuizOrderQuestion

export type LearningProgress = {
  streakDays: number
  learnedWords: number
  masteredWords: number
  badges: Array<{
    id: string
    title: string
    description: string
    icon: string
  }>
  dailyStats: Array<{
    date: string
    words: number
    minutes: number
  }>
}
