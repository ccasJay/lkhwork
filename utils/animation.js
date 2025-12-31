/**
 * 动画工具函数
 * 用于卡片滑动动画的计算和创建
 */

/**
 * 计算旋转角度
 * @param {number} deltaX - 水平位移
 * @param {number} screenWidth - 屏幕宽度
 * @param {number} maxRotation - 最大旋转角度，默认15度
 * @returns {number} 旋转角度
 */
function calculateRotation(deltaX, screenWidth, maxRotation = 15) {
  return (deltaX / screenWidth) * maxRotation
}

/**
 * 创建卡片飞出动画
 * @param {string} direction - 滑动方向 'left' | 'right'
 * @param {number} screenWidth - 屏幕宽度
 * @param {number} duration - 动画时长，默认300ms
 * @returns {Object} 动画导出数据
 */
function createSwipeOutAnimation(direction, screenWidth, duration = 300) {
  const animation = wx.createAnimation({
    duration: duration,
    timingFunction: 'ease-out'
  })
  
  const targetX = direction === 'right' ? screenWidth * 1.5 : -screenWidth * 1.5
  const targetRotation = direction === 'right' ? 30 : -30
  
  animation.translateX(targetX).rotate(targetRotation).step()
  
  return animation.export()
}

/**
 * 创建卡片回弹动画
 * @param {number} duration - 动画时长，默认200ms
 * @returns {Object} 动画导出数据
 */
function createSnapBackAnimation(duration = 200) {
  const animation = wx.createAnimation({
    duration: duration,
    timingFunction: 'ease-out'
  })
  
  animation.translateX(0).rotate(0).step()
  
  return animation.export()
}

/**
 * 创建下一张卡片上浮动画
 * @param {number} duration - 动画时长，默认300ms
 * @returns {Object} 动画导出数据
 */
function createNextCardAnimation(duration = 300) {
  const animation = wx.createAnimation({
    duration: duration,
    timingFunction: 'ease-out'
  })
  
  // 从缩小状态恢复到正常大小
  animation.scale(1).translateY(0).step()
  
  return animation.export()
}

/**
 * 计算 Overlay 透明度
 * @param {number} deltaX - 水平位移
 * @param {number} screenWidth - 屏幕宽度
 * @param {number} threshold - 开始显示的阈值比例，默认0.05（很小的位移就开始显示）
 * @returns {number} 透明度 0-1
 */
function calculateOverlayOpacity(deltaX, screenWidth, threshold = 0.05) {
  const absX = Math.abs(deltaX)
  const thresholdPx = screenWidth * threshold
  
  if (absX < thresholdPx) {
    return 0
  }
  
  // 从阈值开始，到屏幕宽度25%时达到最大透明度（更快达到最大）
  const maxDistance = screenWidth * 0.25
  const progress = (absX - thresholdPx) / (maxDistance - thresholdPx)
  return Math.min(1, Math.max(0, progress))
}

/**
 * 判断是否超过滑动阈值
 * @param {number} deltaX - 水平位移
 * @param {number} screenWidth - 屏幕宽度
 * @param {number} threshold - 阈值比例，默认0.3
 * @returns {boolean} 是否超过阈值
 */
function isOverThreshold(deltaX, screenWidth, threshold = 0.3) {
  return Math.abs(deltaX) > screenWidth * threshold
}

/**
 * 获取滑动方向
 * @param {number} deltaX - 水平位移
 * @returns {string|null} 'left' | 'right' | null
 */
function getSwipeDirection(deltaX) {
  if (deltaX > 0) return 'right'
  if (deltaX < 0) return 'left'
  return null
}

/**
 * 检测方向是否发生切换
 * @param {string|null} previousDirection - 之前的方向 'left' | 'right' | null
 * @param {string|null} currentDirection - 当前的方向 'left' | 'right' | null
 * @returns {boolean} 是否发生方向切换
 */
function hasDirectionChanged(previousDirection, currentDirection) {
  // 如果之前没有方向，不算切换
  if (!previousDirection) return false
  // 如果当前没有方向（deltaX = 0），不算切换
  if (!currentDirection) return false
  // 方向不同才算切换
  return previousDirection !== currentDirection
}

/**
 * 计算方向切换时的 Overlay 状态
 * 当方向切换时，需要淡出当前 Overlay 并可能显示新的 Overlay
 * @param {number} deltaX - 当前水平位移
 * @param {number} screenWidth - 屏幕宽度
 * @param {string|null} previousDirection - 之前的方向
 * @param {number} threshold - 显示阈值比例，默认0.05
 * @returns {Object} { overlayType: string|null, overlayOpacity: number, directionChanged: boolean }
 */
function calculateOverlayStateOnDirectionChange(deltaX, screenWidth, previousDirection, threshold = 0.05) {
  const currentDirection = getSwipeDirection(deltaX)
  const directionChanged = hasDirectionChanged(previousDirection, currentDirection)
  
  // 计算当前位移对应的透明度
  const opacity = calculateOverlayOpacity(deltaX, screenWidth, threshold)
  
  // 如果方向发生切换
  if (directionChanged) {
    // 如果新方向的位移超过阈值，显示新方向的 Overlay
    if (opacity > 0) {
      return {
        overlayType: currentDirection,
        overlayOpacity: opacity,
        directionChanged: true
      }
    }
    // 如果新方向的位移未超过阈值，不显示任何 Overlay（淡出效果）
    return {
      overlayType: null,
      overlayOpacity: 0,
      directionChanged: true
    }
  }
  
  // 方向未切换，正常计算
  return {
    overlayType: opacity > 0 ? currentDirection : null,
    overlayOpacity: opacity,
    directionChanged: false
  }
}

module.exports = {
  calculateRotation,
  calculateOverlayOpacity,
  isOverThreshold,
  getSwipeDirection,
  hasDirectionChanged,
  calculateOverlayStateOnDirectionChange,
  createSwipeOutAnimation,
  createSnapBackAnimation,
  createNextCardAnimation
}
