<template>
  <el-dialog
    title="验收"
    :visible.sync="dialogVisible"
    custom-class="contentSettingDialog"
    :close-on-click-modal="false"
    :before-close="cancel"
    append-to-body
    width="600px"
  >
    <el-form :rules="rules" ref="form" :model="form" label-width="100px">
      <el-form-item class="rate-form-item" label="响应速度：" prop="speed">
        <el-rate class="custom-rate" v-model="form.speed" :max="5" :disabled="false" text-color="#ff9900"></el-rate>
      </el-form-item>
      <el-form-item class="rate-form-item" label="服务态度：" prop="attitude">
        <el-rate class="custom-rate" v-model="form.attitude" :max="5" :disabled="false" text-color="#ff9900"></el-rate>
      </el-form-item>
      <el-form-item class="rate-form-item" label="服务质量：" prop="quality">
        <el-rate class="custom-rate" v-model="form.quality" :max="5" :disabled="false" text-color="#ff9900"></el-rate>
      </el-form-item>
      <el-form-item prop="memo" label="验收说明：">
        <el-input
          :autosize="{ minRows: 4, maxRows: 6 }"
          type="textarea"
          placeholder="请填写说明"
          v-model="form.sign"
          maxlength="120"
          show-word-limit
        />
      </el-form-item>
      <!-- 验收图片 -->
      <el-form-item label="验收图片：">
        <span>最多九张</span>
      </el-form-item>
      <el-form-item prop="commentFileUrls">
        <img-upload :file-list.sync="form.commentFileUrls" :limit="9" accept=".jpg, .png" :fileSizeLimit="3" />
      </el-form-item>
      <el-form-item label="电子签名：" prop="sign">
        <signature ref="signature" />
      </el-form-item>
    </el-form>

    <span slot="footer" class="dialog-footer">
      <el-button @click="cancel">取 消</el-button>
      <el-button type="primary" @click="tapSubmit">确 定</el-button>
    </span>
  </el-dialog>
</template>

<script>
import ApiOrder from '@/apis/order'
import signature from './SignaturePad.vue'
import axios from 'axios'
import ImgUpload from '@/components/imgUpload/mutiple'
export default {
  name: 'RateDialog',
  components: { ImgUpload, signature },
  props: {
    dialogVisible: {
      type: Boolean,
      default: false
    },
    orderNo: {
      type: String
    }
  },
  data() {
    return {
      rules: {
        speed: [{ required: true, message: '请输入评分', trigger: 'blur' }],
        attitude: [{ required: true, message: '请输入评分', trigger: 'blur' }],
        quality: [{ required: true, message: '请输入评分', trigger: 'blur' }],
        commentFileUrls: [{ required: false }],
        memo: [{ required: false, message: '请输入具体说明', trigger: 'blur' }]
      },
      form: {
        memo: '',
        speed: 5,
        attitude: 5,
        quality: 5,
        commentFileUrls: []
      },
      signatureImage: '' // 用于保存签名图像的 Base64 数据
    }
  },
  computed: {},
  watch: {},
  created() {},
  methods: {
    tapSubmit() {
      this.$refs.form.validate(async (valid) => {
        if (valid) {
          const res = this.$refs.signature.handleSaveImg()
          if (res) {
            const file = this.dataURLtoFile(res, '签名.png')
            if (!file) return
            const { url } = await this.uploadFunction(file)
            this.form.signUrl = url
            this.form.orderNo = this.orderNo
            let commentFileUrls = []
            this.form.commentFileUrls.forEach((element) => {
              commentFileUrls.push(element.url)
            })
            const params = {
              ...this.form
            }
            params.commentFileUrls = commentFileUrls

            try {
              await ApiOrder.orderCommentRateAPI(params)
              this.$message.success('验收成功')
              this.$emit('success')
              this.cancel()
            } catch (error) {
              error.errMsg && this.$message.error(error.errMsg)
            }
          }

          return
        }
      })
    },
    cancel() {
      this.$emit('update:dialogVisible')
      // this.$emit('updateRateVisible', false)
    },
    async uploadFunction(file) {
      try {
        const formData = new FormData()
        formData.append('file', file)
        let response = await axios.post('/drsp_operation/file/upload', formData, {
          headers: { token: this.$store.getters.token }
        })
        return response.data.data
      } catch (error) {
        console.log(error)
        // ElMessage.error('上传文件出错！')
      }
    },
    dataURLtoFile(dataurl, filename) {
      const arr = dataurl.split(',')
      if (!arr.length) return
      const mime = arr[0].match(/:(.*?);/)
      if (mime) {
        const bstr = atob(arr[1])
        let n = bstr.length
        const u8arr = new Uint8Array(n)
        while (n--) {
          u8arr[n] = bstr.charCodeAt(n)
        }
        return new File([u8arr], filename, { type: mime[1] })
      }
    }
  }
}
</script>

<style scoped>
.rate-form-item {
  display: flex;
  align-items: center; /* 垂直居中对齐 */
}
.custom-rate {
  margin-left: -100px;
}
/deep/ .el-rate__icon {
  font-size: 22px;
}
/deep/.el-form-item {
  margin-bottom: 10px;
}
</style>
