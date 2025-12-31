/**
 * 卡片堆栈组件属性测试
 * **Feature: tinder-card-swipe, Property 4: 卡片堆栈层级正确**
 * **验证: Requirements 6.1**
 */

const fc = require('fast-check')
const { calculateZIndex, calculateScale, calculateOffsetY } = require('../utils/card-stack')

describe('Card Stack Property Tests', () => {
  /**
   * Property 4: 卡片堆栈层级正确
   * 对于任意数量的卡片，当前卡片的 z-index 应该最高，后续卡片的 z-index 依次递减
   */
  describe('Property 4: 卡片堆栈层级正确', () => {
    test('对于任意卡片索引和当前索引，当前卡片的 z-index 应该最高', () => {
      fc.assert(
        fc.property(
          // 生成当前索引 (0-19)
          fc.integer({ min: 0, max: 19 }),
          // 生成卡片总数 (当前索引+1 到 20)
          fc.integer({ min: 1, max: 20 }),
          (currentIndex, totalCards) => {
            // 确保 totalCards > currentIndex
            const adjustedTotalCards = Math.max(totalCards, currentIndex + 1)
            
            // 当前卡片的 z-index
            const currentZIndex = calculateZIndex(currentIndex, currentIndex)
            
            // 验证后续卡片的 z-index 都小于当前卡片
            for (let i = currentIndex + 1; i < adjustedTotalCards; i++) {
              const nextZIndex = calculateZIndex(i, currentIndex)
              expect(nextZIndex).toBeLessThan(currentZIndex)
            }
            
            return true
          }
        ),
        { numRuns: 100 }
      )
    })

    test('对于任意连续的卡片索引，z-index 应该依次递减', () => {
      fc.assert(
        fc.property(
          // 生成当前索引 (0-15)
          fc.integer({ min: 0, max: 15 }),
          // 生成要检查的卡片数量 (2-5)
          fc.integer({ min: 2, max: 5 }),
          (currentIndex, numCards) => {
            const zIndexes = []
            
            // 计算从当前索引开始的连续卡片的 z-index
            for (let i = 0; i < numCards; i++) {
              zIndexes.push(calculateZIndex(currentIndex + i, currentIndex))
            }
            
            // 验证 z-index 严格递减
            for (let i = 0; i < zIndexes.length - 1; i++) {
              expect(zIndexes[i]).toBeGreaterThan(zIndexes[i + 1])
            }
            
            return true
          }
        ),
        { numRuns: 100 }
      )
    })

    test('对于任意已滑走的卡片（索引小于当前索引），z-index 应该为 0', () => {
      fc.assert(
        fc.property(
          // 生成当前索引 (1-19，确保有已滑走的卡片)
          fc.integer({ min: 1, max: 19 }),
          (currentIndex) => {
            // 验证所有已滑走卡片的 z-index 为 0
            for (let i = 0; i < currentIndex; i++) {
              const zIndex = calculateZIndex(i, currentIndex)
              expect(zIndex).toBe(0)
            }
            
            return true
          }
        ),
        { numRuns: 100 }
      )
    })
  })

  /**
   * 补充测试：缩放比例正确性
   * 验证堆叠卡片的视觉深度效果
   */
  describe('Card Scale Property Tests', () => {
    test('对于任意卡片位置，缩放比例应该随层级递减', () => {
      fc.assert(
        fc.property(
          fc.integer({ min: 0, max: 15 }),
          fc.integer({ min: 2, max: 5 }),
          (currentIndex, numCards) => {
            const scales = []
            
            for (let i = 0; i < numCards; i++) {
              scales.push(calculateScale(currentIndex + i, currentIndex))
            }
            
            // 验证缩放比例递减
            for (let i = 0; i < scales.length - 1; i++) {
              expect(scales[i]).toBeGreaterThanOrEqual(scales[i + 1])
            }
            
            // 验证当前卡片缩放为 1
            expect(scales[0]).toBe(1)
            
            return true
          }
        ),
        { numRuns: 100 }
      )
    })

    test('对于任意卡片位置，缩放比例应该在合理范围内 (0.9-1)', () => {
      fc.assert(
        fc.property(
          fc.integer({ min: 0, max: 19 }),
          fc.integer({ min: 0, max: 19 }),
          (cardIndex, currentIndex) => {
            const scale = calculateScale(cardIndex, currentIndex)
            
            if (cardIndex < currentIndex) {
              // 已滑走的卡片缩放为 0
              expect(scale).toBe(0)
            } else {
              // 可见卡片缩放在 0.9-1 之间
              expect(scale).toBeGreaterThanOrEqual(0.9)
              expect(scale).toBeLessThanOrEqual(1)
            }
            
            return true
          }
        ),
        { numRuns: 100 }
      )
    })
  })

  /**
   * 补充测试：垂直偏移正确性
   * 验证堆叠效果的垂直偏移
   */
  describe('Card Offset Property Tests', () => {
    test('对于任意卡片位置，垂直偏移应该随层级递增', () => {
      fc.assert(
        fc.property(
          fc.integer({ min: 0, max: 15 }),
          fc.integer({ min: 2, max: 5 }),
          (currentIndex, numCards) => {
            const offsets = []
            
            for (let i = 0; i < numCards; i++) {
              offsets.push(calculateOffsetY(currentIndex + i, currentIndex))
            }
            
            // 验证偏移量递增
            for (let i = 0; i < offsets.length - 1; i++) {
              expect(offsets[i]).toBeLessThanOrEqual(offsets[i + 1])
            }
            
            // 验证当前卡片偏移为 0
            expect(offsets[0]).toBe(0)
            
            return true
          }
        ),
        { numRuns: 100 }
      )
    })
  })
})
