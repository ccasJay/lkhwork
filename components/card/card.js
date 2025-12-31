// components/card/card.js
Component({
  /**
   * 组件属性列表
   */
  properties: {
    // 卡片数据
    cardData: {
      type: Object,
      value: {
        id: '',
        name: '',
        profession: '',
        image: '',
        description: ''
      }
    },
    // X轴位移
    translateX: {
      type: Number,
      value: 0
    },
    // 旋转角度
    rotation: {
      type: Number,
      value: 0
    },
    // Overlay透明度
    overlayOpacity: {
      type: Number,
      value: 0
    },
    // Overlay类型: 'left' | 'right' | null
    overlayType: {
      type: String,
      value: ''
    }
  },

  /**
   * 组件的初始数据
   */
  data: {
    imageError: false
  },

  /**
   * 组件的方法列表
   */
  methods: {
    // 图片加载错误处理
    onImageError() {
      this.setData({
        imageError: true
      })
    }
  }
})
