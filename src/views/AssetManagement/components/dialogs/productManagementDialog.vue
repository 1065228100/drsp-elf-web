<template>
  <el-dialog
    custom-class="contentSettingDialog"
    :title="isEdit ? '编辑产品' : '新增产品'"
    :visible.sync="visible"
    :before-close="handleCancel"
    :close-on-click-modal="false"
    :close-on-press-escape="false"
    @close="close"
    width="600px"
  >
    <el-form size="mini" :model="form" ref="paramsForm" :rules="rules" v-loading="loading">
      <el-form-item label="产品类型：" :label-width="formLabelWidth" prop="productName">
        <el-input
          clearable
          v-model="form.productName"
          placeholder="请输入产品类型"
          maxlength="20"
          show-word-limit
        ></el-input>
      </el-form-item>
      <el-form-item label="所属资产：" :label-width="formLabelWidth" prop="assetType">
        <el-select class="full-width" clearable v-model="form.assetType" placeholder="请选择所属资产">
          <el-option :label="item.label" :value="item.key" v-for="item in assetTypeList" :key="item.key"></el-option>
        </el-select>
      </el-form-item>

      <el-form-item label="保质期：" :label-width="formLabelWidth">
        <el-input-number
          class="input-number"
          v-model="form.shelfLifeYear"
          :min="1"
          :max="9999999999"
          :precision="0"
          placeholder="请输入保质期"
          controls-position="right"
        >
        </el-input-number>
        年
      </el-form-item>

      <el-form-item label="报废年限：" :label-width="formLabelWidth">
        <el-input-number
          class="input-number"
          v-model="form.scrapLifeYear"
          :min="1"
          :max="9999999999"
          :precision="0"
          controls-position="right"
          placeholder="请输入报废年限"
        >
        </el-input-number>
        年
      </el-form-item>
    </el-form>

    <div slot="footer" class="dialog-footer" style="text-align: right">
      <el-button @click="handleCancel">取消</el-button>
      <el-button type="primary" @click="handleConfirm" :loading="loading">确定</el-button>
    </div>
  </el-dialog>
</template>

<script>
import { assetTypeList } from '@/views/AssetManagement/js/dataJs.js'
import ApiDevice from '@/apis/device.js'
export default {
  name: 'productManagementDialog',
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
      assetTypeList,
      form: {
        productName: '',
        assetType: 'TECHNICAL_DEFENSE_EQUIPMENT',
        shelfLifeYear: '',
        scrapLifeYear: ''
      },
      rules: {
        productName: [{ required: true, message: '请输入产品类型', trigger: 'blur' }],
        assetType: [{ required: true, message: '请选择所属资产', trigger: 'change' }]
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
          if (this.isEdit) {
            this.form = { ...newVal }
          }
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

    handleConfirm() {
      this.$refs.paramsForm.validate((valid) => {
        if (valid) {
          this.$emit('confirm', { ...this.form })
          if (this.isEdit) {
            this.productModify()
          } else {
            this.productCreate()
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
        productName: '',
        assetType: 'TECHNICAL_DEFENSE_EQUIPMENT',
        shelfLifeYear: '',
        scrapLifeYear: ''
      }
      this.$refs.paramsForm && this.$refs.paramsForm.resetFields()
    },

    productCreate() {
      this.loading = true
      ApiDevice.productCreate(this.form)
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
    },
    productModify() {
      this.loading = true
      ApiDevice.productModify(this.form)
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
