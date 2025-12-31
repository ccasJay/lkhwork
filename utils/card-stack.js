/**
 * 卡片堆栈工具函数
 * 用于计算卡片层叠效果的 z-index、缩放和偏移
 */

/**
 * 计算卡片的 z-index
 * 当前卡片 z-index 最高，后续卡片依次递减
 * @param {number} cardIndex - 卡片在数组中的索引
 * @param {number} currentIndex - 当前显示的卡片索引
 * @param {number} baseZIndex - 基础 z-index 值
 * @returns {number} 计算后的 z-index
 */
function calculateZIndex(cardIndex, currentIndex, baseZIndex = 100) {
  // 只有当前卡片及其后面的卡片才显示
  if (cardIndex < currentIndex) {
    return 0
  }
  // 当前卡片 z-index 最高，后续卡片依次递减
  return baseZIndex - (cardIndex - currentIndex)
}

/**
 * 计算卡片的缩放比例
 * 用于实现视觉深度效果
 * @param {number} cardIndex - 卡片在数组中的索引
 * @param {number} currentIndex - 当前显示的卡片索引
 * @param {number} scaleStep - 每层递减的缩放比例
 * @returns {number} 缩放比例
 */
function calculateScale(cardIndex, currentIndex, scaleStep = 0.05) {
  const offset = cardIndex - currentIndex
  if (offset < 0) return 0
  return Math.max(0.9, 1 - offset * scaleStep)
}

/**
 * 计算卡片的垂直偏移
 * 用于实现堆叠效果
 * @param {number} cardIndex - 卡片在数组中的索引
 * @param {number} currentIndex - 当前显示的卡片索引
 * @param {number} offsetStep - 每层的垂直偏移量(rpx)
 * @returns {number} 垂直偏移量
 */
function calculateOffsetY(cardIndex, currentIndex, offsetStep = 10) {
  const offset = cardIndex - currentIndex
  if (offset < 0) return 0
  return offset * offsetStep
}

module.exports = {
  calculateZIndex,
  calculateScale,
  calculateOffsetY
}
