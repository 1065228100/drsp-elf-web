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
          <ItemLine label="巡检周期" :cont="orderDetail.cycle"></ItemLine>
          <ItemLine label="起止日期" :cont="`${orderDetail.startTimeDesc} 至 ${orderDetail.endTimeDesc}`"></ItemLine>
          <ItemLine label="巡检模板" customize>
            <p class="moduleLine-action" @click="$refs.templateDialog.getOrderTemp(orderDetail.taskOrderNo)">
              查看模板
            </p>
          </ItemLine>
        </div>
      </div>
      <div class="repair-module-process-component detail-module">
        <div class="detail--title">工单信息</div>
        <div class="module-content">
          <ItemLine label="巡检网点 " :cont="orderDetail.childCustomerName"></ItemLine>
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
            <el-button style="height: 30px" size="mini" v-hasPermission="'updateAddress'" @click="dialogVisible = true"
              >编辑地址</el-button
            >
          </ItemLine>
        </div>
      </div>
    </el-col>
    <el-col :span="12" class="info--container">
      <div class="repair-module-process-component detail-module">
        <div class="detail--title">巡检信息</div>
        <div class="module-content">
          <!-- 当巡检单有完成时间时，才能显示以下值，类似完工信息 -->
          <template v-if="orderDetail.finishTime">
            <ItemLine label="巡检结果" customize>
              {{ `巡检${checkList.contentNum}项，不合格${checkList.contentNotQualifiedNum}项` }}；
            </ItemLine>
            <ItemLine label="巡检清单" customize>
              <p class="moduleLine-action" @click="$refs.templateListDialog.getOrderTemp(orderDetail.checkList)">
                查看巡检清单
              </p>
            </ItemLine>
            <ItemLine label="巡检路数" customize v-if="orderConfigList && orderConfigList.length">
              <template v-for="item in orderConfigList">
                {{ item.propertiesName }}实际{{ item.propertiesValue }}路, 巡检{{ item.inputValue }}路；
              </template>
            </ItemLine>
            <ItemLine label="巡检建议" :cont="orderDetail.suggestion"></ItemLine>
            <ImageItemLine label="巡检前" :urls="checkList.beforeFileUrls || []"></ImageItemLine>
            <ImageItemLine label="巡检后" :urls="checkList.afterFileUrls || []"></ImageItemLine>
            <ImageItemLine label="凭证图片" :urls="checkList.voucherFileUrls || []"></ImageItemLine>
            <ItemLine label="工程师 " :cont="orderDetail.engineerNames"></ItemLine>
            <ItemLine label="完工时间" :cont="orderDetail.finishTimeDesc"></ItemLine>
          </template>
          <!-- 2.8.6 巡检服务-服务商 -->
          <slot name="tenantName"></slot>
          <!-- 2.8.6 巡检服务-服务商 -->
          <ItemLine label="服务站点" :cont="orderDetail.providerName"></ItemLine>
          <ItemLine label="站点负责人" :cont="orderDetail.ownerUserName"></ItemLine>
          <ItemLine label="负责人电话" :cont="orderDetail.ownerUserTel"></ItemLine>
        </div>
      </div>
    </el-col>
    <!-- 跟踪流程 -->
    <FlowInfo ref="flowInfo" :orderNo="orderNo" />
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
import EditOrderDetailsAddress from '@/components/EditOrderDetailsAddress/index.vue'
import ApiInspection from '@/apis/inspection'
import ItemLine from '@/views/order/publicComponents/itemLine/index.vue'
import ImageItemLine from '@/views/order/publicComponents/itemLine/imageItemLine.vue'
import FlowInfo from '@/views/maintenanceServices/operationRepairOrderDetail/components/components/flowInfo'
import TemplateDialog from '@/views/inspectionOrder/components/templateDialog.vue'
import TemplateListDialog from '@/views/inspectionOrder/components/templateListDialog.vue'
export default {
  name: 'operationRepairModuleDetail',
  props: ['orderDetail'],
  components: { ItemLine, ImageItemLine, FlowInfo, TemplateDialog, TemplateListDialog, EditOrderDetailsAddress },
  data() {
    return {
      templateObj: {},
      templateListObj: {}, //巡检清单对象
      propertiesValue: 0, //摄像机时实际路数
      propertiesValue: 0, //巡检路数时实际路数
      dialogVisible: false
    }
  },
  computed: {
    pointInfo() {
      return this.orderDetail.pointInfo ? JSON.parse(this.orderDetail.pointInfo) : {}
    },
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
