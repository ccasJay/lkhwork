// components/tab-bar/tab-bar.js
/**
 * Tab Bar 组件
 * Requirements: 8.1, 8.2, 8.3, 8.4
 */
Component({
  /**
   * 组件属性列表
   */
  properties: {
    // 当前激活的 tab 索引
    activeIndex: {
      type: Number,
      value: 0
    }
  },

  /**
   * 组件的初始数据
   */
  data: {
    tabs: [
      { id: 'person', icon: 'person', label: '角色' },
      { id: 'document', icon: 'document', label: '文档' },
      { id: 'message', icon: 'message', label: '消息' }
    ]
  },

  /**
   * 组件的方法列表
   */
  methods: {
    /**
     * 处理 tab 点击事件
     * Requirements: 8.3
     */
    onTabTap(e) {
      const index = e.currentTarget.dataset.index;
      if (index !== this.properties.activeIndex) {
        this.setData({
          activeIndex: index
        });
        // 触发切换事件，预留页面导航接口
        this.triggerEvent('tabchange', { 
          index: index,
          tabId: this.data.tabs[index].id 
        });
      }
    }
  }
})
