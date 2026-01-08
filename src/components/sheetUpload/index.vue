<template>
  <div class="sheet-upload-component">
    <el-upload
      action="localhost"
      class="upload-demo"
      list-type="text"
      drag
      :limit="1"
      :auto-upload="false"
      :on-change="changeFile"
      :on-remove="removeFile"
      accept=".xls, .xlsx"
    >
      <i class="el-icon-upload"></i>
      <div class="el-upload__text">将文.xsl/.xsls件拖到此处，或<em>点击上传</em></div>
    </el-upload>
  </div>
</template>

<script>
export default {
  name: 'sheetUpload',
  methods: {
    removeFile() {
      this.$emit('changeFile', '')
    },
    changeFile(file, fileList) {
      this.$log('changeFile', file, fileList)
      if (fileList && fileList.length) {
        this.$emit('changeFile', fileList[0].raw)
      }
    }
  }
}
</script>

<style lang="scss">
.sheet-upload-component {
  .el-upload-list li {
    font-size: 20px;
    .el-icon-close-tip {
      font-size: 16px;
    }
    .el-icon-close {
      font-size: 20px;
      height: 24px;
      width: 24px;
      &:before {
        transform: scale(0.8);
      }
    }
  }
}
</style>
