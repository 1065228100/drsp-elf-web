<!--
 * @Descripttion:
 * @Author: hehua
 * @Date: 2024-06-22 14:44:28
 * @LastEditors: hehua
 * @LastEditTime: 2024-07-19 10:19:28
-->
<template>
  <el-upload
    ref="upload"
    class="upload-demo"
    :action="'/api' + apiUpload.url"
    :on-remove="handleRemove"
    multiple
    :limit="limit"
    :file-list="currentFileList"
    :on-success="handleCertificateSuccess"
    :on-progress="handleProgress"
    :on-exceed="handleExceed"
    :headers="{ ...signAuth }"
    :accept="accept"
    :disabled="disabled"
    :on-preview="handlePreview"
  >
    <el-button :icon="icon" :disabled="currentFileList.length >= limit || disabled" size="small" :type="type">
      上传文件
    </el-button>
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
    type: {
      type: String,
      default: 'primary'
    },
    icon: {
      type: String,
      default: ''
    },
    type: {
      type: String,
      default: 'primary'
    },
    icon: {
      type: String,
      default: ''
    },
    disabled: {
      type: Boolean,
      default: false
    },
    accept: {
      default: '.rar, .zip, .doc, .docx, .pdf'
    }
  },
  data() {
    return {
      apiUpload: foundation.uploadFile,
      signAuth: getSignAuth(foundation.uploadFile)
      // accept: '.rar, .zip, .doc, .docx, .pdf'
    }
  },
  computed: {
    currentFileList: {
      set(val) {
        this.$emit('update:fileList', val)
      },
      get() {
        return this.fileList
      }
    }
    // disabled() {
    //   return this.fileList.length >= this.limit
    // }
  },
  methods: {
    // 提前拦截
    beforeAvatarUpload(file) {
      const isLt = file.size / 1024 / 1024 < this.maxSize
      if (!isLt) {
        this.$message.error(`上传文件大小不能超过 ${this.maxSize}MB!`)
        return false
      }
      console.log('123')
      return true
    },
    handleExceed(files, fileList) {
      this.$message.error(`当前最多可上传${this.limit}个文件`)
    },
    handleRemove(file, fileList) {
      this.currentFileList = [...fileList]
    },
    //上传时，告诉父组件正在上传中
    handleProgress() {
      this.$emit('uploadHandle', true)
    },
    handleCertificateSuccess(res, file, fileList) {
      if (fileList.every((item) => item.status == 'success')) {
        console.log('456', fileList)
        const currentFileList = []
        fileList.map((item) => {
          if (item.response) {
            currentFileList.push({
              contentType: item.response.data.contentType,
              fileName: item.name,
              size: item.size,
              uid: item.uid,
              name: item.name,
              url: item.response.data.url
            })
          }
        })
        this.$emit('uploadHandle', false)
        this.currentFileList = [...this.currentFileList, ...currentFileList]
      }
    },
    // 下载文件
    handlePreview(file) {
      window.open(file.url, '_blank')
    }
  }
}
</script>

<style lang="scss" scoped>
.el-upload__tip {
  font-size: 11px;
  line-height: 20px;
  font-weight: 400;
}

/deep/ .el-upload-list__item {
  width: max-content;
}
</style>
