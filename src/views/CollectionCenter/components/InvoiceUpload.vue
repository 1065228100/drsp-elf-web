<!--
 * @Author: JPF 1065228100@qq.com
 * @Date: 2024-11-14 15:55:37
 * @LastEditors: JPF 
 * @LastEditTime: 2024-11-25 09:43:25
 * @Description: 发票上传
-->
<template>
  <el-upload
    ref="upload"
    class="upload-demo"
    :action="'/api' + apiUpload.url"
    :on-remove="handleRemove"
    :file-list="currentFileList"
    :on-success="handleCertificateSuccess"
    :on-progress="handleProgress"
    :on-exceed="handleExceed"
    :headers="{ ...signAuth }"
    :show-file-list="false"
    accept=".pdf"
  >
    <el-button size="mini"> + 上传发票 </el-button>
  </el-upload>
</template>
<script>
import { foundation } from '@/config/apis'
import { getSignAuth } from '@/script/ajax'
import ApiUser from '@/apis/user'
import { settlementReceiptInvoicesUpload } from '@/apis/settlementCenter'
export default {
  name: 'InvoiceUpload',
  props: {
    fileList: {
      default: () => [],
      type: Array
    },
    maxSize: {
      type: Number,
      default: 20
    },
    receiptId: {
      type: String,
      default: ''
    }
  },
  data() {
    return {
      apiUpload: foundation.InvoiceUpload,
      signAuth: getSignAuth(foundation.InvoiceUpload),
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
    async handleCertificateSuccess(res, file, fileList) {
      try {
        await settlementReceiptInvoicesUpload({
          amount: res.data.invoiceAmount || '', // 总金额
          // contentType: res.data.contentType || '', // 文件类型
          fileName: file.name, // 文件名
          //   size: item.size, // 文件大小
          url: res.data.fileUrl || '', // 文件地址
          uid: file.uid, // 文件id
          invoiceDate: this.parseChineseDateToTimestamp(res.data.invoiceDate) || '', // 发票日期
          invoiceHeader: res.data.payerName || '', // 发票抬头
          invoiceNumber: res.data.invoiceNo || '', // 发票号码
          taxRate: res.data.taxRate || '', // 税率
          receiptId: this.receiptId // 账单id
        })
        this.$message.success('上传成功')
        this.$emit('uploadHandle', false)
        this.$emit('success')
      } catch (error) {
        this.currentFileList = [...this.currentFileList]
        this.$message.error(res.msg || '上传失败')
        this.$emit('uploadHandle', false)
      }
    },
    // 将中文日期转换为时间戳
    parseChineseDateToTimestamp(dateString) {
      // 将日期字符串中的 "年", "月", "日" 替换为标准的日期分隔符
      const formattedDate = dateString.replace(/年|月/g, '-').replace('日', '')

      // 将格式化后的日期字符串转换为 Date 对象
      const date = new Date(formattedDate)

      // 返回时间戳
      return date.getTime()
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
