<template>
  <div class="app-container main-page create-page">
    <div class="form-container" v-cLoading="loading">
      <div class="form-content">
        <!-- 机构信息 -->
        <div class="left">
          <h3>机构信息</h3>
          <!-- <el-form size="normal" label-width="130px" :model="formParams" :rules="formRules"> -->
          <!-- <handle-customer-info ref="customerInfo" :isReadyConfirm="isReadyConfirm" /> -->
          <InstitutionForm
            @getExternalServiceProvider="queryServiceSceneList"
            ref="institutionForm"
            :isReadyConfirm="isReadyConfirm"
          />
          <!-- </el-form> -->
        </div>
        <!-- 工单信息 -->
        <div class="right">
          <h3>工单信息</h3>
          <el-form size="normal" label-width="130px" ref="repairRef" :model="formParams" :rules="formRules">
            <!-- <div class="order-content"> -->
            <!-- 服务场景 -->

            <el-form-item label="服务场景：" prop="sceneId">
              <el-select v-model="formParams.sceneId" placeholder="请选择服务场景" @change="chanserviceScene">
                <el-option
                  v-for="(item, index) in serviceSceneList"
                  :key="index"
                  :label="item.sceneName"
                  :value="item.id"
                />
              </el-select>
            </el-form-item>
            <!-- 服务场景 -->
            <el-form-item label="设备类型：" prop="deviceNameId">
              <el-select v-model="formParams.deviceNameId" placeholder="请选择设备" @change="changeDevice">
                <el-option v-for="(item, index) in deviceList" :key="index" :label="item.name" :value="item.id" />
              </el-select>
            </el-form-item>
            <el-form-item label="故障类型：" prop="faultTypeId">
              <el-select v-model="formParams.faultTypeId" placeholder="请选择故障类型">
                <el-option v-for="(item, index) in deviceFaultList" :key="index" :label="item.name" :value="item.id" />
              </el-select>
            </el-form-item>
            <el-form-item label="设备名称：" prop="deviceAliasName">
              <el-input v-model="formParams.deviceAliasName" placeholder="请输入设备名称" />
            </el-form-item>

            <el-form-item label="故障描述：" prop="description">
              <el-input
                type="textarea"
                :row="4"
                v-model="formParams.description"
                placeholder="请输入120字以内的描述"
                :maxLength="120"
                show-word-limit
              />
            </el-form-item>
            <el-form-item label="故障照片：">
              <span>最多九张</span>
            </el-form-item>
            <el-form-item prop="faultImgList">
              <img-upload :file-list.sync="faultImgList" :limit="9" accept=".jpg, .png" :fileSizeLimit="3" />
            </el-form-item>
            <FormSelect
              prop="priorityLevel"
              title="工单优先级"
              v-model="formParams.priorityLevel"
              :options="orderPriorityList"
            />

            <el-form-item label="预约上门时间：" prop="visitTime">
              <el-date-picker
                v-model="formParams.visitTime"
                type="datetime"
                :picker-options="{ disabledDate: disabledDate, step: '00:15' }"
                format="yyyy-MM-dd HH:mm"
                default-time="12:00:00"
                placeholder="请选择上门时间"
                @change="changeVisitTime()"
              />
            </el-form-item>
            <FormSelect
              title="所属服务商"
              placeholder="请选择服务商"
              prop="tenantId"
              v-model="formParams.tenantId"
              :options="serviceProviderList"
              @change="changeProvider"
            >
            </FormSelect>
            <!-- </div> -->
            <!-- <handle-customer-info ref="customerInfo" :isReadyConfirm="isReadyConfirm" /> -->
          </el-form>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import ImgUpload from '@/components/imgUpload/mutiple'
import AreaSelection from '@/components/areaSelection/index'
import ServeSelection from '../components/serveSelection'
import ApiDevice from '@/apis/device'
import ApiRepair from '@/apis/repair'
import ApiProvider from '@/apis/provider'
import ApiCustomer from '@/apis/customer'
import { phoneValidator } from '@/utils/validators'
import CustomerSelect from '@/components/customerSelect/index'
import ProviderSelect from '@/components/providerSelect/index'
import Utils from '@/utils'
import UtilsTool from '@/utils/tool'
import HandleCustomerInfo from './components/handleCustomerInfo'
import ApiOrder from '@/apis/order'
import { FormSelect } from '@/components/form'
import { orderPriorityList } from '../formdes'
import ApiCustomerOrder from '@/apis/customerOrder'
import dayjs from 'dayjs'
import InstitutionForm from './components/InstitutionForm.vue'
import ApiFilingApply from '@/apis/filingApply'
import ApiBaseInfo from '@/apis/baseInfo'
const faultTypes = [
  { label: '摄像头损坏', prop: '1' },
  { label: '线路短路', prop: '2' },
  { label: '电压共计不足', prop: '3' }
]
function validateAppointmentTime(rule, value, callback) {
  if (value && new Date(value).getTime() + 60 * 1000 < Date.now()) {
    callback(new Error('预约上门时间不能早于当前时间'))
  } else {
    callback()
  }
}

function getRules() {
  return {
    // maintenanceId: ''
    deviceNameId: [{ required: true, message: '请选择设备' }],
    deviceAliasName: [
      {
        pattern: /^[a-zA-Z0-9_\-\u4e00-\u9fa5@()]{2,30}$/,
        message: '设备名称支持中文、英文字母、数字、下划线、短划线、at和英文圆括号，长度为2~30个字符',
        trigger: 'blur'
      }
    ],

    sceneId: [{ required: true, message: '请选择服务场景' }], // 服务场景
    tenantId: [{ required: true, message: '请选择所属服务商' }], // 请选择所属服务商
    faultTypeId: [{ required: true, message: '请选择故障类型' }],
    visitTime: [
      { required: true, message: '请选择上门时间' },
      { validator: validateAppointmentTime, trigger: 'change' }
    ],
    priorityLevel: [{ required: true, message: '请选择工单优先级' }],
    description: [],
    faultImgList: [{ required: false }],
    contact: [{ required: true, message: '请输入联系人' }],
    contactTel: [
      { required: true, message: '请输入联系电话' },
      { pattern: /^1[3-9]\d{9}|\d{3,4}-\d{7,8}$/, message: '报修电话格式不正确', trigger: 'blur' }
    ],
    address: [
      {
        required: true,
        validator: (rules, value, callback) => {
          if (this.formParams.provinceId && this.formParams.cityId && this.formParams.areaId) {
            return callback()
          }
          return callback(new Error('请完整选择省市区'))
        }
      }
    ],
    detailAddress: [{ required: true, message: '请输入详细地址' }],
    customerId: [{ required: true, message: '请选择客户' }],
    providerId: [{ required: true, message: '请选择服务站点' }],
    ownerUserNo: [{ required: true, message: '请选择负责人' }]
  }
}

export default {
  name: 'CreatOrderForm',
  components: {
    ProviderSelect,
    CustomerSelect,
    ServeSelection,
    AreaSelection,
    ImgUpload,
    HandleCustomerInfo,
    FormSelect,
    InstitutionForm
  },
  props: {
    api: {
      default: 'customerOrderRepairCreate', //可选   province  city area
      type: String
    },
    successInfo: {
      type: Object,
      default: function () {
        return {
          msg: '维修单创建成功',
          path: '/repairOrder/operationRepairOrder'
        }
      }
    },
    orderNo: {},
    isReadyConfirm: Boolean
  },
  data() {
    return {
      orderPriorityList,
      faultTypes,
      formRules: getRules.call(this),
      loading: false,
      deviceList: [],
      deviceFaultList: [],
      disabledDate: UtilsTool.beforeCurrentDay,
      faultImgList: [],
      contactAddress: '',
      supervisorId: '',
      providerUsers: [],
      formParams: {
        sceneId: '',
        deviceNameId: '',
        deviceAliasName: '',
        faultTypeId: '',
        description: '',
        priorityLevel: null,
        visitTime: '',
        faultImgList: [],
        tenantId: ''
      },
      baseList: [{}],
      repairContentList: [],
      selectRepairContentList: [],
      resultRepairContentList: [],
      applicationList: [],
      serviceProviderList: [], //服务商列表,
      serviceSceneList: [] // 服务场景列表
    }
  },
  computed: {},
  mounted() {
    // this.queryDeviceFaultList()

    this.queryBaseScore()
    this.queryRepairContentList()
    this.initData()
  },
  methods: {
    changeProvider(e, orgId) {
      // orgId ? (this.formParams.orgId = orgId) : ''
      // this.serviceSceneList = []
      // this.deviceList = []
      // this.deviceFaultList = []
      // if (this.formParams && typeof this.formParams === 'object') {
      //   this.$set(this.formParams, 'sceneId', '')
      //   this.$set(this.formParams, 'deviceNameId', '')
      //   this.$set(this.formParams, 'faultTypeId', '')
      // }
      // this.serviceProviderList.find((v) => {
      //   if (v.key === e) {
      //     this.queryServiceSceneList(v.id, orgId) // 获取服务场景列表
      //   }
      // })
    },
    chanserviceScene(val) {
      this.formParams.deviceNameId = ''
      this.deviceList = []
      this.formParams.faultTypeId = ''
      this.deviceFaultList = []

      this.queryDeviceFaultList()
      this.getExternalServiceProvider() // 获取外部服务商
    },
    async getExternalServiceProvider() {
      this.$set(this.formParams, 'tenantId', '')
      const data = await ApiFilingApply.externalServiceProvider({
        orgId: this.formParams.orgId,
        sceneId: this.formParams.sceneId
      })
      if (data && data.length) {
        data.forEach((v) => {
          v.key = v.providerTenantId || v.id
          v.label = v.name
        })

        this.serviceProviderList = data || []
        if (this.serviceProviderList.length && this.serviceProviderList.length == 1) {
          const tenantId = data && data.length ? data[0].key : ''
          // this.formParams.tenantId = data && data.length ? data[0].key : ''
          this.$set(this.formParams, 'tenantId', tenantId)
          console.log(this.formParams.tenantId)
        }
        // if (this.formParams.tenantId) {
        //   const _arr = data.find((v) => v.key === this.formParams.tenantId)
        //   if (!_arr) this.formParams.tenantId = ''
        // }
      }
    },
    changeVisitTime() {
      console.log(this.formParams.visitTime)
      const now = dayjs()
      let nowTime = now.format('YYYY-MM-DD HH:mm')
      let visitTime = dayjs(this.formParams.visitTime).format('YYYY-MM-DD HH:mm')
      if (visitTime < nowTime) {
        this.formParams.visitTime = undefined
        this.$message.error('预约上门时间不能早于当前时间!')
      }
    },
    // getInitialData() {
    //   ApiRepair.orderDetail({ orderNo: this.orderNo })
    //     .then((result) => {
    //       this.formParams = {
    //         deviceNameId: result.deviceNameId,
    //         orderNo: result.orderNo,
    //         deviceAliasName: result.deviceAliasName,
    //         faultTypeId: result.faultTypeId,
    //         description: result.description,
    //         priorityLevel: result.priorityLevel,
    //         visitTime: result.visitTimeDesc
    //       }

    //       const now = dayjs() // 当前时间
    //       let nowTime = now.format('YYYY-MM-DD HH:mm')
    //       if (this.formParams.visitTime < nowTime) {
    //         const timePlus3Hours = now.add(3, 'hour').format('YYYY-MM-DD HH:mm')
    //         this.formParams.visitTime = timePlus3Hours
    //       }

    //       this.faultImgList =
    //         result.faultImgList && result.faultImgList.length
    //           ? result.faultImgList.map((x) => {
    //               return {
    //                 url: x
    //               }
    //             })
    //           : []
    //       this.getDevice()
    //       this.$refs.customerInfo.formParams = {
    //         customerId: result.customerId,
    //         contact: result.contact,
    //         contactTel: result.contactTel,
    //         detailAddress: Utils.getDetailAddress(result.address),
    //         provinceId: result.provinceId,
    //         cityId: result.cityId,
    //         areaId: result.areaId,
    //         tenantId: result.tenantId
    //       }
    //       this.$refs.customerInfo.getExternalServiceProvider(result.customerId, result.tenantId)
    //     })
    //     .catch((err) => {
    //       this.$log.error(err)
    //       this.pageLoading = false
    //       err.errMsg && this.$message.error(err.errMsg)
    //     })
    // },
    initData() {
      const now = dayjs() // 当前时间
      const timePlus3Hours = now.add(3, 'hour') // 当前时间加 3 小时
      this.formParams.visitTime = timePlus3Hours.format('YYYY-MM-DD HH:mm')
      this.formParams.priorityLevel = 'NORMAL'
    },
    changeTypeCount(item) {
      item.calcScore = this.turnToRightNumber((item.score * item.typeCount) / item.scale)
      this.resultRepairContentList = JSON.parse(JSON.stringify(this.resultRepairContentList))
    },
    async queryRepairContentList() {
      const param = { orderType: 1, type: 0, calcType: 1 }
      const res = await ApiOrder.performanceTypeList(param)
      this.repairContentList = res.result
    },
    selectObjectsById(list1, list2) {
      return list1.filter((obj) => list2.includes(obj.id))
    },

    turnToRightNumber(x) {
      if (isNaN(x)) return x
      return Math.round(+x * 100) / 100
    },

    changeRepairContent() {
      this.resultRepairContentList = this.selectObjectsById(this.repairContentList, this.selectRepairContentList)
      this.resultRepairContentList.forEach((x) => {
        x.typeCount = x.typeCount === undefined ? 1 : x.typeCount
        x.calcScore = this.turnToRightNumber((x.score * x.typeCount) / x.scale)
      })
    },

    async queryBaseScore() {
      let res = await ApiOrder.performanceTypeList({ orderType: 1, type: 1, calcType: 1 })
      this.baseList = res.result
    },
    tapSubmit() {
      let data = null
      let valid = false
      if (this.$refs.institutionForm) {
        this.$refs.institutionForm.validationFormParams()
        data = this.$refs.institutionForm.formParams
        valid = this.$refs.institutionForm.isValid
      }
      if (!valid) {
        return
      }
      this.$refs['repairRef'].validate((valid) => {
        if (valid) {
          // 验证通过 三个地址信息
          const queryParams = {
            ...this.formParams,
            ...data
          }
          queryParams.faultImgList = this.faultImgList.map((item) => item.url)
          this.loading = true
          ApiCustomerOrder[this.api](queryParams)
            .then(() => {
              this.$message.success(this.successInfo.msg)
              this.loading = false
              this.$router.replace({ path: this.successInfo.path })
            })
            .catch((err) => {
              this.loading = false
              err.errMsg && this.$message.error(err.errMsg)
            })
        }
      })
    },
    // 获取设备类型list
    async queryDeviceFaultList() {
      try {
        const res = await ApiBaseInfo.serviceSceneContentListAPI({
          sceneId: this.formParams.sceneId,
          type: 1 //查询类型，【1-设备类型，2-故障类型】
        })
        this.deviceList = res || []
      } catch (error) {
        error.errMsg && this.$message.error(error.errMsg)
      }
      // ApiDevice.deviceFaultList({ type: 2 })
      //   .then((res) => {
      //     this.loading = false
      //     this.$log(res)
      //     this.deviceList = res.result || []
      //   })
      //   .catch((err) => {
      //     this.loading = false
      //     err.errMsg && this.$message.error(err.errMsg)
      //   })
    },
    // 获取服务场景list
    async queryServiceSceneList(orgId) {
      this.formParams.sceneId = ''
      this.serviceSceneList = []
      this.formParams.deviceNameId = ''
      this.deviceList = []
      this.formParams.faultTypeId = ''
      this.deviceFaultList = []
      this.formParams.tenantId = ''
      this.serviceProviderList = []
      this.formParams.orgId = orgId
      try {
        const res = await ApiBaseInfo.serviceSceneListAPI({ orgId })
        this.serviceSceneList = res
        console.log('选择通用')
        // this.serviceSceneList. 找到label=通用， 并选择 通用
        const ind = this.serviceSceneList.findIndex((v) => v.id === '10000')
        if (ind !== -1) {
          this.formParams.sceneId = this.serviceSceneList[ind].id
          this.chanserviceScene()
        }
      } catch (error) {
        error.errMsg && this.$message.error(error.errMsg)
      }
    },
    async changeDevice() {
      this.formParams.faultTypeId = ''
      this.deviceFaultList = []
      try {
        const res = await ApiBaseInfo.serviceSceneContentListAPI({
          sceneId: this.formParams.sceneId,
          pid: this.formParams.deviceNameId,
          type: 2 //查询类型，【1-设备类型，2-故障类型】
        })
        this.deviceFaultList = res || []
      } catch (error) {
        error.errMsg && this.$message.error(error.errMsg)
      }
      // if (this.formParams.deviceNameId) {
      //   // 获取设备型号下的故障类型
      //   ApiDevice.deviceFaultList({ type: 3, pid: this.formParams.deviceNameId })
      //     .then((res) => {
      //       this.deviceFaultList = res.result
      //     })
      //     .catch((err) => {
      //       err.errMsg && this.$message.error(err.errMsg)
      //     })
      // }
    },
    getDevice() {
      if (this.formParams.deviceNameId) {
        ApiDevice.deviceFaultList({ type: 3, pid: this.formParams.deviceNameId })
          .then((res) => {
            this.deviceFaultList = res.result
          })
          .catch((err) => {
            err.errMsg && this.$message.error(err.errMsg)
          })
      }
    },
    submitInstitutionForm() {
      this.$refs['institutionForm'].submitForm()
    }
  }
}
</script>
<style lang="scss">
@import '../style/orderCreate';
</style>
<style scoped lang="scss">
.app-container {
  padding: 0 !important;
}

.itemTitle {
  display: inline-block;
  width: 150px !important;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.item {
  background: #f4f7fd;
  border-radius: 5px;
  height: 40px;
  line-height: 40px;
  font-size: 14px;
  white-space: nowrap;

  .itemTitle {
    width: 120px;
    display: inline-block;
    margin-left: 20px;
  }

  .input {
    display: inline-block;
    vertical-align: top;
  }

  .itemInfo {
    display: inline-block;
    margin-left: 20px;
    vertical-align: top;
  }

  .score {
    min-width: 60px;
    margin-right: 10px;
    display: inline-block;
    font-weight: bold;
    font-size: 16px;
    float: right;
    text-align: right;
  }

  .set {
    min-width: 60px;
    margin-right: 10px;
    display: inline-block;
    font-size: 13px;
    float: right;
    text-align: right;
  }
}

.form-container {
  padding-bottom: 0;
}

.create-page {
  padding-bottom: 0;

  .form-container {
    padding: 0;
  }
}

::v-deep .el-form-item {
  margin-bottom: 20px !important;
}

.el-form-item {
  margin-bottom: 20px !important;
}
.form-content {
  display: flex;
  // justify-content: space-between;
}
h3 {
  margin-left: 20px;
  margin-bottom: 20px;
  position: relative;
}
h3::after {
  content: '';
  display: inline-block;
  width: 5px;
  height: 18px;
  position: absolute;
  background-color: #366dfd;
  left: -17px;
  top: 3px;
  border-radius: 2px;
}
.left {
  padding-right: 80px;
  width: 600px;
  width: 50%;
  flex-shrink: 0;
  border-right: 5px solid #ebeef5;
  box-sizing: border-box;
  margin-right: 50px;
}
.right {
  // padding-right: 80px;
  flex-shrink: 0;
  width: 680px;
  width: 45%;
  //
}
</style>
