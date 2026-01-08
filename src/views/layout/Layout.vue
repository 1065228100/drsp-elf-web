<template>
  <el-container style="height: 100%" :style="{ color: color }" class="layout-warp">
    <el-aside :style="{ backgroundColor: sideBack, width: 'auto' }" class="aside-animate" v-show="!hiddenSidebar">
      <sidebar class="sidebar-container" />
    </el-aside>
    <div :class="['content-wrap', { 'from-jzyd-content-wrap': fromJzyd }]">
      <div class="content-wrap-scroll">
        <Breadcrumb v-show="!hideBreadcrumb && !hiddenSidebar"></Breadcrumb>
        <keep-alive>
          <router-view
            v-if="$route.meta.keepAlive"
            class="content-wrap-view"
            :class="{ noMargin: hideBreadcrumb, fromJzyd: fromJzyd }"
          />
        </keep-alive>
        <router-view
          v-if="!$route.meta.keepAlive"
          class="content-wrap-view"
          :class="{ noMargin: hideBreadcrumb, fromJzyd: fromJzyd }"
        />
      </div>
    </div>
  </el-container>
</template>

<script>
import Sidebar from './Sidebar'
import HeadBar from './Header'
import Breadcrumb from './breadcrumb'
import { mapGetters } from 'vuex'
export default {
  name: 'Layout',
  components: {
    Sidebar,
    HeadBar,
    Breadcrumb
  },
  data() {
    return {
      hideBreadcrumbPathList: [
        // 智能工单
        '/repairOrder/repair_create',
        '/repairOrder/operationRepairOrderDetail',
        '/repairOrder/repairOrderPreviewDetail', // 2.8.2智能工单-订单预览详情
        '/repairOrder/toDoOrderDetail',
        '/user/personnelDetail', //智能工单-服务站管理-员工列表-员工信息
        '/baseInfo/customerInfo', //智能工单-基础信息-客户列表-客户信息
        '/baseInfo/serviceProviderDetail', //运维服务-基础信息-服务商列表-服务商详情
        '/repairOrder/repairOrderDetail', //智能工单-工单管理-维修单-维修单详情
        '/repairOrder/operationRepairCreate', //运维服务-工单管理-维修单-新建工单
        '/repairOrder/repairAudit', //智能工单-工单管理-维修单-审核工单
        '/repairOrder/repairRevise', //智能工单-工单管理-维修单-修订工单
        //巡检工单
        '/inspectionProjects/addInspectionProject', //巡检工单-巡检项目-新建巡检项目
        '/inspectionProjects/inspectionProjectsDetail', //巡检工单-巡检项目-巡检项目详情
        '/inspectionTasks/addInspectionTask', //巡检工单-巡检任务-新建巡检任务
        '/inspectionTasks/inspectionTaskDetail', //巡检工单-巡检任务-详情
        '/inspectionOrder/inspectionOrderDetail', //巡检工单-巡检单-巡检单详情
        '/inspectionOrder/addInspectionOrder', //巡检工单-巡检单-新建巡检单
        '/inspectionOrder/inspectionAudit', //巡检工单-巡检单-审核工单
        '/inspectionOrder/inspectionRevise', //巡检工单-巡检单-审核工单
        '/inspectionTemplate/inspectionTemplateContent',
        //事项单
        '/eventTemplate/eventTemplateContent', //事项单-事项模板-事项内容
        '/eventProjects/addEventProject', //事项工单-事项项目-新建事项项目
        '/eventProjects/eventProjectsDetail', //事项工单-事项项目-事项项目详情
        '/eventTasks/addEventTask', //事项工单-事项任务-新建事项任务
        '/eventTasks/eventTaskDetail', //事项工单-事项任务-详情
        '/eventOrder/eventOrderDetail', //事项工单-事项单-事项单详情
        '/eventOrder/EventOrderDetail', //事项工单-事项单-事项单详情
        '/eventOrder/addEventOrder', //事项工单-事项单-新建事项单
        '/eventOrder/eventAudit', //事项工单-事项单-审核工单
        '/eventOrder/eventRevise', //事项工单-事项单-审核工单
        //工程交付
        '/engineeringOrder/addEngineeringOrder',
        '/engineeringOrder/engineeringOrderDetail',
        '/engineeringOrder/engineeringOrderAudit',
        '/engineeringOrder/engineeringOrderRevise',
        '/allEngineering/addEngineering', // 新建工程
        '/allEngineering/engineeringOver', // 完成工单
        '/allEngineering/engineeringAudit', // 审核工单
        '/allEngineering/engineeringRevise', // 修订工单
        '/allEngineering/engineeringDetail', //工程详情
        '/involvedEngineering/InvolvedEngineeringDetail', //参与工程-工程详情
        '/involvedEngineering/engineeringRevise', //参与工程-工程修订
        '/involvedEngineering/engineeringOver', //参与工程-工程完成
        '/involvedEngineering/engineeringAudit', //参与工程-工程审核
        /*********2024-09-03-2.7.1 ************/
        '/configManage/serviceSetting', // 服务站绩效设定页面
        '/configManage/PerformanceRatioDetail', // 服务站绩效设定页面
        '/configCenter/sceneContent', // 2.8.1-服务场景-内容
        '/repairOrder/orderPreviewDetail', // 2.8.2- 运维服务工单预览详情
        '/ReceiptManagement/receiptManagementDetails', // 2.8.2- 运维服务工单预览详情
        '/CostCenterReceiptManagement/costCenterReceiptManagementDetails', // 2.8.2- 运维服务工单预览详情
        '/OutputValueSettlementManage/MaintenanceProjectSettlementDetail', // 结算单 待结算详情
        '/OutputValueSettlementManage/SettlementInspectionTaskDetail', // 结算中心 | 结算模板详情
        '/OutputValueSettlementManage/EngineeringProjectSettlementDetail', // 结算中心 | 结算模板详情
        '/SettlementTemplateManagement/SettlementTemplateManagementDetail', // 结算中心 | 结算模板详情
        /****** 2.8.6 ***********/
        '/InspectionTask/inspectionServicesTaskDetail', // 巡检服务-巡检任务-详情
        '/InspectionWorkOrder/inspectionWorkOrderDetail',
        /**** 2.8.7 ****/
        '/EngineeringProject/engineeringProjectDetail',
        '/EngineeringProject/engineeringServicesOrderDetail',
        '/stockManagement/stockDetail',
        '/collaborativeManagement/circulationDetail',
        '/myPublishedTasks/createOutsourcingTask',
        '/myPublishedTasks/taskOverview',
        '/executionManagement/outsourcingTaskDetails',
        '/deliverySettlement/deliverySettlementDetails',
        '/myApplications/myApplicationsDetail',
        '/stockLedger/stockLedgerDetail',
        '/vendorDeviceStatistics/deviceRecordDetail',
        '/vendorDeviceStatistics/stockLedgerDetail',
        '/assetInventory/assetInventoryDetail',
        '/assetInventory/assetInventoryDeviceDetail'
        // '/projectCodeManage/projectCodeRegister'
      ],
      routePath: ''
    }
  },
  created() {
    this.routePath = this.$route.path
  },
  watch: {
    $route() {
      this.routePath = this.$route.path
    },
    visitedViews(val) {
      const keepUrl = '/engineeringProjectSetting/engineeringAudit'
      const keepUrl1 = '/engineeringProjectSetting/engineeringApprove'
      const hasAudit = val.find((item) => item.path === keepUrl)
      const hasApprove = val.find((item) => item.path === keepUrl1)
      setTimeout(() => {
        if (!hasAudit && localStorage.getItem('engineeringAuditDetail')) {
          localStorage.removeItem('engineeringAuditDetail')
        }
        if (!hasApprove && localStorage.getItem('engineeringApproveDetail')) {
          localStorage.removeItem('engineeringApproveDetail')
        }
      }, 0)
    }
  },

  computed: {
    ...mapGetters(['hiddenSidebar', 'fromJzyd']), // 金鼎页面内嵌 隐藏侧边栏
    hideBreadcrumb() {
      return this.hideBreadcrumbPathList.includes(this.routePath)
    },

    keepAliveList() {
      return this.$store.state.app.keepAliveList
    },
    visitedViews() {
      return this.$store.state.tag.visitedViews
    },
    isKeepAlive() {
      return this.keepAliveList.includes(this.$route.path)
    },
    sideWidth: function () {
      return this.$store.state.app.sideWidth
    },
    sideCloseWidth: function () {
      return this.$store.state.app.sideCloseWidth
    },
    sidebar: function () {
      return this.$store.state.app.sidebar
    },
    sideBack: function () {
      return this.$store.state.app.theme.sideBack
    },
    headerBack: function () {
      return this.$store.state.app.theme.headerBack
    },
    mainBack: function () {
      return this.$store.state.app.theme.mainBack
    },
    mainColor: function () {
      return this.$store.state.app.theme.mainColor
    },
    color: function () {
      return this.$store.state.app.theme.color
    },
    key() {
      return this.$route.path
    }
  },
  mounted() {}
}
</script>

<style scoped lang="scss">
.aside-animate {
  transition: width 0.5s;
}

.sidebar-container {
  /*transition: width 0.28s;*/
}

.element-main {
  padding: 20px 12px 0 20px;
  background-color: #f0f7ff;
  overflow-y: scroll;
  height: calc(100vh - 85px);
}

.layout-warp {
  width: 100%;
  min-width: 1120px;
  height: calc(100vh - 64px);
  overflow-y: auto;
  display: flex;

  .content-wrap {
    flex: 1;
    box-sizing: border-box;
    overflow-x: hidden;
    overflow-y: auto;
    background-color: #f0f7ff;
    display: flex;
    flex-direction: column;

    .content-wrap-scroll {
      // height: calc(100vh - 102px);
      overflow-y: auto;
    }

    .content-wrap-view {
      margin: 0 20px;
      overflow-x: hidden !important;
      height: calc(100vh - 58px);
      overflow-y: auto !important;
    }
  }
}

.noMargin {
  margin: 0 !important;
  height: 100vh !important;
}
.fromJzyd {
  margin: 0 !important;
}
.from-jzyd-content-wrap {
  background-color: #fff !important;
}
</style>
