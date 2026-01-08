<template>
  <el-dialog title="项目信息" :visible.sync="show" width="800px" custom-class="contentSettingDialog"
    :close-on-click-modal="false" :before-close="() => beforeClose()">
    <CreateForm ref="createForm" @uploadHandle="uploadHandle" @onSuccess="onSuccess" @onError="loading = false" />
    <span slot="footer" class="dialog-footer">
      <el-button :loading="loading" @click="beforeClose()" size="small">取消</el-button>
      <el-button :loading="loading||isUpload" type="primary" @click="tapSubmit()" size="small">确定</el-button>
    </span>
  </el-dialog>
</template>

<script>
import CreateForm from "@/views/inspectionOrder/inspectionProjects/component/createForm.vue"
export default {
  name: 'editaddInspectionProject',
  components: { CreateForm },
  data() {
    return {
      show: false,
      loading: false,
      isUpload:false,
    }
  },
  created() {

  },
  mounted() {

  },
  methods: {
    init(info) {
      this.show = true
      setTimeout(() => {
        this.$refs.createForm.initParams(info)
      }, 0);
    },
    uploadHandle(isUpload){
      this.isUpload = isUpload
    },
    //编辑确定
    tapSubmit() {
      console.log('123');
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
    },

  },
}
</script>
<style lang='scss' scoped></style>