<template>
  <div class="engineer-child-order-wrap">
    <div class="order-info-wrap">
      <div class="order-info-top">
        <div class="order-info-left">
          <div class="title">工程单信息</div>
          <!-- 工程阶段 -->
          <el-tabs class="engineer-step-list" v-model="listQuery.projectStageId" @tab-click="changeOrderTab">
            <el-tab-pane
              v-for="(item, index) in stepNumList"
              :label="`${item.stageName}(${item.total})`"
              :name="item.stageId"
              :key="index"
            />
          </el-tabs>
        </div>
        <div class="order-info-right">
          <el-button
            v-show="['UNDER_CONSTRUCTION'].includes(status)"
            v-hasPermission="'addEngineeringOrder'"
            style="margin-bottom: 12px"
            size="small"
            type="primary"
            @click="createOrder"
            >新建工单</el-button
          >
        </div>
      </div>
      <!-- 工程复合状态 -->
      <div class="order-info-bot">
        <div class="fliter fc">
          <div
            class="fliter-item fcc"
            :class="{
              'fliter-item-active': customerQueryFlag
                ? listQuery.customerOrderMergeStatus === item.status
                : listQuery.status === item.status
            }"
            v-for="(item, index) in statusList"
            :key="index"
            @click="changeStatus(item)"
          >
            <svg-icon class="fliter-item-icon" :icon-class="item.icon" />
            <p class="fliter-item-title">
              {{ `${item.statusDesc}` }}
              <span v-if="!isEmpty(item.num)">{{ `(${item.num})` }}</span>
            </p>
          </div>
        </div>
        <el-form class="filter-line-form" size="small">
          <FormInput v-model="listQuery.orderNo" placeholder="请输入工程单号"></FormInput>
          <!-- <FormInput v-model="listQuery.customerName" placeholder="请输入网点名称"></FormInput> -->
          <!-- <FormInput v-model="listQuery.engineerNames" placeholder="请输入工程师"></FormInput> -->
          <FormSelect
            v-model="listQuery.engineerIds"
            multiple
            collapseTags
            :options="engineerList"
            placeholder="请选择工程师"
          />
          <!-- <FormSelect v-model="listQuery.status" :options="OrderStatusList" placeholder="请选择工程单状态" /> -->
          <FormSelect v-model="listQuery.queryTimeType" :options="filterTimes" :clearable="false" />
          <el-form-item>
            <div class="flex-container">
              <div class="time-value">
                <el-date-picker
                  v-model="listQuery.beginTime"
                  value-format="yyyy-MM-dd"
                  class="short-cell"
                  type="date"
                  placeholder="开始时间"
                />
                <span style="font-size: 14px; margin: 0 5px">至</span>
                <el-date-picker
                  v-model="listQuery.endTime"
                  value-format="yyyy-MM-dd"
                  class="short-cell"
                  type="date"
                  placeholder="结束时间"
                />
              </div>
            </div>
          </el-form-item>
          <el-form-item>
            <el-button type="primary" @click="onSearch()">查询</el-button>
            <el-button @click="resetList">重置</el-button>
          </el-form-item>
        </el-form>
        <elf-table :column-rules="tableRules" :loading="tableLoading" bold-head :data="list" align="left">
          <!-- 工单号 -->
          <template #orderNo="scope">
            <div style="height: 100%; width: 100%; cursor: pointer" @click="tapOrderNo(scope.row)">
              <el-button type="text">{{ scope.cell }}</el-button>
            </div>
          </template>
          <!-- 工程单数 -->
          <template slot="orderDesc" slot-scope="{ row }">
            <p v-html="row.orderDesc" style="margin: 0"></p>
          </template>
          <!-- 完成进度 -->
          <template slot="progressDesc" slot-scope="{ row }">
            <el-progress
              :percentage="progressNum(row)"
              :color="progressNum(row) < 50 ? 'grey' : '#67c23a'"
            ></el-progress>
          </template>
          <!-- 项目状态 -->
          <template slot-scope="{ row }" slot="statusDesc">
            <order-tag :order-status="OrderStatus[row.status]" :label="row.statusDesc" size="small" />
          </template>
          <!-- <template slot-scope="{ row }" slot="statusDesc">
            <order-tag :order-status="EngineeringParentStatus[row.status]" size="small" />
          </template> -->
        </elf-table>
        <pagination
          :total="listQuery.total"
          :pageNo.sync="listQuery.pageNo"
          :pageSize.sync="listQuery.pageSize"
          @pageChange="queryList"
          padding="20px 20px 0 20px"
        />
      </div>
    </div>
  </div>
</template>

<script>
import { subItemTableRules, orderFilterTimes, engineeringServicesTableRules } from '../formdes'
import ApiEngineering from '@/apis/engineering'
import { isEmpty } from '@/utils/util.js'
import { FormSelect, FormInput } from '@/components/form'
import Pagination from '@/components/pagination/contentSettingStyle'
import ElfTable from '@/components/elfTable'
import ApiBaseConfig from '@/apis/engineeringDelivery/engineeringBaseConfig'
import ApiEngineeringDelivery from '@/apis/engineeringDelivery'
import { OrderStatusList, OrderStatus } from '@/config/enums'
import OrderTag from '@/views/inspectionOrder/components/orderTag.vue'
export default {
  props: ['id', 'status', 'projectTypeId', 'customerQueryFlag'],
  data() {
    return {
      OrderStatus,
      listQuery: {
        // projectId: this.$route.query.orderNo,
        pageNo: 1,
        pageSize: 10,
        total: 0,
        orderNo: '',
        name: '',
        ignoreProvider: true, // 不用考虑组织架构类型
        // customerName: '', // 网点名称
        // engineerNames: '', // 工程师名
        engineerIds: [],
        status: '',
        customerOrderMergeStatus: '',
        // queryFrameworkType: 1, // 查询架构类型（1：站点架构，2：网点架构）
        projectStageId: '', // 阶段id
        // customerId: '', // 网点id
        // providerId: '', // 站点id
        // engineerIds: [],
        beginTime: '',
        endTime: '',
        queryTimeType: 8 //默认是按完工时间
        // responseStatus: '',
        // includeChildAll: true,
      },
      // orderTabActive: '', // 工程单类型
      // tableRules: subItemTableRules,
      list: [],
      tableLoading: false,
      engineerTypeList: [], // 工程师类型列表
      statusList: [], // 子单状态列表
      stepNumList: [], // 阶段统计列表
      OrderStatusList,
      filterTimes: orderFilterTimes,
      engineerList: []
    }
  },
  watch: {
    id: {
      deep: true,
      // immediate: true,
      handler(newV) {
        console.log('projectid', newV)
        this.getEngineeringOrderStat()
        this.getEngineeringOrderStepStat()
        this.queryList()
      }
    }
  },
  created() {
    this.getEngineerList()
  },

  components: { ElfTable, FormSelect, FormInput, Pagination, OrderTag },

  computed: {
    orderNo() {
      return this.$route.query.orderNo
    },
    tableRules() {
      if (this.customerQueryFlag) return engineeringServicesTableRules
      return subItemTableRules
    }
  },

  methods: {
    isEmpty,
    ///获取项目状态数量
    async getEngineeringOrderStat() {
      const res = await ApiEngineering.getEngineeringOrderStat({
        // orderNo: this.orderNo,
        // projectTypeId: this.projectTypeId,
        ignoreProvider: this.customerQueryFlag ? null : true, // 服务商必传项
        projectId: this.id,
        customerQueryFlag: this.customerQueryFlag
      })
      if (this.customerQueryFlag) {
        // 定义状态列表为全局常量
        const stateList = ['IN_PROGRESS', 'FINISH', 'TERMINATION']
        let numList = (res.mergeStatusStat || [])
          .filter((e) => {
            return e && stateList.includes(e.status)
          })
          .map((v) => {
            return {
              num: v.num || 0,
              status: v.status || '',
              statusDesc: v.statusDesc || '',
              icon: 'inspectionTask-over'
            }
          })

        // 在numList 前面添加 "全部" 选项，并计算总数
        if (Array.isArray(numList)) {
          // 计算总数，确保每个元素都有数量属性
          const total = numList.reduce((sum, item) => sum + item.num, 0)

          // 在数组前面添加 "全部" 选项
          numList.unshift({
            num: total,
            status: '',
            statusDesc: '全部',
            statusSet: '',
            icon: 'inspectionTask-all'
          })
        }

        this.statusList = numList
        this.statusList[1].icon = 'inspectionTask-over'
        this.statusList[2].icon = 'inspectionTask-finish'
        this.statusList[3].icon = 'inspectionTask-notFinish'
        return
      }
      if (res.mergeStatusStat && res.mergeStatusStat.length) {
        const statusList = res.mergeStatusStat
        statusList.unshift({
          num: res.total,
          status: '',
          statusDesc: '全部',
          statusSet: [],
          icon: 'inspectionTask-all'
        })
        statusList[1].icon = 'inspectionTask-notFinish'
        statusList[2].icon = 'inspectionTask-finish'
        statusList[3].icon = 'inspectionTask-over'
        this.statusList = statusList
      }
    },
    ///获取项目状态数量
    // async getEngineeringOrderStat() {
    //   // this.loading = true
    //   const res = await ApiEngineering.getEngineeringOrderStat({ projectId: this.id })
    //   console.log('getEngineeringOrderStat', res)
    //   this.statusList = [
    //     { num: res.total, status: '', statusDesc: '全部', statusSet: ['READY_REPLY', 'CANCEL', 'READY_DISPATCH', 'READY_ACCEPT', 'READY_REACH', 'READY_COMPLETE', 'HANG', 'FINISH', 'CLOSE', 'BACK', 'RE_DISPATCHED', 'DISCARD'], icon: 'inspectionTask-all' },
    //     { num: res.notFinishedOrderNum, status: '', statusDesc: '未完成', statusSet: [], icon: 'inspectionTask-notFinish' },
    //     { num: res.finishedOrderNum, status: '', statusDesc: '已完成', statusSet: [], icon: 'inspectionTask-finish' },
    //     { num: res.terminatedOrderNum, status: '', statusDesc: '已终止', statusSet: [], icon: 'inspectionTask-over' }
    //   ]
    // },
    //获取项目阶段统计数量
    async getEngineeringOrderStepStat() {
      // this.loading = true
      const res = await ApiEngineeringDelivery.orderStageStat({
        projectId: this.id,
        projectTypeId: this.projectTypeId,
        customerQueryFlag: this.customerQueryFlag
      })
      console.log('orderStageStat', res)
      let stepNumList = res || []
      let totalNum = 0
      stepNumList.forEach((e) => {
        if (!isEmpty(e.total)) {
          totalNum += e.total
        }
      })
      this.stepNumList = [{ stageName: '全部', total: totalNum, stageId: '' }, ...stepNumList]
      // if (res && res.length) {
      //   stepNumList = res.map(e => {
      //     return {
      //       name: e.stageName,

      //     }
      //   })
      // }
      // this.statusList = [
      //   { num: res.total, status: '', statusDesc: '全部', statusSet: ['READY_REPLY', 'CANCEL', 'READY_DISPATCH', 'READY_ACCEPT', 'READY_REACH', 'READY_COMPLETE', 'HANG', 'FINISH', 'CLOSE', 'BACK', 'RE_DISPATCHED', 'DISCARD'], icon: 'inspectionTask-all' },
      //   { num: res.notFinishedOrderNum, status: '', statusDesc: '未完成', statusSet: [], icon: 'inspectionTask-notFinish' },
      //   { num: res.finishedOrderNum, status: '', statusDesc: '已完成', statusSet: [], icon: 'inspectionTask-finish' },
      //   { num: res.terminatedOrderNum, status: '', statusDesc: '已终止', statusSet: [], icon: 'inspectionTask-over' }
      // ]
    },
    //查询工程单列表
    queryList() {
      // 空字符串，el-tabl会默认赛一个0
      let projectStageId = this.listQuery.projectStageId
      if (projectStageId == '0') {
        projectStageId = ''
      }
      const params = {
        ...this.listQuery,
        projectId: this.id,
        projectStageId,
        customerQueryFlag: this.customerQueryFlag
      }
      this.tableLoading = true
      // this.getOrderNotResponseStat()
      ApiEngineeringDelivery.getEngineeringOrderPage(params)
        .then((res) => {
          this.tableLoading = false
          this.list = res.result
          this.listQuery.total = res.total
        })
        .catch((err) => {
          this.tableLoading = false
          err.errMsg && this.$message.error(err.errMsg)
        })
    },
    // // 查询事项单列表
    // queryList() {
    //   // this.tableLoading = true
    //   // this.getOrderNotResponseStat()
    //   ApiEngineering.engineeringProjectPage({ ...this.listQuery }).then((res) => {
    //     this.tableLoading = false
    //     res.result.forEach((item) => {
    //       item.orderDesc = item.orderDesc.replace(/\n/g, '<br>')
    //     })
    //     this.list = res.result || []
    //     this.listQuery.total = res.total || 0
    //   })
    //   //   .catch((err) => {
    //   //     this.tableLoading = false
    //   //     err.errMsg && this.$message.error(err.errMsg)
    //   //   })
    // },
    // 切换工程单类型
    changeOrderTab(tab, event) {
      console.log('changeOrderTab', this.listQuery)
      this.onSearch()
    },
    // 新建工单
    createOrder() {
      console.log('this.id', this.id)
      this.$router.push({
        path: '/engineeringOrder/addEngineeringOrder',
        query: {
          projectOrderNo: this.$route.query.orderNo,
          projectId: this.id
        }
      })
    },
    // 子单查询按钮
    onSearch() {
      this.listQuery.pageNo = 1
      // this.getEngineerListWithProvider()
      this.queryList()
    },
    // 重置按钮
    resetList() {
      this.listQuery = {
        pageNo: 1,
        pageSize: 10,
        total: 0,
        orderNo: '',
        name: '',
        ignoreProvider: true, // 不用考虑组织架构类型
        customerName: '', // 网点名称
        engineerNames: '', // 工程师名
        engineerIds: [],
        status: '',
        customerId: '', // 网点id
        providerId: '', // 站点id
        // queryFrameworkType: 1, // 查询架构类型（1：站点架构，2：网点架构）
        // engineerIds: [],
        beginTime: '',
        endTime: '',
        queryTimeType: 8, //默认是按完工时间
        // responseStatus: '',
        // includeChildAll: true,
        projectStageId: '0',
        customerOrderMergeStatus: ''
      }
      // this.getEngineerListWithProvider()
      this.queryList()
    },

    // 改变子单状态
    changeStatus(item) {
      // if (this.listQuery.status === item.status) return false
      if (this.customerQueryFlag) {
        this.listQuery.customerOrderMergeStatus = item.status
      } else {
        this.listQuery.status = item.status
        this.listQuery.statusSet = item.statusSet
      }
      this.listQuery.pageNo = 1
      this.queryList()
    },
    // 进度条计算
    progressNum(row) {
      const { orderNum, notFinishNum } = row
      if (orderNum == 0) return 0
      if (notFinishNum == 0) return 100
      const num = parseFloat(((orderNum - notFinishNum) / orderNum).toFixed(2))
      return parseInt(num * 100)
    },
    //点击工单去详情页
    tapOrderNo(row) {
      const back = location.pathname + location.search
      if (this.customerQueryFlag) {
        return this.$perHistory.push({
          key: this.$pathKeys.EngineeringServicesOrderDetail,
          query: { orderNo: row.orderNo, back }
        })
      }
      this.$perHistory.push({
        key: this.$pathKeys.EngineeringOrderDetail,
        query: { orderNo: row.orderNo, back }
      })
    },
    // 获取工程类型
    getEngineerTypeList() {
      ApiBaseConfig.getTypeList({}).then((res) => {
        res.result.forEach((x) => {
          x.label = x.name
          x.key = x.id
        })
        this.engineerTypeList = res.result
      })
    },
    // 获取工程师列表
    async getEngineerList() {
      this.listQuery.engineerIds = []
      let { result } = await ApiEngineeringDelivery.orderEngineers({ orderNo: this.orderNo })
      console.log('getEngineerList-res', result)
      let engineerList = result || []
      this.engineerList = engineerList.map((v) => ({ label: v.name, key: v.userId }))
      // this.listQuery.engineerIds = []
      // const providerIds = this.listQuery.providers.map((x) => x[x.length - 1])
      // if (!providerIds || providerIds.length == 0) {
      //   this.engineerList = []
      // }
      // this.listQuery.providerIds = providerIds
      // const res = await ApiCustomer.engineerListWithProvider({ providerIds: providerIds })
      // const engineerList = res.result || []
      // this.engineerList = engineerList.map(v => ({ label: v.name, key: v.userNo }))
    }
  }
}
</script>
<style lang="scss" scoped>
.engineer-child-order-wrap {
  /deep/ .el-tabs__header {
    margin-bottom: 1px;
  }
}

.orderStatus {
  margin-right: 24px;
}

.order-info-wrap {
  background-color: #fff;
  padding: 24px;
  margin-bottom: 16px;
  border-radius: 4px;
  box-shadow: 0px 0px 17px 0px rgba(12, 31, 80, 0.08);
  overflow: auto;
}

.order-info-top {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  // padding-bottom: 16px;
  border-bottom: 1px solid #e5e5e5;
  margin-bottom: 20px;

  .base-info-left {
    display: flex;
    align-items: center;
  }

  .title {
    margin-bottom: 4px;
  }
}

.order-info-top {
  .title {
    // font-family: PingFangSC, PingFang SC;
    font-weight: 500;
    font-size: 18px;
    color: #222222;
    // line-height: 25px;
    text-align: left;
    // font-style: normal;
    margin-right: 12px;
  }
}

.order-info-bot {
  .fliter {
    margin-bottom: 20px;

    .fliter-item {
      padding: 10px 24px;
      border-radius: 20px;
      background-color: #ffffff;
      border: 1px solid #dbe7ff;
      margin-right: 24px;
      cursor: pointer;

      .fliter-item-title {
        line-height: 20px;
        font-family: PingFangSC-Medium;
        font-size: 14px;
        color: #222222;
        margin-left: 6px;
      }

      .fliter-item-icon {
        color: #98bcff;
      }
    }

    .fliter-item-active {
      background-color: #317dff;
      border: 1px solid #317dff;

      .fliter-item-title {
        color: #ffffff;
      }

      .fliter-item-icon {
        color: #ffffff;
      }
    }
  }
}
</style>
