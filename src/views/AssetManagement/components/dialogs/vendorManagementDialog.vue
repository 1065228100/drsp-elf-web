<template>
  <el-dialog
    custom-class="contentSettingDialog"
    :title="isEdit ? '编辑制造商' : '新增制造商'"
    :visible.sync="visible"
    :before-close="handleCancel"
    :close-on-click-modal="false"
    :close-on-press-escape="false"
    @close="close"
    width="600px"
  >
    <el-form size="small" :model="form" ref="paramsForm" :rules="rules" v-loading="loading">
      <el-form-item label="制造商：" :label-width="formLabelWidth" prop="manufacturerName">
        <el-input
          clearable
          v-model="form.manufacturerName"
          placeholder="请输入制造商名称"
          maxlength="20"
          show-word-limit
        ></el-input>
      </el-form-item>

      <el-form-item label="联系人：" :label-width="formLabelWidth" prop="contact">
        <el-input clearable v-model="form.contact" placeholder="请输入联系人" maxlength="10" show-word-limit></el-input>
      </el-form-item>
      <el-form-item label="联系方式：" :label-width="formLabelWidth" prop="contactTel">
        <el-input
          clearable
          v-model="form.contactTel"
          placeholder="请输入联系方式"
          maxlength="11"
          show-word-limit
          @input="onTelInput"
        ></el-input>
      </el-form-item>
      <el-form-item label="收货地址：" :label-width="formLabelWidth" prop="deliveryAddress">
        <el-input
          clearable
          type="textarea"
          v-model="form.deliveryAddress"
          placeholder="请输入收货地址"
          maxlength="50"
          show-word-limit
        ></el-input>
      </el-form-item>
    </el-form>

    <div slot="footer" class="dialog-footer" style="text-align: right">
      <el-button @click="handleCancel">取消</el-button>
      <el-button type="primary" :loading="loading" @click="handleConfirm">确定</el-button>
    </div>
  </el-dialog>
</template>

<script>
import ApiDevice from '@/apis/device.js'
export default {
  name: 'vendorManagementDialog',
  model: {
    prop: 'show',
    event: 'close'
  },
  props: {
    show: {
      type: Boolean,
      default: false
    },
    dataObj: {
      type: Object,
      default: () => ({})
    }
  },
  data() {
    return {
      visible: this.show,
      formLabelWidth: '120px',
      equipmentGroupList: [],
      form: {
        manufacturerName: '',
        contact: '',
        contactTel: '',
        deliveryAddress: ''
      },
      rules: {
        manufacturerName: [{ required: true, message: '请输入产品名称', trigger: 'blur' }]
      },
      loading: false
    }
  },

  computed: {
    isEdit() {
      return !!this.dataObj && Object.keys(this.dataObj).length > 0
    }
  },
  watch: {
    show() {
      this.visible = this.show
    },
    dataObj: {
      immediate: true,
      handler(newVal) {
        if (newVal) {
          this.form = { ...newVal }
        } else {
          this.resetForm()
        }
      }
    }
  },
  created() {},
  methods: {
    close() {
      this.visible = false
      this.$emit('close', this.visible)
    },
    onTelInput(val) {
      this.form.contactTel = val.replace(/\D/g, '').slice(0, 11)
    },
    handleConfirm() {
      this.$refs.paramsForm.validate((valid) => {
        if (valid) {
          this.$emit('confirm', { ...this.form })
          if (this.isEdit) {
            this.manufacturerModify()
          } else {
            this.manufacturerCreate()
          }
        }
      })
    },
    handleCancel() {
      this.resetForm()
      this.close()
    },
    resetForm() {
      this.form = {
        manufacturerName: '',
        contact: '',
        contactTel: '',
        deliveryAddress: ''
      }
      this.$refs.paramsForm && this.$refs.paramsForm.resetFields()
    },

    manufacturerModify() {
      this.loading = true
      ApiDevice.manufacturerModify(this.form)
        .then(() => {
          this.loading = false
          this.$message.success('修改成功')
          this.resetForm()
          this.$emit('refreshList')
          this.close()
        })
        .catch((err) => {
          this.loading = false
          err.errMsg && this.$message.error(err.errMsg)
        })
    },
    manufacturerCreate() {
      this.loading = true
      ApiDevice.manufacturerCreate(this.form)
        .then(() => {
          this.loading = false
          this.$message.success('新增成功')
          this.resetForm()
          this.$emit('refreshList')
          this.close()
        })
        .catch((err) => {
          this.loading = false
          err.errMsg && this.$message.error(err.errMsg)
        })
    }
  }
}
</script>

<style lang="scss" scoped>
.dialog-footer {
  text-align: right;
}
.full-width {
  width: 100%;
}
.input-number {
  width: 95%;
}
</style>
