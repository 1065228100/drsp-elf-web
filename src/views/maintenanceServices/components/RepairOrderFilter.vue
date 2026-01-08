<template>
  <div>
    <div class="page_title">
      <div class="rapid_screening">
        <h3>维修工单</h3>
        <el-radio-group
          style="white-space: nowrap"
          v-model="listQuery.customerOrderMergeStatus"
          size="small"
          @input="changeMergeStatus"
        >
          <el-radio-button v-for="item in statusList" :key="item.key" :label="item.key">{{
            item.label
          }}</el-radio-button>

          <!-- <el-radio-button label="1">确认中</el-radio-button>
          <el-radio-button label="2">处理中</el-radio-button>
          <el-radio-button label="3">待验收</el-radio-button>
          <el-radio-button label="4">已完成</el-radio-button> -->
        </el-radio-group>
        <el-select
          size="small"
          v-model="listQuery.customerOrderStatus"
          clearable
          collapse-tags
          style="margin-left: 20px"
          placeholder="请选择工单状态"
        >
          <el-option v-for="item in CustomerOrderStatusList" :key="item.key" :label="item.label" :value="item.key">
          </el-option>
        </el-select>
        <!-- <el-radio-group style="margin-left: 10px" v-model="listQuery.radio" size="small" @input="queryList">
          <el-radio-button label="0">自定义</el-radio-button>
        </el-radio-group> -->
      </div>
      <div style="white-space: nowrap"><slot></slot></div>
    </div>
    <!-- 时间选择 -->
    <div class="TimePicker">
      <div class="left">
        <el-form class="filter-line-form" size="small">
          <FormSelect
            v-if="!isReadyConfirm"
            placeholder="请选择工单状态"
            v-model="listQuery.queryTimeType"
            :clearable="false"
            :options="filterList"
          />
        </el-form>
        <el-radio-group v-model="chooseType" size="small" @input="chooseDate(chooseType)">
          <el-radio-button :label="2">本月</el-radio-button>
          <el-radio-button :label="3">本季度</el-radio-button>
          <el-radio-button :label="4">本年</el-radio-button>
        </el-radio-group>
        <el-date-picker
          :class="{ date_picker: true, active_choosed: chooseType === 5 }"
          @change="chooseDate(5)"
          size="mini"
          type="daterange"
          v-model="listQuery.timeRange"
          range-separator="~"
          start-placeholder="开始日期"
          end-placeholder="结束日期"
          style="width: 270px; height: 30px; min-width: 60px"
          value-format="yyyy-MM-dd"
        />
      </div>
    </div>
    <!-- 时间选择 -->
    <div class="fbe">
      <el-form class="filter-line-form" size="small">
        <FormInput v-model="listQuery.orderNo" placeholder="请输入工单号" />
        <FormSelect placeholder="请选择工单来源" v-model="listQuery.source" :options="SourceList" />
        <FormInput :disabled="contactDisabled" v-model="listQuery.creatorName" placeholder="请输入报修人" />
        <FilterDrawer :visible.sync="isShowMoreSearch" @confirm="searchData" @reset="onReset">
          <div style="margin: 0 auto; text-align: center">
            <div class="flex-center">
              <div class="text">服务商：</div>
              <FormInput v-model="listQuery.tenantName" placeholder="请输入服务商" />
            </div>
            <div class="flex-center">
              <div class="text">服务场景：</div>
              <FormSelect
                placeholder="请选择服务场景"
                v-model="listQuery.sceneId"
                :options="serviceSceneList"
                @change="chanserviceScene"
              />
            </div>
            <div class="flex-center">
              <div class="text">设备类型：</div>
              <FormSelect
                placeholder="请选择设备类型"
                v-model="listQuery.deviceTypeId"
                :options="deviceList"
                @change="changeDevice"
              />
            </div>
            <div class="flex-center">
              <div class="text">故障类型：</div>
              <FormSelect placeholder="请选择故障类型" v-model="listQuery.faultTypeId" :options="deviceFaultList" />
            </div>
            <div class="flex-center">
              <div class="text">设备名称：</div>
              <FormInput v-model="listQuery.deviceAliasName" placeholder="请输入设备名称" />
            </div>
            <div class="flex-center">
              <div class="text">工单优先级：</div>
              <FormSelect
                placeholder="请选择工单优先级"
                v-model="listQuery.priorityLevel"
                :options="orderPriorityList"
              />
            </div>
          </div>
        </FilterDrawer>
        <el-form-item>
          <AdvancedFilter @click="toggleShowMore" />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="searchData">查询</el-button>
          <el-button @click="resetData">重置</el-button>
        </el-form-item>
      </el-form>
      <div class="fec" style="margin-bottom: 20px; white-space: nowrap">
        <span style="padding-right: 10px">不含异常</span>
        <el-switch style="padding-right: 10px" v-model="listQuery.abnormalFilter" @change="queryList" />
        <span style="margin-right: 10px">包含辖内</span>
        <el-switch
          @change="queryList"
          v-model="listQuery.includeChildAll"
          :active-value="true"
          :inactive-value="false"
        />
      </div>
    </div>
  </div>
</template>

<script>
import ApiBaseInfo from '@/apis/baseInfo'
import { CustomerOrderStatus, CustomerOrderStatusList } from '@/config/enums'
import { FormInput, FormSelect } from '@/components/form'
import { repairTableRules, originList, repairFilterList, orderPriorityList, SourceList } from './formdes'
import ApiCustomer from '@/apis/customer'
import AdvancedFilter from '@/components/AdvancedFilter/AdvancedFilter.vue'
import FilterDrawer from '../../../components/FilterDrawer/FilterDrawer.vue'
export default {
  name: 'RepairOrderFilter',
  components: { FilterDrawer, FormInput, FormSelect, AdvancedFilter },
  props: {
    isReadyConfirm: {
      type: Boolean,
      default: false
    },
    isCreator: {
      type: Boolean,
      default: false
    }
  },
  data() {
    return {
      listQuery: {
        pageNo: 1,
        pageSize: 10,
        creator: '',
        deviceAliasName: '',
        faultTypeId: '',
        priorityLevel: null,
        status: null,
        orderNo: '',
        queryTimeType: 6,
        source: '',
        deviceTypeId: null,
        orgId: null,
        includeChildAll: true,
        abnormalFilter: true,
        ignoreProvider: true,
        tenantName: '',
        providerName: '',
        timeRange: [],
        creatorName: '',
        customerOrderMergeStatus: null, //客户工单聚合查询状态[确认中:IN_CONFIRM 处理中:IN_HANDLE 待验收:READY_COMMENT 已完成:FINISH]
        // customerOrderStatus: [],
        sceneId: '' // 服务场景id
      },
      isShowMoreSearch: false,
      CustomerOrderStatus,
      CustomerOrderStatusList,
      deviceList: [],
      serviceStationList: [],
      repairTableRules,
      originList,
      filterList: repairFilterList,
      orderPriorityList,
      SourceList,
      deviceFaultList: [],
      chooseType: 2, // 1 本周 2 本月 3 本季度 4 本年,
      serviceSceneList: [], // 服务场景
      statusList: [
        // 运维服务聚合查询状态[服务中:IN_PROGRESS 已驳回:REJECTED 待验收:READY_COMMENT 已完成:FINISH 已终止:TERMINATION昨天 17:36]
        {
          label: '全部',
          key: null
        },
        {
          label: '服务中',
          key: 'IN_PROGRESS'
        },
        {
          label: '已驳回',
          key: 'REJECTED'
        },
        {
          label: '待验收',
          key: 'READY_COMMENT'
        },
        {
          label: '已完成',
          key: 'FINISH'
        },
        {
          label: '已终止',
          key: 'TERMINATION'
        }
      ] // 状态list
    }
  },
  computed: {
    //报修人筛选是否禁用
    contactDisabled() {
      if (this.listQuery.source === 1) {
        this.listQuery.creatorName = ''
      }
      return this.listQuery.source === 1
    }
  },
  watch: {
    'listQuery.customerOrderStatus': {
      handler(val) {
        if (val) {
          this.listQuery.customerOrderMergeStatus = null
          this.queryList()
        }
      }
    }
  },
  created() {
    this.queryServiceSceneList()
  },
  activated() {
    // this.chooseDate(2)
  },
  mounted() {
    this.chooseDate(2)
    this.getServiceStation()
    this.queryDeviceFaultList()
    this.initTreeData()
  },
  methods: {
    /**
     * 点击重置清空
     */
    onReset() {
      this.listQuery.tenantName = ''
      this.listQuery.sceneId = ''
      this.listQuery.deviceTypeId = ''
      this.listQuery.faultTypeId = ''
      this.listQuery.deviceAliasName = ''
      this.listQuery.priorityLevel = ''
    },
    changeMergeStatus() {
      this.$set(this.listQuery, 'customerOrderStatus', '')
      this.queryList()
    },
    // 选择服务场景
    chanserviceScene(val) {
      this.listQuery.deviceTypeId = ''
      this.deviceList = []
      // this.formParams.faultTypeId = ''
      // this.deviceFaultList = []
      this.queryDeviceFaultList()
    },
    // 获取服务场景list
    async queryServiceSceneList() {
      const res = await ApiBaseInfo.serviceSceneListAPI()
      this.serviceSceneList = res.map((item) => {
        return {
          label: item.sceneName,
          key: item.id
        }
      })
    },
    chooseDate(type) {
      this.chooseType = type
      switch (type) {
        case 1:
          this.listQuery.timeRange = this.getWeekTime()
          break
        case 2:
          this.listQuery.timeRange = this.getMonthTime()
          break
        case 3:
          this.listQuery.timeRange = this.getQuarterTime()
          break
        case 4:
          this.listQuery.timeRange = this.getCurrentYearTimeRange()
          break
        default:
          break
      }

      this.queryList()
    },
    // 获取本周时间
    getWeekTime() {
      // 创建一个日期对象，用于当前时间
      const today = new Date()

      // 获取今天是一周中的第几天，其中0表示周日，1表示周一，以此类推
      const dayOfWeek = today.getDay()

      // 计算距离本周一的天数，如果今天是周一，则为0
      const diffToMonday = today.getDate() - dayOfWeek + (dayOfWeek === 0 ? -6 : 1)

      // 设置本周一的日期
      const monday = new Date(today.setDate(diffToMonday))

      // 将日期格式化为 YYYY-MM-DD
      const format = (date) => {
        const year = date.getFullYear()
        const month = String(date.getMonth() + 1).padStart(2, '0')
        const day = String(date.getDate()).padStart(2, '0')
        return `${year}-${month}-${day}`
      }

      const formattedMonday = format(monday)
      const formattedToday = format(new Date()) // 当前日期
      return [formattedMonday, formattedToday]
    },
    // 获取本月时间
    getMonthTime() {
      const today = new Date()

      // 获取本月第一天
      const firstDayOfMonth = new Date(today.getFullYear(), today.getMonth(), 1)

      // 将日期格式化为 YYYY-MM-DD
      const formatDate = (date) => {
        const year = date.getFullYear()
        const month = String(date.getMonth() + 1).padStart(2, '0')
        const day = String(date.getDate()).padStart(2, '0')
        return `${year}-${month}-${day}`
      }

      // 格式化本月第一天和当前日期
      const formattedFirstDayOfMonth = formatDate(firstDayOfMonth)
      const formattedToday = formatDate(today)

      return [formattedFirstDayOfMonth, formattedToday]
    },
    // 获取本季度时间
    getQuarterTime() {
      const now = new Date()
      const currentMonth = now.getMonth()
      // 确定季度开始的月份（0, 3, 6, 或 9）
      const quarterStartMonth = Math.floor(currentMonth / 3) * 3
      // 创建季度开始日期
      const quarterStartDate = new Date(now.getFullYear(), quarterStartMonth, 1)

      // 格式化日期
      const format = (date) => {
        const year = date.getFullYear()
        const month = String(date.getMonth() + 1).padStart(2, '0')
        const day = String(date.getDate()).padStart(2, '0')
        return `${year}-${month}-${day}`
      }

      const formattedQuarterStartDate = format(quarterStartDate)
      const formattedCurrentDate = format(now)

      return [formattedQuarterStartDate, formattedCurrentDate]
    },
    // 当年时间
    getCurrentYearTimeRange() {
      const now = new Date()
      const year = now.getFullYear()

      // 当年的第一天
      const yearStart = new Date(year, 0, 1)

      // 格式化日期
      const format = (date) => {
        const year = date.getFullYear()
        const month = String(date.getMonth() + 1).padStart(2, '0')
        const day = String(date.getDate()).padStart(2, '0')
        return `${year}-${month}-${day}`
      }

      const formattedYearStart = format(yearStart)
      const formattedNow = format(now)

      return [formattedYearStart, formattedNow]
    },
    async changeDevice() {
      this.listQuery.faultTypeId = ''
      this.deviceFaultList = []
      try {
        if (!this.listQuery.sceneId) {
          return
        }
        const res = await ApiBaseInfo.serviceSceneContentListAPI({
          sceneId: this.listQuery.sceneId,
          pid: this.listQuery.deviceTypeId,
          type: 2 //查询类型，【1-设备类型，2-故障类型】
        })
        this.deviceFaultList = res.map((item) => {
          return {
            label: item.name,
            key: item.id
          }
        })
      } catch (error) {
        error.errMsg && this.$message.error(error.errMsg)
      }
      // if (this.listQuery.deviceTypeId) {
      //   ApiDevice.deviceFaultList({ type: 3, pid: this.listQuery.deviceTypeId })
      //     .then((res) => {
      //       const deviceFaultList = res.result || []
      //       deviceFaultList.forEach((v) => {
      //         v.key = v.id
      //         v.label = v.name
      //       })
      //       this.deviceFaultList = deviceFaultList
      //     })
      //     .catch((err) => {
      //       err.errMsg && this.$message.error(err.errMsg)
      //     })
    },
    exportFn() {
      console.log('exportFn')
    },
    resetData() {
      this.listQuery.deviceAliasName = ''
      this.listQuery.sceneId = '' // 服务场景
      this.listQuery.faultTypeId = ''
      this.listQuery.priorityLevel = null
      this.listQuery.customerOrderStatus = ''
      this.listQuery.orderNo = ''
      this.listQuery.queryTimeType = 6
      this.listQuery.source = ''
      this.listQuery.deviceTypeId = null
      this.listQuery.tenantName = ''
      this.listQuery.providerName = ''
      this.listQuery.creatorName = ''
      this.listQuery.timeRange = []
      this.listQuery.customerOrderMergeStatus = null // 聚合合并状态
      this.chooseDate(2)
      this.searchData()
    },
    searchData() {
      this.listQuery.pageNo = 1
      this.queryList()
    },
    toggleShowMore() {
      this.isShowMoreSearch = !this.isShowMoreSearch
    },
    queryList() {
      // const begint
      console.log(this.listQuery)

      this.$emit('queryList', this.listQuery)
    },
    initTreeData() {
      ApiCustomer.customerTree({ source: 'all' })
        .then((res) => {
          this.orgStations = res.result
        })
        .catch((err) => {
          err.errMsg && this.$message.error(err.errMsg)
        })
    },
    getServiceStation() {
      ApiCustomer.providerChildTree({})
        .then((res) => {
          this.serviceStationList = this.getTreeData(res.result)
        })
        .catch((err) => {})
    },
    getTreeData(data) {
      for (let i = 0; i < data.length; i++) {
        if (data[i].children.length < 1) {
          // 最后一级没有数据将children变成undefined
          data[i].children = undefined
        } else {
          // children不为空时继续调用该方法
          this.getTreeData(data[i].children)
        }
      }
      return data
    },
    async queryDeviceFaultList() {
      try {
        if (!this.listQuery.sceneId) {
          return
        }
        const res = await ApiBaseInfo.serviceSceneContentListAPI({
          sceneId: this.listQuery.sceneId,
          type: 1 //查询类型，【1-设备类型，2-故障类型】
        })
        this.deviceList = res.map((item) => {
          return {
            label: item.name,
            key: item.id
          }
        })
      } catch (error) {
        error.errMsg && this.$message.error(error.errMsg)
      }
      // this.loading = true
      // ApiDevice.deviceFaultList({ type: 2 })
      //   .then((res) => {
      //     this.loading = false
      //     const deviceList = res.result || []
      //     deviceList.forEach((v) => {
      //       v.key = v.id
      //       v.label = v.name
      //     })
      //     this.deviceList = deviceList
      //   })
      //   .catch((err) => {
      //     this.loading = false
      //     err.errMsg && this.$message.error(err.errMsg)
      //   })
    }
  }
}
</script>

<style scoped lang="scss">
.page_title {
  display: flex;
  align-items: center;
  justify-content: space-between;
  box-sizing: border-box;
  padding: 20px 0;
  padding-bottom: 0;
  .rapid_screening {
    display: flex;
    align-items: center;
    h3 {
      font-weight: bold;
      font-size: 16px;
      font-family: PingFangSC-Medium;
      color: rgba(0, 0, 0, 0.9);
      line-height: 32px;
      display: inline-block;
      margin-right: 20px;
      //   不换行
      white-space: nowrap;
    }
  }
}
.querySubDiv {
  text-align: right;
  padding: 0 10px 10px 0;
}
.TimePicker {
  .left,
  .right {
    display: flex;
  }
  .date_picker {
    margin: 0 24px;
  }
  white-space: nowrap;
  margin-top: 10px;
  //   height: 77px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  .choose_date {
    // width: 60px;

    min-width: 60px;
    height: 30px;
    background: #ffffff;
    border-radius: 4px;
    border: 1px solid #dfe3ea;
    font-weight: 400;
    font-size: 14px;
    color: #222222;
    line-height: 30px;
    text-align: center;
    cursor: pointer;
    padding: 0 16px;
    box-sizing: border-box;
  }
  .active_choosed {
    color: #207df5;
    border: 1px solid #207df5;
  }
  .Including_jurisdiction {
    // 文字不换行
    white-space: nowrap;

    font-family: PingFangSC, PingFang SC;
    font-weight: 400;
    font-size: 14px;
    color: #000000;
    line-height: 20px;
    text-align: left;
    font-style: normal;
    position: relative;
    top: 2px;
  }
}

.text {
  transform: translateY(-5px);
  min-width: 100px;
  text-align: right;
}
</style>
