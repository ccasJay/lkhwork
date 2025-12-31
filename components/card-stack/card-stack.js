// components/card-stack/card-stack.js
const { calculateZIndex, calculateScale, calculateOffsetY } = require('../../utils/card-stack')
const { calculateRotation, calculateOverlayOpacity, isOverThreshold, getSwipeDirection, hasDirectionChanged, calculateOverlayStateOnDirectionChange, createSwipeOutAnimation, createSnapBackAnimation, createNextCardAnimation } = require('../../utils/animation')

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
    // 卡片飞出/回弹动画数据
    cardAnimation: null,
    // 下一张卡片上浮动画数据
    nextCardAnimation: null,
    // 上一次的滑动方向（用于检测方向切换）
    previousDirection: null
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
    }
  },

  /**
   * 组件的方法列表
   */
  methods: {
    /**
     * 获取可见卡片列表
     * 只返回当前卡片及其后面的几张卡片
     */
    getVisibleCards() {
      const { cards, currentIndex, maxVisibleCards } = this.data
      const visibleCards = []
      
      for (let i = currentIndex; i < Math.min(currentIndex + maxVisibleCards, cards.length); i++) {
        visibleCards.push({
          ...cards[i],
          index: i,
          zIndex: calculateZIndex(i, currentIndex),
          scale: calculateScale(i, currentIndex),
          offsetY: calculateOffsetY(i, currentIndex)
        })
      }
      
      return visibleCards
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
      
      // 如果没有卡片可滑动，忽略触摸事件
      if (this.data.currentIndex >= this.data.cards.length) return
      
      const touch = e.touches[0]
      this.setData({
        startX: touch.clientX,
        startY: touch.clientY,
        isDragging: true,
        previousDirection: null,  // 重置方向状态
        cardAnimation: null  // 清除之前的动画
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
      
      // 更新状态
      this.setData({
        translateX: deltaX,
        rotation: rotation,
        overlayOpacity: overlayState.overlayOpacity,
        overlayType: overlayState.overlayType || '',
        previousDirection: currentDirection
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
     * 使用 wx.createAnimation 实现滑出效果
     * @param {string} direction - 滑动方向 'left' | 'right'
     */
    animateCardOut(direction) {
      const { screenWidth } = this.data
      
      // 先重置手动 transform，让动画接管
      this.setData({
        isAnimating: true,
        translateX: 0,
        rotation: 0,
        overlayOpacity: 1
      })
      
      // 使用 wx.createAnimation 创建飞出动画
      setTimeout(() => {
        const cardAnimation = createSwipeOutAnimation(direction, screenWidth, 300)
        this.setData({
          cardAnimation: cardAnimation
        })
      }, 10)
      
      // 动画完成后触发事件并准备下一张卡片动画
      setTimeout(() => {
        if (direction === 'left') {
          this.triggerSwipeLeft()
        } else {
          this.triggerSwipeRight()
        }
        
        // 触发下一张卡片上浮动画
        this.animateNextCardUp()
        
        this.resetCardState()
      }, 320)
    },

    /**
     * 卡片回弹动画
     * 使用 wx.createAnimation 实现回弹效果
     */
    animateCardBack() {
      this.setData({
        isAnimating: true
      })
      
      // 使用 wx.createAnimation 创建回弹动画
      const cardAnimation = createSnapBackAnimation(200)
      
      this.setData({
        cardAnimation: cardAnimation,
        translateX: 0,
        rotation: 0,
        overlayOpacity: 0,
        overlayType: ''
      })
      
      // 动画完成后重置状态
      setTimeout(() => {
        this.setData({
          isAnimating: false,
          cardAnimation: null
        })
      }, 220)
    },

    /**
     * 下一张卡片上浮动画
     * 实现卡片移除后下一张卡片的过渡效果
     */
    animateNextCardUp() {
      // 使用 wx.createAnimation 创建上浮动画
      const nextCardAnimation = createNextCardAnimation(300)
      
      this.setData({
        nextCardAnimation: nextCardAnimation
      })
      
      // 动画完成后清除动画数据
      setTimeout(() => {
        this.setData({
          nextCardAnimation: null
        })
      }, 300)
    },

    /**
     * 触发左滑事件
     */
    triggerSwipeLeft() {
      this.triggerEvent('swipeleft', {
        card: this.data.cards[this.data.currentIndex],
        index: this.data.currentIndex
      })
    },

    /**
     * 触发右滑事件
     */
    triggerSwipeRight() {
      this.triggerEvent('swiperight', {
        card: this.data.cards[this.data.currentIndex],
        index: this.data.currentIndex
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
        cardAnimation: null,
        previousDirection: null
      })
    }
  }
})
