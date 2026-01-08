<template>
  <div>
    <el-dialog
      :title="`${getOperTypeName}工单任务`"
      :visible.sync="dialogVisible"
      width="400px"
      custom-class="contentSettingDialog"
      :close-on-click-modal="false"
    >
      <el-form
        label-width="60px"
        label-position="right"
        size="small"
        :model="input"
        :rules="rules"
        ref="addForm"
      >
        <el-form-item label="名称：" prop="name">
          <el-input
            clearable
            placeholder="请输入名称"
            v-model="input.name"
            v-if="operType!=2"
            maxlength="20"
            show-word-limit
            style="vertical-align: top;width:100%;"
            class="limitWord"
          />
        </el-form-item>
        <el-form-item label="描述：" prop="memo">
          <el-input
            type="textarea"
            rows="3"
            clearable
            placeholder="请输入描述"
            v-model="input.memo"
            v-if="operType!=2"
            maxlength="200"
            show-word-limit
            style="vertical-align: top;width:100%;"
          />
        </el-form-item>
      </el-form>

      <div class="footer" style="text-align: right">
        <el-button size="small" type="primary" @click="handleConfirm">确 定</el-button>
        <el-button size="small" @click="dialogVisible = false">取 消</el-button>
      </div>
    </el-dialog>
  </div>
</template>

<script>
import ApiEngineering from '@/apis/engineering'
const getFormRules = function() {
  return {
    name: [{ required: true, message: '名称不能为空', trigger: 'change' }]
  }
}
export default {
  data() {
    return {
      input: {},
      operType: 0,
      rules: getFormRules.apply(this),
      dialogVisible: false
    }
  },
  computed: {
    getOperTypeName() {
      let mapList = ['创建', '编辑', '查看']
      return mapList[this.operType]
    }
  },
  watch: {},
  methods: {
    initData(operType, initVal) {
      this.operType = operType
      this.input = initVal
      this.dialogVisible = true
      setTimeout(() => {
        this.$refs.addForm.clearValidate()
      })
    },
    handleConfirm() {
      if (this.operType == 0) {
        ApiEngineering.engineeringTaskTypeCreate({ ...this.input })
          .then(() => {
            this.$message.success('已创建')
            this.dialogVisible = false
            this.$emit('onSuccessQuery')
          })
          .catch((err) => {
            this.$log.error(err)
            err.errMsg && this.$message.error(err.errMsg)
          })
      } else {
        ApiEngineering.engineeringTaskTypeModify({ ...this.input })
          .then(() => {
            this.dialogVisible = false
            this.$message.success('已修改')
            this.$emit('onSuccessQuery')
          })
          .catch((err) => {
            this.pageLoading = false
            err.errMsg && this.$message.error(err.errMsg)
          })
      }
    }
  }
}
</script>
<style lang="scss" scoped>
.adviseWord {
  padding-right: 0;
  font-size: 14px;
  font-family: PingFangSC-Regular, PingFang SC;
  font-weight: 400;
  color: #999;
  line-height: 24px;
  margin-top: 5px;
}
</style>
