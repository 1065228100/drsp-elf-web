<template>
  <div class="app-container main-page monitor-process-page contentSetting">
    <div>
      <!-- <el-tabs v-if="!isCollapse" v-model="activeName" class="custom-tabs">
        <el-tab-pane label="站点架构" name="站点架构"/>
        <el-tab-pane label="网点架构" name="网点架构"/>
      </el-tabs> -->
      <OrgCustomerTree @selectOrg="selectOrg" @selectCustomer="selectCustomer"></OrgCustomerTree>
      <!--   不卸载el-tabs里是因为点击缩放时候有bug   -->
      <!-- <childTreeIndex @onCollapse="onCollapse" v-if="activeName === '站点架构'" ref="childTreeIndex" @selectOrg="selectOrg" placeholder="站点名称" />
      <OrgTree @onCollapse="onCollapse" v-else ref="orgTree" @selectOrg="selectOrg" placeholder="网点名称"/> -->
    </div>
    <div class="page-content">
      <PageTitle :title="`参与工程（${listQuery.total}）`">
        <!-- <el-button size="small" type="primary" @click="tapNewOrder">新建工程</el-button> -->
        <!-- <el-button size="small" type="primary" @click="onExport()">批量导出</el-button> -->
      </PageTitle>
      <div class="table-box filter-line-form">
        <!-- <el-alert class="tip-alert" type="info" show-icon v-if="noResponseNum > 0">
          <span>累计 {{ noResponseNum }} 条超时未响应，请及时处理</span>
          <el-button type="text" class="alert-link" @click="linkResponse">查看</el-button>
        </el-alert> -->
        <div class="fbe">
          <el-form class="filter-line-form" size="small" style="padding-top: 10px">
            <FormInput v-model="listQuery.orderNo" placeholder="请输入工程编号"></FormInput>
            <FormSelect v-model="listQuery.extStatus" placeholder="请选择修订状态" :options="reviseStatusList" />
            <el-form-item>
              <AdvancedFilter @click="toggleShowMore" />
            </el-form-item>
            <el-form-item>
              <el-button type="primary" @click="onSearch()">查询</el-button>
              <el-button @click="resetList">重置</el-button>
            </el-form-item>
          </el-form>
          <div class="fec" style="margin-bottom: 20px; white-space: nowrap">
            <span style="padding-right: 10px">不含异常</span>
            <el-switch
              :disabled="tableLoading"
              style="padding-right: 10px"
              v-model="listQuery.abnormalFilter"
              @change="onSearch"
            />
            <span style="padding-right: 10px">包含辖内</span>
            <el-switch :disabled="tableLoading" v-model="listQuery.includeChildAll" @change="onSearch()" />
          </div>
        </div>
        <elf-table :column-rules="tableRules" :loading="tableLoading" bold-head :data="list" align="left">
          <!-- 工单号 -->
          <template #orderNo="scope">
            <div style="height: 100%; width: 100%; cursor: pointer" @click="tapOrderNo(scope.row)">
              <el-button type="text">{{ scope.cell }}</el-button>
            </div>
          </template>
          <!-- 工程单数 -->
          <template slot="orderNum" slot-scope="{ row }">
            <p style="margin: 0">{{ isEmpty(row.orderNum) ? '--' : row.orderNum }}</p>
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
            <order-tag :order-status="EngineeringParentStatus[row.status]" size="small" />
          </template>
          <!-- 工单状态 -->
          <!-- <template #statusDesc="{ row }">
            <order-tag :order-status="OrderStatus[row.status]" size="small" />
          </template> -->
          <!-- 响应状态 -->
          <!-- <template #responseStatus="scope">
            <p v-if="scope.cell === '超时'" style="color: red;">超时</p>
            <p v-else-if="scope.cell === '正常'" style="color: green;">正常</p>
            <p v-else>--</p>
          </template> -->
          <!-- 工单优先级 -->
          <!-- <template #priorityLevelDesc="{ row }">
            <span v-if="row.priorityLevel === 'URGENT'" style="color: red;">紧急</span>
            <span v-else-if="row.priorityLevel === 'HIGH'" style="color: #8400FF;">重要</span>
            <span v-else-if="row.priorityLevel === 'NORMAL'" style="color: blue;">一般</span>
            <span v-else>--</span>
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
    <!-- 选择客户 -->
    <!-- <ChooseClient ref="chooseClient" v-model="listQuery.customerIds" @submit="queryList()"></ChooseClient> -->
    <!-- 导出弹窗 -->
    <ExportDialog ref="exportDialog"></ExportDialog>
    <FilterDrawer :visible.sync="isShowMoreSearch" @confirm="onSearch" @reset="resetList">
      <el-form class="filter-line-form" size="small" style="padding-top: 10px" label-width="120px">
        <FormInput v-model="listQuery.name" title="工程名称" />
        <FormSelect v-model="listQuery.projectTypeId" title="工程类型" :options="engineerTypeList" />
        <FormSelect v-model="listQuery.status" title="工单状态" :options="EngineeringParentStatusList" />
        <FormSelect v-model="listQuery.outsourceFlag" title="是否外包" :options="outSourceStateList" />
      </el-form>
    </FilterDrawer>
  </div>
</template>

<script>
import AdvancedFilter from '@/components/AdvancedFilter/AdvancedFilter.vue'
import FilterDrawer from '@/components/FilterDrawer/FilterDrawer.vue'
import PageTitle from '@/components/pageTitle'
import childTreeIndex from '@/components/orgTree/childTreeIndex'
import OrgTree from '@/views/resource/components/orgTree.vue'
import Pagination from '@/components/pagination/contentSettingStyle'
import ElfTable from '@/components/elfTable'
import {
  OrderStatus,
  OrderDueStatusList,
  OrderStatusList,
  EngineeringParentStatus,
  EngineeringParentStatusList
} from '@/config/enums'
import OrderTag from '@/views/inspectionOrder/components/orderTag.vue'
// import ApiCustomer from '@/apis/customer'
import ApiOrder from '@/apis/order'
// import ApiMatter from '@/apis/matter'
import { FormSelect, FormInput } from '@/components/form'
import { orderPriorityList, itemTableRules, orderFilterTimes, responseStatusList, settledNeedList } from './formdes'
// import ChooseClient from "@/components/customerSelect/chooseClient.vue"
import ExportDialog from '@/views/order/components/exportDialog.vue'
import OrgCustomerTree from '@/components/orgTree/orgCustomerTree'
import ApiBaseConfig from '@/apis/engineeringDelivery/engineeringBaseConfig'
import ApiEngineering from '@/apis/engineering'
import { isEmpty } from '@/utils/util.js'
import ApiUser from '@/apis/user'
import { reviseStatusList } from '@/utils/enum'
export default {
  name: 'involvedEngineering',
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
    ExportDialog,
    OrgCustomerTree,
    AdvancedFilter,
    FilterDrawer
  },
  data() {
    return {
      noResponseNum: 0,
      responseStatusList,
      reviseStatusList,
      filterTimes: orderFilterTimes,
      OrderStatusList,
      OrderStatus,
      OrderDueStatusList,
      list: [],
      tableRules: itemTableRules,
      tableLoading: false,
      listQuery: {
        abnormalFilter: true,
        pageNo: 1,
        pageSize: 10,
        total: 0,
        orderNo: '',
        name: '',
        customerId: '', // 网点id
        providerId: '', // 站点id
        queryFrameworkType: 1, // 查询架构类型（1：站点架构，2：网点架构）
        includeChildAll: true,
        projectOwnerUserId: '', //当前登录人id,
        outsourceFlag: null
      },
      engineerList: [],
      isShowMoreSearch: false,
      settledNeedList,
      engineerTypeList: [], // 工程类型
      orderPriorityList, // 工单优先级
      // activeName: '站点架构', // 当前活跃的tab
      isCollapse: false, // 树是否处于收缩状态
      EngineeringParentStatus,
      EngineeringParentStatusList,
      projectOwnerUserId: '', //当前登录人id,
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
  async mounted() {
    this.getEngineerTypeList()
    const res = await ApiUser.userInfo() // 获取用户信息
    this.projectOwnerUserId = res.userNo
    this.$set(this.listQuery, 'projectOwnerUserId', res.userNo)
    this.queryList()
  },
  watch: {
    $route(to) {
      if (to.path === '/repairOrder/orderList/inspectionOrderList') {
        this.queryList()
      }
    }
  },
  methods: {
    isEmpty,
    ///*************** 1. 进场请求 ***************
    //1.1进场请求 - 机构切换事件
    async selectOrg(e) {
      this.listQuery.providerId = e.id
      this.listQuery.customerId = ''
      this.listQuery.queryFrameworkType = 1
      this.listQuery.engineerIds = []
      this.onSearch()
    },
    //1.1进场请求 - 网点切换事件
    async selectCustomer(e) {
      this.listQuery.customerId = e.id
      this.listQuery.providerId = ''
      this.listQuery.queryFrameworkType = 2
      this.listQuery.engineerIds = []
      this.onSearch()
    },
    //1.2进场请求 - 查询按钮
    onSearch() {
      this.listQuery.pageNo = 1
      // this.getEngineerListWithProvider()
      this.queryList()
    },
    //1.3进场请求 - 重置按钮
    resetList() {
      this.listQuery = {
        pageNo: 1,
        pageSize: 10,
        total: 0,
        orderNo: '',
        name: '',
        providerId: this.listQuery.providerId,
        customerId: this.listQuery.customerId,
        queryFrameworkType: this.listQuery.queryFrameworkType,
        projectOwnerUserId: this.projectOwnerUserId,
        includeChildAll: true,
        outsourceFlag: null,
        abnormalFilter: true,
        extStatus: null
      }
      // this.getEngineerListWithProvider()
      this.queryList()
    },
    // 查询工程列表
    queryList() {
      // console.log('this.userInfo', localStorage.getItem('userId'))
      this.tableLoading = true
      // this.getOrderNotResponseStat()
      ApiEngineering.engineeringProjectPage({ ...this.listQuery })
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

    //2.2按钮事件 - 点击新建工单
    tapNewOrder() {
      this.$router.push('/allEngineering/addEngineering')
    },

    //2.4按钮事件 - 点击工单去详情页
    tapOrderNo(row) {
      const back = this.$route.fullPath
      this.$perHistory.push({
        key: this.$pathKeys.InvolvedEngineeringDetail,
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
</style>
