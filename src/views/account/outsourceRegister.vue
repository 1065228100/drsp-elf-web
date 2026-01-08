<template>
  <div class="flex-container outsource-register" v-cLoading="pageLoading">
    <div class="page-title">外包商注册</div>
    <el-form :model="listForm" :rules="formRules" class="register-form" ref="registerRef">
      <el-form-item prop="phone">
        <el-input v-model="listForm.phone" placeholder="手机号" />
        <div class="verify-btn-box">
          <el-button
            type="primary"
            @click="getVerify"
            :disabled="registerVerify.active"
            size="mini"
            :loading="sendBtnLoading"
          >
            {{ registerVerify.active ? registerVerify.waitTime + 's后获取' : '获取验证码' }}
          </el-button>
        </div>
      </el-form-item>
      <el-form-item prop="code">
        <el-input v-model="listForm.code" placeholder="请输入验证码" />
      </el-form-item>
      <el-form-item prop="password">
        <el-input v-model="listForm.password" type="password" placeholder="请输入6-18位数字与字母组合" />
      </el-form-item>
      <el-form-item prop="surePassword">
        <el-input v-model="listForm.surePassword" type="password" placeholder="请确认密码" />
      </el-form-item>
      <el-form-item prop="type">
        <el-select v-model="listForm.type" placeholder="请选择类型">
          <el-option v-for="item in OutsourceType" :key="item.value" :label="item.label" :value="item.value">
          </el-option>
        </el-select>
      </el-form-item>
      <el-form-item prop="name">
        <el-input v-model="listForm.name" :placeholder="listForm.type === 1 ? '请输入企业名称' : '请输入姓名'" />
      </el-form-item>
      <el-form-item>
        <el-button type="primary" class="register-btn" @click="register">注册</el-button>
      </el-form-item>
    </el-form>
  </div>
</template>

<script>
import { accountValidator, passwordValidator, verifyCodeValidator } from '@/utils/validators'
import { timeCountDown, initTimeCount } from '@/utils/verify'
import ApiUser from '@/apis/user'
import ApiFoundation from '@/apis/foundation'
import { VerifyTypes } from '@/config/enums'

const formRules = function() {
  return {
    phone: { required: true, validator: accountValidator },
    password: { required: true, validator: passwordValidator },
    code: { required: true, validator: verifyCodeValidator},
    surePassword: {
      required: true,
      validator: (rule, value, callback) => {
        if (!value) {
          return callback(new Error('请确认密码'))
        }
        if (value !== this.listForm.password) {
          return callback(new Error('两次输入密码不一致'))
        }
        return callback()
      }
    },
    // name: { required: false },
    type: { message: '请选择类型', required: true },
    name: { required: true, message: '请输入'}
  }
}

const OutsourceType = [
  {
    label: '企业外包商',
    value: 1
  },
  {
    label: '个人外包商',
    value: 2
  }
]

export default {
  name: 'outsourceRegister',
  data() {
    return {
      OutsourceType,
      pageLoading: false,
      formRules: formRules.call(this),
      sendBtnLoading: false,
      listForm: {
        phone: '',
        password: '',
        code: '',
        name: '',
        type: 2 //默认个人外包商
      },
      tmpVerify: initTimeCount()
    }
  },
  computed: {
    registerVerify() {
      if (this.tmpVerify.active) {
        return timeCountDown(this.tmpVerify)
      }
      return this.tmpVerify
    }
  },
  methods: {
    verifyInput(isAll = false) {
      let formValid
      if (isAll) {
        this.$refs['registerRef'].validate((valid) => {
          //提交的代码
          formValid = valid
        })
      } else {
        //这个
        this.$refs['registerRef'].validateField('phone', (valid) => {
          formValid = !valid
        })
      }
      return formValid
    },
    getVerify() {
      if (this.verifyInput()) {
        this.sendBtnLoading = true
        ApiFoundation.sendVerifyCode({ phone: this.listForm.phone, type: VerifyTypes.register })
          .then(() => {
            this.sendBtnLoading = false
            timeCountDown(this.registerVerify)
          })
          .catch((err) => {
            this.sendBtnLoading = false
            err.errMsg && this.$message.error(err.errMsg)
          })
      }
    },
    register() {
      if (this.verifyInput(true)) {
        this.pageLoading = true
        ApiUser.outsourceRegister(this.listForm)
          .then(() => {
            this.pageLoading = false
            this.$message.success('注册成功')
            this.$router.replace('/login')
          })
          .catch((err) => {
            this.pageLoading = false
            err.errMsg && this.$message.error(err.errMsg)
          })
      }
    }
  }
}
</script>

<style lang="scss">
.register-form {
  .el-form-item {
    padding: 5px 0;
    position: relative;
    input {
      border-radius: 0;
      border-width: 0 0 1px;
    }
    .el-button.register-btn {
      padding: 12px 30px;
    }
  }
}
</style>

<style scoped lang="scss">
.outsource-register {
  flex-direction: column;
  width: 700px;
  height: 700px;
  padding: 60px 100px 0;
  .page-title {
    font-size: 20px;
    font-weight: bold;
    color: #333;
  }
  .register-form {
    padding: 20px 0;

    >>> .el-select {
      width: 100%;
    }
  }
  .verify-btn-box {
    position: absolute;
    right: 10px;
    top: 0;
  }
}
</style>
