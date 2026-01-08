export default {
  methods: {
    /**
     * 获取是否修改 控制是否显示isShowToolTip
     */
    getIsModify(row, column) {
      if (!this.isShowToolTip) {
        return false
      }
      const field = column.property
      const rawData = row.original
      if (!rawData) {
        return false
      }
      // 是否相同
      const isSame = this.compare(row[field], rawData[field])
      if (isSame) {
        return false
      }
      return rawData[field] !== row[field]
    },
    compare(str, num) {
      if (str === '') {
        return str === num
      }
      const parsed = parseFloat(str) // 尝试解析为浮点数
      if (isNaN(parsed)) {
        return false // 非有效数字返回 false
      }
      return parsed === num // 比较数字
    }
  }
}
