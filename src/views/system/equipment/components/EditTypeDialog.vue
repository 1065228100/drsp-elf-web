<!--
 * @Description: 编辑设备类型弹窗
-->
<template>
  <el-dialog
    title="设置设备类型安装绩效"
    custom-class="contentSettingDialog"
    :visible.sync="dialogVisible"
    width="500px"
    @close="handleClose"
  >
    <el-form :model="form" :rules="rules" ref="form" label-width="120px">
      <el-form-item label="设备类型名称：" prop="groupName">
        <el-input v-model="form.groupName" disabled></el-input>
      </el-form-item>
      <el-form-item label="安装绩效值：" prop="performanceScore">
        <el-input-number
          v-model="form.performanceScore"
          :precision="2"
          :step="0.1"
          :min="0"
          controls-position="right"
          style="width: 200px"
          @change="handleChange"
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

export default {
  name: 'EditTypeDialog',
  props: {
    dialogVisible: {
      type: Boolean,
      default: false
    },
    currentRow: {
      type: Object,
      default: () => ({})
    }
  },
  data() {
    return {
      form: {
        groupName: '',
        performanceScore: '',
        groupId: ''
      },
      rules: {
        performanceScore: [
          { required: true, message: '请输入安装绩效值', trigger: 'blur' },
          { type: 'number', message: '安装绩效值必须为数字' }
        ]
      }
    }
  },
  watch: {
    currentRow: {
      handler(val) {
        if (val) {
          this.form = {
            groupName: val.groupName,
            performanceScore: val.performanceScore || '',
            groupId: val.groupId
          }
        }
      },
      immediate: true
    }
  },
  methods: {
    handleClose() {
      this.$refs.form.resetFields()
      this.$emit('close')
    },
    handleChange(value) {
      if (value === undefined || value === null) {
        this.form.performanceScore = ''
      }
    },
    async handleSubmit() {
      try {
        await this.$refs.form.validate()
        console.log({
          groupId: this.form.groupId,
          performanceScore: this.form.performanceScore
        })
        await ApiSystem.bindEquipmentGroupPerformanceAPI({
          groupId: this.form.groupId,
          performanceScore: this.form.performanceScore
        })
        this.$message.success('修改成功')
        this.$emit('success')
        this.handleClose()
      } catch (err) {
        err.errMsg && this.$message.error(err.errMsg)
      }
    }
  }
}
</script>
