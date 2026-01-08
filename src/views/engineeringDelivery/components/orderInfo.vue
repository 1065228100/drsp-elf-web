<template>
  <el-row class="repairContainer">
    <div class="repairContainer-titleBox fbc">
      <p class="repairContainer-title">订单信息</p>
      <el-button class="followFlow" type="text" @click="$refs.flowInfo.initData()">跟踪流程</el-button>
    </div>
    <el-col :span="12" class="info--container">
      <div class="detail-module">
        <div class="detail--title">工程信息</div>
        <div class="module-content">
          <ItemLine :customize="true" label="工程名称" :cont="orderDetail.projectName">
            <el-button type="text" @click="handleProjectNameClick">{{ orderDetail.projectName }}</el-button>
          </ItemLine>
          <ItemLine label="工程类型" :cont="orderDetail.projectTypeName"></ItemLine>
          <ItemLine label="负责人" :cont="orderDetail.projectOwnerUserNames"></ItemLine>
          <ItemLine v-if="!customerQueryFlag" label="服务商" :cont="orderDetail.providerName"></ItemLine>
        </div>
      </div>
      <div class="detail-module">
        <div class="detail--title">工单信息</div>
        <div class="module-content">
          <ItemLine label="描述" :cont="orderDetail.description"></ItemLine>
          <ImageItemLine label="图片" :urls="orderDetail.imgUrls"></ImageItemLine>
          <ItemLine label="上门时间" :cont="orderDetail.visitTimeDesc"></ItemLine>
          <ItemLine label="网点名称" :cont="orderDetail.customerName"></ItemLine>
          <ItemLine label="联系人" :cont="orderDetail.contact"></ItemLine>
          <ItemLine label="联系人电话" :cont="orderDetail.contactTel"></ItemLine>
          <ItemLine label="工作地址" :cont="orderDetail.pointInfo ? JSON.parse(orderDetail.pointInfo).fullAddress : ''">
            <el-button style="height: 30px" v-hasPermission="'updateAddress'" size="mini" @click="dialogVisible = true"
              >编辑地址</el-button
            >
          </ItemLine>
        </div>
      </div>
    </el-col>
    <el-col :span="12" class="info--container">
      <div class="detail-module">
        <div class="detail--title">完工信息</div>
        <div class="module-content">
          <ItemLine label="工程阶段" :cont="orderDetail.stageName"></ItemLine>
          <ItemLine label="工程事项" :cont="orderDetail.taskTypeName"></ItemLine>
          <template v-if="orderDetail.status">
            <ImageItemLine label="完工前" :urls="finishInfo.beforeFileUrls"></ImageItemLine>
            <ImageItemLine label="完工后" :urls="finishInfo.afterFileUrls"></ImageItemLine>
            <ImageItemLine label="凭证图片" :urls="finishInfo.voucherFileUrls"></ImageItemLine>
            <ItemLine label="处理说明" :cont="finishInfo.finishDescription"></ItemLine>
          </template>
          <ItemLine label="工程师" :cont="orderDetail.engineerNames"></ItemLine>
          <ItemLine label="完工时间" :cont="orderDetail.finishTimeDesc"></ItemLine>
          <ItemLine label="服务站点" :cont="orderDetail.providerName"></ItemLine>
          <ItemLine label="站点负责人" :cont="orderDetail.ownerUserName"></ItemLine>
          <ItemLine label="负责人电话" :cont="orderDetail.ownerUserTel"></ItemLine>
        </div>
      </div>
    </el-col>
    <!-- 跟踪流程 -->
    <FlowInfo ref="flowInfo" :orderNo="orderNo" :orderEvents="orderEvents" />
    <!-- 巡检模板弹窗 -->
    <TemplateDialog ref="templateDialog" :orderNo="orderNo"></TemplateDialog>
    <!-- 巡检清单弹窗 -->
    <TemplateListDialog ref="templateListDialog" :templateObj="templateListObj" :orderNo="orderNo"></TemplateListDialog>
    <EditOrderDetailsAddress
      :orderNo="orderDetail.orderNo"
      v-if="dialogVisible"
      :pointInfo="pointInfo"
      :dialogVisible.sync="dialogVisible"
      @success="$parent.getOrderDetail()"
    />
  </el-row>
</template>

<script>
import ItemLine from '@/views/order/publicComponents/itemLine/index.vue'
import ImageItemLine from '@/views/order/publicComponents/itemLine/imageItemLine.vue'
import FlowInfo from '@/views/order/publicComponents/flowInfo.vue'
import EditOrderDetailsAddress from '@/components/EditOrderDetailsAddress/index.vue'
import TemplateDialog from '@/views/inspectionOrder/components/templateDialog.vue'
import TemplateListDialog from '@/views/inspectionOrder/components/templateListDialog.vue'
export default {
  name: 'operationRepairModuleDetail',
  props: ['orderDetail', 'customerQueryFlag'],
  components: { ItemLine, ImageItemLine, FlowInfo, TemplateDialog, TemplateListDialog, EditOrderDetailsAddress },
  data() {
    return {
      templateObj: {},
      templateListObj: {}, //巡检清单对象
      propertiesValue: 0, //摄像机时实际路数
      propertiesValue: 0, //巡检路数时实际路数
      orderEvents: {
        REGISTER: { label: '登记', key: 'REGISTER' }
      },
      dialogVisible: false
    }
  },
  computed: {
    // 巡检单完工信息
    checkList() {
      return this.orderDetail && this.orderDetail.checkList
    },
    // 工单属性配置信息
    customerConfigList() {
      if (!this.orderDetail) return []
      const { customerConfigList } = this.orderDetail
      if (customerConfigList && customerConfigList.length) {
        return customerConfigList
      } else {
        return []
      }
    },
    // 工单完工后的属性配置信息
    orderConfigList() {
      return this.orderDetail && this.orderDetail.orderConfigList
    },
    orderNo() {
      return this.$route.query.orderNo
    },
    finishInfo() {
      return this.orderDetail ? this.orderDetail.finishInfo : {}
    },
    pointInfo() {
      return this.orderDetail.pointInfo ? JSON.parse(this.orderDetail.pointInfo) : {}
    }
  },
  methods: {
    handleProjectNameClick() {
      console.log(this.orderDetail)
      const back = this.$route.fullPath
      this.$perHistory.push({
        key: this.$pathKeys.EngineeringDetail,
        query: { orderNo: this.orderDetail.projectOrderNo, back }
      })
    }
  }
}
</script>

<style scoped lang="scss">
.repairContainer {
  margin-top: 18px;
  background: #ffffff;
  box-shadow: 0px 2px 10px 0px rgba(12, 31, 80, 0.08);
  border-radius: 4px;

  .repairContainer-titleBox {
    padding: 20px 0;
    margin: 0 20px;
    padding-left: 7px;
    border-bottom: 1px solid #e6eaef;

    .repairContainer-title {
      width: 72px;
      height: 25px;
      font-weight: 600;
      font-size: 18px;
      color: rgba(0, 0, 0, 0.9);
      line-height: 25px;
      text-align: left;
      font-style: normal;
      position: relative;

      &::after {
        position: absolute;
        top: 5px;
        left: -10px;
        content: '';
        width: 4px;
        height: 16px;
        background-color: #317dff;
      }
    }
  }
}

.detail--title {
  font-weight: 600;
  font-family: PingFangSC-Medium;
  font-size: 16px;
  color: rgba(0, 0, 0, 0.9);
  line-height: 22px;
  text-align: left;
  font-style: normal;
  margin-bottom: 18px;
}

.detail-module {
  padding: 24px;
}

.moduleLine-action {
  color: #317dff;
  cursor: pointer;
}

.module-images {
  margin-left: 83px;
}
</style>
