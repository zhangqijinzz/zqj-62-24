import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { TrendingUp, Award, Users, Target } from 'lucide-react'
import type { ResonanceData } from '@/utils/resonanceUtils'
import { getMatchLevelConfig, getFragmentEmoji } from '@/utils/resonanceUtils'
import Tape from './Tape'

interface ResonancePanelProps {
  resonanceData: ResonanceData | null
  hasIdentityCards: boolean
}

export default function ResonancePanel({ resonanceData, hasIdentityCards }: ResonancePanelProps) {
  if (!hasIdentityCards) {
    return (
      <motion.div
        className="relative bg-wall-cream/50 sticker-border p-8 text-center"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
      >
        <Tape color="orange" rotate={-3} width={75} className="top-0 left-1/2 -translate-x-1/2" />
        <div className="pt-4">
          <div className="text-6xl mb-4">🔍</div>
          <h3 className="handwritten text-2xl text-ink-black mb-3">我的共鸣指数</h3>
          <p className="text-ink-black/60 mb-6 max-w-md mx-auto">
            生成你的身份卡后，就能看到你和社区的共鸣程度、
            在群体中的排名，以及找到和你最同频的人！
          </p>
          <Link
            to="/identity"
            className="sticker-btn bg-neon-orange text-white inline-flex items-center gap-2"
          >
            <Target size={18} />
            去生成身份卡
          </Link>
        </div>
      </motion.div>
    )
  }

  if (!resonanceData) {
    return null
  }

  const matchConfig = getMatchLevelConfig(resonanceData.matchLevel)
  const hasSimilarUser = resonanceData.mostSimilarUser && resonanceData.mostSimilarUser.similarity > 0

  return (
    <motion.div
      className="relative bg-white sticker-border p-6"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.15 }}
    >
      <Tape color="orange" rotate={-4} width={70} className="top-0 left-6" />
      
      <div className="pt-2">
        <h3 className="handwritten text-2xl text-ink-black mb-6 flex items-center gap-2">
          <TrendingUp size={22} />
          我的共鸣指数
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <motion.div
            className={`relative p-4 border-3 border-ink-black ${matchConfig.bgColor}`}
            style={{ boxShadow: '3px 3px 0 #1A1A1A' }}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.2 }}
          >
            <div className="flex items-center gap-2 mb-2">
              <Target size={18} className={matchConfig.color} />
              <span className="text-sm font-bold text-ink-black/70">碎片匹配度</span>
            </div>
            <div className={`handwritten text-4xl font-bold ${matchConfig.color} mb-1`}>
              {resonanceData.matchPercentage}%
            </div>
            <div className={`text-xs font-bold ${matchConfig.color}`}>
              {matchConfig.label}
            </div>
            <p className="text-xs text-ink-black/50 mt-2 leading-relaxed">
              {matchConfig.description}
            </p>
          </motion.div>

          <motion.div
            className="relative p-4 border-3 border-ink-black bg-yellow-400/15"
            style={{ boxShadow: '3px 3px 0 #1A1A1A' }}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.3 }}
          >
            <div className="flex items-center gap-2 mb-2">
              <Award size={18} className="text-yellow-600" />
              <span className="text-sm font-bold text-ink-black/70">社区排名</span>
            </div>
            <div className="handwritten text-4xl font-bold text-yellow-600 mb-1">
              #{resonanceData.rank}
            </div>
            <div className="text-xs font-bold text-yellow-600">
              共 {resonanceData.totalUsers} 人
            </div>
            <p className="text-xs text-ink-black/50 mt-2 leading-relaxed">
              {resonanceData.rank <= 10 
                ? '🏆 太棒了！你是社区的活跃成员！' 
                : resonanceData.rank <= 30 
                  ? '✨ 表现不错，继续探索吧！' 
                  : '📈 还有很大的上升空间哦～'}
            </p>
          </motion.div>

          <motion.div
            className="relative p-4 border-3 border-ink-black bg-electric-teal/15"
            style={{ boxShadow: '3px 3px 0 #1A1A1A' }}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.4 }}
          >
            <div className="flex items-center gap-2 mb-2">
              <Users size={18} className="text-electric-teal" />
              <span className="text-sm font-bold text-ink-black/70">同频指数</span>
            </div>
            <div className="handwritten text-4xl font-bold text-electric-teal mb-1">
              {hasSimilarUser ? `${resonanceData.mostSimilarUser!.similarity}%` : '--'}
            </div>
            <div className="text-xs font-bold text-electric-teal">
              {hasSimilarUser ? '碎片重叠度' : '等待匹配'}
            </div>
            <p className="text-xs text-ink-black/50 mt-2 leading-relaxed">
              {hasSimilarUser 
                ? '找到了和你经历相似的小伙伴！' 
                : '还没有找到完全同频的人，但你是独特的！'}
            </p>
          </motion.div>
        </div>

        {hasSimilarUser && resonanceData.mostSimilarUser && (
          <motion.div
            className={`p-4 border-3 border-ink-black ${matchConfig.bgColor}`}
            style={{ boxShadow: '2px 2px 0 #1A1A1A' }}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.5 }}
          >
            <div className="flex items-center gap-2 mb-3">
              <span className="text-lg">💫</span>
              <span className="handwritten text-lg text-ink-black font-bold">
                最同频的人
              </span>
              <span className="text-xs text-ink-black/50 ml-auto">
                基于碎片重叠度匹配
              </span>
            </div>
            
            <div className="flex items-start gap-4">
              <div className="w-14 h-14 bg-neon-pink border-3 border-ink-black flex items-center justify-center text-2xl shrink-0">
                {resonanceData.mostSimilarUser.avatar}
              </div>
              
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <span className="handwritten text-xl text-ink-black font-bold">
                    {resonanceData.mostSimilarUser.displayName}
                  </span>
                  <span className="px-2 py-0.5 bg-electric-teal text-white text-xs font-bold border border-ink-black">
                    {resonanceData.mostSimilarUser.similarity}% 匹配
                  </span>
                </div>
                
                <p className="text-sm text-ink-black/60 italic mb-2 line-clamp-2">
                  "{resonanceData.mostSimilarUser.quote}"
                </p>
                
                {resonanceData.mostSimilarUser.commonFragments.length > 0 && (
                  <div>
                    <p className="text-xs text-ink-black/50 mb-1">共同经历：</p>
                    <div className="flex flex-wrap gap-1">
                      {resonanceData.mostSimilarUser.commonFragments.slice(0, 6).map((fragId) => (
                        <span
                          key={fragId}
                          className="inline-flex items-center gap-1 px-2 py-0.5 bg-white/70 border border-ink-black/30 text-xs"
                        >
                          {getFragmentEmoji(fragId)}
                        </span>
                      ))}
                      {resonanceData.mostSimilarUser.commonFragments.length > 6 && (
                        <span className="text-xs text-ink-black/50 px-2">
                          +{resonanceData.mostSimilarUser.commonFragments.length - 6} 项
                        </span>
                      )}
                    </div>
                  </div>
                )}
                
                <p className="text-[10px] text-ink-black/40 mt-2">
                  🔒 用户信息已匿名化处理，保护隐私
                </p>
              </div>
            </div>
          </motion.div>
        )}

        {!hasSimilarUser && (
          <motion.div
            className="p-4 border-3 border-ink-black border-dashed bg-ink-black/5"
            style={{ boxShadow: '2px 2px 0 #1A1A1A' }}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
          >
            <div className="text-center">
              <div className="text-3xl mb-2">🌱</div>
              <p className="text-sm text-ink-black/60">
                暂时没有找到和你经历完全相似的人，但你的独特本身就是一种光芒！
              </p>
              <p className="text-xs text-ink-black/40 mt-2">
                尝试选择更多碎片，也许就能遇到同频的小伙伴～
              </p>
            </div>
          </motion.div>
        )}
      </div>
    </motion.div>
  )
}
