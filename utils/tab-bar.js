/**
 * Tab Bar 工具函数
 * 用于 Tab Bar 组件的状态管理和测试
 */

/**
 * Tab 配置
 */
const TAB_CONFIG = [
  { id: 'person', icon: 'person', label: '角色' },
  { id: 'document', icon: 'document', label: '文档' },
  { id: 'message', icon: 'message', label: '消息' }
];

/**
 * 获取 Tab 配置
 * @returns {Array} Tab 配置数组
 */
function getTabConfig() {
  return TAB_CONFIG;
}

/**
 * 获取 Tab 数量
 * @returns {number} Tab 数量
 */
function getTabCount() {
  return TAB_CONFIG.length;
}

/**
 * 验证 Tab 索引是否有效
 * @param {number} index - Tab 索引
 * @returns {boolean} 是否有效
 */
function isValidTabIndex(index) {
  return Number.isInteger(index) && index >= 0 && index < TAB_CONFIG.length;
}

/**
 * 计算 Tab 激活状态
 * 对于任意被点击的 tab，该 tab 应该被激活，其他 tab 保持非激活状态
 * 
 * @param {number} activeIndex - 当前激活的 Tab 索引
 * @param {number} tabIndex - 要检查的 Tab 索引
 * @returns {boolean} 该 Tab 是否应该被激活
 * 
 * Property 8: Tab 激活状态正确
 * 验证: Requirements 8.4
 */
function isTabActive(activeIndex, tabIndex) {
  if (!isValidTabIndex(activeIndex) || !isValidTabIndex(tabIndex)) {
    return false;
  }
  return activeIndex === tabIndex;
}

/**
 * 获取所有 Tab 的激活状态
 * @param {number} activeIndex - 当前激活的 Tab 索引
 * @returns {Array<boolean>} 每个 Tab 的激活状态数组
 */
function getAllTabActiveStates(activeIndex) {
  return TAB_CONFIG.map((_, index) => isTabActive(activeIndex, index));
}

/**
 * 处理 Tab 点击，返回新的激活索引
 * @param {number} currentActiveIndex - 当前激活的索引
 * @param {number} clickedIndex - 被点击的索引
 * @returns {number} 新的激活索引
 */
function handleTabClick(currentActiveIndex, clickedIndex) {
  if (!isValidTabIndex(clickedIndex)) {
    return currentActiveIndex;
  }
  return clickedIndex;
}

/**
 * 验证激活状态的正确性
 * 确保只有一个 Tab 被激活，且是正确的那个
 * 
 * @param {number} activeIndex - 激活的索引
 * @returns {Object} 验证结果 { valid: boolean, activeCount: number, activeIndices: number[] }
 */
function validateActiveState(activeIndex) {
  const states = getAllTabActiveStates(activeIndex);
  const activeIndices = states
    .map((isActive, index) => isActive ? index : -1)
    .filter(index => index !== -1);
  
  return {
    valid: activeIndices.length === 1 && activeIndices[0] === activeIndex,
    activeCount: activeIndices.length,
    activeIndices: activeIndices
  };
}

module.exports = {
  TAB_CONFIG,
  getTabConfig,
  getTabCount,
  isValidTabIndex,
  isTabActive,
  getAllTabActiveStates,
  handleTabClick,
  validateActiveState
};
