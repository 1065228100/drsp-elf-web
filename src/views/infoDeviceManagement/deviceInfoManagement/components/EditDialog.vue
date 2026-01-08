<template>
  <el-dialog
    title="设置设备类型安装终端效果"
    :visible="visible"
    width="500px"
    :close-on-click-modal="false"
    custom-class="contentSettingDialog"
    @close="handleClose"
  >
    <el-form ref="form" :model="form" :rules="rules" label-width="150px" size="small">
      <el-form-item label="器材类别(信息化)：" prop="equipmentCategory">
        <el-input v-model="form.equipmentCategory" disabled placeholder=""></el-input>
      </el-form-item>
      <el-form-item label="关联设备类型(平台)：" prop="relationGroupName">
        <el-input v-model="form.relationGroupName" disabled placeholder=""></el-input>
      </el-form-item>
      <el-form-item label="安装终端类型：" required>
        <el-radio-group v-model="form.performanceType" size="small">
          <el-radio :label="0">使用类型固定值:{{ form.relationGroupPerformanceScore || 0 }}</el-radio>
          <el-radio :label="1">独立产品设置</el-radio>
        </el-radio-group>
      </el-form-item>
      <el-form-item v-if="form.performanceType == 1" label="独立产品绩效值：" required>
        <el-input-number
          v-model="form.performanceScore"
          :precision="2"
          :step="0.1"
          :min="0"
          controls-position="right"
          style="width: 200px"
        >
          <template slot="append">分</template>
        </el-input-number>
      </el-form-item>
    </el-form>
    <div slot="footer">
      <el-button size="small" @click="handleClose">取 消</el-button>
      <el-button size="small" type="primary" @click="handleSubmit">确 定</el-button>
    </div>
  </el-dialog>
</template>

<script>
import ApiOrder from '@/apis/order'
export default {
  name: 'EditDialog',
  props: {
    visible: {
      type: Boolean,
      default: false
    },
    rowData: {
      type: Object,
      default: () => ({})
    }
  },
  data() {
    return {
      form: {
        equipmentCategory: '',
        relationGroupName: '',
        performanceType: 0,
        performanceScore: ''
      },
      rules: {
        equipmentCategory: [{ required: true, message: '请输入器材类别', trigger: 'blur' }],
        relationGroupName: [{ required: true, message: '请输入关联设备类型', trigger: 'blur' }],
        performanceType: [{ required: true, message: '请选择安装终端类型', trigger: 'blur' }],
        performanceScore: [{ required: true, message: '请输入独立产品绩效值', trigger: 'blur' }]
      }
    }
  },
  watch: {
    visible(val) {
      if (val && this.rowData) {
        this.initForm()
      }
    }
  },
  methods: {
    initForm() {
      this.form = {
        ...this.rowData
      }
      console.log(this.form)
    },
    handleClose() {
      this.$refs.form.resetFields()
      this.$emit('update:visible', false)
    },
    handleSubmit() {
      this.$refs.form.validate(async (valid) => {
        if (valid) {
          const performanceType =
            this.form.performanceType == 0 ? this.form.relationGroupPerformanceScore : this.form.performanceScore
          const params = {
            brand: this.form.brand,
            equipmentName: this.form.equipmentName,
            modelNumber: this.form.modelNumber,
            performanceScore: performanceType,
            relationGroupId: this.form.relationGroupId,
            performanceType: this.form.performanceType,
            relationGroupPerformanceScore: this.form.relationGroupPerformanceScore
          }
          await ApiOrder.bindInformatizationEquipmentCategoryPerformanceAPI(params)
          this.$message.success('保存成功')
          this.$emit('success')
          this.handleClose()
        }
      })
    }
  }
}
</script>

<style lang="less" scoped>
.effect-value-container {
  display: flex;
  align-items: center;
  gap: 10px;
}
</style>
