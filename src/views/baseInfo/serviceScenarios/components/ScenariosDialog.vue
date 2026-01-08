<!-- 服务场景弹窗 -->
<template>
  <el-dialog
    :title="title"
    custom-class="contentSettingDialog"
    :visible.sync="dialogVisible"
    width="700px"
    :before-close="handleClose"
  >
    <el-form :model="formObj" :rules="rules" ref="form">
      <el-form-item label="服务场景名称：" :label-width="formLabelWidth" prop="name">
        <el-input v-model="formObj.name" placeholder="请输入服务场景名称" maxlength="6" show-word-limit></el-input>
      </el-form-item>

      <el-form-item label="备注：" :label-width="formLabelWidth" prop="memo">
        <el-input type="textarea" placeholder="请输入内容" v-model="formObj.memo" maxlength="120" show-word-limit>
        </el-input>
      </el-form-item>
    </el-form>
    <div slot="footer" class="dialog-footer">
      <el-button size="small" @click="reasonCancel">取消</el-button>
      <el-button size="small" :loading="reasonLoading" type="primary" @click="reasonConfirm">确定</el-button>
    </div>
  </el-dialog>
</template>

<script>
import ApiBaseInfo from '@/apis/baseInfo'
export default {
  name: 'ScenariosDialog',
  components: {},
  props: {
    dialogVisible: false,
    reasonLoading: false,
    formObj: {
      type: Object,
      default: () => {
        return {}
      }
    }
  },
  data() {
    return {
      formLabelWidth: '150px',
      rules: {
        name: [
          { required: true, message: '服务场景名称不能为空', trigger: 'blur' },
          { min: 2, message: '服务场景名称长度限制2~6个字符', trigger: 'blur' }
        ]
      }
    }
  },
  computed: {
    title() {
      return this.formObj.id ? '编辑服务场景' : '新增服务场景'
    }
  },
  watch: {},
  created() {},
  methods: {
    handleClose() {
      this.$emit('close')
    },
    reasonCancel() {
      console.log(this.formObj)
      this.$emit('close')
    },
    reasonConfirm() {
      this.$refs.form.validate(async (valid) => {
        if (!valid) return

        try {
          if (this.formObj.id) {
            console.log(1)
            await ApiBaseInfo.serviceSceneUpdateAPI(this.formObj)
            this.$message.success('编辑成功')
          } else {
            await ApiBaseInfo.serviceSceneCreateAPI(this.formObj)
            this.$message.success('添加成功')
          }
          this.$emit('close')
        } catch (error) {
          error.errMsg && this.$message.error(error.errMsg)
        }
      })
    }
  }
}
</script>

<style scoped></style>
