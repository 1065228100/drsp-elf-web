<!-- 登记到款弹窗 -->
<template>
  <el-dialog
    title="登记到款"
    :visible.sync="dialogVisible"
    custom-class="contentSettingDialog"
    width="800px"
    :before-close="handleClose"
    :close-on-click-modal="false"
    :close-on-press-escape="false"
  >
    <el-form ref="form" :model="formData" :rules="rules" :label-width="'120px'" class="invoice-form">
      <!-- 开票日期 -->
      <el-form-item label="开票日期：">
        <el-date-picker
          v-model="formData.invoiceDate"
          type="date"
          value-format="timestamp"
          :disabled="true"
          placeholder="请选择到账日期"
        ></el-date-picker>
      </el-form-item>

      <!-- 发票号码 -->
      <el-form-item label="发票号码：">
        <el-input v-model="formData.invoiceNumber" :disabled="true" />
      </el-form-item>

      <!-- 发票抬头 -->
      <el-form-item label="发票抬头：">
        <el-input v-model="formData.invoiceHeader" :disabled="true" />
      </el-form-item>

      <!-- 税率 -->
      <el-form-item label="税率：">
        <el-input v-model="formData.taxRate" :disabled="true" />
      </el-form-item>

      <!-- 金额 -->
      <el-form-item label="金额：">
        <el-input v-model="formData.amount" :disabled="true" />
      </el-form-item>

      <!-- 对应收款单号 -->
      <el-form-item label="对应收款单号：">
        <el-input v-model="formData.receiptNo" :disabled="true" />
      </el-form-item>

      <!-- 服务站 -->
      <el-form-item label="服务站点：">
        <el-input v-model="formData.providerName" :disabled="true" />
      </el-form-item>

      <!-- 客户 -->
      <el-form-item label="客户：">
        <el-input v-model="formData.customerName" :disabled="true" />
      </el-form-item>

      <!-- 到账状态 -->
      <!-- <el-form-item label="到账状态：" prop="status">
        <el-select @change="changestatus" style="width: 100%" v-model="formData.status" placeholder="请选择到账状态">
          <el-option label="是" :value="1"></el-option>
          <el-option label="否" :value="0"></el-option>
        </el-select>
      </el-form-item> -->

      <!-- 到账日期 -->
      <el-form-item label="到账日期：" prop="receiptDate">
        <el-date-picker
          v-model="formData.receiptDate"
          type="date"
          value-format="timestamp"
          placeholder="请选择到账日期"
          :picker-options="pickerOptions"
        ></el-date-picker>
      </el-form-item>
    </el-form>
    <span slot="footer" class="dialog-footer">
      <el-button @click="handleClose">取 消</el-button>
      <el-button type="primary" @click="confirm">确 定</el-button>
    </span>
  </el-dialog>
</template>

<script>
import { settlementReceiptInvoicesPaymentRegister } from '@/apis/settlementCenter'

export default {
  name: 'paymentRegistrationDialog',
  components: {},
  props: {
    dialogVisible: {
      type: Boolean,
      default: false
    }
  },
  data() {
    return {
      formData: {
        status: 1, // 到账状态
        receiptDate: null // 到账日期
      },
      rules: {
        // status: [{ required: true, message: '请选择到账状态', trigger: 'change' }],
        receiptDate: [{ required: true, message: '请选择到账日期', trigger: 'change' }]
      },
      pickerOptions: {
        disabledDate(time) {
          return time.getTime() > Date.now()
        }
      }
    }
  },
  computed: {},
  watch: {},
  created() {},
  methods: {
    // 到账状态
    changestatus() {
      // 到款状态为否，清空到款日期
      if (this.formData.status === 0) {
        this.formData.receiptDate = null
      }
    },
    confirm() {
      this.$refs.form.validate(async (valid) => {
        if (valid) {
          try {
            await settlementReceiptInvoicesPaymentRegister({
              invoiceId: this.formData.id,
              receiptDate: this.formData.receiptDate,
              status: 1
            })
            this.handleClose()
            this.$parent.queryList()
          } catch (error) {
            error.errMsg && this.$message.error(error.errMsg)
          }
        }
      })
    },
    handleClose() {
      this.$refs.form.resetFields()
      this.$emit('update:dialogVisible', false)
    }
  }
}
</script>

<style scoped>
.invoice-form {
  max-width: 500px;
  margin: 0 auto;
}
</style>
