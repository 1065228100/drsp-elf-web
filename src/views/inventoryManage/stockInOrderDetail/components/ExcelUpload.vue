<template>
  <div>
    <!-- 上传按钮 -->
    <el-upload action="" :auto-upload="false" :show-file-list="false" accept=".xlsx,.xls" :on-change="handleFileChange">
      <el-button type="primary" size="small">上传Excel</el-button>
    </el-upload>
  </div>
</template>

<script>
import * as XLSX from 'xlsx'

export default {
  name: 'ExcelUpload',
  props: {
    /**
     * 是否返回二维数组
     * true -> [["姓名","年龄"],["张三",20]]
     * false -> [{姓名:"张三",年龄:20}]
     */
    arrayMode: {
      type: Boolean,
      default: false
    }
  },
  methods: {
    handleFileChange(file) {
      const rawFile = file.raw
      if (!rawFile) return

      const reader = new FileReader()
      reader.onload = (e) => {
        const data = e.target.result
        const workbook = XLSX.read(data, { type: 'binary' })
        const sheetName = workbook.SheetNames[0] // 取第一个 sheet
        const sheet = workbook.Sheets[sheetName]

        // 根据 arrayMode 决定解析格式
        let result
        if (this.arrayMode) {
          result = XLSX.utils.sheet_to_json(sheet, { header: 1 })
        } else {
          result = XLSX.utils.sheet_to_json(sheet)
        }

        // 解析完成后通过事件抛出去
        this.$emit('success', result)
      }
      reader.readAsBinaryString(rawFile)
    }
  }
}
</script>
