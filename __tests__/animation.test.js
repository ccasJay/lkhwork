/**
 * 动画工具函数属性测试
 * **Feature: tinder-card-swipe, Property 2: 拖动位移与旋转角度成比例**
 * **Feature: tinder-card-swipe, Property 3: Overlay 显示逻辑正确**
 */

const fc = require('fast-check')
const { 
  calculateRotation, 
  calculateOverlayOpacity, 
  isOverThreshold, 
  getSwipeDirection,
  hasDirectionChanged,
  calculateOverlayStateOnDirectionChange
} = require('../utils/animation')

describe('Animation Utility Property Tests', () => {
  /**
   * Property 2: 拖动位移与旋转角度成比例
   * 对于任意水平拖动距离 deltaX，卡片的旋转角度应该等于 deltaX / screenWidth * maxRotation
   * **验证: Requirements 4.1, 5.1**
   */
  describe('Property 2: 拖动位移与旋转角度成比例', () => {
    test('对于任意位移和屏幕宽度，旋转角度应该等于 deltaX / screenWidth * maxRotation', () => {
      fc.assert(
        fc.property(
          // 生成位移值 (-500 到 500)
          fc.integer({ min: -500, max: 500 }),
          // 生成屏幕宽度 (300 到 500)
          fc.integer({ min: 300, max: 500 }),
          // 生成最大旋转角度 (10 到 30)
          fc.integer({ min: 10, max: 30 }),
          (deltaX, screenWidth, maxRotation) => {
            const rotation = calculateRotation(deltaX, screenWidth, maxRotation)
            const expectedRotation = (deltaX / screenWidth) * maxRotation
            
            // 验证旋转角度计算正确（使用浮点数比较）
            expect(rotation).toBeCloseTo(expectedRotation, 10)
            
            return true
          }
        ),
        { numRuns: 100 }
      )
    })

    test('对于任意位移，使用默认最大旋转角度15度时，旋转角度应该正确', () => {
      fc.assert(
        fc.property(
          fc.integer({ min: -500, max: 500 }),
          fc.integer({ min: 300, max: 500 }),
          (deltaX, screenWidth) => {
            const rotation = calculateRotation(deltaX, screenWidth)
            const expectedRotation = (deltaX / screenWidth) * 15
            
            expect(rotation).toBeCloseTo(expectedRotation, 10)
            
            return true
          }
        ),
        { numRuns: 100 }
      )
    })

    test('对于正向位移，旋转角度应该为正；对于负向位移，旋转角度应该为负', () => {
      fc.assert(
        fc.property(
          // 生成非零位移
          fc.integer({ min: 1, max: 500 }),
          fc.integer({ min: 300, max: 500 }),
          (absDeltaX, screenWidth) => {
            const positiveRotation = calculateRotation(absDeltaX, screenWidth)
            const negativeRotation = calculateRotation(-absDeltaX, screenWidth)
            
            expect(positiveRotation).toBeGreaterThan(0)
            expect(negativeRotation).toBeLessThan(0)
            expect(positiveRotation).toBe(-negativeRotation)
            
            return true
          }
        ),
        { numRuns: 100 }
      )
    })

    test('位移为0时，旋转角度应该为0', () => {
      fc.assert(
        fc.property(
          fc.integer({ min: 300, max: 500 }),
          (screenWidth) => {
            const rotation = calculateRotation(0, screenWidth)
            expect(rotation).toBe(0)
            return true
          }
        ),
        { numRuns: 100 }
      )
    })
  })

  /**
   * Property 3: Overlay 显示逻辑正确
   * 对于任意拖动距离，当向右拖动超过屏幕宽度 20% 时应显示正向 Overlay，
   * 当向左拖动超过 20% 时应显示负向 Overlay，且透明度与拖动距离成比例
   * **验证: Requirements 4.2, 4.3, 9.1, 9.2**
   */
  describe('Property 3: Overlay 显示逻辑正确', () => {
    test('对于任意小于阈值的位移，Overlay 透明度应该为 0', () => {
      fc.assert(
        fc.property(
          fc.integer({ min: 300, max: 500 }),
          (screenWidth) => {
            const threshold = 0.2
            // 生成小于阈值的位移
            const maxDelta = Math.floor(screenWidth * threshold) - 1
            
            for (let deltaX = -maxDelta; deltaX <= maxDelta; deltaX += 10) {
              const opacity = calculateOverlayOpacity(deltaX, screenWidth, threshold)
              expect(opacity).toBe(0)
            }
            
            return true
          }
        ),
        { numRuns: 100 }
      )
    })

    test('对于任意超过阈值的位移，Overlay 透明度应该大于 0', () => {
      fc.assert(
        fc.property(
          fc.integer({ min: 300, max: 500 }),
          // 生成超过阈值的位移比例 (0.21 到 0.8)
          fc.double({ min: 0.21, max: 0.8, noNaN: true }),
          (screenWidth, ratio) => {
            const threshold = 0.2
            const deltaX = screenWidth * ratio
            
            const positiveOpacity = calculateOverlayOpacity(deltaX, screenWidth, threshold)
            const negativeOpacity = calculateOverlayOpacity(-deltaX, screenWidth, threshold)
            
            expect(positiveOpacity).toBeGreaterThan(0)
            expect(negativeOpacity).toBeGreaterThan(0)
            
            return true
          }
        ),
        { numRuns: 100 }
      )
    })

    test('Overlay 透明度应该在 0 到 1 之间', () => {
      fc.assert(
        fc.property(
          fc.integer({ min: -1000, max: 1000 }),
          fc.integer({ min: 300, max: 500 }),
          (deltaX, screenWidth) => {
            const opacity = calculateOverlayOpacity(deltaX, screenWidth)
            
            expect(opacity).toBeGreaterThanOrEqual(0)
            expect(opacity).toBeLessThanOrEqual(1)
            
            return true
          }
        ),
        { numRuns: 100 }
      )
    })

    test('对于相同绝对值的正负位移，Overlay 透明度应该相同', () => {
      fc.assert(
        fc.property(
          fc.integer({ min: 1, max: 500 }),
          fc.integer({ min: 300, max: 500 }),
          (absDeltaX, screenWidth) => {
            const positiveOpacity = calculateOverlayOpacity(absDeltaX, screenWidth)
            const negativeOpacity = calculateOverlayOpacity(-absDeltaX, screenWidth)
            
            expect(positiveOpacity).toBeCloseTo(negativeOpacity, 10)
            
            return true
          }
        ),
        { numRuns: 100 }
      )
    })

    test('对于超过阈值的位移，透明度应该随位移增加而增加', () => {
      fc.assert(
        fc.property(
          fc.integer({ min: 300, max: 500 }),
          (screenWidth) => {
            const threshold = 0.2
            const thresholdPx = screenWidth * threshold
            
            // 测试从阈值到屏幕宽度50%的范围
            let prevOpacity = 0
            for (let ratio = 0.25; ratio <= 0.5; ratio += 0.05) {
              const deltaX = screenWidth * ratio
              const opacity = calculateOverlayOpacity(deltaX, screenWidth, threshold)
              
              expect(opacity).toBeGreaterThanOrEqual(prevOpacity)
              prevOpacity = opacity
            }
            
            return true
          }
        ),
        { numRuns: 100 }
      )
    })
  })

  /**
   * 补充测试：滑动方向判断
   */
  describe('Swipe Direction Tests', () => {
    test('对于正向位移，方向应该为 right', () => {
      fc.assert(
        fc.property(
          fc.integer({ min: 1, max: 1000 }),
          (deltaX) => {
            const direction = getSwipeDirection(deltaX)
            expect(direction).toBe('right')
            return true
          }
        ),
        { numRuns: 100 }
      )
    })

    test('对于负向位移，方向应该为 left', () => {
      fc.assert(
        fc.property(
          fc.integer({ min: -1000, max: -1 }),
          (deltaX) => {
            const direction = getSwipeDirection(deltaX)
            expect(direction).toBe('left')
            return true
          }
        ),
        { numRuns: 100 }
      )
    })

    test('位移为0时，方向应该为 null', () => {
      const direction = getSwipeDirection(0)
      expect(direction).toBeNull()
    })
  })

  /**
   * 补充测试：阈值判断
   */
  describe('Threshold Tests', () => {
    test('对于超过阈值的位移，isOverThreshold 应该返回 true', () => {
      fc.assert(
        fc.property(
          fc.integer({ min: 300, max: 500 }),
          fc.double({ min: 0.31, max: 1.0, noNaN: true }),
          (screenWidth, ratio) => {
            const deltaX = screenWidth * ratio
            
            expect(isOverThreshold(deltaX, screenWidth)).toBe(true)
            expect(isOverThreshold(-deltaX, screenWidth)).toBe(true)
            
            return true
          }
        ),
        { numRuns: 100 }
      )
    })

    test('对于小于阈值的位移，isOverThreshold 应该返回 false', () => {
      fc.assert(
        fc.property(
          fc.integer({ min: 300, max: 500 }),
          fc.double({ min: 0, max: 0.29, noNaN: true }),
          (screenWidth, ratio) => {
            const deltaX = screenWidth * ratio
            
            expect(isOverThreshold(deltaX, screenWidth)).toBe(false)
            expect(isOverThreshold(-deltaX, screenWidth)).toBe(false)
            
            return true
          }
        ),
        { numRuns: 100 }
      )
    })
  })

  /**
   * Property 9: 方向切换时 Overlay 正确切换
   * 对于任意拖动序列，当拖动方向从右变为左（或从左变为右）时，
   * 当前 Overlay 应该淡出，如果新方向超过阈值则显示对应的新 Overlay
   * **Feature: tinder-card-swipe, Property 9: 方向切换时 Overlay 正确切换**
   * **验证: Requirements 9.3**
   */
  describe('Property 9: 方向切换时 Overlay 正确切换', () => {
    test('hasDirectionChanged: 当方向从 right 变为 left 时应该返回 true', () => {
      fc.assert(
        fc.property(
          fc.constant('right'),
          fc.constant('left'),
          (prevDir, currDir) => {
            expect(hasDirectionChanged(prevDir, currDir)).toBe(true)
            return true
          }
        ),
        { numRuns: 100 }
      )
    })

    test('hasDirectionChanged: 当方向从 left 变为 right 时应该返回 true', () => {
      fc.assert(
        fc.property(
          fc.constant('left'),
          fc.constant('right'),
          (prevDir, currDir) => {
            expect(hasDirectionChanged(prevDir, currDir)).toBe(true)
            return true
          }
        ),
        { numRuns: 100 }
      )
    })

    test('hasDirectionChanged: 当方向相同时应该返回 false', () => {
      fc.assert(
        fc.property(
          fc.oneof(fc.constant('left'), fc.constant('right')),
          (direction) => {
            expect(hasDirectionChanged(direction, direction)).toBe(false)
            return true
          }
        ),
        { numRuns: 100 }
      )
    })

    test('hasDirectionChanged: 当之前没有方向时应该返回 false', () => {
      fc.assert(
        fc.property(
          fc.oneof(fc.constant('left'), fc.constant('right'), fc.constant(null)),
          (currDir) => {
            expect(hasDirectionChanged(null, currDir)).toBe(false)
            return true
          }
        ),
        { numRuns: 100 }
      )
    })

    test('方向切换后，如果新方向位移超过阈值，应该显示新方向的 Overlay', () => {
      fc.assert(
        fc.property(
          fc.integer({ min: 300, max: 500 }),
          // 生成超过阈值的位移比例 (0.25 到 0.8)
          fc.double({ min: 0.25, max: 0.8, noNaN: true }),
          (screenWidth, ratio) => {
            // 模拟从右滑切换到左滑，且左滑超过阈值
            const deltaX = -screenWidth * ratio  // 负值表示左滑
            const previousDirection = 'right'
            
            const result = calculateOverlayStateOnDirectionChange(
              deltaX, 
              screenWidth, 
              previousDirection
            )
            
            // 应该检测到方向切换
            expect(result.directionChanged).toBe(true)
            // 应该显示左滑的 Overlay
            expect(result.overlayType).toBe('left')
            // 透明度应该大于 0
            expect(result.overlayOpacity).toBeGreaterThan(0)
            
            return true
          }
        ),
        { numRuns: 100 }
      )
    })

    test('方向切换后，如果新方向位移未超过阈值，Overlay 应该淡出', () => {
      fc.assert(
        fc.property(
          fc.integer({ min: 300, max: 500 }),
          // 生成小于阈值的位移比例 (0.01 到 0.19)
          fc.double({ min: 0.01, max: 0.19, noNaN: true }),
          (screenWidth, ratio) => {
            // 模拟从右滑切换到左滑，但左滑未超过阈值
            const deltaX = -screenWidth * ratio  // 负值表示左滑
            const previousDirection = 'right'
            
            const result = calculateOverlayStateOnDirectionChange(
              deltaX, 
              screenWidth, 
              previousDirection
            )
            
            // 应该检测到方向切换
            expect(result.directionChanged).toBe(true)
            // Overlay 应该淡出（透明度为 0）
            expect(result.overlayOpacity).toBe(0)
            // overlayType 应该为 null
            expect(result.overlayType).toBeNull()
            
            return true
          }
        ),
        { numRuns: 100 }
      )
    })

    test('方向未切换时，Overlay 状态应该正常计算', () => {
      fc.assert(
        fc.property(
          fc.integer({ min: 300, max: 500 }),
          fc.double({ min: 0.25, max: 0.8, noNaN: true }),
          (screenWidth, ratio) => {
            // 持续右滑
            const deltaX = screenWidth * ratio
            const previousDirection = 'right'
            
            const result = calculateOverlayStateOnDirectionChange(
              deltaX, 
              screenWidth, 
              previousDirection
            )
            
            // 不应该检测到方向切换
            expect(result.directionChanged).toBe(false)
            // 应该显示右滑的 Overlay
            expect(result.overlayType).toBe('right')
            // 透明度应该大于 0
            expect(result.overlayOpacity).toBeGreaterThan(0)
            
            return true
          }
        ),
        { numRuns: 100 }
      )
    })

    test('对于任意方向切换序列，Overlay 类型应该与当前方向一致（当超过阈值时）', () => {
      fc.assert(
        fc.property(
          fc.integer({ min: 300, max: 500 }),
          // 生成方向序列
          fc.array(fc.oneof(fc.constant('left'), fc.constant('right')), { minLength: 2, maxLength: 10 }),
          (screenWidth, directions) => {
            let previousDirection = null
            
            for (const targetDirection of directions) {
              // 生成超过阈值的位移
              const deltaX = targetDirection === 'right' 
                ? screenWidth * 0.3 
                : -screenWidth * 0.3
              
              const result = calculateOverlayStateOnDirectionChange(
                deltaX, 
                screenWidth, 
                previousDirection
              )
              
              // 当超过阈值时，Overlay 类型应该与当前方向一致
              expect(result.overlayType).toBe(targetDirection)
              expect(result.overlayOpacity).toBeGreaterThan(0)
              
              previousDirection = targetDirection
            }
            
            return true
          }
        ),
        { numRuns: 100 }
      )
    })
  })

})
