<template>
  <div class="app-container enterprise-page">
    <div class="enterprise-logo" v-cLoading="logoLoading">
      <div class="logo-box">
        <img v-if="enterpriseForm.logo" class="avatar" :src="logo" />
        <div v-if="!enterpriseForm.logo" class="default-img">
          <i  class="el-icon-user-solid avatar-uploader-icon"></i>
        </div>
      </div>
      <p class="enterprise-name">{{ companyName }}</p>
    </div>
    <div class="main-page page-detail form-container" v-cLoading="loading">
      <p class="detail-title">企业基本设置</p>
      <el-form label-position="top" ref="enterpriseForm" :model="enterpriseForm" :rules="formRules">
        <el-form-item label="企业名称" prop="name">
          <el-input disabled placeholder="请输入企业名称" v-model="enterpriseForm.name" />
        </el-form-item>
        <el-form-item label="统一社会信用代码" prop="creditCode">
          <el-input disabled placeholder="请输入统一社会信用代码" v-model="enterpriseForm.creditCode" />
        </el-form-item>
        <el-form-item label="法人" prop="legal">
          <el-input disabled placeholder="请输入法人" v-model="enterpriseForm.legal" />
        </el-form-item>
        <el-form-item label="系统管理员" prop="adminName">
          <el-input disabled placeholder="请输入系统管理员" v-model="enterpriseForm.adminName" />
        </el-form-item>
        <el-form-item disabled label="联系电话" prop="contactTel">
          <el-input disabled placeholder="请输入联系电话" v-model="enterpriseForm.contactTel" />
        </el-form-item>
        <el-form-item label="营业执照" prop="certificate">
          <img v-if="enterpriseForm.certificate" :src="enterpriseForm.certificate" class="certificate" />
<!--          <el-upload-->
<!--            class="certificate-uploader"-->
<!--            :action="'/api' + apiUpload.url"-->
<!--            :show-file-list="false"-->
<!--            list-type="picture"-->
<!--            accept="image/png, image/jpeg"-->
<!--            :headers="{-->
<!--              ...signAuth-->
<!--            }"-->
<!--            :on-success="handleCertificateSuccess"-->
<!--          >-->
<!--            <img v-if="enterpriseForm.certificate" :src="enterpriseForm.certificate" class="certificate" />-->
<!--            <i v-else class="el-icon-plus certificate-uploader-icon"></i>-->
<!--          </el-upload>-->
        </el-form-item>
        <el-form-item class="auto-item" prop="area" label="联系地址">
          <area-selection
            v-model="addressValue"
            :disabled="true"
            :province-id.sync="enterpriseForm.province"
            :city-id.sync="enterpriseForm.city"
            :area-id.sync="enterpriseForm.area"
          />
        </el-form-item>
        <el-form-item label="详细地址" prop="detailAddress">
          <el-input disabled placeholder="请输入详细地址" v-model="enterpriseForm.detailAddress" />
        </el-form-item>
<!--        <el-form-item>-->
<!--          <el-button type="primary" @click="tapSubmit" v-hasPermission="'saveEnterprise'">保存</el-button>-->
<!--        </el-form-item>-->
      </el-form>
    </div>
  </div>
</template>

<script>
import AreaSelection from '../../components/areaSelection/index'
import ApiProvider from '@/apis/provider'
import { phoneValidator } from '../../utils/validators'
import { foundation } from '../../config/apis'
import { getSignAuth } from '../../script/ajax'
import { successResCode } from '../../config/config'
import Utils from './../../utils'

export default {
  name: 'enterprise',
  components: { AreaSelection },
  data() {
    return {
      apiUpload: foundation.uploadFile,
      signAuth: getSignAuth(foundation.uploadFile),
      formRules: {
        name: [{ required: true, message: '请输入企业名称' }],
        creditCode: [{ required: true, message: '请输入企业统一社会信用代码' }],
        legal: [{ required: true, message: '请输入企业法人' }],
        adminName: [{ required: true, message: '请输入系统管理员' }],
        contactTel: [{ required: true, validator: phoneValidator }],
        certificate: [{ required: true, message: '请上传营业执照' }],
        area: [
          {
            required: true,
            validator: (rules, value, callback) => {
              if (this.enterpriseForm.province && this.enterpriseForm.city && this.enterpriseForm.area) {
                return callback()
              }
              return callback(new Error('请完整选择省市区'))
            }
          }
        ],
        detailAddress: [{ required: true, message: '请输入详细地址' }]
      },
      loading: false,
      logoLoading: false,
      companyName: '',
      logo: '',
      addressValue: '',
      enterpriseForm: {
        name: '',
        creditCode: '',
        legal: '', //法人
        adminName: '', //系统管理员
        contactTel: '', //联系电话
        certificate: '', //营业执照
        detailAddress: '',
        address: '',
        province: '',
        city: '',
        area: '',
        adminId: '',
        id: ''
      }
    }
  },
  mounted() {
    this.queryProviderDetail()
  },
  methods: {
    queryProviderDetail() {
      this.loading = true
      ApiProvider.providerDetail({ id: this.$store.getters.orgId })
        .then((res) => {
          this.loading = false
          this.$log(res)
          this.enterpriseForm = { ...this.enterpriseForm, ...res }
          this.enterpriseForm.name = res.name || '' //企业名称
          this.enterpriseForm.creditCode = res.creditCode || '' //信用代码
          this.enterpriseForm.legal = res.legal || '' //法人
          this.enterpriseForm.adminName = res.adminName || '' //系统管理员
          this.enterpriseForm.contactTel = res.contactTel || '' //联系电话
          this.enterpriseForm.certificate = res.certificate || ''
          this.enterpriseForm.province = res.province || '' //省id
          this.enterpriseForm.city = res.city || ''
          this.enterpriseForm.area = res.area
          this.enterpriseForm.detailAddress = Utils.getDetailAddress(res.address)
          this.enterpriseForm.id = res.id
          this.enterpriseForm.adminId = res.adminId
          //绑定两个值
          this.companyName = res.name
          this.logo = res.logo
        })
        .catch((err) => {
          this.loading = false
          err.errMsg && this.$message.error(err.errMsg)
        })
    },
    tapSubmit() {
      this.$refs['enterpriseForm'].validate((valid) => {
        if (valid) {
          if (this.addressValue.length < 3) {
            this.$message.error('联系地址有误，请重新选择!')
          } else {
            this.$log('校验完整')
            this.loading = true
            const params = {
              ...this.enterpriseForm,
              provinceInfo: this.addressValue[0],
              cityInfo: this.addressValue[1],
              areaInfo: this.addressValue[2]
            }
            ApiProvider.providerUpdateService(params)
              .then(() => {
                this.loading = false
                this.companyName = this.enterpriseForm.name
                this.$message.success('保存成功')
                this.updateUserInfo()
              })
              .catch((err) => {
                this.loading = false
                err.errMsg && this.$message.error(err.errMsg)
              })
          }
        }
      })
    },
    handleCertificateSuccess(res) {
      if (res && res.code === successResCode) {
        this.enterpriseForm.certificate = res.data.uri
      }
    },
    handleAvatarSuccess(res, file) {
      this.$log('上传成功回调', res, file)
      if (res && res.code === successResCode) {
        this.logoLoading = true
        ApiProvider.providerUpdateLogo({
          logo: res.data.uri,
          id: this.enterpriseForm.id
        })
          .then(() => {
            //修改成功
            this.logoLoading = false
            this.$message.success('logo 上传成功')
            this.logo = res.data.uri
            this.enterpriseForm.logo = res.data.uri
            this.updateUserInfo()
          })
          .catch((err) => {
            this.logoLoading = false
            err.errMsg && this.$message.error(err.errMsg)
          })
      }
    },
    updateUserInfo() {
      //这个开始理解有点问题， 企业logo 和 用户头像不一样
      // this.$store.dispatch('RequireUserInfo')
    }
  }
}
</script>

<style lang="scss">
.form-container {
  .el-form-item {
    max-width: 600px;
    .el-date-editor.el-input {
      width: 100%;
    }
    .el-select {
      min-width: 100%;
    }
  }
  .el-form-item.auto-item {
    max-width: none;
    .el-select {
      min-width: 0;
    }
  }
}
</style>

<style scoped lang="scss">
.enterprise-page {
  .enterprise-logo {
    float: left;
    padding: 20px;
    text-align: center;
    width: 220px;
    background-color: #fff;
    .logo-box {
      margin: auto;
      width: 100px;
      height: 100px;
      border-radius: 50px;
      overflow: hidden;
      .default-img{
        width: 100px;
        height: 100px;
        border-radius: 50px;
        background: #f6f7f8;
        display: flex;
        align-items: center;
        justify-content: center;
        .el-icon-user-solid:before{
          font-size: 24px;
        }
      }
      .avatar {
        width: 100px;
        height: 100px;
        border-radius: 6px;
        display: block;
      }

    }
    .enterprise-name {
      margin-top: 10px;
      padding-top: 10px;
      font-size: 16px;
      font-weight: bold;
      text-align: center;
    }
  }

  .page-detail {
    overflow: hidden;
    position: relative;
    margin: auto;
    margin-left: 240px;
    padding: 40px;
    .detail-title {
      font-size: 18px;
      font-weight: bold;
    }
    .certificate-uploader .el-upload {
      border: 1px dashed #d9d9d9;
      border-radius: 6px;
      cursor: pointer;
      position: relative;
      overflow: hidden;
    }
    .certificate-uploader .el-upload:hover {
      border-color: #409eff;
    }
    .certificate-uploader-icon {
      font-size: 28px;
      color: #8c939d;
      width: 100px;
      height: 100px;
      border-radius: 6px;
      line-height: 100px;
      text-align: center;

      border: 1px solid #ddd;
      background-color: #f6f7f8;
    }
    .certificate {
      width: 100px;
      height: 100px;
      border-radius: 6px;
      display: block;
    }
  }
}
</style>
