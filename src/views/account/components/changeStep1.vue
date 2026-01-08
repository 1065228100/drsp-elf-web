<template>
  <div class="change-step1-component">
    <el-form :model="formInfo" :rules="rules" label-width="100px" ref="ruleForm">
      <el-form-item label="手机账号:" prop="phone">
        <el-input v-model="formInfo.phone" placeholder="请输入手机账号" />
      </el-form-item>
      <el-form-item label="验证码:" prop="code">
        <div class="flex-container verify-box">
          <el-input v-model="formInfo.code" placeholder="请输入手机验证码" @keyup.enter.native="sureAccount" />
          <el-button @click="getVerify" :disabled="accountVerify.active" :loading="sendBtnLoading">
            {{ accountVerify.active ? accountVerify.waitTime + 's后重新获取' : '获取验证码' }}
          </el-button>
        </div>
      </el-form-item>
      <el-form-item class="flex-container">
        <el-button @click="cancelProcess">取消</el-button>
        <el-button type="primary" @click="sureAccount">确认</el-button>
      </el-form-item>
    </el-form>
  </div>
</template>

<script>
import ApiUser from '@/apis/user'
import ApiFoundation from '@/apis/foundation'
import { timeCountDown, initTimeCount } from '@/utils/verify'
import { phoneValidator, verifyCodeValidator } from '@/utils/validators'

const rules = {
  phone: [{ required: true, validator: phoneValidator }],
  code: [{ required: true, validator: verifyCodeValidator}]
}
export default {
  name: 'changeStep1',
  data() {
    return {
      rules,
      formInfo: {
        phone: '',
        code: ''
      },
      sendBtnLoading: false,
      tmpVerify: initTimeCount()
    }
  },
  props: {
    loading: Boolean
  },
  computed: {
    accountVerify() {
      if (this.tmpVerify.active) {
        return timeCountDown(this.tmpVerify)
      }
      return this.tmpVerify
    },
    pageLoading: {
      get() {
        return this.loading
      },
      set(val) {
        this.$emit('update:loading', val)
      }
    }
  },
  methods: {
    verifyInput(isAll = false) {
      let formValid
      if (isAll) {
        this.$refs['ruleForm'].validate((valid) => {
          //提交的代码
          formValid = valid
        })
      } else {
        //这个
        this.$refs['ruleForm'].validateField('phone', (valid) => {
          formValid = !valid
        })
      }
      return formValid
    },
    cancelProcess() {
      //取消流程
      this.$emit('cancelProcess')
    },
    sureAccount() {
      //确定账号
      if (this.verifyInput(true)) {
        // this.$log('校验成功，即将提交')
        this.pageLoading = true
        const formData = new FormData()
        for (let i in this.formInfo) {
          formData.append(i, this.formInfo[i])
        }
        ApiUser.checkoutCode(formData)
          .then((res) => {
            //确定成功
            this.pageLoading = false
            this.$emit('passSkip', res)
          })
          .catch((err) => {
            this.pageLoading = false
            err.errMsg && this.$message.error(err.errMsg)
          })
      }
    },
    getVerify() {
      if (this.verifyInput()) {
        this.sendBtnLoading = true
        ApiFoundation.sendVerifyCode({ phone: this.formInfo.phone, type: 'UPDATE_PASSWORD' })
          .then(() => {
            this.sendBtnLoading = false
            timeCountDown(this.accountVerify)
          })
          .catch((err) => {
            this.sendBtnLoading = false
            err.errMsg && this.$message.error(err.errMsg)
          })
      }
    }
  }
}
</script>

<style scoped>
.el-button.is-disabled {
  background-color: #ccc;
  color: #eee;
}

.verify-box button {
  width: 156px;
}
</style>
