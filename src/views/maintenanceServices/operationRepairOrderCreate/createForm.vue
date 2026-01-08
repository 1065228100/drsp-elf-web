<template>
  <div class="app-container main-page create-page">
    <div class="form-container" v-cLoading="loading">
      <el-form
        :disabled="source != 0"
        size="normal"
        label-width="130px"
        ref="repairRef"
        :model="formParams"
        :rules="formRules"
      >
        <div class="order-content">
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
        </div>
        <handle-customer-info
          :source="source"
          @queryServiceSceneList="queryServiceSceneList"
          ref="customerInfo"
          :isReadyConfirm="isReadyConfirm"
        />
      </el-form>
    </div>
  </div>
</template>

<script>
import ApiBaseInfo from '@/apis/baseInfo'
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
    sceneId: [{ required: true, message: '请选择服务场景' }], // 服务场景
    deviceNameId: [{ required: true, message: '请选择设备' }],
    deviceAliasName: [
      {
        pattern: /^[a-zA-Z0-9_\-\u4e00-\u9fa5@()]{2,30}$/,
        message: '设备名称支持中文、英文字母、数字、下划线、短划线、at和英文圆括号，长度为2~30个字符',
        trigger: 'blur'
      }
    ],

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
  name: 'repairCreate',
  components: {
    ProviderSelect,
    CustomerSelect,
    ServeSelection,
    AreaSelection,
    ImgUpload,
    HandleCustomerInfo,
    FormSelect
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
    isReadyConfirm: Boolean,
    source: {}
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
        deviceNameId: '',
        deviceAliasName: '',
        faultTypeId: '',
        description: '',
        priorityLevel: null,
        visitTime: '',
        faultImgList: []
      },
      baseList: [{}],
      repairContentList: [],
      selectRepairContentList: [],
      resultRepairContentList: [],
      applicationList: [],
      serviceSceneList: [] // 服务场景列表
    }
  },
  computed: {},
  mounted() {
    // this.queryServiceSceneList()
    this.queryBaseScore()
    this.queryRepairContentList()
    this.initData()
  },
  methods: {
    // 获取服务场景list
    async queryServiceSceneList(orgId) {
      if (orgId) {
        this.formParams.customerId = orgId
        this.serviceSceneList = []
        this.deviceList = []
        this.deviceFaultList = []
        if (this.formParams && typeof this.formParams === 'object') {
          this.$set(this.formParams, 'sceneId', '')
          this.$set(this.formParams, 'deviceNameId', '')
          this.$set(this.formParams, 'faultTypeId', '')
        }
      }
      try {
        const res = await ApiBaseInfo.serviceSceneListAPI({ orgId: orgId || this.formParams.customerId })
        this.serviceSceneList = res
      } catch (error) {
        error.errMsg && this.$message.error(error.errMsg)
      }
    },
    chanserviceScene(val) {
      this.formParams.deviceNameId = ''
      this.deviceList = []
      this.formParams.faultTypeId = ''
      this.deviceFaultList = []

      this.queryDeviceFaultList()

      this.$refs.customerInfo.getExternalServiceProvider(this.formParams.customerId, this.formParams.sceneId, true)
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
    getInitialData() {
      ApiRepair.orderDetail({ orderNo: this.orderNo })
        .then(async (result) => {
          this.formParams = {
            sceneId: result.sceneId,
            deviceNameId: result.deviceNameId,
            orderNo: result.orderNo,
            deviceAliasName: result.deviceAliasName,
            faultTypeId: result.faultTypeId,
            description: result.description,
            priorityLevel: result.priorityLevel,
            visitTime: result.visitTimeDesc,
            customerId: result.customerId
          }
          this.queryServiceSceneList() // 刷新服务场景列表
          await this.queryDeviceFaultList() // 刷新故障列表 2.8.1
          await this.getDeviceFaultList() // 刷新故障列表 2.8.1
          const now = dayjs() // 当前时间
          let nowTime = now.format('YYYY-MM-DD HH:mm')
          if (this.formParams.visitTime < nowTime) {
            const timePlus3Hours = now.add(3, 'hour').format('YYYY-MM-DD HH:mm')
            this.formParams.visitTime = timePlus3Hours
          }

          this.faultImgList =
            result.faultImgList && result.faultImgList.length
              ? result.faultImgList.map((x) => {
                  return {
                    url: x
                  }
                })
              : []
          // this.getDevice()
          this.$refs.customerInfo.formParams = {
            customerId: result.customerId,
            contact: result.contact,
            contactTel: result.contactTel,
            detailAddress: result.address.replaceAll('$', ''),
            provinceId: result.provinceId,
            cityId: result.cityId,
            areaId: result.areaId,
            tenantId: result.tenantId,
            orgId: result.orgId // 新增字段orgId
          }

          this.$refs.customerInfo.getExternalServiceProvider(result.customerId, result.sceneId)
        })
        .catch((err) => {
          this.$log.error(err)
          this.pageLoading = false
          err.errMsg && this.$message.error(err.errMsg)
        })
    },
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
      if (this.$refs.customerInfo) {
        this.$refs.customerInfo.validationFormParams()
        data = this.$refs.customerInfo.formParams
        valid = this.$refs.customerInfo.isValid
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
      // this.loading = true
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
    async changeDevice() {
      this.formParams.faultTypeId = ''
      this.deviceFaultList = []
      this.getDeviceFaultList()
      // this.formParams.faultTypeId = ''
      // this.deviceFaultList = []
      // if (this.formParams.deviceNameId) {
      //   ApiDevice.deviceFaultList({ type: 3, pid: this.formParams.deviceNameId })
      //     .then((res) => {
      //       this.deviceFaultList = res.result
      //     })
      //     .catch((err) => {
      //       err.errMsg && this.$message.error(err.errMsg)
      //     })
      // }
    },
    // 获取设备故障列表
    async getDeviceFaultList() {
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
</style>
