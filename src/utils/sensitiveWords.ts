/**
 * 敏感词过滤工具
 */

// 敏感词列表（可根据需要扩展）
const SENSITIVE_WORDS = [
  // 政治相关
  '习近平',
  '江泽民',
  '胡锦涛',
  '温家宝',
  '李克强',
  '邓小平',
  '毛泽东',
  '周恩来',
  '刘少奇',
  '朱镕基',
  '台独',
  '藏独',
  '疆独',
  '法轮功',
  '六四',
  '天安门',
  '反共',
  '反华',
  // 色情相关
  '嫖娼',
  '卖淫',
  '约炮',
  '一夜情',
  '淫乱',
  '乱伦',
  '强奸',
  '迷奸',
  // 暴力相关
  '杀人',
  '自杀',
  '爆炸',
  '恐怖袭击',
  '恐怖分子',
  // 赌博相关
  '赌博',
  '赌钱',
  '赌场',
  '百家乐',
  '六合彩',
  // 毒品相关
  '毒品',
  '吸毒',
  '贩毒',
  '大麻',
  '海洛因',
  '冰毒',
  // 诈骗相关
  '诈骗',
  '传销',
  '非法集资',
  // 其他
  '傻逼',
  '操你',
  '妈的',
  '他妈',
  '草泥马',
  '王八蛋',
  '滚蛋',
  '混蛋',
  '贱人',
  '婊子',
]

/**
 * 检查文本中是否包含敏感词
 * @param text 要检查的文本
 * @returns 匹配到的敏感词列表（去重）
 */
export function checkSensitiveWords(text: string): string[] {
  if (!text) return []

  const foundWords: string[] = []
  const lowerText = text.toLowerCase()

  for (const word of SENSITIVE_WORDS) {
    if (lowerText.includes(word.toLowerCase())) {
      foundWords.push(word)
    }
  }

  // 去重
  return [...new Set(foundWords)]
}

/**
 * 检查文本是否包含敏感词
 * @param text 要检查的文本
 * @returns 是否包含敏感词
 */
export function hasSensitiveWords(text: string): boolean {
  return checkSensitiveWords(text).length > 0
}
