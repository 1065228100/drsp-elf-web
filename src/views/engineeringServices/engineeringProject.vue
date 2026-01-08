<!-- 工程服务-工程项目 -->
<template>
  <div class="app-container main-page monitor-process-page contentSetting">
    <!-- 左侧树 -->
    <org-tree class="treeBox" ref="customerTree" @selectCustomer="selectCustomer" placeholder="请输入网点名称查询" />
    <!-- 左侧树 -->
    <div class="page-content">
      <!-- 头部 -->
      <div class="page_title">
        <div class="rapid_screening">
          <h3>全部工程</h3>
          <el-radio-group
            style="white-space: nowrap"
            v-model="listQuery.customerOrderMergeStatus"
            size="small"
            @input="changeMergeStatus"
          >
            <el-radio-button v-for="item in queryStatusList" :key="item.key" :label="item.key">{{
              item.label
            }}</el-radio-button>
          </el-radio-group>
        </div>
        <el-button size="small" v-hasPermission="'export'" type="primary" @click="onExport()">导出</el-button>
      </div>
      <!-- 高级筛选新样式 -->
      <div class="flex-space-between" style="white-space: nowrap">
        <el-form :model="listQuery" ref="queryRef" :inline="true" size="small">
          <FormInput v-model="listQuery.orderNo" placeholder="请输入工程编号" />
          <el-form-item>
            <el-button type="primary" @click="onSearch()">查询</el-button>
            <el-button @click="resetList()">重置</el-button>
          </el-form-item>
          <el-form-item>
            <AdvancedFilter @click="toggleShowMore" />
          </el-form-item>
        </el-form>
        <div class="fec" style="padding-bottom: 10px">
          <span style="padding-right: 10px">包含辖内</span>

          <el-switch
            :disabled="tableLoading"
            style="padding-right: 10px"
            v-model="listQuery.includeChildAll"
            @change="onSearch"
          />
        </div>
      </div>
      <!-- <PageTitle :title="`全部工程（${listQuery.total}）`">
      
        <el-button v-hasPermission="'AddEngineering'" size="small" type="primary" @click="tapNewOrder"
          >新建工程</el-button
        >
        <el-button size="small" v-hasPermission="'export'" type="primary" @click="onExport()">导出</el-button>
      </PageTitle> -->
      <div class="table-box filter-line-form">
        <!-- <el-alert class="tip-alert" type="info" show-icon v-if="noResponseNum > 0">
          <span>累计 {{ noResponseNum }} 条超时未响应，请及时处理</span>
          <el-button type="text" class="alert-link" @click="linkResponse">查看</el-button>
        </el-alert> -->
        <!-- <div class="filter-line-container">
          <el-form class="filter-line-form" size="small" style="padding-top: 10px">
            <FormInput v-model="listQuery.orderNo" placeholder="请输入工程编号"></FormInput>
            <FormInput v-model="listQuery.name" placeholder="请输入工程名称"></FormInput>
            <FormInput v-model="listQuery.projectOwnerUserName" placeholder="请输入工程负责人"></FormInput>
            <FormSelect v-model="listQuery.engineerIds" multiple collapseTags :options="engineerList"
                placeholder="请选择工程负责人" />
            <FormSelect v-model="listQuery.projectTypeId" :options="engineerTypeList" placeholder="请选择工程类型" />
            <FormSelect v-model="listQuery.outsourceFlag" :options="outSourceStateList" placeholder="是否外包" />
            <FormSelect
              v-model="listQuery.status"
              :options="EngineeringParentStatusList"
              placeholder="请选择工单状态"
            />
            <template v-if="isShowMoreSearch">
              <FormSelect v-model="listQuery.priorityLevel" :options="orderPriorityList" placeholder="请选择工单优先级" />
              <FormSelect v-model="listQuery.status" :options="EngineeringParentStatusList" placeholder="请选择工单状态" />
              <FormSelect v-model="listQuery.responseStatus" :options="responseStatusList" placeholder="请选择响应状态" />
            <FormInput v-model="listQuery.maintainName" placeholder="请输入项目名称"></FormInput>
              <FormInput v-model="listQuery.taskName" placeholder="请输入任务名称"></FormInput>
            <FormSelect placeholder="请选择是否收费" v-model="listQuery.settledNeed" :options="settledNeedList" />
            <FormSelect v-model="listQuery.queryTimeType" :options="filterTimes" :clearable="false" />
              <el-form-item>
                <div class="flex-container">
                  <div class="time-value">
                    <el-date-picker v-model="listQuery.beginTime" value-format="yyyy-MM-dd" class="short-cell" type="date"
                      placeholder="开始时间" />
                    <span style="font-size: 14px;margin: 0 5px">至</span>
                    <el-date-picker v-model="listQuery.endTime" value-format="yyyy-MM-dd" class="short-cell" type="date"
                      placeholder="结束时间" />
                  </div>
                </div>
              </el-form-item>

            </template>
            <el-form-item>
              <el-button @click="toggleShowMore()"
                :icon="isShowMoreSearch ? 'el-icon-d-arrow-left' : 'el-icon-d-arrow-right'"></el-button>
            </el-form-item>
            <el-form-item>
              <el-button type="primary" @click="selectProvider()">选择网点</el-button>
              <el-button type="primary" @click="onSearch()">查询</el-button>
              <el-button @click="resetList">重置</el-button>
            </el-form-item>
          </el-form>
          <div class="fec" style="padding-bottom: 10px">
            <span style="padding-right: 10px">包含辖内</span>
            <el-switch :disabled="tableLoading" v-model="listQuery.includeChildAll" @change="onSearch()" />
          </div>
        </div> -->
        <elf-table :column-rules="tableRules" :loading="tableLoading" bold-head :data="list" align="left">
          <!-- 工单号 -->
          <template #orderNo="scope">
            <div style="height: 100%; width: 100%; cursor: pointer" @click="tapOrderNo(scope.row)">
              <el-button type="text">{{ scope.cell }}</el-button>
            </div>
          </template>

          <template slot="progressDesc" slot-scope="{ row }">
            <el-progress
              :percentage="progressNum(row)"
              :color="progressNum(row) < 50 ? 'grey' : '#67c23a'"
            ></el-progress>
          </template>
          <!-- 项目状态 -->
          <template slot-scope="{ row }" slot="customerOrderStatus">
            <order-tag :order-status="CustomerOrderStatus[row.customerOrderStatus]" size="small" />
          </template>
          <!-- 工单状态 -->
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
    <FilterDrawer :visible.sync="isShowMoreSearch" @confirm="onSearch" @reset="resetList">
      <el-form class="filter-line-form" size="small" style="padding-top: 10px" label-width="120px">
        <FormInput title="工程编号" v-model="listQuery.orderNo" placeholder="请输入工程编号"></FormInput>
        <FormInput title="工程名称" v-model="listQuery.name" placeholder="请输入工程名称"></FormInput>
        <FormInput
          title="工程负责人"
          v-model="listQuery.projectOwnerUserName"
          placeholder="请输入工程负责人"
        ></FormInput>
        <!-- <FormSelect v-model="listQuery.engineerIds" multiple collapseTags :options="engineerList"
                placeholder="请选择工程负责人" /> -->
        <FormSelect
          title="工程类型"
          v-model="listQuery.projectTypeId"
          :options="engineerTypeList"
          placeholder="请选择工程类型"
        />

        <FormSelect
          title="工程状态"
          v-model="listQuery.status"
          :options="EngineeringParentStatusList"
          placeholder="请选择工程状态"
        />
        <!-- <template v-if="isShowMoreSearch">
              <FormSelect v-model="listQuery.priorityLevel" :options="orderPriorityList" placeholder="请选择工单优先级" />
              <FormSelect v-model="listQuery.status" :options="EngineeringParentStatusList" placeholder="请选择工单状态" />
              <FormSelect v-model="listQuery.responseStatus" :options="responseStatusList" placeholder="请选择响应状态" /> -->
        <!-- <FormInput v-model="listQuery.maintainName" placeholder="请输入项目名称"></FormInput>
              <FormInput v-model="listQuery.taskName" placeholder="请输入任务名称"></FormInput> -->

        <!-- <FormSelect v-model="listQuery.queryTimeType" :options="filterTimes" :clearable="false" />
              <el-form-item>
                <div class="flex-container">
                  <div class="time-value">
                    <el-date-picker v-model="listQuery.beginTime" value-format="yyyy-MM-dd" class="short-cell" type="date"
                      placeholder="开始时间" />
                    <span style="font-size: 14px;margin: 0 5px">至</span>
                    <el-date-picker v-model="listQuery.endTime" value-format="yyyy-MM-dd" class="short-cell" type="date"
                      placeholder="结束时间" />
                  </div>
                </div>
              </el-form-item>

            </template> -->
        <!-- <el-form-item>
              <el-button @click="toggleShowMore()"
                :icon="isShowMoreSearch ? 'el-icon-d-arrow-left' : 'el-icon-d-arrow-right'"></el-button>
            </el-form-item> -->
      </el-form>
    </FilterDrawer>
    <!-- 选择客户 -->
    <!-- <ChooseClient ref="chooseClient" v-model="listQuery.customerIds" @submit="queryList()"></ChooseClient> -->
    <!-- 导出弹窗 -->
  </div>
</template>

<script>
import FilterDrawer from '@/components/FilterDrawer/FilterDrawer.vue'
import PageTitle from '@/components/pageTitle'
import childTreeIndex from '@/components/orgTree/childTreeIndex'
import Pagination from '@/components/pagination/contentSettingStyle'
import ElfTable from '@/components/elfTable'
import { OrderStatus, OrderDueStatusList, EngineeringParentStatusList, CustomerOrderStatus } from '@/config/enums'
import OrderTag from '@/views/inspectionOrder/components/orderTag.vue'
// import ApiCustomer from '@/apis/customer'
import ApiOrder from '@/apis/order'
// import ApiMatter from '@/apis/matter'
import OrgTree from '@/views/dataCockpit/components/OrgTree.vue'

import { FormSelect, FormInput } from '@/components/form'
import {
  orderPriorityList,
  itemTableRules,
  orderFilterTimes,
  responseStatusList,
  settledNeedList
} from './components/formdes'
// import ChooseClient from "@/components/customerSelect/chooseClient.vue"
import OrgCustomerTree from '@/components/orgTree/orgCustomerTree'
import ApiBaseConfig from '@/apis/engineeringDelivery/engineeringBaseConfig'
import ApiEngineering from '@/apis/engineering'
import { isEmpty } from '@/utils/util.js'
import downLoadFile from '@/utils/downLoadFile'
import AdvancedFilter from '@/components/AdvancedFilter/AdvancedFilter.vue'
export default {
  name: 'engineeringProject',
  components: {
    OrgTree,
    childTreeIndex,
    PageTitle,
    OrderTag,
    Pagination,
    ElfTable,
    FormSelect,
    FormInput,
    // ChooseClient,
    OrgCustomerTree,
    AdvancedFilter,
    FilterDrawer
  },
  data() {
    return {
      queryStatusList: [
        {
          label: '全部',
          key: null
        },

        {
          label: '服务中',
          key: 'IN_PROGRESS'
        },
        {
          label: '待验收',
          key: 'READY_COMMENT'
        },
        {
          label: '已完成',
          key: 'FINISH'
        }
      ], // 状态list
      noResponseNum: 0,
      responseStatusList,
      filterTimes: orderFilterTimes,
      EngineeringParentStatusList,
      OrderStatus,
      OrderDueStatusList,
      list: [],
      tableRules: itemTableRules,
      tableLoading: false,
      listQuery: {
        pageNo: 1,
        pageSize: 10,
        total: 0,
        orderNo: '',
        name: '',
        // engineerIds: [],
        // beginTime: '',
        // endTime: '',
        customerId: '', // 网点id
        providerId: '', // 站点id
        queryFrameworkType: 2, // 查询架构类型（1：站点架构，2：网点架构）
        // queryTimeType: 8, //默认是按完工时间
        // status: null,
        // responseStatus: '',
        includeChildAll: true,
        outsourceFlag: null,
        customerOrderMergeStatus: null
      },
      engineerList: [],
      isShowMoreSearch: false,
      settledNeedList,
      engineerTypeList: [], // 工程类型
      orderPriorityList, // 工单优先级
      // activeName: '站点架构', // 当前活跃的tab
      isCollapse: false, // 树是否处于收缩状态
      CustomerOrderStatus,
      outSourceStateList: [
        { label: '是', key: true },
        { label: '否', key: false }
      ]
    }
  },
  activated() {
    const { providerId, customerId } = this.listQuery
    if (providerId || customerId) this.queryList()
  },
  mounted() {
    this.queryList()
    this.getEngineerTypeList()
  },
  watch: {
    $route(to) {
      if (to.path === '/repairOrder/orderList/inspectionOrderList') {
        this.queryList()
      }
    }
  },
  methods: {
    changeMergeStatus(val) {
      this.$set(this.listQuery, 'customerOrderMergeStatus', val)
      this.queryList()
    },
    isEmpty,
    ///*************** 1. 进场请求 ***************
    //1.1进场请求 - 机构切换事件
    // async selectOrg(e) {
    //   this.listQuery.providerId = e.id
    //   this.listQuery.customerId = ''
    //   this.listQuery.queryFrameworkType = 1
    //   this.onSearch()
    // },
    //1.1进场请求 - 网点切换事件
    async selectCustomer(e) {
      this.listQuery.customerId = e.orgId
      this.listQuery.providerId = ''
      this.listQuery.queryFrameworkType = 2
      this.onSearch()
    },
    //1.2进场请求 - 查询按钮
    onSearch() {
      this.listQuery.pageNo = 1
      this.queryList()
    },
    //1.3进场请求 - 重置按钮
    resetList() {
      // console.log(this.$refs.OrgCustomerTree.tabActive)
      // if(this.$refs.OrgCustomerTree.tabActive==='org')
      this.listQuery = {
        pageNo: 1,
        pageSize: 10,
        total: 0,
        orderNo: '',
        name: '',
        providerId: this.listQuery.providerId,
        customerId: this.listQuery.customerId,
        queryFrameworkType: this.listQuery.queryFrameworkType,
        // engineerIds: [],
        // beginTime: '',
        // endTime: '',
        // queryTimeType: 8, //默认是按完工时间
        // status: null,
        // customerIds: [],
        // responseStatus: '',

        includeChildAll: true,
        outsourceFlag: null,
        customerOrderMergeStatus: null
      }
      // this.getEngineerListWithProvider()
      this.queryList()
    },
    // 查询事项单列表
    queryList() {
      this.tableLoading = true
      // this.getOrderNotResponseStat()
      ApiEngineering.engineeringProjectPage({ ...this.listQuery, customerQueryFlag: true })
        .then((res) => {
          this.tableLoading = false
          this.list = res.result || []
          this.listQuery.total = res.total || 0
        })
        .catch((err) => {
          this.tableLoading = false
          err.errMsg && this.$message.error(err.errMsg)
        })
    },
    // 获取工程类型
    getEngineerTypeList() {
      ApiBaseConfig.getTypeList({}).then((res) => {
        res.result.forEach((x) => {
          x.label = x.typeName
          x.key = x.typeId
        })
        this.engineerTypeList = res.result
      })
    },
    // 查询超时未处理订单
    async getOrderNotResponseStat() {
      const res = await ApiOrder.getOrderNotResponseStat({ orderType: 4 })
      this.noResponseNum = res || 0
    },
    //1.5进场请求 - 查询工程师
    // async getEngineerListWithProvider() {
    //   const { result } = await ApiCustomer.engineerListWithProvider({
    //     providerId: this.listQuery.providerId,
    //     includeChildAll: this.listQuery.includeChildAll
    //   })
    //   this.engineerList = result
    //   this.engineerList.forEach(v => {
    //     v.label = v.name
    //     v.key = v.userNo
    //   })
    // },
    async queryRootEmployees() {
      this.loading = true
      ApiProvider.employeeParentList({ id: this.currentNodeId })
        .then((res) => {
          this.loading = false
          this.employees = res.result
        })
        .catch((err) => {
          this.loading = false
          err.errMsg && this.$message.error(err.errMsg)
        })
    },
    ///*************** 2. 按钮事件 ***************
    //2.1按钮事件 - 打开选择客户弹窗
    // selectProvider() {
    //   this.$refs.chooseClient.drawerVisible = true
    // },
    //2.2按钮事件 - 点击新建工单
    tapNewOrder() {
      this.$router.push('/allEngineering/addEngineering')
    },
    //2.3按钮事件 - 批量导出
    onExport() {
      const url = `/api/drsp_elf/engineering/project/export`
      const str = `工程项目列表.xlsx`
      downLoadFile(url, str, 'POST', {
        ...this.listQuery,
        customerQueryFlag: true
      })
    },
    //2.4按钮事件 - 点击工单去详情页
    tapOrderNo(row) {
      const back = this.$route.fullPath
      this.$perHistory.push({
        key: this.$pathKeys.EngineeringProjectDetail,
        query: { orderNo: row.orderNo, back }
      })
    },
    //2.5 点击未响应工单
    linkResponse() {
      //待回复
      this.listQuery.responseStatus = 1
      this.onSearch()
    },
    //2.6 切换显示隐藏
    toggleShowMore() {
      this.isShowMoreSearch = !this.isShowMoreSearch
    },
    /**
     * 点击树收缩功能
     */
    onCollapse(flag) {
      this.isCollapse = flag
    },
    progressNum(row) {
      const { orderNum, notFinishNum } = row
      if (orderNum == 0) return 0
      if (notFinishNum == 0) return 100
      const num = parseFloat(((orderNum - notFinishNum) / orderNum).toFixed(2))
      return parseInt(num * 100)
    },
    // 切换更多搜索
    toggleShowMore() {
      this.isShowMoreSearch = !this.isShowMoreSearch
    }
  }
}
</script>

<style scoped lang="scss">
.monitor-process-page {
  padding: 0;
  overflow: hidden;
  display: flex;

  .centered-tabs {
    width: 257px;
    /* 可以根据需要调整容器宽度 */
    display: flex;
    justify-content: center;
    padding: 16px;
  }

  .custom-tabs {
    width: 257px;

    /* 设置整个 el-tabs 宽度 */
    /deep/ .el-tabs__nav {
      display: flex;
      justify-content: center;
    }

    /deep/ .el-tabs__item {
      flex: 1;
      text-align: center;
      width: auto;
      /* 确保 el-tab 的宽度随内容自适应 */
      min-width: 100px;
      /* 设定最小宽度，避免过小 */
    }

    /deep/ .el-tabs__header {
      padding: 0 16px;
    }
  }

  .page-content {
    position: relative;
    flex: 1;
    padding: 20px;
    box-sizing: border-box;
    height: calc(100vh - 58px);
    overflow-y: auto;

    .title-line {
      padding: 10px 20px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      border-bottom: 1px solid #ddd;

      .title {
        font-size: 17px;
        font-weight: bold;
      }
    }
  }
}
.page_title {
  display: flex;
  align-items: center;
  justify-content: space-between;
  box-sizing: border-box;
  padding-bottom: 0;
  margin-bottom: 20px;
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
</style>
