<template>
  <div class="img-upload-component" :class="{ 'hidden-upload-icon': fileList.length >= limit }">
    <el-upload
      v-loading="isOnRequest"
      ref="uploadFile"
      :action="'/api' + apiUpload.url"
      :file-list.sync="currentFileList"
      :headers="{ ...signAuth }"
      list-type="picture-card"
      :on-preview="handlePictureCardPreview"
      :on-remove="handleRemove"
      :on-success="handleCertificateSuccess"
      :before-upload="beforeAvatarUpload"
      :limit="limit"
      :http-request="uploadRequest"
      multiple
      :on-exceed="handleExceed"
      :accept="accept"
    >
      <img class="upicon" src="../../assets/imgs/up_icon.png" alt />
      <span class="uptitle">点击上传图片</span>
      <!-- <i class="el-icon-plus" /> -->
    </el-upload>
    <el-dialog
      :visible.sync="dialogVisible"
      custom-class="contentSettingDialog"
      :close-on-click-modal="false"
      append-to-body
      title="图片信息"
    >
      <img width="100%" :src="dialogImageUrl" alt />
    </el-dialog>
  </div>
</template>

<script>
import axios from 'axios'
import { foundation } from '../../config/apis'
import { getSignAuth } from '../../script/ajax'
import Tool from './../../utils/tool'
import Utils from './../../utils'
import { successResCode } from '../../config/config'
export default {
  name: 'imgUpload',
  data() {
    return {
      apiUpload: foundation.uploadFile,
      signAuth: getSignAuth(foundation.uploadFile),
      dialogImageUrl: '',
      dialogVisible: false,
      upLoadUrl: Tool.getUploadUrl(),
      requestList: [],
      isOnRequest: false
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
      default: '.jpeg, .jpg, .png, .JPG, .PNG'
    },
    fileSizeLimit: {
      type: Number,
      default: 3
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
  },
  methods: {
    beforeAvatarUpload(file) {
      // debugger
      //判断  file.name 当成 url 判断类型
      const suffix = this.accept || '.jpeg, .jpg, .png, .JPG, .PNG'
      if (this.fileSizeLimit) {
        const isLt3M = file.size / 1024 / 1024 < this.fileSizeLimit
        if (!isLt3M) {
          this.$message.error('上传的文件大小不能超过 ' + this.fileSizeLimit + 'MB!')
          return false
        }
      }
      let exam = Utils.fileExamType(file.name, suffix)
      if (!exam) {
        this.$message.error('格式有误，支持文件格式为: ' + suffix)
      }
      return exam
    },
    handleRemove(file, fileList, index) {
      this.$log(file, fileList, index)
      this.currentFileList = [...fileList]
    },
    handleCertificateSuccess(res) {
      if (res && res.code === successResCode) {
        this.currentFileList = [...this.currentFileList, { name: res.data.fileName, url: res.data.uri }]
      }
    },
    handlePictureCardPreview(file) {
      this.dialogImageUrl = file.url
      this.dialogVisible = true
    },
    uploadRequest(options) {
      if (!this.isOnRequest) {
        this.isOnRequest = true
        setTimeout(() => {
          this.uploadImgs()
        }, 100)
      }
      this.requestList.push(options)
      this.clearAllLocalFile()
    },
    async uploadImgs() {
      for (let i = 0; i < this.requestList.length; i++) {
        await this.uploadFunction(this.requestList[i])
      }
      this.requestList = []
      this.isOnRequest = false
    },
    async uploadFunction(options) {
      try {
        const formData = new FormData()
        formData.append('file', options.file)
        let response = await axios.post(this.apiUpload.url, formData, {
          headers: { ...this.signAuth }
        })
        this.handleCertificateSuccess(response.data)
      } catch (error) {
        this.$message.error('上传文件出错！')
      }
    },
    clearAllDataByUid(options) {
      let uid = options.file.uid
      this.clearShowList(uid)
      this.clearFileList(uid)
    },
    clearFileList(uid) {
      let fileListIdx = this.currentFileList.findIndex((item) => item.uid === uid)
      this.currentFileList.splice(fileListIdx, 1)
    },
    //清空显示列表
    clearShowList(uid) {
      let idx = this.$refs['uploadFile'].uploadFiles.findIndex((item) => item.uid === uid)
      this.$refs.uploadFile.uploadFiles.splice(idx, 1)
    },
    clearAllLocalFile() {
      this.$refs.uploadFile.uploadFiles = this.$refs.uploadFile.uploadFiles.filter((x) => {
        return typeof x.url === 'string' && !x.url.startsWith('blob:')
      })
    },
    handleExceed() {
      this.$message.error(`最多只能上传 ${this.limit} 个文件！`)
    }
  }
}
</script>

<style lang="scss">
.img-upload-component {
  &.hidden-upload-icon .el-upload.el-upload--picture-card {
    display: none;
  }

  .el-upload-list__item {
    transition: none !important;
    -webkit-transition: nonne !important;
  }

  .el-upload-list__item-name {
    transition: none !important;
    -webkit-transition: nonne !important;
  }

  .upicon {
    width: 50px;
    height: 50px;
  }

  .uptitle {
    display: block;
    font-size: 14px;
    font-weight: 400;
    color: #919399;
    line-height: 20px;
    margin-top: -70px;
  }
}
</style>

<style scoped lang="scss"></style>
