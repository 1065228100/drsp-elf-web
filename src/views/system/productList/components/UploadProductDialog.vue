<!--
 * @Author: JPF
 * @Date: 2024-11-21 09:57:10
 * @LastEditors: JPF 
 * @LastEditTime: 2024-11-21 10:38:22
 * @Description: 
-->
<template>
  <el-dialog
    :close-on-click-modal="false"
    :visible.sync="visible"
    width="550px"
    title="导入产品"
    custom-class="contentSettingDialog"
    append-to-body
    :before-close="handleClose"
  >
    <div>
      <el-form class="upload-multi" label-width="0">
        <div>
          <span class="title1">产品导入模板，</span>
          <span v-if="showdownBtn" class="title2" @click="downloadTemplate">
            下载模板
            <i class="el-icon-download"></i>
          </span>
        </div>
        <el-form-item style="margin-bottom: 0; margin-top: 16px">
          <el-upload
            class="upload"
            action="xxx"
            accept=".xls, .xlsx"
            :on-change="handleChange"
            :on-remove="handleRemove"
            :auto-upload="false"
            :multiple="false"
            :file-list="fileList"
            drag
          >
            <img class="importHead" src="@/assets/imgs/org/orgImport.png" alt="" srcset="" />
            <div class="el-upload__text">
              <div class="tip-line-info">将文件拖到此处，或点击上传</div>
            </div>
          </el-upload>
          <div class="tip-line-size">文件大小：不超过20MB 支持xls、xlsx格式文件</div>
        </el-form-item>
      </el-form>
    </div>
    <span slot="footer" class="dialog-footer">
      <el-button @click="handleClose" size="small">取消</el-button>
      <el-button :loading="loading" @click="tapSubmit" type="primary" size="small">确定</el-button>
    </span>
  </el-dialog>
</template>

<script>
import axios from 'axios'
import downloadFile from '@/utils/downLoadFile'

export default {
  name: 'uploadMulti',
  props: {
    value: Boolean,
    type: { type: String, default: '' },
    fake: { type: Boolean, default: false }, //后期删除
    showdownBtn: { type: Boolean, default: true },
    visible: {
      type: Boolean,
      default: false
    }
  },
  data() {
    return {
      file: null,
      fileList: [],
      loading: false,
      infoLoading: false,
      requestCheck: false,
      isCheck: false,
      isCheckFile: []
    }
  },
  computed: {},
  methods: {
    handleClose() {
      this.$emit('update:visible', false)
    },
    beforeUpload(file) {
      const isXLS = file.raw.type === 'application/vnd.ms-excel'
      const isXLSX = file.raw.type === 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
      const maxSize = 20 * 1024 * 1024 // 20MB
      if (!(isXLS || isXLSX)) return this.$message.error('只允许上传.xls和.xlsx文件')
      if (file.size > maxSize) return this.$message.error('文件大小不能超过20MB')
      return true // 允许上传
    },
    //下载模版
    downloadTemplate() {
      let downloadUrl = `/api/drsp_elf/equipment/import/template/download`
      let downloadName = '产品导入模版.xlsx'
      downloadFile(downloadUrl, downloadName)
    },
    selfSubmit() {
      if (this.fileList.length > 0 || (this.file && this.file.raw)) {
        this.excelParseUrl({
          file: this.file && this.file.raw
        })
          .then((res) => {
            this.loading = false
            this.infoLoading = false
            this.file = null
            this.fileList = []
            this.visible = false
            this.$emit('selfUpload', res)
          })
          .catch((err) => {
            this.loading = false
            this.infoLoading = false
            let str = err.errMsg
            if (str.substring(0, 1) == '[') {
              str = str.slice(1)
            }
            if (str.endsWith(']')) {
              str = str.slice(0, str.length - 1)
            }
            let reg = /[，,]/g
            str = str.replace(reg, ' <br/> ')
            this.$message.error({
              dangerouslyUseHTMLString: true,
              message: str
            })
          })
      } else {
        this.$message.info('请选择需要上传的文件')
      }
    },
    handleRemove(file, fileList) {
      this.fileList = fileList
      this.isCheck = false
      this.requestCheck = false
      this.file = null
    },
    handleChange(file, fileList) {
      if (this.beforeUpload(file)) {
        this.fileList = this.fileList.length >= 1 ? [fileList[fileList.length - 1]] : fileList
        this.file = file
      } else {
        this.fileList = []
        this.file = null
      }
    },
    tapSubmit() {
      if (this.fake) {
        this.loading = true
        setTimeout(() => {
          this.loading = false
          this.$message.success('导入成功')
          this.$emit('success')
        }, 500)
        return
      }
      //点击提交  验证
      if (this.fileList.length > 0 || (this.file && this.file.raw)) {
        this.loading = true
        let formData = new FormData()
        formData.append('file', this.file.raw)
        let downloadUrl = `/drsp_elf/equipment/import`
        console.log(this.$store.state.user)
        axios
          .post(downloadUrl, formData, {
            headers: {
              'Content-Type': 'multipart/form-data',
              Token: this.$store.state.user.token || '',
              'tenant-id': this.$store.state.user.tenantId || 0
            }
          })
          .then((response) => {
            if (response.data.code != 0 && response.data.code != 200) {
              this.loading = false
              if (response.data.msg) {
                this.$message.error(response.data.msg)
              } else {
                this.$message.error('导入失败')
              }
              return
            }
            this.loading = false
            this.infoLoading = false
            this.$message.success('导入成功')
            this.file = null
            this.fileList = []
            this.handleClose()
            this.$emit('success')
          })
          .catch((error) => {
            this.loading = false
            console.error('文件上传失败', error)
            // 处理上传失败的逻辑
          })
      } else {
        this.$message.info('请选择需要上传的文件')
      }
    }
  }
}
</script>

<style scoped lang="scss">
.title1 {
  font-size: 14px;
  color: rgba(37, 48, 68, 0.52);
  line-height: 20px;
}

.title2 {
  font-size: 14px;
  color: #317dff;
  line-height: 20px;
  cursor: pointer;
}

.tip-line {
  line-height: 30px;
}

.uploadImg {
  width: 56px;
  height: 52px;
  margin-top: 20px;
  vertical-align: top;
}

.tip-line-info {
  font-size: 14px;
  font-family: PingFangSC-Bold;
  color: #354052;
  line-height: 20px;
  margin-top: 12px;
}

.check-box {
  margin-left: 100px;

  .tip {
    font-family: PingFangSC-Bold;
    margin-bottom: 10px;
  }
}

/deep/ .el-upload-dragger {
  height: 172px;
  width: 500px;
}

.tip-line-size {
  font-size: 12px;
  color: #919191;
  line-height: 17px;
  padding: 10px 0;
  margin-top: 0;
}
.upload-multi {
}
.importHead {
  width: 123px;
  margin-top: 24px;
}
</style>
