<template>
  <div class="app-container main-page create-page contentSetting">
    <div class="form-container" v-loading="loading">
      <el-form label-width="140px" ref="inspectionRef" :model="params" :rules="formRules">
        <h3 class="content-title">项目信息</h3>
        <FormSelect
          :disabled="disabledMaintain"
          prop="maintainId"
          title="项目名称"
          v-model="params.maintainId"
          :options="maintainList"
          @change="handleMaintainChange"
        />
        <FormInput
          prop="customerTenantId"
          disabled
          v-model="params.customerTenantName"
          title="客户商"
          placeholder="请选择项目获取对应客户商"
        />
        <FormInput
          prop="customerId"
          disabled
          v-model="params.customerName"
          title="合同方"
          placeholder="请选择项目获取对应合同方"
        />
        <h3 class="content-title">任务信息</h3>
        <FormInput
          prop="taskName"
          maxlength="30"
          v-model="params.taskName"
          title="任务名称"
          placeholder="请输入任务名称"
        />
        <FormSelect prop="templateId" title="巡检内容" v-model="params.templateId" :options="templateList" />
        <el-form-item label="巡检范围：" prop="customerIds">
          <el-button :disabled="!params.customerName" type="text" @click="selectRange">选择巡检范围</el-button>
        </el-form-item>
        <FormSelect
          prop="cycle"
          v-model="params.cycle"
          :options="circularList"
          title="巡检周期"
          placeholder="请选择项目获取对应巡检周期"
          @change="circularToRange"
        />
        <FormDateRangePiceker title="巡检起止日期" prop="planTime" v-model="params.planTime" />
        <h3 class="content-title">站点信息</h3>
        <el-form-item label="服务站点：" prop="providerId">
          <ProviderSelect
            v-model="params.providerId"
            provideData
            @change="changeProvider"
            placeholder="请选择服务站点"
          />
        </el-form-item>
        <FormInput
          prop="ownerUserName"
          disabled
          v-model="params.ownerUserName"
          title="站点负责人"
          placeholder="请选择服务站点获取对应站点负责人"
        />
      </el-form>
    </div>
    <!-- 选择巡检范围弹窗 -->
    <SelectInspectRangeDialog ref="selectInspectRangeDialog" @submit="selectSubmit"></SelectInspectRangeDialog>
  </div>
</template>

<script>
import ElfTable from '@/components/elfTable'
import ApiInspection from '@/apis/inspection'
import ProviderSelect from '@/components/providerSelect/index'
import PagiPopList from '@/components/pagiPopList'
import { FormSelect, FormInput, FormDateRangePiceker } from '@/components/form'
import Utils from '@/utils'
import { getCircularList, circularToRange } from '@/views/inspectionOrder/inspectionProjects/formdes.js'
import SelectInspectRangeDialog from '@/views/inspectionOrder/inspectionTasks/component/selectInspectRangeDialog.vue'
import { addTaskRules } from '@/views/inspectionOrder/inspectionTasks/formdes.js'
export default {
  name: 'inspectionCreate',
  components: {
    ProviderSelect,
    ElfTable,
    PagiPopList,
    FormSelect,
    FormInput,
    FormDateRangePiceker,
    SelectInspectRangeDialog
  },
  data() {
    return {
      loading: false,
      isCreate: false, //当前是否为创建
      pickerOptions: {
        //时间限制不能选之前的//去掉，不用限制之前的时间
        disabledDate(time) {
          return time.getTime() < Date.now() - 8.64e7
        }
      },
      formRules: addTaskRules,
      params: {
        maintainId: '',
        customerTenantId: '',
        customerId: '',
        taskName: '',
        templateId: '',
        customerIds: [],
        cycle: '',
        planTime: [],
        providerId: '',
        ownerUserName: ''
      },
      maintainList: [], //项目列表
      customerList: [], //合同方列表
      templateList: [], //模板列表
      circularList: [] //巡检周期列表
    }
  },
  computed: {
    maintainId() {
      return this.$route.query.maintainId
    },
    disabledMaintain() {
      return !!this.maintainId || this.isCreate
    }
  },
  created() {
    this.queryMaintainList()
    this.getInspectiontemplateList()
  },
  mounted() {},
  methods: {
    //合并参数，给使用该组件的编辑弹窗使用
    initParams(info) {
      this.isCreate = true
      info.customerIds = info.customers.map((v) => v.id)
      this.params = {
        ...this.params,
        ...info
      }
      this.params.cycle = info.cycle
      if (info.frequency == 5) {
        this.params.planTime = [info.startTimeDesc, info.endTimeDesc]
      } else {
        this.circularToRange(info.cycle)
      }
    },
    /// ************** 1.进场请求  **************
    //1.1进场请求 - 获取项目列表
    async queryMaintainList() {
      const res = await ApiInspection.getInspectionList({ status: 'IN_PROGRESS' })
      const maintainList = res.result || []

      this.maintainList = maintainList.map((v) => ({ ...v, label: v.name, key: v.id }))
      if (this.maintainId) {
        this.handleMaintainChange(this.maintainId)
        this.params.maintainId = this.maintainId
      }
      if (this.isCreate) {
        const arr = maintainList.find((v) => v.id === this.params.maintainId)
        const { frequency, beginTime, endTime } = arr
        if (frequency == 5) {
          this.circularList = [{ key: '自定义', label: '自定义' }]
        } else {
          this.circularList = getCircularList(frequency, this.timeFormat(beginTime), this.timeFormat(endTime))
        }
      }
    },
    //1.2进场请求 - 获取模板列表
    async getInspectiontemplateList() {
      const res = await ApiInspection.getInspectiontemplateList({})
      const templateList = res.result || []
      this.templateList = templateList.map((v) => ({ ...v, label: v.name, key: v.id }))
    },

    /// ************** 2.表单操作  **************
    //2.1表单操作 - 项目切换事件
    handleMaintainChange(e) {
      const item = this.maintainList.find((v) => v.id === e)
      if (!this.disabledMaintain) {
        this.params.customerTenantId = ''
        this.params.customerId = ''
        this.params.customerTenantName = ''
        this.params.customerName = ''
        this.params.cycle = ''
        this.params.planTime = []
        this.params.customerIds = []
      }
      if (item) {
        setTimeout(() => {
          const { frequency, beginTime, endTime, customerTenantId, customerId, customerTenantName, customerName } = item
          if (frequency == 5) {
            this.circularList = [{ key: '自定义', label: '自定义' }]
          } else {
            this.circularList = getCircularList(frequency, this.timeFormat(beginTime), this.timeFormat(endTime))
          }
          this.params.frequency = frequency
          this.params.customerTenantId = customerTenantId
          this.params.customerId = customerId
          this.params.customerTenantName = customerTenantName
          this.params.customerName = customerName
        }, 0)
      }
    },
    //2.2表单操作 - 选择巡检范围
    selectRange() {
      this.$refs.selectInspectRangeDialog.init(this.params.customerId, this.params.customerIds)
    },
    //2.3表单操作 - 巡检周期改变事件，获取巡检起止日期
    circularToRange(e) {
      const range = circularToRange(this.params.frequency, e)
      this.params.planTime = range
    },
    //2.4表单操作 - 选择巡检范围确定回调事件
    selectSubmit(e) {
      this.params.customerIds = e
    },
    //2.5表单操作 - 服务站点修改事件
    changeProvider(e, event) {
      this.params.ownerUserName = e ? event.adminName : ''
      this.params.ownerUserTel = e ? event.adminContactTel : ''
    },

    /// **************  3.确认取消操作  **************
    //3.1确认取消操作 - 提交
    create() {
      this.$refs.inspectionRef.validate(async (valid) => {
        if (!valid) {
          this.$emit('onError')
          return false
        }
        const instance = this.$loading({
          text: '信息提交中，请稍等...',
          background: 'rgba(0, 0, 0, 0.2)'
        })
        try {
          const params = { ...this.params }
          params.beginTime = this.params.planTime[0]
          params.endTime = this.params.planTime[1]
          if (this.isCreate) {
            params.maintainPlanId = params.id
            await ApiInspection.inspectionTaskModify(params)
            this.$message.success('巡检任务编辑成功')
          } else {
            await ApiInspection.inspectionTaskCreate(params)
            this.$message.success('巡检任务创建成功')
          }
          this.onCancel()
          instance && instance.close()
          this.$emit('onSuccess')
        } catch (err) {
          instance && instance.close()
          this.$emit('onError')
          err.errMsg && this.$message.error(err.errMsg)
        }
      })
    },
    onCancel() {
      this.params = {
        maintainId: '',
        customerTenantId: '',
        customerId: '',
        taskName: '',
        templateId: '',
        customerIds: [],
        cycle: '',
        planTime: [],
        providerId: '',
        ownerUserName: ''
      }
      this.$refs.selectInspectRangeDialog.show = false
    },
    timeFormat(value) {
      return Utils.timeFormat(value, 'YYYY-MM-DD')
    }
  }
}
</script>
<style lang="scss">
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

    .el-select {
    }
  }
}
</style>
<style scoped lang="scss"></style>
