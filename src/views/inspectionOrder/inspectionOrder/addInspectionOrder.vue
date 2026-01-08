<template>
  <div>
    <BackToLastPage ref="backToLastPage" title="新建巡检单" />
    <div class="app-container main-page create-page contentSetting">
      <div class="repairContainer">
        <div class="page-title">新建巡检单</div>
        <div class="form-container" v-loading="loading">
          <el-form label-width="130px" ref="inspectionRef" :model="params" :rules="formRules">
            <h3 class="content-title">所属服务站点</h3>
            <el-form-item label="服务站点：" prop="providerId">
              <provider-select
                :disabled="maintainPlanId"
                provideData
                v-model="params.providerId"
                @change="changeProvider"
                placeholder="请选择服务站点"
              />
            </el-form-item>
            <FormInput
              required
              disabled
              v-model="params.ownerUserName"
              title="站点负责人"
              placeholder="请选择服务站获取站点负责人"
            />
            <h3 class="content-title">任务信息</h3>
            <FormSelect
              :disabled="maintainPlanId"
              :clearable="false"
              prop="maintainPlanId"
              title="任务名称"
              placeholder="请选择服务站获取相关站点巡检任务"
              v-model="params.maintainPlanId"
              :options="inspectionTaskList"
              @change="taskChange"
            />
            <FormInput
              required
              disabled
              v-model="params.cycle"
              title="巡检周期"
              placeholder="请选择巡检任务获取巡检周期"
            />
            <FormDateRangePiceker disabled title="巡检起止日期" prop="planTime" v-model="params.planTime" />
            <h3 class="content-title">项目信息</h3>
            <FormInput
              required
              disabled
              v-model="params.maintainName"
              title="项目名称"
              placeholder="请选择巡检任务获取项目名称"
            />
            <FormInput
              required
              disabled
              v-model="params.customerTenantName"
              title="客户商"
              placeholder="请选择巡检任务获取所属客户商"
            />
            <FormInput
              required
              disabled
              v-model="params.customerName"
              title="合同方"
              placeholder="请选择巡检任务获取合同方"
            />
            <h3 class="content-title">网点信息</h3>
            <el-form-item label="请选择网点名称：" prop="sCustomerId">
              <CustomerSelect
                ref="customerSelect"
                placeholder="请选择巡检任务获取网点列表"
                v-model="params.sCustomerId"
                @change="changeCustomer"
              />
            </el-form-item>
            <FormInput required disabled v-model="params.contact" title="负责人" placeholder="请选择网点获取负责人" />
            <FormInput
              required
              disabled
              v-model="params.contactTel"
              title="负责人电话"
              placeholder="请选择网点获取负责人电话"
            />
            <FormInput
              required
              disabled
              v-for="(item, index) in params.properties"
              :key="index"
              v-model="item.propertiesValue"
              :title="item.propertiesName"
            />
            <el-form-item label="网点地址：" prop="address">
              <AreaSelection
                disabled
                :province-id.sync="params.province"
                :city-id.sync="params.city"
                :area-id.sync="params.area"
              />
              <el-input
                style="margin-top: 10px"
                disabled
                :value="params.address ? params.address.replace(/\$/g, '') : ''"
                placeholder="请选择网点获取详细地址"
              ></el-input>
            </el-form-item>
            <el-form-item>
              <el-button @click="cancel()">取消</el-button>
              <el-button type="primary" @click="submit">提交</el-button>
            </el-form-item>
          </el-form>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import ApiInspection from '@/apis/inspection'
import ProviderSelect from '@/components/providerSelect/index'
import CustomerSelect from '@/views/inspectionOrder/components/customerSelect.vue'
import AreaSelection from '@/components/areaSelection/index'
import { FormSelect, FormInput, FormDateRangePiceker } from '@/components/form'
import { addOrderFormRules } from './formdes'
import Utils from '@/utils'
import BackToLastPage from '@/components/backToLastPage/index'

export default {
  name: 'inspectionCreate',
  components: {
    ProviderSelect,
    CustomerSelect,
    AreaSelection,
    FormSelect,
    FormInput,
    FormDateRangePiceker,
    BackToLastPage
  },
  data() {
    return {
      loading: false,
      inspectionTaskList: [],
      formRules: addOrderFormRules,
      params: {
        providerId: '',
        ownerUserName: '',
        ownerUserTel: '',
        maintainPlanId: '',
        sCustomerId: [],
        zCustomerId: ''
      },
      orderDetail: {},
      childCustomerInfo: {}
    }
  },
  computed: {
    maintainPlanId() {
      return this.$route.query.maintainPlanId
    }
  },
  mounted() {
    if (this.maintainPlanId) {
      this.getOrderDetail()
    }
  },
  methods: {
    //获取巡检任务详情
    async getOrderDetail() {
      try {
        this.loading = true
        const res = await ApiInspection.getInspectionTaskDetail({ maintainPlanId: this.maintainPlanId })
        this.loading = false
        this.params = {
          ...this.params,
          ...res
        }
        this.orderDetail = res
        this.getInspectionTaskList()
      } catch (err) {
        this.$log.error(err)
        this.loading = false
        err.errMsg && this.$message.error(err.errMsg)
      }
    },
    //服务站切换事件
    changeProvider(e, event) {
      this.params = {}
      this.params.maintainPlanId = ''
      this.params.providerId = e
      this.params.sCustomerId = []
      this.params.ownerUserName = event.adminName
      this.params.ownerUserTel = event.adminContactTel
      this.inspectionTaskList = []
      this.getInspectionTaskList()
      this.$refs.customerSelect.clearList()
    },
    //获取任务列表
    async getInspectionTaskList() {
      const res = await ApiInspection.getInspectionTaskList({
        providerId: this.params.providerId,
        includeChildAll: false,
        status: 1
      })
      this.inspectionTaskList = res.result.map((item) => ({ ...item, label: item.taskName, key: item.id }))
      if (this.maintainPlanId) {
        this.params.maintainPlanId = this.maintainPlanId
        this.taskChange(this.maintainPlanId)
      }
    },
    //网点切换事件
    async changeCustomer(e, target) {
      this.params.sCustomerId = e
      const data = await ApiInspection.getOrgConfigInfoList({ orgId: target.id })
      this.params.zCustomerId = target.id || ''
      this.params.properties = data || []
      this.params = { ...this.params, ...target, providerId: this.params.providerId }
    },
    //巡检任务切换事件
    taskChange(e) {
      const item = this.inspectionTaskList.find((i) => i.key === e)
      const { providerId, ownerUserName, ownerUserTel, maintainPlanId } = this.params
      this.params = {
        providerId,
        ownerUserName,
        ownerUserTel,
        maintainPlanId,
        sCustomerId: [],
        ...item
      }
      this.params.planTime = [
        Utils.timeFormat(item.startTime, 'YYYY-MM-DD'),
        Utils.timeFormat(item.endTime, 'YYYY-MM-DD')
      ]
      e && this.$refs.customerSelect.queryCustomerTree(item.id)
    },
    //创建工单
    submit() {
      this.$refs.inspectionRef.validate(async (valid) => {
        if (!valid) return false
        try {
          const { providerId, ownerUserName, ownerUserTel, maintainPlanId, zCustomerId } = this.params
          const params = {
            providerId,
            ownerUserName,
            ownerUserTel,
            maintainPlanId,
            customerIds: [zCustomerId]
          }
          this.loading = true
          await ApiInspection.inspectionOrderCreate(params)
          this.$message.success('巡检单创建成功')
          this.cancel()
        } catch (err) {
          this.loading = false
          err.errMsg && this.$message.error(err.errMsg)
        }
      })
    },
    cancel() {
      this.loading = false
      this.$router.go(-1)
    },
    timeFormat(value) {
      return Utils.timeFormat(value, 'YYYY-MM-DD')
    }
  }
}
</script>
<style lang="scss">
@import '../style/orderCreate';
</style>
<style scoped lang="scss">
.create-page {
  padding: 0 20px 20px;
  height: calc(100vh - 56px);
  overflow-y: auto;
  background-color: transparent;

  .repairContainer {
    background-color: transparent;
    margin: 18px;
    background: #ffffff;
    box-shadow: 0px 2px 10px 0px rgba(12, 31, 80, 0.08);
    border-radius: 4px;
    padding-right: 20px;
    padding-bottom: 10px;
  }
}
</style>
