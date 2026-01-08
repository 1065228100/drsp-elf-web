<template>
  <div class="main-page app-container">
    <!--    <div class="outsource-menu-line" v-if="!isEdit">-->
    <!--      <div class="menu-item" @click="linkClientOutsource">企业外包商备案</div>-->
    <!--      <div class="menu-item active">个人外包商备案</div>-->
    <!--    </div>-->
    <div class="form-box" v-cLoading="loading">
      <el-form label-width="120px" :model="listForm" :rules="formRules" ref="providerOutsource">
        <div class="cate-model">
          <div class="model-title">完成备案，即可获得更多推荐项目工程</div>
          <el-form-item label="真实名称:" prop="name">
            <el-input v-model="listForm.name" placeholder="请输入您的真实姓名" :disabled="isEdit" />
          </el-form-item>
          <el-form-item label="手机号:" prop="phone">
            <el-input v-model="listForm.phone" placeholder="请填写您的联系手机号" :disabled="isEdit" />
          </el-form-item>
          <el-form-item label="身份证号:" prop="cardNo">
            <el-input v-model="listForm.cardNo" placeholder="请填写您的身份证号码" />
          </el-form-item>
          <el-form-item label="联系地址:" prop="contactAddress">
            <area-selection
              :province-id.sync="listForm.province"
              :city-id.sync="listForm.city"
              :area-id.sync="listForm.area"
              v-model="contactAddress"
            />
          </el-form-item>
          <el-form-item prop="detailAddress">
            <el-input v-model="listForm.detailAddress" placeholder="请填写详细联系地址" />
          </el-form-item>
        </div>
        <div class="cate-model">
          <el-form-item label="开户银行:" prop="bank">
            <el-input v-model="listForm.bank" placeholder="请输入开户银行" />
          </el-form-item>
          <el-form-item label="开户行账号:" prop="bankAccount">
            <el-input v-model="listForm.bankAccount" placeholder="请输入开户行账号" />
          </el-form-item>
        </div>
        <div class="cate-model">
          <el-form-item label="手持身份证:" prop="cardPhotoFront">
            <img-upload :file-list.sync="cardPhotoFront" :limit="1" />
          </el-form-item>
          <el-form-item label="身份证背面:" prop="cardPhotoBack">
            <img-upload :file-list.sync="cardPhotoBack" :limit="1" />
          </el-form-item>
          <el-form-item label="资质证书:" prop="certificate">
            <img-upload :file-list.sync="certificates" />
          </el-form-item>
          <el-form-item>
            <p class="mark">仅支持格式为png. jpg. 大小在5M以内的图片上传，1-9张</p>
          </el-form-item>
        </div>
        <div class="cate-model">
          <el-form-item label="服务能力:" class="none-margin"><p class="mark">最多选三项</p></el-form-item>
          <el-form-item prop="scopes">
            <el-checkbox-group v-model="listForm.scopes" :max="3">
              <el-checkbox v-for="(item, index) in serverTags" :key="index" :label="item.id">
                {{ item.value }}
              </el-checkbox>
            </el-checkbox-group>
          </el-form-item>
        </div>
        <div class="cate-model none-border">
          <div class="model-title">服务区域</div>
          <el-form-item label="常住地:" prop="permanent">
            <area-selection
              level="city"
              :province-id.sync="listForm.permanent.province"
              :city-id.sync="listForm.permanent.city"
            />
          </el-form-item>
          <template v-for="(item, index) in listForm.serviceAreaList">
            <el-form-item :label="index === 0 ? '客服务区域:' : ''" :key="index" class="relative">
              <area-selection level="city" :province-id.sync="item.province" :city-id.sync="item.city" />
              <el-button
                class="delete-btn"
                circle
                type="danger"
                icon="el-icon-delete-solid"
                @click="tapDeleteRow(index)"
              ></el-button>
            </el-form-item>
          </template>
          <el-form-item>
            <el-button type="primary" plain @click="addServerArea" size="small">+添加服务区域</el-button>
          </el-form-item>
          <el-form-item>
            <el-button type="primary" @click="tapRecord" v-if="enableSubmit" v-hasPermission="'submitOutsource'"
              >提交备案</el-button
            >
            <el-button
              type="default"
              @click="tapSave"
              v-if="listForm.status !== 1 && enableSubmit"
              v-hasPermission="'saveOutsource'"
              >保存</el-button
            >
            <el-button type="default" @click="tapCancel">取消</el-button>
          </el-form-item>
        </div>
      </el-form>
    </div>
  </div>
</template>

<script>
import AreaSelection from '@/components/areaSelection/index'
import ImgUpload from '@/components/imgUpload/index'
import { idCardValidator, accountValidator} from '@/utils/validators'
import ApiFoundation from '@/apis/foundation'
import ApiOutsource from '@/apis/outsource'
import { DictTypeList, OutsourceStatusList } from '@/config/enums'
import Tool from '@/utils/tool'
import Utils from '@/utils'
function getFormRules() {
  return {
    name: [{ required: true, message: '请输入真实名称' }],
    phone: [{ required: true, validator: accountValidator }],
    cardNo: [{ required: true, validator: idCardValidator }],
    contactAddress: [
      {
        required: true,
        validator: (rules, value, callback) => {
          if (this.listForm.province && this.listForm.city && this.listForm.area) {
            return callback()
          }
          return callback(new Error('请完整选择省市区'))
        }
      }
    ],
    detailAddress: [{ required: true, message: '请填写详细地址' }],
    bank: [{ required: true, message: '请输入开户银行' }],
    bankAccount: [{ required: true, message: '请输入开户银行账号' }],
    cardPhotoFront: [
      {
        required: true,
        validator: (rule, value, callback) => {
          if (this.cardPhotoFront.length) {
            return callback()
          }
          return callback(new Error('请上传身份证正面照'))
        }
      }
    ],
    cardPhotoBack: [
      {
        required: true,
        validator: (rule, value, callback) => {
          if (this.cardPhotoBack.length) {
            return callback()
          }
          return callback(new Error('请上传身份证反面'))
        }
      }
    ],

    certificate: [
      {
        required: true,
        validator: (rule, value, callback) => {
          if (this.certificates.length) {
            return callback()
          }
          return callback(new Error('请上传资质证书'))
        }
      }
    ],
    scopes: [
      {
        required: true,
        validator: (rule, value, callback) => {
          if (this.listForm.scopes && this.listForm.scopes.length) {
            return callback()
          }
          return callback(new Error('请选择服务能力'))
        }
      }
    ],
    permanent: [
      {
        required: true,
        validator: (rule, value, callback) => {
          if (this.listForm.permanent && this.listForm.permanent.province && this.listForm.permanent.city) {
            return callback()
          }
          return callback(new Error('请选择服务常驻地'))
        }
      }
    ]
  }
}

export default {
  name: 'personOutsourceAddEdit',
  components: { ImgUpload, AreaSelection },
  data() {
    return {
      OutsourceStatusList,
      serverTags: [],
      loading: true,
      certificates: [], //资质证书列表
      cardPhotoFront: [],
      cardPhotoBack: [],
      formRules: getFormRules.call(this),
      contactAddress: '',
      listForm: {
        name: '',
        phone: '',
        cardNo: '', //身份证号
        province: '',
        city: '',
        area: '',
        detailAddress: '', //详细地址
        bank: '', //开户银行
        bankAccount: '', //开户行账号
        scopes: [],
        permanent: {
          province: '',
          city: ''
        },
        status: 0, //状态
        type: '', //类型
        serviceAreaList: [{ province: '', city: '' }]
      }
    }
  },
  computed: {
    isEdit() {
      return !!this.$route.query.isEdit
    },
    outsourcerId() {
      return this.$route.query.outsourcerId
    },
    enableSubmit() {
      return this.listForm.status !== 2
    }
  },
  mounted() {
    this.querySeverList()
    if (this.isEdit) {
      this.queryOutsourceDetail()
    }
  },
  methods: {
    linkClientOutsource() {
      this.$perHistory.replace(this.$pathKeys.ClientOutsourceAddEdit)
    },
    //请求服务能力
    querySeverList() {
      this.loading = true
      ApiFoundation.dictListType({ type: DictTypeList.OutsourcerScopeType })
        .then((res) => {
          this.loading = false
          this.serverTags = res.result
        })
        .catch((err) => {
          this.loading = false
          err.errMsg && this.$message.error(err.errMsg)
        })
    },
    verifyForm() {
      let validStatus
      this.$refs['providerOutsource'].validate((valid) => {
        validStatus = valid
      })
      return !!validStatus
    },
    //点击备案
    tapRecord() {
      if (this.verifyForm()) {
        this.$log('点击备案')
        const params = this.getQueryParams(2)
        this.loading = true
        ApiOutsource.personnelOutsourceSave(params)
          .then((res) => {
            this.loading = false
            this.$message.success('提交备案成功')
            this.$router.back()
            this.$log(res)
          })
          .catch((err) => {
            this.loading = false
            this.$log(err)
            err.errMsg && this.$message.error(err.errMsg)
          })
      }
    },
    //点击保存
    tapSave() {
      this.$log('点击保存')
      if (this.verifyForm()) {
        const params = this.getQueryParams(1)
        this.$log(params)
        this.loading = true
        ApiOutsource.personnelOutsourceSave(params)
          .then((res) => {
            this.loading = false
            this.$message.success('保存成功')
            this.$router.back()
            this.$log(res)
          })
          .catch((err) => {
            this.loading = false
            this.$log(err)
            err.errMsg && this.$message.error(err.errMsg)
          })
      }
    },
    //1 新增或编辑人员备案 2 提交人员备案审核 3 人员备案审核
    getQueryParams(type = 1) {
      const params = { ...this.listForm }
      const certificateList = Tool.fileListByImgUpload(this.certificates)
      const cardPhotoFrontList = Tool.fileListByImgUpload(this.cardPhotoFront)
      const cardPhotoBackList = Tool.fileListByImgUpload(this.cardPhotoBack)
      const serviceAreaList = this.listForm.serviceAreaList.filter((item) => {
        return item.province && item.city
      })
      serviceAreaList.unshift(this.listForm.permanent)
      params.serviceAreaList = serviceAreaList
      params.type = type
      params.certificateList = certificateList
      params.cardPhotoFront = cardPhotoFrontList[0]
      params.cardPhotoBack = cardPhotoBackList[0]
      params.provinceInfo = this.contactAddress[0]
      params.cityInfo = this.contactAddress[1]
      params.areaInfo = this.contactAddress[2]
      return params
    },
    queryOutsourceDetail() {
      this.loading = true
      ApiOutsource.personnelOutsourceDetail({ outsourcerId: this.outsourcerId })
        .then((res) => {
          this.loading = false
          res.serviceAreaList = res.serviceAreaList || []
          res.certificateList = res.certificateList || []
          res.scopes = res.scopes || []
          if (res.serviceAreaList && res.serviceAreaList.length) {
            res.permanent = res.serviceAreaList.shift()
          }
          if (res.address) {
            res.detailAddress = Utils.getDetailAddress(res.address)
          }
          this.listForm = { ...this.listForm, ...res }

          if (res.certificateList && res.certificateList.length) {
            this.certificates = res.certificateList.map((item) => ({ url: item }))
          }
          if (res.cardPhotoFront) {
            this.cardPhotoFront = [{ url: res.cardPhotoFront }]
          }
          if (res.cardPhotoBack) {
            this.cardPhotoBack = [{ url: res.cardPhotoBack }]
          }
          this.$log(res)
        })
        .catch((err) => {
          this.$log.error(err)
          this.loading = false
          err.errMsg && this.$message.error(err.errMsg)
        })
    },
    addServerArea() {
      this.listForm.serviceAreaList.push({
        province: '',
        city: ''
      })
    },
    tapDeleteRow(index) {
      this.listForm.serviceAreaList.splice(index, 1)
    },
    tapCancel() {
      this.$router.back()
    }
  }
}
</script>

<style scoped lang="scss">
@import './style/resourceCreateEdit';
.app-container {
  padding: 10px;
  .form-box {
    padding: 20px 15px;
    .delete-btn {
      position: absolute;
      right: 0;
      top: 0;
    }
  }
}
</style>
