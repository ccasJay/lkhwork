/**
 * 数据工具函数和示例数据
 */

/**
 * 示例卡片数据 (5张卡片，不同底色)
 */
const sampleCards = [
  {
    id: '1',
    name: 'Fire',
    profession: 'Mixologist',
    image: '',
    bgColor: '#FF6B6B',
    description: 'You meet a proud young man with a flame in his hand.'
  },
  {
    id: '2',
    name: 'Luna',
    profession: 'Astronomer',
    image: '',
    bgColor: '#4ECDC4',
    description: 'A mysterious woman gazes at the stars.'
  },
  {
    id: '3',
    name: 'Storm',
    profession: 'Weather Mage',
    image: '',
    bgColor: '#45B7D1',
    description: 'Thunder rumbles as this figure approaches.'
  },
  {
    id: '4',
    name: 'Jade',
    profession: 'Herbalist',
    image: '',
    bgColor: '#96CEB4',
    description: 'The scent of rare herbs fills the air.'
  },
  {
    id: '5',
    name: 'Shadow',
    profession: 'Assassin',
    image: '',
    bgColor: '#9B59B6',
    description: 'A silent figure emerges from the darkness.'
  }
]

/**
 * 格式化进度显示
 * @param {number} current - 当前进度
 * @param {number} total - 总数
 * @returns {string} 格式化的进度字符串
 */
function formatProgress(current, total = 5) {
  return `${current}/${total}`
}

/**
 * 获取下一个卡片索引
 * @param {number} currentIndex - 当前索引
 * @param {number} totalCards - 卡片总数
 * @returns {number} 下一个索引，如果已到末尾返回-1
 */
function getNextIndex(currentIndex, totalCards) {
  const nextIndex = currentIndex + 1
  return nextIndex < totalCards ? nextIndex : -1
}

module.exports = {
  sampleCards,
  formatProgress,
  getNextIndex
}
