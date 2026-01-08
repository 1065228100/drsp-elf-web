<template>
  <div>
    <el-upload
      :class="[!isUploadBtnShow ? 'es-common-upload-com-disabled' : '', 'avatar-uploader es-common-upload-com']"
      :ref="eventName || 'upload'"
      :action="action"
      :auto-upload="autoUpload"
      :name="name"
      :show-file-list="showFileList"
      :list-type="listType || 'picture-card'"
      :multiple="multiple"
      :before-upload="
        file => {
          return fileBeforeUpload(file, fileMaxSize, accept)
        }
      "
      :on-remove="fileRemove"
      :on-change="fileChange"
      :on-success="fileSuccess"
      :on-error="fileError"
      :on-exceed="fileExceed"
      :file-list="(showFileList && fileList) || []"
      :limit="limit"
      :accept="accept"
      :data="data"
      :headers="headers ? headers : headers"
    >
      <!-- 上传触发按钮 -->
      <i class="el-icon-plus avatar-uploader-icon"></i>
      <!-- 已上传图片文件预览列表 -->
      <div slot="file" slot-scope="{ file }">
        <!-- {{ JSON.stringify(file) }} -->
        <!-- <slot name="uploadFileSlot" :slotData="file"></slot> -->
        <img class="upload-img el-upload-list__item-thumbnail" :src="file.url" alt="" />
        <span class="el-upload-list__item-actions">
          <span class="el-upload-list__item-preview" @click="handlePictureCardPreview(file)">
            <i class="el-icon-zoom-in"></i>
          </span>
          <!-- <span
            class="el-upload-list__item-delete"
            @click="handleDownload(file)"
          >
            <i class="el-icon-download"></i>
          </span> -->
          <span class="el-upload-list__item-delete" @click="fileRemove(file)">
            <i class="el-icon-delete"></i>
          </span>
        </span>
        <el-progress
          :width="80"
          v-show="file && file.percentage && file.percentage != 100"
          type="circle"
          :percentage="file.percentage ? Math.ceil(file.percentage) : 0"
        ></el-progress>
      </div>
      <!-- 提示 -->
      <div v-if="tipsText" class="el-upload__tip" slot="tip">{{ tipsText }}</div>
    </el-upload>
    <!-- 图片预览 -->
    <el-dialog :visible.sync="dialogVisible" :append-to-body="true" style="z-index: 2010">
      <img width="100%" :src="dialogImageUrl" alt="" />
    </el-dialog>
  </div>
</template>

<script>
import { fileTypeCheck, isEmpty } from '@/utils/util.js'

export default {
  props: {
    eventName: String, // 事件名称
    action: String, // 请求url
    autoUpload: Boolean, // 是否自动上传
    name: String, // 上传文件的key
    headers: Object, // 请求头
    showFileList: Boolean, // 是否展示文件列表
    listType: String, // 文件上传模式
    fileList: Array, // 展示的文件列表
    limit: Number, // 限制文件上传数量
    accept: String, // 限制文件上传格式
    data: Object, // 文件上传附带参数
    fileMaxSize: Number, // 限制文件上传大小
    multiple: Boolean, // 是否支持多选文件
    tipsText: String, // 提示文字
  },
  data() {
    return {
      dialogImageUrl: '', // 预览url地址
      dialogVisible: false, // 预览图片弹窗显隐
    }
  },

  created() {},

  components: {},

  computed: {
    // 上传按钮是否显示
    isUploadBtnShow() {
      // console.log('isUploadBtnShow-this.limit', this.limit, this.fileList?.length)
      // 没有限制上传数量就一直显示
      if (isEmpty(this.limit)) {
        return true
      }
      const num = (this.fileList && this.fileList.length) || 0
      console.log('isUploadBtnShow', (this.fileList && this.fileList.length), this.limit, num < this.limit)

      return num < this.limit
    },
  },

  methods: {
    // 文件移除
    fileRemove(file, fileList) {
      this.$emit(`fileRemove`, file, fileList)
      // 删除展示的文件
      const eventName = this.eventName || 'upload'
      const idx = this.$refs[eventName].uploadFiles.findIndex(item => item.uid == file.uid)
      this.$refs[this.eventName].uploadFiles.splice(idx, 1)
      console.log('fileRemove11')
    },
    // 文件选取
    fileChange(file, fileList) {
      console.log('fileChange11')
      // console.log('eeeeee', file, fileList, eventName)
      this.$emit(`fileChange`, file, fileList)
    },
    // 文件上传成功
    fileSuccess(res, file, fileList) {
      if (res.code == 0) {
        this.$emit(`fileSuccess`, res, file, fileList)
      } else {
        console.log('文件上传失败1111')
        this.$message.error(res.msg || '文件上传失败!')
        this.fileRemove(file, fileList)
      }
      console.log('fileSucces11', res, file, fileList, this.$refs[this.eventName])
    },
    // 文件上传失败
    fileError(err, file, fileList) {
      // console.log('eventName', eventName, this.$refs[eventName])
      // this.$refs[this.eventName].clearFiles() // 清空上传列表
      this.$emit(`fileError`, err, file, fileList)
    },
    // 文件上传前执行, 文件大小(12)单位M, 文件类型('.json,.word')
    fileBeforeUpload(file, fileMaxSize, fileTypes) {
      this.$emit(`fileBeforeUpload`, file, fileMaxSize, fileTypes)
      if (!file) {
        return false
      }
      console.log('fileBeforeUpload')
      // 如果需要文件大小校验
      if (fileMaxSize) {
        const size = Math.floor((file.size / 1024 / 1024) * 100) / 100 // 文件大小校验
        if (size > fileMaxSize) {
          console.log('文件大小不符合')
          this.$message.error(`文件大小不符，请上传${fileMaxSize}M大小内文件！`)

          return false
        }
      }
      if (fileTypes) {
        const fileTypesArr = fileTypes.split(',')
        const isTypeOk = fileTypeCheck(fileTypesArr, file.name) // 文件格式校验
        console.log('fileTypesArr', fileTypesArr, isTypeOk, file.name)
        if (!isTypeOk) {
          this.$message.error(`文件格式不符，请上传${fileTypes}格式的文件！`)

          return false
        }
      }

      return true
    },
    // 文件超出限制
    fileExceed(files, fileList) {
      this.$message.error(`文件数量超出限制，最多上传${this.limit}个文件！`)
      console.log('fileExceed-files', files, fileList)
    },
    // 预览
    handlePictureCardPreview(file) {
      this.dialogImageUrl = file.url
      this.dialogVisible = true
    },
    isEmpty,
  },
}
</script>
<style lang="scss" scoped>
</style>
<style lang="scss">
.es-common-upload-com {
  .avatar-uploader {
    .el-upload--picture-card,
    .avatar-uploader-icon {
      width: 80px;
      height: 80px;
      line-height: 80px;
    }
    .el-upload--picture-card {
      margin-bottom: 8px;
    }
    .el-upload-list__item {
      width: 80px;
      height: 80px;
    }
    .el-upload__tip {
      display: block;
      font-size: 14px;
      font-family: PingFangSC-Regular, PingFang SC;
      font-weight: 400;
      color: rgba(37, 48, 68, 0.54);
      line-height: 22px;
      margin-top: 0px;
    }
    .el-upload-list {
      display: inline;
    }
    .el-upload {
      display: inline-block;
    }
    .upload-img {
      width: 80px;
      height: 80px;
      object-fit: contain;
    }
    .el-upload-list--picture-card .el-progress {
      width: 100%;
    }
  }
  .ev-big-uploadimg-btn {
    .el-upload--picture-card,
    .avatar-uploader-icon {
      width: 104px;
      height: 104px;
      line-height: 104px;
    }
    .el-upload-list__item {
      width: 104px;
      height: 104px;
    }
  }
  .ev-middle-uploadimg-btn {
    .el-upload--picture-card,
    .avatar-uploader-icon {
      width: 80px;
      height: 80px;
      line-height: 80px;
    }
    .el-upload-list__item {
      width: 80px;
      height: 80px;
    }
  }
  .ev-small-uploadimg-btn {
    .el-upload--picture-card,
    .avatar-uploader-icon {
      width: 60px;
      height: 60px;
      line-height: 60px;
    }
    .el-upload-list__item {
      width: 60px;
      height: 60px;
    }
  }
}
.es-common-upload-com-disabled .el-upload--picture-card {
  display: none !important;
}

</style>
