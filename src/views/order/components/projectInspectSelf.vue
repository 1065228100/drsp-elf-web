<template>
  <div class="project-inspect-self-component" v-cLoading="loading">
    <!--    工程单自检验收  -->
    <el-form size="small" label-width="120px" :rules="formRules" :model="listForm" ref="inspectSelfRef">
      <el-form-item label="初审意见" :rules="[{ required: true }]">
        <el-radio-group v-model="listForm.result" porp="result">
          <el-radio :label="true">同意验收</el-radio>
          <el-radio :label="false">退回整改</el-radio>
        </el-radio-group>
      </el-form-item>

      <el-form-item label="抽查图片" prop="files" :style="{ display: listForm.result ? 'block' : 'none' }">
        <process-upload class="process-upload" :process-list="processList" @onSubmitAttach="onSubmitAttach" />
      </el-form-item>

      <el-form-item>
        <el-button type="primary" @click="tapSure">确定</el-button>
        <el-button @click="$emit('cancel')">取消</el-button>
      </el-form-item>
    </el-form>
  </div>
</template>

<script>
import ProcessUpload from '@/components/processUpload/index'
import ApiProcess from '@/apis/process'
import ApiProject from '@/apis/project'
import { ProcessProjectNodes } from '@/config/enums'

const formRules = function() {
  return {
    result: [{ required: true, message: '请选择审核意见' }],
    files: [
      {
        required: true,
        validator: (rules, value, callback) => {
          //如果为false 表示不用管
          if (!this.listForm.result || this.finishAttachList) {
            return callback()
          }
          return callback(new Error('上传抽查图片'))
        }
      }
    ]
  }
}

export default {
  name: 'projectInspectSelf',
  components: { ProcessUpload },
  data() {
    //初审
    return {
      formRules: formRules.call(this),
      processList: [],
      attachList: [], //用于储存上传文件
      finishAttachList: false, //用于判断 是否上传完毕
      loading: false,
      listForm: {
        result: true
      }
    }
  },
  props: {
    orderNo: String
  },
  mounted() {
    this.queryListGroup()
  },
  methods: {
    onSubmitAttach(attach) {
      if (attach && attach.attachList) {
        this.attachList = attach.attachList
      }
      this.finishAttachList = !!attach.finish
    },
    tapSure() {
      //点击确认
      this.$log('确定')
      this.$refs['inspectSelfRef'].validate((valid) => {
        if (valid) {
          //检验通过
          let params = { orderNo: this.orderNo, result: this.listForm.result }
          if (params.result) {
            params.attachList = this.attachList
          }
          this.loading = true
          ApiProject.auditFirst(params)
            .then(() => {
              this.loading = false
              this.$message.success('提交成功')
              this.$emit('success')
            })
            .catch((err) => {
              this.loading = false
              err.errMsg && this.$message.error(err.errMsg)
            })
        }
      })
    },
    queryListGroup() {
      this.loading = true
      ApiProcess.listGroup({ group: ProcessProjectNodes.PROJECT_VALIDATE.key })
        .then((res) => {
          this.loading = false
          this.processList = res[ProcessProjectNodes.PROJECT_VALIDATE.paramsKey] || []
        })
        .catch((err) => {
          this.loading = false
          err.errMsg && this.$message.error(err.errMsg)
        })
    }
  }
}
</script>

<style scoped></style>
