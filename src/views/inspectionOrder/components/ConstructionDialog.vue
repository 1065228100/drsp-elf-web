<!--施工单弹窗-->
<template>
  <el-dialog
    title="生成施工单"
    :visible.sync="visible"
    width="600px"
    custom-class="contentSettingDialog"
    :close-on-click-modal="false"
    :before-close="close"
  >
    <el-form :model="ruleForm" :rules="rules" ref="ruleForm" label-width="100px">
      <el-form-item label="选择项目：" prop="projectCode">
        <el-select filterable class="w-full" v-model="ruleForm.projectCode" placeholder="请选择所属项目编号">
          <el-option
            v-for="item in settledNeedProjectList"
            :key="item.projectCode"
            :label="item.projectName"
            :value="item.projectCode"
          >
          </el-option>
        </el-select>
      </el-form-item>
      <!-- <el-form-item label="是否结算：" prop="settledNeed">
        <el-radio-group v-model="ruleForm.settledNeed">
          <el-radio :label="true">是</el-radio>
          <el-radio :label="false">否</el-radio>
        </el-radio-group>
      </el-form-item> -->
    </el-form>
    <div slot="footer" class="dialog-footer">
      <!-- 取消 -->
      <el-button @click="close">取消</el-button>
      <!-- 确认生成 -->
      <el-button type="primary" @click="confirmGenerate">确认生成</el-button>
    </div>
  </el-dialog>
</template>

<script>
import ApiOrder from '@/apis/order'
import ApiInspection from '@/apis/inspection'

export default {
  props: {
    visible: {
      type: Boolean,
      default: false
    },
    maintainPlanId: {
      type: String,
      default: ''
    }
  },
  name: 'ConstructionDialog',
  components: {},
  data() {
    return {
      ruleForm: {
        projectCode: ''
        // settledNeed: false
      },
      rules: {
        projectCode: [{ required: true, message: '请输入任务编号', trigger: 'blur' }]
        // settledNeed: [{ required: true, message: '请选择是否结算', trigger: 'blur' }]
      },
      settledNeedProjectList: []
    }
  },
  computed: {
    projectName() {
      return (
        this.settledNeedProjectList.find((item) => item.projectCode === this.ruleForm.projectCode).projectName || ''
      )
    }
  },
  created() {
    this.getSettledNeedProjectPage()
  },
  methods: {
    confirmGenerate() {
      this.$refs.ruleForm.validate(async (valid) => {
        if (valid) {
          try {
            await ApiInspection.inspectionTaskConstructionGenerator({
              maintainPlanId: this.maintainPlanId,
              projectCode: this.ruleForm.projectCode,
              // settledNeed: this.ruleForm.settledNeed,
              projectName: this.projectName
            })
            this.$message.success('生成成功')
            this.$emit('refresh')
            this.close()
          } catch (error) {
            error.errMsg && this.$message.error(error.errMsg)
          }
        }
      })
    },
    close() {
      this.$emit('update:visible', false)
    },
    //1.1 进场请求 - 获取信息化项目分页列表
    async getSettledNeedProjectPage(projectName, pageNo) {
      try {
        pageNo = pageNo || 1
        this.remoteLoading = true
        const res = await ApiOrder.getInformatizationProjectPage({
          pageNo,
          pageSize: 100,
          projectName: projectName || ''
        })
        this.settledNeedProjectList = [...this.settledNeedProjectList, ...(res.result || [])]
        this.remoteLoading = false
        if (this.settledNeedProjectList.length < res.total) {
          this.getSettledNeedProjectPage(projectName, pageNo + 1)
        }
      } catch (err) {
        // err.errMsg && this.$message.error(err.errMsg)
        this.remoteLoading = false
        this.settledNeedProjectList = []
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
