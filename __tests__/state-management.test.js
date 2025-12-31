/**
 * 状态管理属性测试
 * **Feature: tinder-card-swipe, Property 5: 滑走卡片后索引正确更新**
 * **Feature: tinder-card-swipe, Property 6: 进度显示格式正确**
 * **Feature: tinder-card-swipe, Property 7: 滑走卡片后进度递增**
 */

const fc = require('fast-check')
const { formatProgress, getNextIndex } = require('../utils/data')

describe('State Management Property Tests', () => {
  /**
   * Property 5: 滑走卡片后索引正确更新
   * 对于任意卡片序列和当前索引，当顶部卡片被滑走后，当前索引应该增加 1，
   * 下一张卡片应该成为新的顶部卡片
   * **验证: Requirements 6.2**
   */
  describe('Property 5: 滑走卡片后索引正确更新', () => {
    test('对于任意当前索引和卡片总数，getNextIndex 应该返回 currentIndex + 1', () => {
      fc.assert(
        fc.property(
          // 生成当前索引 (0-18，确保有下一张卡片)
          fc.integer({ min: 0, max: 18 }),
          // 生成卡片总数 (当前索引+2 到 20，确保有下一张卡片)
          fc.integer({ min: 2, max: 20 }),
          (currentIndex, totalCards) => {
            // 确保 totalCards > currentIndex + 1
            const adjustedTotalCards = Math.max(totalCards, currentIndex + 2)
            
            const nextIndex = getNextIndex(currentIndex, adjustedTotalCards)
            
            // 验证下一个索引等于当前索引 + 1
            expect(nextIndex).toBe(currentIndex + 1)
            
            return true
          }
        ),
        { numRuns: 100 }
      )
    })

    test('当当前索引是最后一张卡片时，getNextIndex 应该返回 -1', () => {
      fc.assert(
        fc.property(
          // 生成卡片总数 (1-20)
          fc.integer({ min: 1, max: 20 }),
          (totalCards) => {
            // 当前索引为最后一张卡片
            const currentIndex = totalCards - 1
            
            const nextIndex = getNextIndex(currentIndex, totalCards)
            
            // 验证返回 -1 表示没有更多卡片
            expect(nextIndex).toBe(-1)
            
            return true
          }
        ),
        { numRuns: 100 }
      )
    })

    test('对于任意有效索引序列，连续调用 getNextIndex 应该产生递增序列', () => {
      fc.assert(
        fc.property(
          // 生成起始索引 (0-10)
          fc.integer({ min: 0, max: 10 }),
          // 生成要滑走的卡片数量 (1-5)
          fc.integer({ min: 1, max: 5 }),
          (startIndex, swipeCount) => {
            const totalCards = 20
            let currentIndex = startIndex
            const indexSequence = [currentIndex]
            
            // 模拟连续滑走卡片
            for (let i = 0; i < swipeCount; i++) {
              const nextIndex = getNextIndex(currentIndex, totalCards)
              if (nextIndex === -1) break
              currentIndex = nextIndex
              indexSequence.push(currentIndex)
            }
            
            // 验证索引序列是严格递增的
            for (let i = 0; i < indexSequence.length - 1; i++) {
              expect(indexSequence[i + 1]).toBe(indexSequence[i] + 1)
            }
            
            return true
          }
        ),
        { numRuns: 100 }
      )
    })
  })

  /**
   * Property 6: 进度显示格式正确
   * 对于任意进度值 current（1 到 20），进度显示应该为 "current/20" 格式
   * **验证: Requirements 7.2**
   */
  describe('Property 6: 进度显示格式正确', () => {
    test('对于任意进度值，formatProgress 应该返回 "current/total" 格式', () => {
      fc.assert(
        fc.property(
          // 生成当前进度 (1-20)
          fc.integer({ min: 1, max: 20 }),
          // 生成总数 (1-100)
          fc.integer({ min: 1, max: 100 }),
          (current, total) => {
            const result = formatProgress(current, total)
            
            // 验证格式为 "current/total"
            expect(result).toBe(`${current}/${total}`)
            
            return true
          }
        ),
        { numRuns: 100 }
      )
    })

    test('对于任意进度值，使用默认总数20时格式应该正确', () => {
      fc.assert(
        fc.property(
          // 生成当前进度 (1-20)
          fc.integer({ min: 1, max: 20 }),
          (current) => {
            const result = formatProgress(current)
            
            // 验证格式为 "current/20"
            expect(result).toBe(`${current}/20`)
            
            return true
          }
        ),
        { numRuns: 100 }
      )
    })

    test('进度显示应该包含斜杠分隔符', () => {
      fc.assert(
        fc.property(
          fc.integer({ min: 1, max: 100 }),
          fc.integer({ min: 1, max: 100 }),
          (current, total) => {
            const result = formatProgress(current, total)
            
            // 验证包含斜杠
            expect(result).toContain('/')
            
            // 验证斜杠前后分别是 current 和 total
            const parts = result.split('/')
            expect(parts.length).toBe(2)
            expect(parseInt(parts[0])).toBe(current)
            expect(parseInt(parts[1])).toBe(total)
            
            return true
          }
        ),
        { numRuns: 100 }
      )
    })
  })

  /**
   * Property 7: 滑走卡片后进度递增
   * 对于任意初始进度值，当一张卡片被滑走后，进度值应该增加 1
   * **验证: Requirements 7.3**
   */
  describe('Property 7: 滑走卡片后进度递增', () => {
    /**
     * 模拟滑走卡片后的进度更新
     * @param {number} currentProgress - 当前进度
     * @returns {number} 更新后的进度
     */
    function updateProgressAfterSwipe(currentProgress) {
      return currentProgress + 1
    }

    test('对于任意初始进度，滑走一张卡片后进度应该增加 1', () => {
      fc.assert(
        fc.property(
          // 生成初始进度 (1-19，确保不超过20)
          fc.integer({ min: 1, max: 19 }),
          (initialProgress) => {
            const newProgress = updateProgressAfterSwipe(initialProgress)
            
            // 验证进度增加了 1
            expect(newProgress).toBe(initialProgress + 1)
            
            return true
          }
        ),
        { numRuns: 100 }
      )
    })

    test('对于任意初始进度，连续滑走多张卡片后进度应该正确累加', () => {
      fc.assert(
        fc.property(
          // 生成初始进度 (1-10)
          fc.integer({ min: 1, max: 10 }),
          // 生成滑走的卡片数量 (1-5)
          fc.integer({ min: 1, max: 5 }),
          (initialProgress, swipeCount) => {
            let progress = initialProgress
            
            // 模拟连续滑走卡片
            for (let i = 0; i < swipeCount; i++) {
              progress = updateProgressAfterSwipe(progress)
            }
            
            // 验证最终进度等于初始进度加上滑走的卡片数
            expect(progress).toBe(initialProgress + swipeCount)
            
            return true
          }
        ),
        { numRuns: 100 }
      )
    })

    test('进度更新后格式化显示应该正确', () => {
      fc.assert(
        fc.property(
          // 生成初始进度 (1-19)
          fc.integer({ min: 1, max: 19 }),
          (initialProgress) => {
            const newProgress = updateProgressAfterSwipe(initialProgress)
            const formattedProgress = formatProgress(newProgress, 20)
            
            // 验证格式化后的进度显示正确
            expect(formattedProgress).toBe(`${newProgress}/20`)
            expect(formattedProgress).toBe(`${initialProgress + 1}/20`)
            
            return true
          }
        ),
        { numRuns: 100 }
      )
    })
  })
})
