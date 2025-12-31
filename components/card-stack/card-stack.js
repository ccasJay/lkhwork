// components/card-stack/card-stack.js
const { calculateRotation, isOverThreshold, getSwipeDirection, calculateOverlayStateOnDirectionChange } = require('../../utils/animation')

Component({
  /**
   * 组件属性列表
   */
  properties: {
    // 卡片数据数组
    cards: {
      type: Array,
      value: []
    },
    // 当前卡片索引
    currentIndex: {
      type: Number,
      value: 0
    },
    // 最大显示卡片数量（用于性能优化）
    maxVisibleCards: {
      type: Number,
      value: 3
    }
  },

  /**
   * 组件的初始数据
   */
  data: {
    // 当前卡片的位移
    translateX: 0,
    // 当前卡片的旋转角度
    rotation: 0,
    // Overlay 透明度
    overlayOpacity: 0,
    // Overlay 类型
    overlayType: '',
    // 是否正在动画中
    isAnimating: false,
    // 屏幕宽度
    screenWidth: 375,
    // 触摸起始X坐标
    startX: 0,
    // 触摸起始Y坐标
    startY: 0,
    // 是否正在拖动
    isDragging: false,
    // 上一次的滑动方向（用于检测方向切换）
    previousDirection: null,
    // 可见卡片列表（用于渲染）
    visibleCards: [],
    // 是否已完成所有卡片
    isCompleted: false,
    // 是否为空数据
    isEmpty: false,
    // 拖动进度 (0-1)，用于下一张卡片的过渡动画
    dragProgress: 0
  },

  /**
   * 属性监听器
   */
  observers: {
    'cards': function(cards) {
      console.log('[card-stack] cards changed:', cards)
      if (cards && cards.length > 0) {
        this.updateVisibleCards()
      }
    },
    'currentIndex': function(currentIndex) {
      console.log('[card-stack] currentIndex changed:', currentIndex)
      this.updateVisibleCards()
    }
  },

  /**
   * 组件生命周期
   */
  lifetimes: {
    attached() {
      // 获取屏幕宽度
      const systemInfo = wx.getSystemInfoSync()
      this.setData({
        screenWidth: systemInfo.windowWidth
      })
      // 初始化可见卡片
      this.updateVisibleCards()
    }
  },

  /**
   * 组件的方法列表
   */
  methods: {
    /**
     * 更新可见卡片列表（支持循环）
     * 将计算后的卡片数据存入 data 供模板使用
     */
    updateVisibleCards() {
      const cards = this.data.cards || []
      const currentIndex = this.data.currentIndex || 0
      const maxVisibleCards = this.data.maxVisibleCards || 3
      
      console.log('[card-stack] updateVisibleCards:', { cardsLength: cards.length, currentIndex, maxVisibleCards })
      
      if (cards.length === 0) {
        this.setData({
          visibleCards: [],
          isCompleted: false,
          isEmpty: true
        })
        return
      }
      
      const visibleCards = []
      
      // 循环获取可见卡片
      for (let i = 0; i < Math.min(maxVisibleCards, cards.length); i++) {
        const cardIndex = (currentIndex + i) % cards.length
        visibleCards.push({
          ...cards[cardIndex],
          originalIndex: cardIndex,
          zIndex: 100 - i,
          scale: 1 - i * 0.05,
          offsetY: i * 10,
          isActive: i === 0,
          isNext: i === 1
        })
      }
      
      console.log('[card-stack] visibleCards:', visibleCards)
      
      this.setData({
        visibleCards: visibleCards,
        isCompleted: false,  // 循环模式下永不完成
        isEmpty: false
      })
    },

    /**
     * 判断卡片是否为当前活动卡片
     */
    isActiveCard(cardIndex) {
      return cardIndex === this.data.currentIndex
    },

    /**
     * 触摸开始事件处理
     * 记录起始位置并重置方向状态
     */
    onTouchStart(e) {
      // 如果正在动画中，忽略触摸事件
      if (this.data.isAnimating) return
      
      const cards = this.data.cards || []
      
      // 如果没有卡片，忽略触摸事件
      if (cards.length === 0) return
      
      const touch = e.touches[0]
      this.setData({
        startX: touch.clientX,
        startY: touch.clientY,
        isDragging: true,
        previousDirection: null
      })
    },

    /**
     * 触摸移动事件处理
     * 计算位移和旋转，并处理方向切换时的 Overlay 过渡
     */
    onTouchMove(e) {
      // 如果没有在拖动或正在动画中，忽略
      if (!this.data.isDragging || this.data.isAnimating) return
      
      const touch = e.touches[0]
      const deltaX = touch.clientX - this.data.startX
      const { screenWidth, previousDirection } = this.data
      
      // 计算旋转角度
      const rotation = calculateRotation(deltaX, screenWidth)
      
      // 使用方向切换检测计算 Overlay 状态
      const overlayState = calculateOverlayStateOnDirectionChange(
        deltaX, 
        screenWidth, 
        previousDirection
      )
      
      // 获取当前方向用于下次比较
      const currentDirection = getSwipeDirection(deltaX)
      
      // 计算拖动进度 (0-1)，用于下一张卡片的过渡
      const threshold = screenWidth * 0.3
      const dragProgress = Math.min(1, Math.abs(deltaX) / threshold)
      
      // 更新状态
      this.setData({
        translateX: deltaX,
        rotation: rotation,
        overlayOpacity: overlayState.overlayOpacity,
        overlayType: overlayState.overlayType || '',
        previousDirection: currentDirection,
        dragProgress: dragProgress
      })
    },

    /**
     * 触摸结束事件处理
     * 判断滑动方向和阈值
     */
    onTouchEnd(e) {
      // 如果没有在拖动，忽略
      if (!this.data.isDragging) return
      
      const { translateX, screenWidth } = this.data
      const direction = getSwipeDirection(translateX)
      
      this.setData({
        isDragging: false
      })
      
      // 判断是否超过阈值
      if (direction && isOverThreshold(translateX, screenWidth)) {
        // 超过阈值，执行滑出动画
        this.animateCardOut(direction)
      } else {
        // 未超过阈值，执行回弹动画
        this.animateCardBack()
      }
    },

    /**
     * 卡片滑出动画
     * 使用 CSS transition 实现滑出效果
     * @param {string} direction - 滑动方向 'left' | 'right'
     */
    animateCardOut(direction) {
      const { screenWidth } = this.data
      
      // 计算目标位置（从当前位置飞出）
      const targetX = direction === 'right' ? screenWidth * 1.5 : -screenWidth * 1.5
      const targetRotation = direction === 'right' ? 30 : -30
      
      this.setData({
        isAnimating: true,
        dragProgress: 1  // 保持下一张卡片在最终位置
      })
      
      // 使用 requestAnimationFrame 确保状态更新后再开始动画
      setTimeout(() => {
        this.setData({
          translateX: targetX,
          rotation: targetRotation,
          overlayOpacity: 1
        })
      }, 16)
      
      // 动画完成后触发事件
      setTimeout(() => {
        if (direction === 'left') {
          this.triggerSwipeLeft()
        } else {
          this.triggerSwipeRight()
        }
        
        this.resetCardState()
      }, 350)
    },

    /**
     * 卡片回弹动画
     * 使用 CSS transition 实现回弹效果
     */
    animateCardBack() {
      this.setData({
        isAnimating: true
      })
      
      // 使用 requestAnimationFrame 确保状态更新后再开始动画
      setTimeout(() => {
        this.setData({
          translateX: 0,
          rotation: 0,
          overlayOpacity: 0,
          overlayType: '',
          dragProgress: 0
        })
      }, 16)
      
      // 动画完成后重置状态
      setTimeout(() => {
        this.setData({
          isAnimating: false
        })
      }, 250)
    },

    /**
     * 下一张卡片上浮动画
     * 实现卡片移除后下一张卡片的过渡效果
     */
    animateNextCardUp() {
      // 下一张卡片的动画由 CSS transition 自动处理
    },

    /**
     * 触发左滑事件
     */
    triggerSwipeLeft() {
      const cards = this.data.cards || []
      const currentIndex = this.data.currentIndex || 0
      this.triggerEvent('swipeleft', {
        card: cards[currentIndex],
        index: currentIndex
      })
    },

    /**
     * 触发右滑事件
     */
    triggerSwipeRight() {
      const cards = this.data.cards || []
      const currentIndex = this.data.currentIndex || 0
      this.triggerEvent('swiperight', {
        card: cards[currentIndex],
        index: currentIndex
      })
    },

    /**
     * 重置卡片状态
     */
    resetCardState() {
      this.setData({
        translateX: 0,
        rotation: 0,
        overlayOpacity: 0,
        overlayType: '',
        isAnimating: false,
        previousDirection: null,
        dragProgress: 0
      })
      // 更新可见卡片列表
      this.updateVisibleCards()
    }
  }
})
