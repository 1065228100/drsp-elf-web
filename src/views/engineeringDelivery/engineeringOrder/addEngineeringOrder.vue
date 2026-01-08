<template>
  <div>
    <BackToLastPage ref="backToLastPage" title="新建工程工单" />
    <div class="app-container main-page create-page contentSetting">
      <div class="repairContainer">
        <!-- <div class="page-title">新建工程单</div> -->
        <div class="form-container" v-loading="loading">
          <el-form label-width="130px" ref="inspectionRef" :model="params" :rules="formRules">
            <h3 class="content-title">站点信息</h3>
            <el-form-item label="服务站点：" prop="providerId">
              <provider-select
                ref="providerSelect"
                :disabled="isProjectAdd"
                provideData
                v-model="params.providerId"
                @change="changeProvider"
                placeholder="请选择服务站点"
                @getSuccess="getSuccess"
              />
            </el-form-item>
            <FormInput
              required
              disabled
              v-model="params.ownerUserName"
              title="站点负责人"
              placeholder="请选择服务站获取站点负责人"
            />
            <h3 class="content-title">工程信息</h3>
            <FormSelect
              :disabled="isProjectAdd"
              :clearable="false"
              prop="projectId"
              title="工程名称"
              placeholder="请选择服务站获取相关站点工程"
              v-model="params.projectId"
              :options="projectList"
              @change="projectChange"
            />
            <FormInput
              required
              disabled
              v-model="params.projectTypeName"
              title="工程类型"
              placeholder="请选择工程获取工程类型"
            />
            <FormInput
              required
              disabled
              v-model="params.projectOwnerUserNames"
              title="工程负责人"
              placeholder="请选择工程获取工程负责人"
            />

            <h3 class="content-title">工单信息</h3>
            <FormSelect
              prop="stageId"
              title="工程阶段"
              v-model="params.stageId"
              @change="getMatterTypeList"
              :options="stageTypeList"
            />
            <FormSelect prop="taskTypeId" title="工程事项" v-model="params.taskTypeId" :options="taskTypeList" />
            <FormDateTimePicker
              prop="visitTime"
              title="预约上门时间"
              :picker-options="{ disabledDate: disabledDate, step: '00:15' }"
              v-model="params.visitTime"
            >
            </FormDateTimePicker>
            <FormSelect
              prop="priorityLevel"
              title="工单优先级"
              v-model="params.priorityLevel"
              :options="orderPriorityList"
            />
            <FormInput
              type="textarea"
              :rows="4"
              :maxlength="120"
              v-model="params.description"
              title="描述"
              placeholder="请输入相关描述"
            />
            <el-form-item prop="imgList" label="图片：">
              <p class="tip">最多九张</p>
              <ImgUpload :file-list.sync="params.imgList" :limit="9" />
            </el-form-item>
            <h3 class="content-title">网点信息</h3>
            <FormInput required disabled v-model="params.customerName" title="网点名称" />
            <FormInput prop="contact" v-model="params.contact" title="联系人" :maxlength="30" />
            <FormInput prop="contactTel" v-model="params.contactTel" title="联系人电话" />
            <FormInput
              required
              disabled
              v-for="(item, index) in params.properties"
              :key="index"
              v-model="item.propertiesValue"
              :title="item.propertiesName"
            />
            <el-form-item label="工作地址：" prop="contactAddress">
              <AreaSelection
                v-model="addressValue"
                :province-id.sync="params.provinceId"
                :city-id.sync="params.cityId"
                :area-id.sync="params.areaId"
                @change="changeArea"
              />
              <el-input
                type="textarea"
                disabled
                placeholder="请选择详细地址"
                v-model="params.contactAddress"
                style="margin-top: 7px"
              />
              <el-button
                :disabled="!params.areaId"
                icon="el-icon-plus"
                style="margin-top: 7px; margin-left: 5px"
                type="text"
                @click="selectPosition"
              >
                选择位置
              </el-button>
            </el-form-item>
            <el-form-item>
              <el-button @click="cancel()">取消</el-button>
              <el-button type="primary" @click="submit">提交</el-button>
            </el-form-item>
          </el-form>
        </div>
      </div>
    </div>

    <el-dialog
      custom-class="settingDialog"
      title="位置信息"
      :visible.sync="showBindAddress"
      width="1000px"
      append-to-body
    >
      <bind-map-address
        ref="bindMapAddressRef"
        v-if="showBindAddress"
        :area-code="areaInfo && areaInfo.areaCode"
        :area-list="addressValue"
      />
      <span slot="footer">
        <el-button @click="showBindAddress = false" size="small">取消</el-button>
        <el-button type="primary" @click="confirmMapAddress" size="small">确定</el-button>
      </span>
    </el-dialog>
  </div>
</template>

<script>
import ApiUser from '@/apis/user'
import ApiAllEngineering from '@/apis/engineeringDelivery/allEngineering'
import ApiAllEngineeringOrder from '@/apis/engineeringDelivery/allEngineeringOrder'
import ApiCustomer from '@/apis/customer'
import ProviderSelect from '@/components/providerSelect/index'
import CustomerSelect from '@/views/inspectionOrder/components/customerSelect.vue'
import AreaSelection from '@/components/areaSelection/index'
import { FormSelect, FormInput, FormDateRangePiceker, FormDateTimePicker } from '@/components/form'
import ImgUpload from '@/components/imgUpload/mutiple'
import { addOrderFormRules, orderPriorityList } from './formdes'
import Utils from '@/utils'
import BackToLastPage from '@/components/backToLastPage/index'
import BindMapAddress from '@/components/bindMapAddress/index'
import ApiEngineering from '@/apis/engineering'
import UtilsTool from '@/utils/tool'
export default {
  name: 'inspectionCreate',
  components: {
    ProviderSelect,
    CustomerSelect,
    AreaSelection,
    FormSelect,
    FormInput,
    FormDateRangePiceker,
    BackToLastPage,
    FormDateTimePicker,
    ImgUpload,
    BindMapAddress
  },
  data() {
    return {
      loading: false,
      projectList: [], //全部工程列表
      formRules: addOrderFormRules,
      disabledDate: UtilsTool.beforeCurrentDay,
      params: {
        providerId: '',
        ownerUserName: '',
        ownerUserTel: '',
        sCustomerId: [],
        customerId: '',
        priorityLevel: 'NORMAL',
        visitTime: '',
        imgList: [],
        stageId: '',
        taskTypeId: '',
        contactAddress: ''
      },
      orderPriorityList,
      orderDetail: {},
      childCustomerInfo: {},
      stageTypeList: [], //工程阶段列表
      taskTypeList: [], //工程事项列表
      addressValue: '',
      showBindAddress: false,
      isProjectAdd: false, // 是否过从工程详情过来新建工单
      userInfo: {}
    }
  },
  computed: {
    areaInfo() {
      if (this.addressValue && this.addressValue.length === 3) {
        return this.addressValue[1]
      }
      return null
    }
  },
  created() {
    this.params.visitTime = this.getVisitTime() // 默认预约时间
    this.getProjectInfo()
  },
  methods: {
    // 获取项目详情(从工程详情——>新建工单)，需要默认填充站点、工程信息、网点信息
    async getProjectInfo() {
      let projectNo = this.$route.query && this.$route.query.projectOrderNo
      let projectId = this.$route.query && this.$route.query.projectId
      if (!projectNo) return
      this.isProjectAdd = true
      this.params.projectId = projectId
      await ApiEngineering.engineeringProjectDetail({ orderNo: projectNo }).then(async (res) => {
        // 所属服务站点(站点id, 负责人姓名、负责人电话)
        await this.changeProvider(res.providerId, { adminName: res.ownerUserName, adminContactTel: res.ownerUserTel })
        this.params.priorityLevel = 'NORMAL' // 优先级默认一般
        this.params.visitTime = this.getVisitTime() // 时间默认当前时间后推3小时
        // 工程信息
        this.params.projectId = projectId
        this.projectChange(res.id)
      })
    },
    async getSuccess() {
      let projectId = this.$route.query && this.$route.query.projectId
      if (!projectId) {
        const res = await ApiUser.userInfo()
        this.userInfo = res
        this.params.providerId = res.orgId
        const dom = this.$refs.providerSelect
        const selectData = dom.findNodeById(dom.trees, this.params.providerId)
        this.changeProvider(this.params.providerId, selectData)
      }
    },
    // 获取当前时间往后推3小时时间（默认预约时间）
    getVisitTime() {
      const now = new Date()
      // 增加3小时
      now.setHours(now.getHours() + 3)
      // 格式化日期和时间
      const year = now.getFullYear()
      const month = String(now.getMonth() + 1).padStart(2, '0')
      const day = String(now.getDate()).padStart(2, '0')
      const hours = String(now.getHours()).padStart(2, '0')
      const minutes = String(now.getMinutes()).padStart(2, '0')
      // 拼接成所需格式
      const formattedTime = `${year}-${month}-${day} ${hours}:${minutes}`
      return formattedTime
    },
    //服务站切换事件
    async changeProvider(e, event) {
      this.$set(this, 'params', {
        visitTime: this.params.visitTime,
        priorityLevel: this.params.priorityLevel,
        contactAddress: ''
      })
      // this.params = {}
      this.params.providerId = e
      this.params.stageId = ''
      this.params.taskTypeId = ''
      this.params.ownerUserName = event.adminName
      this.params.ownerUserTel = event.adminContactTel
      this.projectList = []
      await this.getEngineeringProjectList()
      this.$nextTick(() => {
        this.$refs['inspectionRef'].clearValidate()
      })
    },
    //获取项目列表
    async getEngineeringProjectList() {
      const res = await ApiAllEngineering.getEngineeringProjectList({
        providerId: this.params.providerId,
        status: 'UNDER_CONSTRUCTION',
        includeChildAll: false
      })
      this.projectList = res.result.map((item) => ({ ...item, label: item.name, key: item.id }))
    },
    //工程切换事件
    async projectChange(e) {
      const item = this.projectList.find((i) => i.key === e)
      const data = await ApiCustomer.getCustomerInfo({ id: item.customerId })
      // 省市区赋值

      const { projectTypeName, projectTypeId, projectOwnerUserNames, customerId, customerName, contact, contactTel } =
        item
      this.params = {
        ...this.params,
        projectTypeName,
        projectTypeId,
        projectOwnerUserNames,
        customerId,
        customerName,
        contact,
        contactTel,
        provinceId: data.province,
        cityId: data.city,
        areaId: data.area
      }
      if (data.pointInfo) {
        const pointInfo = JSON.parse(data.pointInfo)
        // this.params.pointInfo = pointInfo
        this.$set(this.params, 'pointInfo', pointInfo)
        setTimeout(() => {
          this.params.contactAddress = pointInfo.fullAddress
          //防止contactAddress被清空
        }, 0)
      } else {
        this.$set(this.params, 'pointInfo', {})
        // this.params.pointInfo = {}
        setTimeout(() => {
          this.params.contactAddress = ''
        }, 0)
      }
      this.getStageTypeList()
    },
    //获取工程阶段长列表
    async getStageTypeList() {
      console.log('222-this.params.projectId', this.params.projectId)
      this.params.stageId = ''
      this.params.taskTypeId = ''
      const data = await ApiAllEngineeringOrder.getStageTypeList({ projectId: this.params.projectId })
      const stageTypeList = data || []
      stageTypeList.forEach((v) => {
        v.key = v.stageId
        v.label = v.stageName
      })
      this.stageTypeList = stageTypeList
    },
    //获取工程事项长列表
    async getMatterTypeList(stageId) {
      this.params.taskTypeId = ''
      if (stageId) {
        const data = await ApiAllEngineeringOrder.getMatterTypeList({ stageId, projectId: this.params.projectId })
        const taskTypeList = data || []
        taskTypeList.forEach((v) => {
          v.key = v.taskTypeId
          v.label = v.taskTypeName
        })
        this.taskTypeList = taskTypeList
      } else {
        this.params.stageId = ''
      }
    },
    changeArea() {
      this.params.contactAddress = ''
      this.params.pointInfo = {}
    },
    //地图选择事件
    confirmMapAddress() {
      if (!this.$refs.bindMapAddressRef.markerInfo || !this.$refs.bindMapAddressRef.markerInfo.location) {
        this.$message.info('请地图选择具体地址')
        return
      }
      this.showBindAddress = false
      let { fullAddress, location } = this.$refs.bindMapAddressRef.markerInfo
      this.params.contactAddress = fullAddress
      this.params.pointInfo = { fullAddress, location }
    },
    //创建工单
    submit() {
      this.$refs.inspectionRef.validate(async (valid) => {
        if (!valid) return false
        try {
          this.loading = true
          const params = { ...this.params }
          params.imgList = params.imgList || []
          params.imgList = params.imgList.map((v) => v.url)
          params.pointInfo = JSON.stringify(params.pointInfo)
          await ApiAllEngineeringOrder.engineeringOrderCreate(params)
          this.$message.success('工程单创建成功')
          this.cancel()
        } catch (err) {
          console.log(err)
          this.loading = false
          err.errMsg && this.$message.error(err.errMsg)
        }
      })
    },
    selectPosition() {
      this.showBindAddress = true
      this.$nextTick(() => {
        this.$refs.bindMapAddressRef.markerInfo = this.params.pointInfo
      })
    },
    cancel() {
      this.loading = false
      // 从工程详情来，回工程详情
      if (this.isProjectAdd) {
        this.$router.replace({
          path: '/allEngineering/engineeringDetail',
          query: { orderNo: this.$route.query && this.$route.query.projectOrderNo }
        })
        // 从工单列表来，回工单列表
      } else {
        this.$router.replace('/engineeringOrder')
      }
    },
    timeFormat(value) {
      return Utils.timeFormat(value, 'YYYY-MM-DD')
    }
  }
}
</script>
<style scoped lang="scss">
.create-page {
  padding: 0 0 60px;

  .page-title {
    height: 50px;
    line-height: 30px;
    padding: 10px 20px;
    font-size: 15px;
    font-weight: bold;
    border-bottom: 1px solid #ddd;
  }

  .form-container {
    padding: 20px;

    .content-title {
      padding-bottom: 20px;
      font-size: 16px;
      font-weight: bold;
    }
  }
}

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

.form-container {
  .el-form-item {
    max-width: 600px;

    .el-date-editor.el-input,
    .el-cascader {
      width: 100%;
    }

    .el-select {
      width: 100%;
    }
  }

  .el-form-item.auto-item {
    max-width: none;
  }
}

/deep/ .el-select {
  width: 100%;
}
</style>
