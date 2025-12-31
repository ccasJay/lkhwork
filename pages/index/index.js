// pages/index/index.js
const { sampleCards, getNextIndex, formatProgress } = require('../../utils/data')

Page({
  data: {
    // 描述文字
    descriptionText: 'You meet a proud young man with a flame in his hand.',
    // 玩家名称
    playerName: 'Player00',
    // 进度信息
    progress: {
      current: 1,
      total: 20
    },
    // 进度显示文字
    progressText: '1/20',
    // 卡片数据
    cards: [],
    // 当前卡片索引
    currentIndex: 0,
    // 当前激活的 Tab 索引
    activeTabIndex: 0
  },

  onLoad() {
    // 加载卡片数据
    this.setData({
      cards: sampleCards,
      progressText: formatProgress(1, 20)
    })
    // 更新描述文字为第一张卡片的描述
    this.updateDescriptionText(0)
  },

  // 筛选按钮点击事件
  onFilterTap() {
    console.log('Filter tapped');
    // 筛选功能将在后续实现
  },

  /**
   * 更新描述文字
   * @param {number} index - 卡片索引
   */
  updateDescriptionText(index) {
    const { cards } = this.data
    if (index >= 0 && index < cards.length) {
      this.setData({
        descriptionText: cards[index].description
      })
    } else if (index >= cards.length) {
      // 所有卡片滑完后显示完成提示
      this.setData({
        descriptionText: '你已经完成了所有角色的浏览！'
      })
    }
  },

  /**
   * 处理卡片滑走后的状态更新
   * 更新当前索引和进度
   */
  handleCardSwiped() {
    const { currentIndex, progress, cards } = this.data
    const nextIndex = getNextIndex(currentIndex, cards.length)
    
    // 计算新的进度值
    const newProgress = progress.current + 1
    
    // 更新状态
    this.setData({
      currentIndex: nextIndex === -1 ? currentIndex + 1 : nextIndex,
      progress: {
        ...progress,
        current: newProgress
      },
      progressText: formatProgress(newProgress, progress.total)
    })
    
    // 更新描述文字为下一张卡片的描述
    if (nextIndex !== -1) {
      this.updateDescriptionText(nextIndex)
    } else {
      // 所有卡片滑完，更新为完成状态
      this.updateDescriptionText(currentIndex + 1)
    }
  },

  // 左滑事件处理
  onSwipeLeft(e) {
    console.log('Swiped left:', e.detail)
    this.handleCardSwiped()
  },

  // 右滑事件处理
  onSwipeRight(e) {
    console.log('Swiped right:', e.detail)
    this.handleCardSwiped()
  },

  /**
   * Tab 切换事件处理
   * Requirements: 8.3
   * @param {Object} e - 事件对象
   */
  onTabChange(e) {
    const { index, tabId } = e.detail
    console.log('Tab changed:', { index, tabId })
    this.setData({
      activeTabIndex: index
    })
    // 预留页面导航接口
    // 可以在这里添加 wx.switchTab 或 wx.navigateTo 逻辑
  }
})
