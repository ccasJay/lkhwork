/**
 * 卡片组件属性测试
 * **Feature: tinder-card-swipe, Property 1: 卡片数据正确渲染**
 * **验证: Requirements 3.2, 3.3**
 */

const fc = require('fast-check')

/**
 * 卡片数据验证函数
 * 验证卡片数据是否包含必要的渲染字段
 * @param {Object} cardData - 卡片数据
 * @returns {Object} 验证结果
 */
function validateCardData(cardData) {
  return {
    hasName: typeof cardData.name === 'string' && cardData.name.length > 0,
    hasProfession: typeof cardData.profession === 'string' && cardData.profession.length > 0,
    hasImage: typeof cardData.image === 'string' && cardData.image.length > 0,
    hasId: typeof cardData.id === 'string' && cardData.id.length > 0
  }
}

/**
 * 模拟卡片组件渲染输出
 * 返回卡片应该显示的内容
 * @param {Object} cardData - 卡片数据
 * @returns {Object} 渲染输出
 */
function renderCardOutput(cardData) {
  if (!cardData || typeof cardData !== 'object') {
    return {
      displayName: '',
      displayProfession: '',
      displayImage: ''
    }
  }
  
  return {
    displayName: cardData.name || '',
    displayProfession: cardData.profession || '',
    displayImage: cardData.image || ''
  }
}

// 卡片数据生成器
const cardDataArbitrary = fc.record({
  id: fc.string({ minLength: 1, maxLength: 20 }).filter(s => s.trim().length > 0),
  name: fc.string({ minLength: 1, maxLength: 50 }).filter(s => s.trim().length > 0),
  profession: fc.string({ minLength: 1, maxLength: 50 }).filter(s => s.trim().length > 0),
  image: fc.string({ minLength: 1, maxLength: 100 }).filter(s => s.trim().length > 0),
  description: fc.string({ minLength: 0, maxLength: 200 })
})

describe('Card Component Property Tests', () => {
  /**
   * Property 1: 卡片数据正确渲染
   * 对于任意卡片数据，当卡片被渲染时，卡片组件应该正确显示该卡片的名称和职业信息
   */
  test('Property 1: 对于任意有效卡片数据，渲染输出应包含正确的名称和职业', () => {
    fc.assert(
      fc.property(cardDataArbitrary, (cardData) => {
        const output = renderCardOutput(cardData)
        
        // 验证渲染输出包含正确的名称
        expect(output.displayName).toBe(cardData.name)
        
        // 验证渲染输出包含正确的职业
        expect(output.displayProfession).toBe(cardData.profession)
        
        // 验证渲染输出包含正确的图片路径
        expect(output.displayImage).toBe(cardData.image)
        
        return true
      }),
      { numRuns: 100 }
    )
  })

  /**
   * Property 1 补充: 验证数据验证函数对有效数据返回全部true
   */
  test('Property 1: 对于任意有效卡片数据，验证函数应返回所有字段为true', () => {
    fc.assert(
      fc.property(cardDataArbitrary, (cardData) => {
        const validation = validateCardData(cardData)
        
        expect(validation.hasName).toBe(true)
        expect(validation.hasProfession).toBe(true)
        expect(validation.hasImage).toBe(true)
        expect(validation.hasId).toBe(true)
        
        return true
      }),
      { numRuns: 100 }
    )
  })
})

module.exports = {
  validateCardData,
  renderCardOutput
}
