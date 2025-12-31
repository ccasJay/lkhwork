/**
 * 数据工具函数和示例数据
 */

/**
 * 示例卡片数据 (20张卡片)
 */
const sampleCards = [
  {
    id: '1',
    name: 'Fire',
    profession: 'Mixologist',
    image: '/images/character1.png',
    description: 'You meet a proud young man with a flame in his hand.'
  },
  {
    id: '2',
    name: 'Luna',
    profession: 'Astronomer',
    image: '/images/character2.png',
    description: 'A mysterious woman gazes at the stars.'
  },
  {
    id: '3',
    name: 'Storm',
    profession: 'Weather Mage',
    image: '/images/character3.png',
    description: 'Thunder rumbles as this figure approaches.'
  },
  {
    id: '4',
    name: 'Jade',
    profession: 'Herbalist',
    image: '/images/character4.png',
    description: 'The scent of rare herbs fills the air.'
  },
  {
    id: '5',
    name: 'Shadow',
    profession: 'Assassin',
    image: '/images/character5.png',
    description: 'A silent figure emerges from the darkness.'
  },
  {
    id: '6',
    name: 'Crystal',
    profession: 'Jeweler',
    image: '/images/character6.png',
    description: 'Gems sparkle in her delicate hands.'
  },
  {
    id: '7',
    name: 'Blaze',
    profession: 'Blacksmith',
    image: '/images/character7.png',
    description: 'The forge burns bright behind him.'
  },
  {
    id: '8',
    name: 'Willow',
    profession: 'Healer',
    image: '/images/character8.png',
    description: 'A gentle soul with healing touch.'
  },
  {
    id: '9',
    name: 'Raven',
    profession: 'Scout',
    image: '/images/character9.png',
    description: 'Eyes that see through the darkest night.'
  },
  {
    id: '10',
    name: 'Frost',
    profession: 'Ice Mage',
    image: '/images/character10.png',
    description: 'Cold mist surrounds this mysterious figure.'
  },
  {
    id: '11',
    name: 'Oak',
    profession: 'Guardian',
    image: '/images/character11.png',
    description: 'A steadfast protector of the realm.'
  },
  {
    id: '12',
    name: 'Ember',
    profession: 'Dancer',
    image: '/images/character12.png',
    description: 'Grace and fire in every movement.'
  },
  {
    id: '13',
    name: 'Tide',
    profession: 'Sailor',
    image: '/images/character13.png',
    description: 'The sea calls to this wanderer.'
  },
  {
    id: '14',
    name: 'Sage',
    profession: 'Scholar',
    image: '/images/character14.png',
    description: 'Ancient wisdom flows from every word.'
  },
  {
    id: '15',
    name: 'Spark',
    profession: 'Inventor',
    image: '/images/character15.png',
    description: 'Gears and gadgets fill the workshop.'
  },
  {
    id: '16',
    name: 'Moss',
    profession: 'Druid',
    image: '/images/character16.png',
    description: 'Nature bends to this ones will.'
  },
  {
    id: '17',
    name: 'Flint',
    profession: 'Ranger',
    image: '/images/character17.png',
    description: 'A tracker who never loses the trail.'
  },
  {
    id: '18',
    name: 'Pearl',
    profession: 'Merchant',
    image: '/images/character18.png',
    description: 'Treasures from distant lands await.'
  },
  {
    id: '19',
    name: 'Ash',
    profession: 'Alchemist',
    image: '/images/character19.png',
    description: 'Potions bubble in mysterious vials.'
  },
  {
    id: '20',
    name: 'Dawn',
    profession: 'Knight',
    image: '/images/character20.png',
    description: 'Honor and courage guide every step.'
  }
]

/**
 * 格式化进度显示
 * @param {number} current - 当前进度
 * @param {number} total - 总数
 * @returns {string} 格式化的进度字符串
 */
function formatProgress(current, total = 20) {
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
