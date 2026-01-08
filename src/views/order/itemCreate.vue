<template>
  <div class="app-container main-page create-page">
    <div class="page-title">新建事项</div>
    <div class="form-container" v-cLoading="loading">
      <el-form label-width="120px" ref="repairRef" :model="formParams" :rules="formRules">
        <div class="order-content">
          <p class="content-title">事项基本信息</p>
          <el-form-item label="事项名称" prop="name">
            <el-input v-model="formParams.name" placeholder="请输入事项名称" />
          </el-form-item>
          <el-form-item label="事项类型:" prop="typeId">
            <el-select v-model="formParams.typeId" placeholder="请选择事项类型">
              <el-option v-for="(item, index) in matterTypeList" :key="index" :label="item.name" :value="item.id" />
            </el-select>
          </el-form-item>
          <FormSelect
            prop="priorityLevel"
            title="工单优先级"
            v-model="formParams.priorityLevel"
            :options="orderPriorityList"
          />
          <el-form-item label="计划时间:" prop="planTime">
            <el-date-picker
              type="daterange"
              v-model="formParams.planTime"
              range-separator="~"
              start-placeholder="开始日期"
              end-placeholder="结束日期"
              style="width: 480px"
            />
          </el-form-item>
          <el-form-item label="事项描述:" prop="description">
            <el-input type="textarea" :row="4" v-model="formParams.description" placeholder="请输入200字以内的描述" />
          </el-form-item>
          <el-form-item label="事项图片:">
            <span>最多20张</span>
          </el-form-item>
          <el-form-item prop="imgList">
            <img-upload :file-list.sync="imgList" :limit="20" />
          </el-form-item>
        </div>
        <div class="serve-station">
          <p class="content-title">负责站点</p>
          <el-form-item label="服务站点:" prop="providerId">
            <provider-select v-model="formParams.providerId" @change="changeProvider" />
          </el-form-item>
          <el-form-item label="负责人:" prop="ownerUserNo">
            <el-select v-model="formParams.ownerUserNo" placeholder="请选择负责人">
              <el-option v-for="(item, index) in providerUsers" :key="index" :label="item.name" :value="item.userNo" />
            </el-select>
          </el-form-item>
          <el-form-item>
            <el-button type="primary" @click="tapSubmit">确定新建</el-button>
          </el-form-item>
        </div>
      </el-form>
    </div>
  </div>
</template>

<script>
import ImgUpload from '../../components/imgUpload/index'
import AreaSelection from '../../components/areaSelection/index'
import ServeSelection from './components/serveSelection'
import ApiDevice from '@/apis/device'
import ApiRepair from '@/apis/repair'
import ApiProvider from '@/apis/provider'
import ApiCustomer from '@/apis/customer'
import ApiMatter from '@/apis/matter'
import { phoneValidator } from '@/utils/validators'
import CustomerSelect from '../../components/customerSelect/index'
import ProviderSelect from '../../components/providerSelect/index'
import Utils from '@/utils'
import UtilsTool from '@/utils/tool'
import HandleCustomerInfo from './components/handleCustomerInfo'
import dayjs from 'dayjs'
import { FormSelect } from '@/components/form'
import { orderPriorityList } from './formdes'
const faultTypes = [
  { label: '摄像头损坏', prop: '1' },
  { label: '线路短路', prop: '2' },
  { label: '电压共计不足', prop: '3' }
]

function getRules() {
  return {
    name: [{ required: true, message: '请输入事项名称' }],
    typeId: [{ required: true, message: '请选择事项类型' }],
    priorityLevel: [{ required: true, message: '请选择工单优先级' }],
    planTime: [
      {
        type: 'array',
        required: true,
        validator: (rule, value, callback) => {
          if (!value || !value.length) {
            return callback(new Error('请选择计划时间'))
          } else if (value[1]) {
            let nowBegin = dayjs().startOf('day').toDate()
            if (nowBegin > value[1]) {
              return callback(new Error('结束时间不能选以前的时间'))
            }
          }
          return callback()
        }
      }
    ],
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
  data() {
    return {
      orderPriorityList,
      disabledDate: UtilsTool.beforeCurrentDay,
      faultTypes,
      formRules: getRules.call(this),
      loading: false,
      deviceList: [],
      deviceFaultList: [],
      imgList: [],
      contactAddress: '',
      supervisorId: '',
      providerUsers: [],
      formParams: {
        name: '',
        typeId: '',
        startTime: null,
        endTime: null,
        description: '', //故障描述
        imgList: [], //故障图片
        providerId: '', //服务站点
        ownerUserNo: '', //负责人
        priorityLevel: 'NORMAL'
      },
      matterTypeList: []
    }
  },
  computed: {
    currentUserNo() {
      return this.$store.getters.userNo
    }
  },
  mounted() {
    this.queryDeviceFaultList()
    this.getMatterTypeList()
  },
  methods: {
    getMatterTypeList() {
      ApiMatter.matterTypeList({}).then((res) => {
        this.matterTypeList = res.result
      })
    },
    tapSubmit() {
      this.$refs['repairRef'].validate((valid) => {
        if (valid) {
          // 验证通过 三个地址信息
          const queryParams = JSON.parse(JSON.stringify(this.formParams))
          queryParams.startTime = this.formParams.planTime[0]
          queryParams.imgList = this.imgList.map((x) => {
            return x.url
          })
          queryParams.endTime = this.formParams.planTime[1]
          delete queryParams.planTime
          ApiMatter.matterOrderCreate(queryParams)
            .then(() => {
              this.$message.success('事项单创建成功')
              this.loading = false
              this.$router.back()
            })
            .catch((err) => {
              this.loading = false
              err.errMsg && this.$message.error(err.errMsg)
            })
        }
      })
    },
    changeProvider(id, currentInfo, code) {
      //code为true时currentInfo为对象，false为字符串
      if (code) {
        this.formParams.providerId = id
        this.supervisorId = currentInfo.supervisorId
      }
      this.providerUsers = []
      this.formParams.ownerUserNo = ''
      id &&
        ApiProvider.employeeList({ id: id })
          .then((res) => {
            this.providerUsers = res.result || []
            let selfItem = this.providerUsers.find((item) => item.userNo === this.supervisorId)
            if (selfItem && selfItem.userNo) {
              this.formParams.ownerUserNo = selfItem.userNo
            }
          })
          .catch((err) => {
            err.errMsg && this.$message.error(err.errMsg)
          })
    },
    queryDeviceFaultList() {
      this.loading = true
      ApiDevice.deviceFaultList({ type: 2 })
        .then((res) => {
          this.loading = false
          this.$log(res)
          this.deviceList = res.result || []
        })
        .catch((err) => {
          this.loading = false
          err.errMsg && this.$message.error(err.errMsg)
        })
    },
    changeDevice() {
      this.formParams.faultTypeId = ''
      this.deviceFaultList = []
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
@import './style/orderCreate';
</style>
<style scoped lang="scss"></style>
