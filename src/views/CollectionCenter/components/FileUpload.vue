<!--
 * @Author: JPF 1065228100@qq.com
 * @Date: 2024-11-14 15:55:37
 * @LastEditors: git config user.name 
 * @LastEditTime: 2024-11-25 09:40:44
 * @Description: 收款单详情-上传文件
-->
<template>
  <el-upload
    ref="upload"
    class="upload-demo"
    :action="'/api' + apiUpload.url"
    :on-remove="handleRemove"
    multiple
    :file-list="currentFileList"
    :on-success="handleCertificateSuccess"
    :on-progress="handleProgress"
    :on-exceed="handleExceed"
    :headers="{ ...signAuth }"
    :show-file-list="false"
  >
    <el-button size="mini" :type="type"> + {{ btnName }} </el-button>
    <span class="ml16 describe"> 支持扩展名：{{ accept }}</span>
  </el-upload>
</template>
<script>
import { foundation } from '@/config/apis'
import { getSignAuth } from '@/script/ajax'
import ApiUser from '@/apis/user'

import dayjs from 'dayjs'
export default {
  props: {
    fileList: {
      default: () => [],
      type: Array
    },
    maxSize: {
      type: Number,
      default: 20
    },
    type: {
      type: String,
      default: 'primary'
    },

    type: {
      type: String,
      default: 'primary'
    },
    btnName: {
      type: String,
      default: '上传文件'
    }
  },
  data() {
    return {
      apiUpload: foundation.uploadFile,
      signAuth: getSignAuth(foundation.uploadFile),
      accept: '.rar, .zip, .doc, .docx, .pdf, .jpg...',
      realName: ''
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
  created() {
    this.getUserInfo()
  },
  methods: {
    // 获取用户信息
    async getUserInfo() {
      try {
        const { realName } = await ApiUser.userInfo()

        this.realName = realName
      } catch (error) {
        error.errMsg && this.$message.error(error.errMsg)
      }
    },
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
      //   this.$message.error(`当前最多可上传${this.limit}个文件`)
    },
    handleRemove(file, fileList) {
      this.currentFileList = [...fileList]
    },
    //上传时，告诉父组件正在上传中
    handleProgress() {
      this.$emit('uploadHandle', true)
    },
    handleCertificateSuccess(res, file, fileList) {
      try {
        console.log(fileList)
        if (fileList.every((item) => item.status === 'success')) {
          const currentFileList = fileList
            .filter((item) => item.response)
            .map((item) => ({
              contentType: item.response.data.contentType || '',
              fileName: item.name,
              size: item.size,
              uid: item.uid,
              url: item.response.data.url || '',
              createTime: item.response.data.createTime,
              creatorName: this.realName || ''
            }))

          this.currentFileList = [...this.currentFileList, ...currentFileList]
          this.$emit('uploadHandle', false)
        }
      } catch (error) {
        this.currentFileList = [...this.currentFileList]
        this.$message.error('上传失败')
        this.$emit('uploadHandle', false)
      }
    },
    // 计算文件大小
    getFileSize(size) {
      // 根据文件大小计算出KB
      const kb = Math.floor(size / 1024)
      // 根据KB计算出MB
      const mb = Math.floor(kb / 1024)
      return mb > 0 ? `${mb}MB` : `${kb}KB`
    }
  }
}
</script>

<style scoped lang="less">
.el-upload__tip {
  font-size: 11px;
  line-height: 20px;
  font-weight: 400;
}

/deep/ .el-upload-list__item {
  width: max-content;
}
.describe {
  font-size: 12px;
  font-weight: 400;
}
</style>
