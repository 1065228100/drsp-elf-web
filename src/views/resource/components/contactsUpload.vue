<template>
  <div class="contacts-upload-component">
    <el-upload
      action="localhost:8780/upload"
      :on-success="onSuccess"
      :file-list="fileList"
      :auto-upload="false"
      :on-preview="handlePreview"
      :limit="1"
      :multiple="false"
      accept="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet, application/vnd.ms-excel"
      list-type="excel"
    >
      <el-button size="small" type="primary">点击上传</el-button>
      <el-button type="default" size="small" @click="tapCancel">取消</el-button>
    </el-upload>
  </div>
</template>

<script>
export default {
  name: 'contactsUpload',
  data() {
    return {
      fileList: []
    }
  },
  methods: {
    tapCancel() {
      this.$emit('cancel')
    },
    handlePreview() {
      this.$log('文件前上传')
    },
    onSuccess(res) {
      this.$log('成功:', res)
    }
  }
}
</script>

<style scoped></style>
