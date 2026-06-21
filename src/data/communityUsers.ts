import type { IdentityCard } from '@/types'

const anonymousNicknames = [
  '巷口的风', '菜市场画家', '屋顶漫步者', '辣条收藏家', '转学生',
  '方言翻译官', '搬家达人', '夜市常客', '候鸟少年', '胡同里的猫',
  '足球小子', '漫画迷', '留守儿童', '外婆的乖孙', '小店帮工',
  '火车旅客', '租房客', '转校生', '新市民', '流动花朵',
  '城中村土著', '外来娃', '随迁子女', '街头艺人', '自行车手',
  '捉迷藏高手', '弹珠大师', '跳皮筋女王', '四驱车达人', '溜溜球高手',
]

const anonymousAvatars = [
  '🧑', '👦', '👧', '🧒', '👤',
  '🎭', '🎪', '🎨', '🎯', '🎲',
  '🌪️', '🌻', '🌙', '⭐', '🌈',
  '🏃', '🚶', '🚲', '🎒', '📚',
]

const anonymousQuotes = [
  '我在哪里，哪里就是家',
  '随遇而安，也是一种能力',
  '每一次搬家，都是新的冒险',
  '朋友不在远近，而在心里',
  '我是迁徙的鸟，翅膀上带着故乡',
  '学会了在陌生中寻找熟悉',
  '城市很大，我很小，但我很重要',
  '我的故事写在每一条走过的巷子里',
  '流动不是漂泊，是探索',
  '用笑容面对每一个新环境',
]

const fragmentIds = [
  'if1', 'if2', 'if3', 'if4', 'if5', 'if6', 'if7', 'if8', 'if9', 'if10',
  'if11', 'if12', 'if13', 'if14', 'if15', 'if16', 'if17', 'if18', 'if19', 'if20',
  'if21', 'if22', 'if23', 'if24', 'if25', 'if26', 'if27', 'if28', 'if29', 'if30',
]

function seededRandom(seed: number) {
  const x = Math.sin(seed) * 10000
  return x - Math.floor(x)
}

function pickRandom<T>(arr: T[], seed: number): T {
  const idx = Math.floor(seededRandom(seed) * arr.length)
  return arr[idx]
}

function pickMultipleRandom<T>(arr: T[], count: number, seed: number): T[] {
  const result: T[] = []
  const used = new Set<number>()
  let i = 0
  while (result.length < count && i < 100) {
    const idx = Math.floor(seededRandom(seed + i * 137) * arr.length)
    if (!used.has(idx)) {
      used.add(idx)
      result.push(arr[idx])
    }
    i++
  }
  return result
}

function generateMockUser(index: number): IdentityCard {
  const baseSeed = index * 997 + 12345
  const fragmentCount = 5 + Math.floor(seededRandom(baseSeed) * 10)
  const selectedFragments = pickMultipleRandom(fragmentIds, fragmentCount, baseSeed)
  
  return {
    id: `mock-card-${index}`,
    selectedFragments,
    nickname: pickRandom(anonymousNicknames, baseSeed + 1),
    personalQuote: pickRandom(anonymousQuotes, baseSeed + 2),
    createdAt: Date.now() - index * 86400000 - Math.floor(seededRandom(baseSeed + 3) * 86400000),
  }
}

export const mockCommunityUsers: IdentityCard[] = Array.from(
  { length: 56 },
  (_, i) => generateMockUser(i)
)

export function getAnonymousDisplay(nickname: string, seed: number) {
  const displayName = nickname.length > 2 
    ? nickname.slice(0, 2) + '*'.repeat(Math.min(nickname.length - 2, 3))
    : nickname + '*'.repeat(2)
  
  const avatar = pickRandom(anonymousAvatars, seed)
  
  return { displayName, avatar }
}

export function getRandomAnonymousInfo(seed: number) {
  return {
    nickname: pickRandom(anonymousNicknames, seed),
    avatar: pickRandom(anonymousAvatars, seed + 7),
    quote: pickRandom(anonymousQuotes, seed + 11),
  }
}
