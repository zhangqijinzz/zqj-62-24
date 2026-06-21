import type { IdentityCard } from '@/types'
import { mockCommunityUsers, getAnonymousDisplay, getRandomAnonymousInfo } from '@/data/communityUsers'
import { identityFragments } from '@/data/identityFragments'

export interface ResonanceData {
  matchPercentage: number
  rank: number
  totalUsers: number
  mostSimilarUser: SimilarUser | null
  matchLevel: 'perfect' | 'high' | 'medium' | 'low' | 'none'
}

export interface SimilarUser {
  displayName: string
  avatar: string
  similarity: number
  commonFragments: string[]
  quote: string
}

export function calculateJaccardSimilarity(setA: string[], setB: string[]): number {
  if (setA.length === 0 || setB.length === 0) return 0
  const intersection = setA.filter((id) => setB.includes(id))
  const union = [...new Set([...setA, ...setB])]
  return intersection.length / union.length
}

export function calculateMatchPercentage(
  userFragments: string[],
  allCommunityCards: IdentityCard[]
): number {
  if (userFragments.length === 0) return 0

  const fragmentCounts: Record<string, number> = {}
  let totalSelections = 0

  for (const card of allCommunityCards) {
    for (const id of card.selectedFragments) {
      fragmentCounts[id] = (fragmentCounts[id] || 0) + 1
      totalSelections++
    }
  }

  if (totalSelections === 0) return 0

  const sortedFragments = Object.entries(fragmentCounts)
    .sort((a, b) => b[1] - a[1])
    .map(([id]) => id)

  const totalFragments = sortedFragments.length
  let weightedScore = 0
  let maxPossibleScore = 0

  for (const fragmentId of userFragments) {
    const rankIndex = sortedFragments.indexOf(fragmentId)
    if (rankIndex !== -1) {
      const popularityScore = 1 - rankIndex / totalFragments
      weightedScore += popularityScore
    }
    maxPossibleScore += 1
  }

  if (maxPossibleScore === 0) return 0

  const rawPercentage = (weightedScore / maxPossibleScore) * 100
  return Math.min(100, Math.max(0, Math.round(rawPercentage)))
}

export function calculateRank(
  userCard: IdentityCard,
  allCommunityCards: IdentityCard[]
): { rank: number; total: number } {
  const allCards = [...allCommunityCards]
  
  const cardScores = allCards.map((card) => {
    const fragmentCount = card.selectedFragments.length
    const ageInDays = (Date.now() - card.createdAt) / (1000 * 60 * 60 * 24)
    const recencyBonus = Math.max(0, 1 - ageInDays / 365)
    return {
      card,
      score: fragmentCount * 10 + recencyBonus * 50,
    }
  })

  cardScores.sort((a, b) => b.score - a.score)

  const userIndex = cardScores.findIndex((cs) => cs.card.id === userCard.id)
  const rank = userIndex === -1 ? cardScores.length + 1 : userIndex + 1

  return { rank, total: cardScores.length }
}

export function findMostSimilarUser(
  userCard: IdentityCard,
  allCommunityCards: IdentityCard[]
): SimilarUser | null {
  const otherCards = allCommunityCards.filter((card) => card.id !== userCard.id)
  
  if (otherCards.length === 0) return null

  let bestMatch: { card: IdentityCard; similarity: number } | null = null

  for (const card of otherCards) {
    const similarity = calculateJaccardSimilarity(
      userCard.selectedFragments,
      card.selectedFragments
    )
    if (!bestMatch || similarity > bestMatch.similarity) {
      bestMatch = { card, similarity }
    }
  }

  if (!bestMatch || bestMatch.similarity === 0) {
    const randomInfo = getRandomAnonymousInfo(Date.now())
    return {
      displayName: randomInfo.nickname.slice(0, 2) + '**',
      avatar: randomInfo.avatar,
      similarity: 0,
      commonFragments: [],
      quote: randomInfo.quote,
    }
  }

  const seed = bestMatch.card.createdAt
  const { displayName, avatar } = getAnonymousDisplay(bestMatch.card.nickname, seed)
  
  const commonFragments = userCard.selectedFragments.filter((id) =>
    bestMatch!.card.selectedFragments.includes(id)
  )

  return {
    displayName,
    avatar,
    similarity: Math.round(bestMatch.similarity * 100),
    commonFragments,
    quote: bestMatch.card.personalQuote,
  }
}

export function getMatchLevel(percentage: number): 'perfect' | 'high' | 'medium' | 'low' | 'none' {
  if (percentage === 0) return 'none'
  if (percentage >= 80) return 'perfect'
  if (percentage >= 60) return 'high'
  if (percentage >= 40) return 'medium'
  return 'low'
}

export function getMatchLevelConfig(level: ReturnType<typeof getMatchLevel>) {
  const configs = {
    perfect: {
      color: 'text-alley-green',
      bgColor: 'bg-alley-green/15',
      borderColor: 'border-alley-green',
      label: '💚 灵魂共鸣',
      description: '你和社区的主流经历高度契合，你从不孤单！',
    },
    high: {
      color: 'text-neon-orange',
      bgColor: 'bg-neon-orange/15',
      borderColor: 'border-neon-orange',
      label: '🧡 高度契合',
      description: '很多人和你有相似的经历，你们是同路人！',
    },
    medium: {
      color: 'text-electric-teal',
      bgColor: 'bg-electric-teal/15',
      borderColor: 'border-electric-teal',
      label: '💙 部分共鸣',
      description: '你有一些独特的经历，但也不缺同行者。',
    },
    low: {
      color: 'text-neon-pink',
      bgColor: 'bg-neon-pink/15',
      borderColor: 'border-neon-pink',
      label: '💗 小众独特',
      description: '你的经历比较特别，但独特也是一种美！',
    },
    none: {
      color: 'text-ink-black/50',
      bgColor: 'bg-ink-black/5',
      borderColor: 'border-ink-black/20',
      label: '🤍 等待发现',
      description: '还没有数据，快去生成你的身份卡吧！',
    },
  }
  return configs[level]
}

export function calculateResonanceData(
  userCards: IdentityCard[]
): ResonanceData | null {
  if (userCards.length === 0) return null

  const latestUserCard = userCards[0]
  const allCommunityCards = [...mockCommunityUsers, ...userCards]

  const allUserFragments = [...new Set(userCards.flatMap((c) => c.selectedFragments))]

  const matchPercentage = calculateMatchPercentage(allUserFragments, allCommunityCards)
  const { rank, total } = calculateRank(latestUserCard, allCommunityCards)
  const mostSimilarUser = findMostSimilarUser(latestUserCard, allCommunityCards)
  const matchLevel = getMatchLevel(matchPercentage)

  return {
    matchPercentage,
    rank,
    totalUsers: total,
    mostSimilarUser,
    matchLevel,
  }
}

export function getFragmentEmoji(fragmentId: string): string {
  const fragment = identityFragments.find((f) => f.id === fragmentId)
  return fragment?.emoji || '✨'
}

export function getFragmentContent(fragmentId: string): string {
  const fragment = identityFragments.find((f) => f.id === fragmentId)
  return fragment?.content || '未知经历'
}
