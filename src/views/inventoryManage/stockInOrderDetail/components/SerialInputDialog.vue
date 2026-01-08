<template>
  <el-dialog
    title="录入序列号"
    :visible.sync="visible"
    width="500px"
    @close="handleCloseDialog"
    custom-class="contentSettingDialog"
  >
    <div>
      <el-tag
        v-for="(tag, index) in localSerialList"
        :key="index"
        :disable-transitions="false"
        closable
        class="mr8 mb8"
        @close="removeTag(index)"
      >
        {{ tag }}
      </el-tag>

      <el-input
        v-if="inputVisible"
        class="input-new-tag mb8"
        v-model="inputValue"
        ref="saveTagInput"
        size="small"
        placeholder="输入序列号，支持逗号分隔"
        @keyup.enter.native="handleInputConfirm"
        @blur="handleInputConfirm"
      />
      <el-button v-else size="small" @click="showInput"> + 添加序列号 </el-button>

      <excel-upload class="mt8 ml8" ref="excelUpload" :array-mode="true" @success="handleExcelSuccess" />
    </div>

    <span slot="footer" class="dialog-footer">
      <el-button @click="handleCloseDialog">取消</el-button>
      <el-button type="primary" @click="handleConfirm">确定</el-button>
    </span>
  </el-dialog>
</template>

<script>
import ExcelUpload from './ExcelUpload.vue'
export default {
  components: { ExcelUpload },
  name: 'SerialInputDialog',
  props: {
    value: {
      // v-model 绑定 visible
      type: Boolean,
      default: false
    },
    serialList: {
      type: Array,
      default: () => []
    }
  },
  data() {
    return {
      visible: this.value,
      localSerialList: [],
      inputVisible: false,
      inputValue: ''
    }
  },
  watch: {
    value(val) {
      this.visible = val
      if (val) {
        // 打开时拷贝一份
        this.localSerialList = [...this.serialList]
      }
    },
    visible(val) {
      this.$emit('input', val)
    }
  },
  methods: {
    // 处理Excel上传成功
    handleExcelSuccess(data) {
      console.log('原始数据：', data)

      // data 是二维数组，例如 [["序列号"], [1], [2], [" a d a ada"], ["  "], [10]...]

      // 处理成一维数组（转字符串、去除空值、去掉表头）
      const result = data
        .map((row) => (row[0] !== undefined ? String(row[0]).trim() : '')) // 取第一列并转成字符串
        .filter((item, index) => item && index !== 0) // 过滤掉空值和第一行表头

      this.localSerialList = [...this.localSerialList, ...result]
    },
    showInput() {
      this.inputVisible = true
      this.$nextTick(() => {
        this.$refs.saveTagInput.$refs.input.focus()
      })
    },
    handleInputConfirm() {
      const inputValue = this.inputValue.trim()
      if (inputValue) {
        // 支持逗号分隔多个序列号
        const newTags = inputValue
          .split(',')
          .map((s) => s.trim())
          .filter((s) => s)
        this.localSerialList.push(...newTags)
      }
      // this.inputVisible = false
      this.inputValue = ''
    },
    removeTag(index) {
      this.localSerialList.splice(index, 1)
    },
    handleConfirm() {
      this.$emit('update:serialList', this.localSerialList)
      this.visible = false
      this.inputVisible = false
    },
    handleCloseDialog() {
      this.visible = false
    }
  }
}
</script>

<style scoped>
.el-tag + .el-tag {
  margin-left: 8px;
}

.input-new-tag {
  width: 200px;
  margin-left: 8px;
  vertical-align: bottom;
}
.mr8 {
  margin-right: 8px;
}
.mb8 {
  margin-bottom: 8px;
}
</style>
