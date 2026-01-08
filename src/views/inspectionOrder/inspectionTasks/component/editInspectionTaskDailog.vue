<template>
  <el-dialog
    title="任务信息"
    :visible.sync="show"
    width="800px"
    custom-class="contentSettingDialog"
    :close-on-click-modal="false"
    :before-close="() => beforeClose()"
  >
    <CreateFormTask ref="createForm" @onSuccess="onSuccess" @onError="loading = false" />
    <span slot="footer" class="dialog-footer">
      <el-button :loading="loading" @click="beforeClose()" size="small">取消</el-button>
      <el-button :loading="loading" type="primary" @click="tapSubmit()" size="small">确定</el-button>
    </span>
  </el-dialog>
</template>

<script>
import CreateFormTask from '@/views/inspectionOrder/inspectionTasks/component/createFormTask.vue'
export default {
  name: 'editaddInspectionProject',
  components: { CreateFormTask },
  data() {
    return {
      show: false,
      loading: false
    }
  },
  created() {},
  mounted() {},
  methods: {
    init(info) {
      this.show = true
      setTimeout(() => {
        this.$refs.createForm.initParams(info)
      }, 0)
    },
    //编辑确定
    tapSubmit() {
      this.loading = true
      this.$refs.createForm.create()
    },
    //编辑取消
    beforeClose() {
      this.$refs.createForm.onCancel()
      this.show = false
    },
    //成功回调
    onSuccess() {
      this.loading = false
      this.show = false
      this.$emit('onSuccess')
    }
  }
}
</script>
<style lang="scss" scoped></style>
