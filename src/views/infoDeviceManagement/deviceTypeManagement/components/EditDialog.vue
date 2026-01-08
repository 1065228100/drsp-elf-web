<!-- 设备类型编辑弹窗 -->
<template>
  <el-dialog
    custom-class="contentSettingDialog"
    title="设置信息化器材关联"
    :visible.sync="dialogVisible"
    width="600px"
    @close="handleClose"
  >
    <el-form ref="form" :model="formData" :rules="rules" label-width="150px" size="small">
      <el-form-item label="器材类别(信息化)：" prop="equipmentCategoryName">
        <el-input v-model="formData.equipmentCategoryName" disabled></el-input>
      </el-form-item>
      <el-form-item label="关联设备类型(平台)：" prop="relationGroupId">
        <el-select
          filterable
          class="w-full"
          @change="handlerelationGroupIdChange"
          v-model="formData.relationGroupId"
          placeholder="请选择"
        >
          <el-option
            v-for="item in deviceTypeList"
            :key="item.groupId"
            :label="item.groupName"
            :value="item.groupId"
          ></el-option>
        </el-select>
      </el-form-item>
      <el-form-item label="安装绩效值：" prop="performanceScore">
        <el-input-number
          disabled
          v-model="formData.performanceScore"
          :precision="2"
          :step="0.1"
          :min="0"
          controls-position="right"
          style="width: 200px"
        ></el-input-number>
        <span style="margin-left: 10px">分</span>
      </el-form-item>
    </el-form>
    <div slot="footer" class="dialog-footer">
      <el-button @click="handleClose">取 消</el-button>
      <el-button type="primary" @click="handleSubmit">确 定</el-button>
    </div>
  </el-dialog>
</template>

<script>
import ApiSystem from '@/apis/system'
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
      deviceTypeList: [],
      dialogVisible: false,
      formData: {
        equipmentCategoryName: '',
        relationGroupId: '',
        performanceScore: ''
      },
      rules: {
        relationGroupId: [{ required: true, message: '请选择关联设备类型', trigger: 'change' }],
        performanceScore: [
          { required: true, message: '请输入安装绩效值', trigger: 'blur' },
          { type: 'number', message: '安装绩效值必须为数字', trigger: 'blur' }
        ]
      }
    }
  },
  mounted() {
    this.getEquipmentGroupList()
  },
  watch: {
    visible(val) {
      this.dialogVisible = val
      if (val) {
        this.initFormData()
      }
    }
  },
  methods: {
    handlerelationGroupIdChange(val) {
      console.log(val, 'val')
      this.formData.performanceScore = this.deviceTypeList.find((item) => item.groupId === val).performanceScore
    },
    //进场请求 - 获取器材列表
    async getEquipmentGroupList() {
      try {
        const res = await ApiSystem.getEquipmentGroupList()
        this.deviceTypeList = res.result
      } catch (err) {
        err.errMsg && this.$message.error(err.errMsg)
      }
    },
    initFormData() {
      this.formData = { ...this.rowData }
    },
    handleClose() {
      this.$refs.form.resetFields()
      this.$emit('update:visible', false)
    },
    async handleSubmit() {
      try {
        await this.$refs.form.validate()

        await ApiOrder.bindInformatizationEquipmentCategoryPerformanceAPI({
          ...this.formData
        })
        this.$message.success('保存成功')
        this.$emit('success')
        this.handleClose()
      } catch (error) {
        console.error(error)
        error.message && this.$message.error(error.message)
      }
    }
  }
}
</script>

<style lang="scss" scoped>
.w-full {
  width: 100%;
}
</style>
