<template>
  <el-dialog
    :title="title"
    :visible.sync="dialogVisible"
    custom-class="contentSettingDialog"
    :close-on-click-modal="false"
    :before-close="cancel"
    append-to-body
    width="500px"
  >
    <h3>请说明您要“{{ title }}”工单的原因</h3>
    <el-form :rules="rules" ref="form" :model="form" label-width="20px">
      <template v-if="title === '取消'">
        <el-form-item>
          <el-radio v-model="form.cancelReason" @input="handleRadioChange" label="报修信息填写错误!"
            >报修信息填写错误!</el-radio
          ><br />
        </el-form-item>
        <el-form-item>
          <el-radio v-model="form.cancelReason" @input="handleRadioChange" label="其它(请在下列输入框输入具体原因)"
            >其它(请在下列输入框输入具体原因)
          </el-radio>
        </el-form-item>
      </template>
      <template v-else>
        <el-form-item>
          <el-radio v-model="form.cancelReason" @input="handleRadioChange" label="设备正常，不需要报修了!"
            >设备正常，不需要报修了!
          </el-radio>
        </el-form-item>
        <el-form-item>
          <el-radio v-model="form.cancelReason" @input="handleRadioChange" label="信息填写错误!"
            >信息填写错误!</el-radio
          >
        </el-form-item>
        <el-form-item>
          <el-radio v-model="form.cancelReason" @input="handleRadioChange" label="其它(请在下列输入框输入具体原因)"
            >其它(请在下列输入框输入具体原因)
          </el-radio>
        </el-form-item>
      </template>
      <el-form-item prop="otherReason" v-if="form.cancelReason === '其它(请在下列输入框输入具体原因)'">
        <el-input
          :autosize="{ minRows: 4, maxRows: 6 }"
          type="textarea"
          :placeholder="`请输入${title}原因`"
          v-model="form.otherReason"
          maxlength="120"
          show-word-limit
        />
      </el-form-item>
    </el-form>

    <span slot="footer" class="dialog-footer">
      <el-button @click="cancel">取 消</el-button>
      <el-button type="primary" @click="tapSubmit">确 定</el-button>
    </span>
  </el-dialog>
</template>

<script>
import ApiCustomerOrder from '@/apis/customerOrder'
import ApiOrder from '@/apis/order'
export default {
  name: 'CancelDialog',
  components: {},
  props: {
    dialogVisible: {
      type: Boolean,
      default: false
    },
    title: {
      type: String,
      default: '取消'
    },
    orderNo: {
      type: String,
      default: ''
    }
  },
  data() {
    return {
      // 动态表单校验规则
      rules: {
        cancelReason: [{ required: true, message: '请选择取消工单的原因', trigger: 'change' }],
        otherReason: [{ required: false, message: '请输入具体原因', trigger: 'blur' }]
      },
      form: {
        cancelReason: '报修信息填写错误!',
        otherReason: ''
      }
    }
  },
  computed: {},
  watch: {
    title(newVelue) {
      newVelue === '取消'
        ? (this.form.cancelReason = '报修信息填写错误!')
        : (this.form.cancelReason = '设备正常，不需要报修了!')
    }
  },
  created() {},
  mounted() {
    this.title === '取消'
      ? (this.form.cancelReason = '报修信息填写错误!')
      : (this.form.cancelReason = '设备正常，不需要报修了!')
  },
  methods: {
    // 处理单选按钮改变事件
    handleRadioChange(value) {
      // 当选择“其它”时，将“具体原因”设置为必填
      if (value.includes('其它')) {
        this.rules.otherReason[0].required = true
      } else {
        this.rules.otherReason[0].required = false
        this.form.otherReason = ''
      }
      // 手动触发校验更新
      // this.$nextTick(() => {
      //   this.$refs.form.validateField('otherReason')
      // })
    },
    async tapSubmit() {
      this.$refs.form.validate(async (valid) => {
        if (valid) {
          const memoForm = this.form
          let memo = ''
          if (memoForm) {
            const { cancelReason, otherReason } = memoForm
            memo = otherReason ? otherReason : cancelReason
          }

          try {
            if (this.title === '取消') {
              await ApiOrder.orderPublicCancel({ orderNo: this.orderNo, memo })
            } else {
              await ApiCustomerOrder.orderReturn({ orderNo: this.orderNo, memo })
            }
            this.$message.success(`工单已成功${this.title}`)

            this.$emit('updateDialogVisible', false)
          } catch (error) {
            error.errMsg && this.$message.error(error.errMsg)
          }
        }
      })
    },
    cancel() {
      this.$emit('updateDialogVisible', false, true)
    },

    // 重置表单
    resetForm(formName) {
      this.$refs[formName].resetFields()
    }
  }
}
</script>

<style scoped lang="scss">
h3 {
  //   margin-left: 10px;
  margin-bottom: 10px;
}
/deep/.el-form-item {
  margin-bottom: 0px;
}
</style>
