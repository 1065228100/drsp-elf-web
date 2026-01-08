<template>
  <el-row class="repairContainer">
    <div class="repairContainer-titleBox fbc">
      <p class="repairContainer-title">订单信息</p>
      <el-button class="followFlow" type="text" @click="$refs.flowInfo.initData()">跟踪流程</el-button>
    </div>
    <el-col :span="12" class="info--container">
      <div class="repair-module-process-component detail-module">
        <div class="detail--title">项目信息</div>
        <div class="module-content">
          <ItemLine label="项目名称" :cont="orderDetail.maintainName"></ItemLine>
          <ItemLine label="合作方名称" :cont="orderDetail.customerName"></ItemLine>
          <ItemLine label="所属客户商" :cont="orderDetail.customerTenantName"></ItemLine>
        </div>
      </div>
      <div class="repair-module-process-component detail-module">
        <div class="detail--title">任务信息</div>
        <div class="module-content">
          <ItemLine label="任务名称 " :cont="orderDetail.taskName"></ItemLine>
          <ItemLine label="排查周期" :cont="orderDetail.cycle"></ItemLine>
          <ItemLine label="起止日期" :cont="`${orderDetail.startTimeDesc} 至 ${orderDetail.endTimeDesc}`"></ItemLine>
        </div>
      </div>
      <div class="repair-module-process-component detail-module">
        <div class="detail--title">工单信息</div>
        <div class="module-content">
          <ItemLine label="排查网点 " :cont="orderDetail.childCustomerName"></ItemLine>
          <ItemLine label="负责人" :cont="orderDetail.ownerUserName"></ItemLine>
          <ItemLine label="负责人电话" :cont="orderDetail.ownerUserTel"></ItemLine>
          <ItemLine
            v-for="item in customerConfigList"
            :key="item.propertiesCode"
            :label="item.propertiesName"
            :cont="item.propertiesValue"
          >
          </ItemLine>
          <ItemLine label="网点地址" :cont="orderDetail.address ? orderDetail.address.replace(/\$/g, '') : '--'">
            <el-button
              style="height: 30px; margin-left: 8px"
              size="mini"
              v-hasPermission="'updateAddress'"
              @click="dialogVisible = true"
              >编辑地址</el-button
            >
          </ItemLine>
        </div>
      </div>
    </el-col>
    <el-col :span="12" class="info--container">
      <div class="repair-module-process-component detail-module">
        <div class="detail--title">排查信息</div>
        <div class="module-content">
          <!-- 当排查单有完成时间时，才能显示以下值，类似完工信息 -->
          <template v-if="orderDetail.finishTime">
            <ItemLine label="工程师 " :cont="orderDetail.engineerNames"></ItemLine>
            <ItemLine label="完工时间" :cont="orderDetail.finishTimeDesc"></ItemLine>
          </template>
          <!-- 2.8.6 排查服务-服务商 -->
          <slot name="tenantName"></slot>
          <!-- 2.8.6 排查服务-服务商 -->
          <ItemLine label="服务站点" :cont="orderDetail.providerName"></ItemLine>
          <ItemLine label="站点负责人" :cont="orderDetail.ownerUserName"></ItemLine>
          <ItemLine label="负责人电话" :cont="orderDetail.ownerUserTel"></ItemLine>
        </div>
      </div>
    </el-col>
    <!-- 跟踪流程 -->
    <FlowInfo ref="flowInfo" :orderNo="orderNo" />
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
import EditOrderDetailsAddress from '@/components/EditOrderDetailsAddress/index.vue'
import ItemLine from '@/views/order/publicComponents/itemLine/index.vue'
import FlowInfo from '@/views/maintenanceServices/operationRepairOrderDetail/components/components/flowInfo'
export default {
  name: 'operationRepairModuleDetail',
  props: ['orderDetail'],
  components: { ItemLine, FlowInfo, EditOrderDetailsAddress },
  data() {
    return {
      templateObj: {},
      templateListObj: {}, //排查清单对象
      propertiesValue: 0, //摄像机时实际路数
      dialogVisible: false
    }
  },
  computed: {
    pointInfo() {
      return this.orderDetail.pointInfo ? JSON.parse(this.orderDetail.pointInfo) : {}
    },
    // 排查单完工信息
    checkList() {
      return this.orderDetail && this.orderDetail.checkList
    },
    // 工单属性配置信息
    customerConfigList() {
      if (!this.orderDetail) {
        return []
      }
      const { customerConfigList } = this.orderDetail
      if (customerConfigList && customerConfigList.length) {
        return customerConfigList
      }
      return []
    },
    // 工单完工后的属性配置信息
    orderConfigList() {
      return this.orderDetail && this.orderDetail.orderConfigList
    },
    orderNo() {
      return this.$route.query.orderNo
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
    padding: 10px 0;
    margin: 0 20px;
    padding-left: 7px;
    border-bottom: 1px solid #e6eaef;
    margin-bottom: 10px;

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
  margin-bottom: 10px;
}

.detail-module {
  padding: 10px 24px 10px 24px;
}

.moduleLine-action {
  color: #317dff;
  cursor: pointer;
}

.module-images {
  margin-left: 83px;
}
</style>
