<template>
  <el-upload class="upload-demo" :action="'/api' + apiUpload.url" :on-remove="handleRemove" multiple :limit="limit"
    :file-list="currentFileList" :before-upload="beforeAvatarUpload" :on-success="handleCertificateSuccess"
    :headers="{ ...signAuth }">
    <el-button :disabled="currentFileList.length >= limit" size="small" type="primary">上传文件</el-button>
    <div slot="tip" class="el-upload__tip">
      支持上传的文件类型包括{{ accept }}，最多可上传{{ limit }}个，单个文件大小不超过{{ maxSize }}MB。
    </div>
  </el-upload>
</template>
<script>
import { foundation } from '@/config/apis'
import { getSignAuth } from '@/script/ajax'
import Utils from '@/utils'

export default {
  props: {
    fileList: {
      default: () => [],
      type: Array
    },
    limit: {
      type: Number,
      default: 6
    },
    maxSize: {
      type: Number,
      default: 20
    },
  },
  data() {
    return {
      apiUpload: foundation.uploadFile,
      signAuth: getSignAuth(foundation.uploadFile),
      accept: '.rar, .zip, .doc, .docx, .pdf'
    };
  },
  computed: {
    currentFileList: {
      set(val) {
        this.$emit('update:fileList', val)
      },
      get() {
        return this.fileList
      }
    },
    disabled() {
      return this.fileList.length >= this.limit
    },
  },
  methods: {
    // 提前拦截
    beforeAvatarUpload(file) {
      const suffix = this.accept || ''
      const exam = Utils.fileExamType(file.name, suffix)
      const isLt = file.size / 1024 / 1024 < this.maxSize
      if (!exam) {
        this.$message.error(`格式有误，支持文件格式为: ${suffix}`)
      }
      if (!isLt) {
        this.$message.error(`上传文件大小不能超过 ${this.maxSize}MB!`);
      }
      return exam && isLt
    },
    handleRemove(file, fileList) {
      this.currentFileList = [...fileList]
    },
    handleCertificateSuccess(res, file, fileList) {
      if (fileList.every(item => item.status == 'success')) {
        fileList.map(item => {
          console.log('item', item);
          if (item.response) {
            this.currentFileList.push({
              contentType: item.response.data.contentType,
              fileName: item.name,
              size: item.size,
              uid: item.uid,
              name: item.name,
              url: item.response.data.url
            })
          }
        })
      }

    },
  }
}
</script>

<style lang="scss" scope>
.el-upload__tip {
  font-size: 11px;
  line-height: 20px;
  font-weight: 400;
}
</style>

