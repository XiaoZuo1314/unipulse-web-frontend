// 瀑布流模拟数据
export interface WaterfallItem {
  _id: string
  title: string
  outline: string
  cover: string
  notExistSrc?: string
  tags: string[]
  time: string
  author?: string
  views?: number
}

// 模拟图片数组
const mockImages = [
  'https://picsum.photos/400/600?random=1',
  'https://picsum.photos/400/800?random=2',
  'https://picsum.photos/400/500?random=3',
  'https://picsum.photos/400/700?random=4',
  'https://picsum.photos/400/900?random=5',
  'https://picsum.photos/400/550?random=6',
  'https://picsum.photos/400/650?random=7',
  'https://picsum.photos/400/750?random=8',
  'https://picsum.photos/400/450?random=9',
  'https://picsum.photos/400/850?random=10',
  'https://picsum.photos/400/600?random=11',
  'https://picsum.photos/400/700?random=12',
  'https://picsum.photos/400/500?random=13',
  'https://picsum.photos/400/800?random=14',
  'https://picsum.photos/400/650?random=15',
]

// 模拟标题数组
const mockTitles = [
  'Vue 3 组合式 API 深度解析',
  'TypeScript 高级类型系统详解',
  'Vite 构建工具最佳实践',
  'Pinia 状态管理完全指南',
  'Tailwind CSS 响应式设计',
  '前端性能优化实战技巧',
  'JavaScript ES2023 新特性',
  'React Hooks 设计模式',
  'Node.js 微服务架构',
  'GraphQL API 设计指南',
  'Docker 容器化部署',
  'Webpack 5 配置优化',
  'CSS Grid 布局详解',
  'PWA 渐进式应用开发',
  '前端测试策略与实践',
  'Web Components 组件化',
  'Serverless 无服务器架构',
  'WebAssembly 性能优化',
  '前端安全防护策略',
  '移动端适配解决方案'
]

// 模拟描述数组
const mockOutlines = [
  '深入探讨现代前端开发的核心概念和最佳实践，帮助开发者提升技能水平。',
  '通过实际案例分析，掌握高效的开发技巧和工程化解决方案。',
  '从基础到进阶，全面解析技术要点，提供完整的学习路径。',
  '结合实际项目经验，分享开发过程中的技巧和注意事项。',
  '详细介绍最新技术特性，帮助开发者跟上技术发展趋势。',
  '提供完整的代码示例和最佳实践，快速上手新技术。',
  '深度剖析技术原理，理解底层实现机制和设计思想。',
  '通过对比分析，选择最适合项目需求的技术方案。',
  '分享实际开发经验，避免常见的开发陷阱和问题。',
  '探索前端技术的未来发展方向和创新应用场景。'
]

// 模拟标签数组
const mockTags = [
  ['Vue', 'JavaScript', '前端'],
  ['TypeScript', '类型系统', '开发工具'],
  ['Vite', '构建工具', '性能优化'],
  ['Pinia', '状态管理', 'Vue'],
  ['CSS', 'Tailwind', '响应式'],
  ['性能优化', 'Web', '前端'],
  ['JavaScript', 'ES2023', '新特性'],
  ['React', 'Hooks', '组件'],
  ['Node.js', '后端', '微服务'],
  ['GraphQL', 'API', '数据查询'],
  ['Docker', '容器化', 'DevOps'],
  ['Webpack', '构建工具', '配置'],
  ['CSS', 'Grid', '布局'],
  ['PWA', '移动端', 'Web应用'],
  ['测试', '质量保证', '自动化'],
  ['Web Components', '组件化', '标准'],
  ['Serverless', '云计算', '架构'],
  ['WebAssembly', '性能', '编译'],
  ['安全', '前端', '防护'],
  ['移动端', '适配', '响应式']
]

// 生成模拟数据的函数
export function generateMockData(count: number = 20): WaterfallItem[] {
  const data: WaterfallItem[] = []
  
  for (let i = 0; i < count; i++) {
    const randomIndex = Math.floor(Math.random() * mockTitles.length)
    const randomImageIndex = Math.floor(Math.random() * mockImages.length)
    const randomOutlineIndex = Math.floor(Math.random() * mockOutlines.length)
    const randomTagIndex = Math.floor(Math.random() * mockTags.length)
    
    data.push({
      _id: `item_${Date.now()}_${i}`,
      title: mockTitles[randomIndex],
      outline: mockOutlines[randomOutlineIndex],
      cover: mockImages[randomImageIndex],
      notExistSrc: mockImages[Math.floor(Math.random() * mockImages.length)],
      tags: mockTags[randomTagIndex],
      time: new Date(Date.now() - Math.random() * 365 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      author: `作者${i + 1}`,
      views: Math.floor(Math.random() * 10000) + 100
    })
  }
  
  return data
}

// 模拟分页加载数据
export function getMockDataPage(page: number = 1, pageSize: number = 20): Promise<{
  data: WaterfallItem[]
  hasMore: boolean
  total: number
}> {
  return new Promise((resolve) => {
    // 模拟网络延迟
    setTimeout(() => {
      const data = generateMockData(pageSize)
      const total = 200 // 模拟总数据量
      const hasMore = page * pageSize < total
      
      resolve({
        data,
        hasMore,
        total
      })
    }, 800 + Math.random() * 1200) // 随机延迟 800-2000ms
  })
}