<template>
  <el-dialog
    :title="isEdit ? '编辑客户开票资料' : '新增客户开票资料'"
    :visible.sync="visible"
    width="600px"
    :before-close="handleClose"
    custom-class="contentSettingDialog"
    :close-on-click-modal="false"
  >
    <el-form :model="form" :rules="rules" ref="form" label-width="120px">
      <el-form-item label="客户商名称：" prop="tenantId">
        <el-select style="width: 100%" v-model="form.tenantId" filterable placeholder="请选择客户商名称">
          <el-option v-for="item in treeData" :key="item.tenantId" :label="item.tenantName" :value="item.tenantId" />
        </el-select>
      </el-form-item>
      <el-form-item label="发票抬头：" prop="invoiceTitle">
        <el-input v-model="form.invoiceTitle" placeholder="请输入发票抬头" />
      </el-form-item>
      <el-form-item label="税号：" prop="taxNumber">
        <el-input v-model="form.taxNumber" placeholder="请输入税号" />
      </el-form-item>
      <el-form-item label="开户银行：" prop="bankName">
        <el-input v-model="form.bankName" placeholder="请输入开户银行" />
      </el-form-item>
      <el-form-item label="开户账号：" prop="bankAccount">
        <el-input v-model="form.bankAccount" placeholder="请输入银行账号" />
      </el-form-item>
      <el-form-item label="地址：" prop="address">
        <el-input v-model="form.address" placeholder="请输入地址" />
      </el-form-item>
      <el-form-item label="电话：" prop="tel">
        <el-input v-model="form.tel" placeholder="请输入电话" />
      </el-form-item>
      <el-form-item label="备注：" prop="memo">
        <el-input v-model="form.memo" placeholder="请输入备注" />
      </el-form-item>
    </el-form>
    <div slot="footer" class="dialog-footer">
      <el-button @click="handleClose">取消</el-button>
      <el-button type="primary" :loading="loading" @click="handleSubmit">确定</el-button>
    </div>
  </el-dialog>
</template>

<script>
import { customerInvoiceCreate, customerInvoiceUpdate } from '@/apis/settlementCenter'
export default {
  name: 'CustomerInvoiceDialog',
  props: {
    visible: { type: Boolean, required: true },
    isEdit: { type: Boolean, default: false },
    editData: { type: Object, default: () => ({}) },
    treeData: { type: Array, default: () => [] },
    tenantId: { type: String, default: '' }
  },
  data() {
    return {
      form: {
        tenantId: '',
        invoiceTitle: '',
        taxNumber: '',
        bankName: '',
        bankAccount: '',
        address: '',
        tel: '',
        memo: ''
      },
      rules: {
        invoiceTitle: [{ required: true, message: '请输入发票抬头', trigger: 'blur' }],
        tenantId: [{ required: true, message: '请输入客户商名称', trigger: 'blur' }],
        taxNumber: [
          { required: true, message: '请输入税号', trigger: 'blur' },
          { pattern: /^[A-Z0-9]{15,20}$/, message: '税号格式为15-20位大写字母或数字', trigger: 'blur' }
        ],
        bankName: [{ required: true, message: '请输入开户银行', trigger: 'blur' }],
        bankAccount: [
          { required: true, message: '请输入银行账号', trigger: 'blur' },
          { pattern: /^\d{10,30}$/, message: '银行账号格式为10-30位数字', trigger: 'blur' }
        ],
        address: [{ required: true, message: '请输入地址', trigger: 'blur' }],
        tel: [
          { required: true, message: '请输入电话', trigger: 'blur' },
          {
            pattern: /^(1\d{10}|(0\d{2,3}-)?\d{7,8}(-\d{1,6})?)$/,
            message: '请输入正确的手机号或座机号',
            trigger: 'blur'
          }
        ],
        memo: []
      },
      loading: false
    }
  },
  watch: {
    visible(val) {
      if (val) {
        this.initForm()
      }
    },
    editData: {
      handler(val) {
        if (this.isEdit && val) {
          this.form = { ...val }
        }
      },
      deep: true
    }
  },
  methods: {
    initForm() {
      if (this.isEdit && this.editData) {
        this.form = { ...this.editData }
      } else {
        this.form = {
          tenantId: this.tenantId,
          invoiceTitle: '',
          taxNumber: '',
          bankName: '',
          bankAccount: '',
          address: '',
          tel: '',
          memo: ''
        }
      }
    },
    handleClose() {
      // 清空表单校验
      this.$nextTick(() => {
        this.$refs['form'].resetFields()
      })
      this.$emit('update:visible', false)
    },
    async handleSubmit() {
      this.$refs.form.validate(async (valid) => {
        if (!valid) return
        this.loading = true
        try {
          if (this.isEdit) {
            await customerInvoiceUpdate(this.form)
            this.$message.success('编辑成功')
          } else {
            await customerInvoiceCreate(this.form)
            this.$message.success('新增成功')
          }
          this.$emit('success')
          this.handleClose()
        } catch (e) {
          this.$message.error(e.errMsg || '操作失败')
        } finally {
          this.loading = false
        }
      })
    }
  }
}
</script>
