/**
 * Tab Bar 属性测试
 * **Feature: tinder-card-swipe, Property 8: Tab 激活状态正确**
 */

const fc = require('fast-check')
const {
  TAB_CONFIG,
  getTabCount,
  isValidTabIndex,
  isTabActive,
  getAllTabActiveStates,
  handleTabClick,
  validateActiveState
} = require('../utils/tab-bar')

describe('Tab Bar Property Tests', () => {
  /**
   * Property 8: Tab 激活状态正确
   * 对于任意被点击的 tab，该 tab 的图标颜色应该变为紫色，其他 tab 保持默认颜色
   * **验证: Requirements 8.4**
   */
  describe('Property 8: Tab 激活状态正确', () => {
    const tabCount = getTabCount()

    test('对于任意有效的 activeIndex，只有该索引的 Tab 应该被激活', () => {
      fc.assert(
        fc.property(
          // 生成有效的 Tab 索引 (0 到 tabCount-1)
          fc.integer({ min: 0, max: tabCount - 1 }),
          (activeIndex) => {
            const states = getAllTabActiveStates(activeIndex)
            
            // 验证只有 activeIndex 对应的 Tab 被激活
            for (let i = 0; i < tabCount; i++) {
              if (i === activeIndex) {
                expect(states[i]).toBe(true)
              } else {
                expect(states[i]).toBe(false)
              }
            }
            
            return true
          }
        ),
        { numRuns: 100 }
      )
    })

    test('对于任意有效的 activeIndex，isTabActive 应该正确判断激活状态', () => {
      fc.assert(
        fc.property(
          // 生成有效的激活索引
          fc.integer({ min: 0, max: tabCount - 1 }),
          // 生成要检查的索引
          fc.integer({ min: 0, max: tabCount - 1 }),
          (activeIndex, checkIndex) => {
            const isActive = isTabActive(activeIndex, checkIndex)
            
            // 验证只有当 activeIndex === checkIndex 时才返回 true
            expect(isActive).toBe(activeIndex === checkIndex)
            
            return true
          }
        ),
        { numRuns: 100 }
      )
    })

    test('对于任意有效的 activeIndex，validateActiveState 应该返回有效状态', () => {
      fc.assert(
        fc.property(
          // 生成有效的 Tab 索引
          fc.integer({ min: 0, max: tabCount - 1 }),
          (activeIndex) => {
            const validation = validateActiveState(activeIndex)
            
            // 验证状态有效
            expect(validation.valid).toBe(true)
            // 验证只有一个 Tab 被激活
            expect(validation.activeCount).toBe(1)
            // 验证激活的是正确的 Tab
            expect(validation.activeIndices).toEqual([activeIndex])
            
            return true
          }
        ),
        { numRuns: 100 }
      )
    })

    test('点击任意 Tab 后，该 Tab 应该成为唯一激活的 Tab', () => {
      fc.assert(
        fc.property(
          // 生成初始激活索引
          fc.integer({ min: 0, max: tabCount - 1 }),
          // 生成被点击的索引
          fc.integer({ min: 0, max: tabCount - 1 }),
          (initialActiveIndex, clickedIndex) => {
            // 模拟点击
            const newActiveIndex = handleTabClick(initialActiveIndex, clickedIndex)
            
            // 验证新的激活索引是被点击的索引
            expect(newActiveIndex).toBe(clickedIndex)
            
            // 验证激活状态正确
            const validation = validateActiveState(newActiveIndex)
            expect(validation.valid).toBe(true)
            expect(validation.activeCount).toBe(1)
            expect(validation.activeIndices).toEqual([clickedIndex])
            
            return true
          }
        ),
        { numRuns: 100 }
      )
    })

    test('连续点击不同 Tab 后，最后点击的 Tab 应该被激活', () => {
      fc.assert(
        fc.property(
          // 生成点击序列 (1-5 次点击)
          fc.array(
            fc.integer({ min: 0, max: tabCount - 1 }),
            { minLength: 1, maxLength: 5 }
          ),
          (clickSequence) => {
            let activeIndex = 0 // 初始激活第一个 Tab
            
            // 模拟连续点击
            for (const clickedIndex of clickSequence) {
              activeIndex = handleTabClick(activeIndex, clickedIndex)
            }
            
            // 验证最终激活的是最后点击的 Tab
            const lastClicked = clickSequence[clickSequence.length - 1]
            expect(activeIndex).toBe(lastClicked)
            
            // 验证激活状态正确
            const validation = validateActiveState(activeIndex)
            expect(validation.valid).toBe(true)
            
            return true
          }
        ),
        { numRuns: 100 }
      )
    })

    test('对于无效的索引，isTabActive 应该返回 false', () => {
      fc.assert(
        fc.property(
          // 生成无效的索引 (负数或超出范围)
          fc.oneof(
            fc.integer({ min: -100, max: -1 }),
            fc.integer({ min: tabCount, max: 100 })
          ),
          (invalidIndex) => {
            // 使用无效索引作为 activeIndex
            const isActive = isTabActive(invalidIndex, 0)
            expect(isActive).toBe(false)
            
            // 使用无效索引作为 checkIndex
            const isActive2 = isTabActive(0, invalidIndex)
            expect(isActive2).toBe(false)
            
            return true
          }
        ),
        { numRuns: 100 }
      )
    })

    test('点击无效索引时，应该保持当前激活状态不变', () => {
      fc.assert(
        fc.property(
          // 生成有效的当前激活索引
          fc.integer({ min: 0, max: tabCount - 1 }),
          // 生成无效的点击索引
          fc.oneof(
            fc.integer({ min: -100, max: -1 }),
            fc.integer({ min: tabCount, max: 100 })
          ),
          (currentActiveIndex, invalidClickIndex) => {
            const newActiveIndex = handleTabClick(currentActiveIndex, invalidClickIndex)
            
            // 验证激活索引保持不变
            expect(newActiveIndex).toBe(currentActiveIndex)
            
            return true
          }
        ),
        { numRuns: 100 }
      )
    })
  })
})
