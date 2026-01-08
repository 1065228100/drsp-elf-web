<template>
  <div class="app-container main-page">
    <div class="form-box" v-cLoading="loading">
      <el-form label-width="120px" ref="employeeFormRef" :model="listForm" :rules="formRules">
        <div class="cate-model">
          <div class="model-title">人员备案</div>
          <el-form-item label="类型:" prop="outsourcerType">
            <el-input disabled :value="listForm.outsourcerType | outsourceTypeStr" />
          </el-form-item>
          <el-form-item label="外包商:" prop="outsourcerName">
            <el-input disabled v-model="listForm.outsourcerName" />
          </el-form-item>
          <el-form-item label="真实姓名:" prop="name">
            <el-input v-model="listForm.name" placeholder="请输入员工真实姓名" />
          </el-form-item>
          <el-form-item label="手机号:" prop="phone">
            <el-input v-model="listForm.phone" placeholder="请输入员工手机号" />
          </el-form-item>
          <el-form-item label="身份证号:" prop="cardNo">
            <el-input v-model="listForm.cardNo" placeholder="请输入员工身份证号" />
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
            <el-input placeholder="请填写详细联系地址" v-model="listForm.detailAddress" />
          </el-form-item>
          <el-form-item label="身份证:" prop="cardPhotoFront" class="auto-width">
            <img-upload :file-list.sync="cardPhotoFront" :limit="1" />
          </el-form-item>
          <el-form-item prop="cardPhotoBack" class="auto-width">
            <img-upload :file-list.sync="cardPhotoBack" :limit="1" />
          </el-form-item>
          <el-form-item label="员工保险:" prop="insurance" class="auto-width">
            <img-upload :file-list.sync="insurance" :limit="9" />
          </el-form-item>
          <el-form-item>
            <p class="mark">仅支持格式为png. jpg. 大小在5M以内的图片上传，1-9张</p>
          </el-form-item>
          <el-form-item>
            <el-button type="primary" @click="tapSubmit" v-hasPermission="'submitEmployee'">提交审核</el-button>
            <el-button type="default" @click="tapCancel">取消</el-button>
          </el-form-item>
        </div>
      </el-form>
    </div>
  </div>
</template>

<script>
import AreaSelection from '../../components/areaSelection/index'
import ImgUpload from '../../components/imgUpload/index'
import ApiOutsource from '@/apis/outsource'
import { phoneValidator, idCardValidator } from '../../utils/validators'
import { OutsourceTypes, OutsourceTypeList } from '../../config/enums'
import Utils from './../../utils'
import Tool from './../../utils/tool'

function formRules() {
  return {
    name: [{ required: true, message: '请输入员工真实姓名', trigger: 'change' }],
    phone: [{ required: true, validator: phoneValidator, trigger: 'change' }],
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
    detailAddress: [{ required: true, message: '请填写详细地址', trigger: 'change' }],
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
        },
      }
    ],
    insurance: [
      {
        required: true,
        validator: (rule, value, callback) => {
          if (this.cardPhotoBack.length) {
            return callback()
          }
          return callback(new Error('请上传员工保险'))
        }
      }
    ]
  }
}

export default {
  name: 'staffAddEdit',
  components: { ImgUpload, AreaSelection },
  data() {
    return {
      loading: false,
      formRules: formRules.call(this),
      cardPhotoFront: [],
      cardPhotoBack: [],
      insurance: [], //员工保险
      contactAddress: '', //联系地址
      listForm: {
        outsourcerType: '',
        outsourcerName: '',
        outsourcerId: '',
        name: '',
        phone: '',
        cardNo: '',
        province: '',
        city: '',
        area: '',
        detailAddress: '',
        status: '0'
      }
    }
  },
  filters: {
    outsourceTypeStr(type) {
      if (type) {
        let item = OutsourceTypeList.find((item) => item.val === type)
        if (item) {
          return item.label
        }
      }
      return type
    }
  },
  computed: {
    //这个是员工id
    employeeId() {
      return this.$route.query.employeeId
    },
    //是否是编辑
    isEdit() {
      return !!this.employeeId
    },
    type() {
      return this.$route.query.type
    },
    outsourceName() {
      return this.$route.query.outsourceName
    },
    outsourceId() {
      return this.$route.query.outsourceId
    }
  },
  mounted() {
    this.listForm.outsourcerType = this.type === 'person' ? OutsourceTypes.personnel.val : OutsourceTypes.enterprise.val
    this.listForm.outsourcerName = this.$route.query.outsourceName
    this.listForm.outsourcerId = this.outsourceId
    if (this.isEdit) {
      this.queryDetail()
    }
  },
  methods: {
    tapCancel() {
      this.$router.back()
    },
    tapSubmit() {
      //点击提交
      if (this.verifyForm()) {
        const queryParams = this.getQueryParams()
        this.loading = true
        ApiOutsource.outsourceEmployeeSave(queryParams)
          .then(() => {
            // this.loading = false
            this.loading = false
            this.$message.success('提交备案成功')
            this.$router.back()
          })
          .catch((err) => {
            this.loading = false
            err.errMsg && this.$message.error(err.errMsg)
          })
      }
    },
    //获取详情
    queryDetail() {
      this.loading = true
      ApiOutsource.employeeDetail({ id: this.employeeId })
        .then((res) => {
          this.loading = false
          if (res.address) {
            res.detailAddress = Utils.getDetailAddress(res.address)
          }
          this.listForm = { ...this.listForm, ...res }

          if (res.cardPhotoFront) {
            this.cardPhotoFront = [{ url: res.cardPhotoFront }]
          }
          if (res.cardPhotoBack) {
            this.cardPhotoBack = [{ url: res.cardPhotoBack }]
          }
          if (Array.isArray(res.insuranceList) && res.insuranceList.length) {
            this.insurance = res.insuranceList.map((item) => ({ url: item }))
          }
        })
        .catch((err) => {
          this.loading = false
          err.errMsg && this.$message.error(err.errMsg)
        })
    },
    verifyForm() {
      let validStatus
      this.$refs['employeeFormRef'].validate((valid) => {
        validStatus = valid
      })
      return !!validStatus
    },
    getQueryParams(type = 2) {
      const params = { ...this.listForm }
      const cardPhotoFrontList = Tool.fileListByImgUpload(this.cardPhotoFront)
      const cardPhotoBackList = Tool.fileListByImgUpload(this.cardPhotoBack)
      const insuranceList = Tool.fileListByImgUpload(this.insurance)
      params.type = type
      params.cardPhotoFront = cardPhotoFrontList[0]
      params.cardPhotoBack = cardPhotoBackList[0]
      params.insurance = insuranceList
      params.provinceInfo = this.contactAddress[0]
      params.cityInfo = this.contactAddress[1]
      params.areaInfo = this.contactAddress[2]
      return params
    }
  }
}
</script>

<style scoped lang="scss">
@import './style/resourceCreateEdit';
</style>
