<template>
  <div class="change-step2-component">
    <el-form :model="formInfo" :rules="rules" label-width="100px" ref="ruleFrm">
      <el-form-item label="输入密码:" prop="password">
        <el-input show-password placeholder="请输入新的登录密码" v-model="formInfo.password" />
      </el-form-item>
      <el-form-item label="确认密码:" prop="confirmPassword">
        <el-input
          show-password
          placeholder="请确认新的登录密码"
          v-model="formInfo.confirmPassword"
          @keyup.enter.native="sureSubmit"
        />
      </el-form-item>
      <el-form-item class="flex-container">
        <el-button @click="cancelProcess">取消</el-button>
        <el-button type="primary" @click="sureSubmit">确认</el-button>
      </el-form-item>
    </el-form>
  </div>
</template>

<script>
import ApiUser from './../../../apis/user'
import { passwordValidator } from '../../../utils/validators'

export default {
  name: 'changeStep2',
  data() {
    const validateSurePassword = (rule, value, callback) => {
      if (value !== this.formInfo.password) {
        return callback(new Error('两次密码不一致!'))
      }
      return callback()
    }
    return {
      rules: {
        password: [ { required: true, validator: passwordValidator}],
        confirmPassword: [{ required: true, validator: validateSurePassword }]
      },
      formInfo: {
        password: '',
        confirmPassword: ''
      }
    }
  },
  props: {
    verifyKey: String,
    loading: Boolean
  },
  computed: {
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
    sureSubmit() {
      this.$refs['ruleFrm'].validate((valid) => {
        if (valid) {
          //提交的代码
          this.pageLoading = true
          const params = {
            token: this.verifyKey,
            password: this.formInfo.password
          }
          const formData = new FormData()
          for (let i in params) {
            formData.append(i, params[i])
          }
          ApiUser.updatePassword(formData)
            .then(() => {
              this.pageLoading = false
              this.$emit('passSkip')
            })
            .catch((err) => {
              this.pageLoading = false
              err.errMsg && this.$message.error(err.errMsg)
            })
        }
      })
    },
    cancelProcess() {
      this.$emit('cancelProcess')
    }
  }
}
</script>

<style scoped lang="scss"></style>
