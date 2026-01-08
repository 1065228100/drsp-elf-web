<template>
  <div class="app-container oder-detail-page">
    <div class="module project-head">
      <div class="title-line">
        <i class="icon-dingdanguanli iconfont order-icon"></i>
        <span>
          <span class="title-label">单号:</span>
          {{ orderNo }}
        </span>
      </div>
      <div style="display: flex;">
        <div class="header-content" style="flex: 1;">
          <div class="item">
            <span class="item-t">工单类型:</span> 工程单
          </div>
          <div class="item">
            <span class="item-t">状态:</span>
            <order-tag :order-status="statusConfig" size="small" />
          </div>
          <div class="item">
            <span class="item-t">所属站点:</span>
            {{ orderDetail.stationName }}
          </div>
          <div class="item">
            <span class="item-t">负责人:</span>
            <span v-if="orderDetail.chargeUserInfo">{{ orderDetail.chargeUserInfo.name }}</span>
          </div>
        </div>
        <order-detail-operates :handles="filterHandles" @tapOperate="tapOperate" />
      </div>
      <div class="menu-list">
        <div class="menu-item" :class="{ active: menuIndex === 0 }" @click="switchIndex(0)">详情</div>
        <div class="menu-item" :class="{ active: menuIndex === 1 }" @click="switchIndex(1)">流程</div>
        <div class="menu-item" v-if="statusModules.includes(ProjectModules.outsource)"
          :class="{ active: menuIndex === 2 }" @click="switchIndex(2)">外包商</div>
      </div>
    </div>
    <div class="project-content">
      <project-module-detail v-if="menuIndex === 0" :order-detail="orderDetail" :fee-stat="feeStat" :order-no="orderNo" />
      <project-module-process v-if="menuIndex === 1" :order-detail="orderDetail" :event-list="eventList"
        :follow-list="followList" @onFresh="onSuccess" />
      <project-module-outsource v-if="menuIndex === 2" @onFresh="onSuccess" :order-detail="orderDetail"
        :order-no="orderNo" />
    </div>
    <el-dialog title="项目立项审核" :visible.sync="showAudit" custom-class="contentSettingDialog" :close-on-click-modal="false">
      <project-audit v-if="showAudit" :order-no="orderNo" @cancel="showAudit = false" @success="onSuccess" />
    </el-dialog>
    <el-dialog title="发布需求" :visible.sync="showPublish" width="60%" custom-class="contentSettingDialog"
      :close-on-click-modal="false">
      <project-publish v-if="showPublish" :order-name="orderDetail.name" :address="orderDetail.address"
        :default-desc="orderDetail.desc" :default-price="orderDetail.innerPrice" :order-no="orderNo"
        @cancel="showPublish = false" @success="onSuccess" />
    </el-dialog>
    <el-dialog title="自检验收" :visible.sync="showInspectSelf" custom-class="contentSettingDialog"
      :close-on-click-modal="false">
      <project-inspect-self v-if="showInspectSelf" :order-no="orderNo" @cancel="showInspectSelf = false"
        @success="onSuccess" />
    </el-dialog>
    <el-dialog title="验收" :visible.sync="showInspectFinal" custom-class="contentSettingDialog"
      :close-on-click-modal="false">
      <project-inspect-final v-if="showInspectFinal" :order-no="orderNo" @cancel="showInspectFinal = false"
        @success="onSuccess" />
    </el-dialog>
  </div>
</template>

<script>
import ApiProject from '@/apis/project'
import OrderTag from './components/orderTag'
import { OrderOperates, ProjectModules, OrderStatus } from '@/config/enums'
import { orderRemind } from '@/script/businessCore'
import ProjectModuleDetail from './components/projectModuleDetail'
import ProjectModuleOutsource from './components/projectModuleOutsource'
import ProjectModuleProcess from './components/projectModuleProcess'
import ProjectAudit from './components/projectAudit'
import ProjectPublish from './components/projectPublish'
import ProjectInspectSelf from './components/projectInspectSelf'
import ProjectInspectFinal from './components/projectInspectFinal'
import OrderDetailOperates from './components/orderDetailOperates'

export default {
  name: 'projectOrderDetail',
  components: {
    OrderDetailOperates,
    ProjectInspectFinal,
    ProjectInspectSelf,
    ProjectPublish,
    ProjectAudit,
    ProjectModuleProcess,
    ProjectModuleOutsource,
    ProjectModuleDetail,
    OrderTag
  },
  data() {
    return {
      pageLoading: false,
      ProjectModules,
      orderDetail: {},
      menuIndex: 0,
      showAudit: false,
      showPublish: false,
      showInspectSelf: false,
      showInspectFinal: false,
      eventList: [],
      followList: [],
      feeStat: {}
    }
  },
  computed: {
    orderNo() {
      return this.$route.query.orderNo
    },
    statusConfig() {
      return OrderStatus[this.orderDetail.status] || {}
    },
    statusModules() {
      return this.statusConfig.modules || []
    },
    filterHandles() {
      let permissions = []
      if (this.$route.meta && this.$route.meta.permissions) {
        permissions = this.$route.meta.permissions || []
      }
      return this.statusConfig.handles
        ? this.statusConfig.handles.filter((item) => permissions.includes(item.key) || item.allPermit)
        : []
    }
  },
  mounted() {
    this.queryDetail()
    this.queryOrderEvents()
    this.queryOrderFollow()
    this.queryFeeStat()
  },
  methods: {
    queryOrderEvents() {
      //貌似没必要  loading
      ApiProject.projectEvents({ orderNo: this.orderNo }).then((res) => {
        this.$log('events 列表:', res)
        this.eventList = res.result || []
      })
    },
    queryFeeStat() {
      ApiProject.projectFeeStat({ orderNo: this.orderNo }).then((res) => {
        this.$log('统计费用', res)
        this.feeStat = res || {}
      })
    },
    queryOrderFollow() {
      ApiProject.projectFollow({ orderNo: this.orderNo }).then((res) => {
        this.$log('follow 列表:', res)
        this.followList = res.result || []
      })
    },
    tapOperate(key) {
      if (key === OrderOperates.audit.key) {
        //项目立项 审核
        this.showAudit = true
      } else if (key === OrderOperates.back.key) {
        //返回
        this.$router.back()
      } else if (key === OrderOperates.publish.key) {
        //发布需求
        this.showPublish = true
      } else if (key === OrderOperates.inspectSelf.key) {
        //自检验收
        this.showInspectSelf = true
      } else if (key === OrderOperates.inspect.key) {
        this.showInspectFinal = true
      } else if (key === OrderOperates.reminder.key) {
        orderRemind(this.orderNo, this)
      }
    },
    //成功提交
    onSuccess() {
      this.queryDetail()
      this.queryOrderEvents()
      this.queryOrderFollow()
      this.queryFeeStat()
      this.showInspectFinal = false
      this.showAudit = false
      this.showPublish = false
      this.showInspectSelf = false
    },
    switchIndex(index) {
      if (this.menuIndex !== index) {
        this.menuIndex = index
      }
    },
    queryDetail() {
      this.pageLoading = true
      ApiProject.orderDetail({ orderNo: this.orderNo })
        .then((res) => {
          this.pageLoading = true
          this.orderDetail = res
        })
        .catch((err) => {
          this.$log.error(err)
          this.pageLoading = true
          err.errMsg && this.$message.error(err.errMsg)
        })
    }
  }
}
</script>

<style scoped lang="scss">
.oder-detail-page {
  .module {
    background-color: #fff;
    position: relative;
    border-radius: 5px;
  }

  .project-head {
    padding: 30px 30px 0;

    .title-line {
      .order-icon {
        font-size: 20px;
        color: #0086fa;
        margin-right: 15px;
      }

      font-size: 18px;
      font-family: PingFangSC-Medium;
      padding-bottom: 30px;

      .title-label {
        padding-right: 5px;
      }
    }

    .header-content {
      padding-left: 40px;
      padding-bottom: 20px;
      display: flex;
      flex-wrap: wrap;
      justify-content: flex-start;

      .item {
        width: 350px;
        padding: 10px 40px 10px 0;

        .item-t {
          padding-right: 15px;
        }
      }
    }

    .operate-box {
      position: absolute;
      top: 30px;
      right: 30px;
      height: 40px;
      width: 600px;
      text-align: right;
    }

    .menu-list {
      display: flex;
      height: 40px;
      line-height: 40px;

      .menu-item {
        font-size: 15px;
        color: #1890ff;
        width: 64px;
        cursor: pointer;
        text-align: center;
        margin-right: 40px;

        &.active {
          border-bottom: 2px solid #1890ff;
        }
      }
    }
  }

  .project-content {
    margin-top: 30px;
  }
}
</style>
