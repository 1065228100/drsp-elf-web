<template>
  <el-dialog
    title="占比设置"
    custom-class="contentSettingDialog"
    :visible.sync="dialogVisible"
    width="700px"
    :before-close="handleClose"
  >
    <el-form :model="formObj" :rules="rules" ref="form">
      <el-form-item label="工程师绩效占比：" :label-width="formLabelWidth" prop="engineerFactor">
        <el-input-number
          style="width: 120px; margin-right: 10px"
          size="mini"
          step-strictly
          v-model="formObj.engineerFactor"
          controls-position="right"
          :min="0"
          :max="100"
          @change="$set(formObj, 'providerFactor', 100 - formObj.engineerFactor)"
        ></el-input-number
        >%
      </el-form-item>
      <el-form-item label="服务站绩效占比：" :label-width="formLabelWidth" prop="providerFactor">
        <el-input-number
          step-strictly
          style="width: 120px; margin-right: 10px"
          size="mini"
          v-model="formObj.providerFactor"
          controls-position="right"
          :min="0"
          :max="100"
          @change="$set(formObj, 'engineerFactor', 100 - formObj.providerFactor)"
        ></el-input-number
        >%
      </el-form-item>

      <el-form-item label="备注：" :label-width="formLabelWidth" prop="memo">
        <el-input type="textarea" placeholder="请输入内容" v-model="formObj.memo" maxlength="30" show-word-limit>
        </el-input>
      </el-form-item>
    </el-form>
    <div slot="footer" class="dialog-footer">
      <el-button size="small" @click="reasonCancel">取消</el-button>
      <el-button size="small" :loading="reasonLoading" type="primary" @click="reasonConfirm">确定</el-button>
    </div>
  </el-dialog>
</template>

<script>
import ApiOrder from '@/apis/order'
import { join } from 'path'
export default {
  name: '',
  components: {},
  props: {
    dialogVisible: false,
    reasonLoading: false,
    formObj: {
      type: Object,
      default: () => {
        return {}
      }
    }
  },
  data() {
    return {
      form: {},
      formLabelWidth: '150px',
      rules: {
        engineerFactor: [{ required: true, message: '工程师绩效占比不能为空', trigger: 'change' }],
        providerFactor: [{ required: true, message: '服务站绩效占比不能为空', trigger: 'change' }],
        memo: [{ required: true, message: '备注不能为空', trigger: 'change' }]
      }
    }
  },
  computed: {},
  watch: {},
  created() {},
  methods: {
    handleClose() {
      this.$emit('close')
    },
    reasonCancel() {
      console.log(this.formObj)
      this.$emit('close')
    },
    reasonConfirm() {
      this.$refs.form.validate(async (valid) => {
        if (!valid) return
        const { engineerFactor, providerFactor } = this.formObj
        if (engineerFactor + providerFactor !== 100) return this.$message.error('工程绩效占比之和必须为100')
        try {
          const cycle = this.getCycle(this.formObj.executeStartYearMonth)
          const { engineerFactor, providerFactor, memo, providerId, executeCycle } = this.formObj
          await ApiOrder.performanceProviderAllocationModifyAPI({
            engineerFactor,
            providerFactor,
            memo,
            providerId,
            cycle: executeCycle
          })
          this.$message.success('编辑成功')
          this.$emit('close')
        } catch (error) {
          error.errMsg && this.$message.error(error.errMsg)
        }
      })
    },

    getCycle(dateString) {
      const date = new Date(dateString)
      const year = date.getFullYear()
      const month = date.getMonth() // 月份是从 0 开始的，0 表示 1 月

      // 计算下一个月
      let nextMonth = month + 1
      let nextYear = year

      if (nextMonth === 12) {
        nextMonth = 0
        nextYear += 1
      }

      // 返回格式化的字符串
      const formattedMonth = (nextMonth + 1).toString().padStart(2, '0')
      return `${nextYear}-${formattedMonth}`
    }
  }
}
</script>

<style scoped></style>
