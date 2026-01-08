<template>
  <div class="file-upload-component">
    <el-upload
      :action="'/api' + apiUpload.url"
      :file-list="currentFileList"
      :headers="{
        ...signAuth
      }"
      drag
      list-type="text"
      :on-remove="handleRemove"
      :on-success="handleCertificateSuccess"
      :on-error="fileUploadError"
      :limit="limit"
      :accept="accept"
      :before-upload="beforeAvatarUpload"
    >
      <i class="el-icon-upload"></i>
      <div class="el-upload__text" v-if="fileList.length < limit">
        将{{ accept || '.doc .docx .pdf .jpg... ' }}文件拖到此处，或<em>点击上传</em>
      </div>
      <div class="el-upload__text" v-else>已达到文件最大限制数</div>
    </el-upload>
  </div>
</template>

<script>
import { foundation } from '../../config/apis'
import { getSignAuth } from '../../script/ajax'
import Tool from './../../utils/tool'
import Utils from './../../utils'
import { successResCode } from '../../config/config'

export default {
  name: 'fileUpload',
  data() {
    return {
      apiUpload: foundation.uploadFile,
      signAuth: getSignAuth(foundation.uploadFile),
      dialogVisible: false,
      upLoadUrl: Tool.getUploadUrl()
    }
  },
  props: {
    fileList: {
      default: () => [],
      type: Array
    },
    limit: {
      type: Number,
      default: 9
    },
    accept: {
      type: String,
      default: ''
    }
  },
  computed: {
    currentFileList: {
      set(val) {
        console.log(val)
        this.$emit('update:fileList', val)
      },
      get() {
        return this.fileList
      }
    }
  },
  methods: {
    beforeAvatarUpload(file) {
      // debugger
      //判断  file.name 当成 url 判断类型
      const suffix = this.accept || ''
      let exam = Utils.fileExamType(file.fileName, suffix)
      if (!exam) {
        this.$message.error('格式有误，支持文件格式为: ' + suffix)
      }
      return exam
    },
    handleRemove(file, fileList) {
      this.currentFileList = [...fileList]
    },
    handleCertificateSuccess(res) {
      if (res && res.code === successResCode) {
        this.currentFileList = [
          ...this.currentFileList,
          {
            name: res.data.fileName,
            fileName: res.data.fileName,
            url: res.data.url,
            size: res.data.size,
            contentType: res.data.contentType
          }
        ]
      } else {
        this.currentFileList = [...this.currentFileList]
      }
    },
    fileUploadError(res) {
      this.$log('上传失败', res)
      this.$message.error('上传失败')
    }
  }
}
</script>

<style lang="scss" scoped>
.img-upload-component {
  &.hidden-upload-icon .el-upload.el-upload--picture-card {
    display: none;
  }
}

/deep/ {
  .el-upload-list__item-name {
    font-size: 14px;
  }

  .el-upload-list__item.is-success .el-upload-list__item-status-label {
    line-height: 26px;
  }

  .el-upload-list__item {
    margin-top: 0;
  }
}
</style>

<style lang="scss">
.file-upload-component {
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
