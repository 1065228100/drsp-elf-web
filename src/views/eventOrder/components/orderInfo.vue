<template>
  <el-row class="repairContainer">
    <div class="repairContainer-titleBox fbc">
      <p class="repairContainer-title">订单信息</p>
      <el-button class="followFlow" type="text" @click="$refs.flowInfo.initData()">跟踪流程</el-button>
    </div>
    <el-col :span="12" class="info--container">
      <div class="repair-module-process-component detail-module">
        <div class="detail--title">事项信息</div>
        <div class="module-content">
          <ItemLine label="事项名称" :cont="orderDetail.name"></ItemLine>
          <ItemLine label="事项类型" :cont="orderDetail.typeName"></ItemLine>
          <ItemLine label="计划时间" :cont="`${orderDetail.startTimeDesc} 至 ${orderDetail.endTimeDesc}`"></ItemLine>
          <ItemLine label="事项描述" :cont="orderDetail.description"></ItemLine>
          <ImageItemLine :imageMarginLeft="102" label="事项图片" :urls="orderDetail.imgUrls"></ImageItemLine>
          <ItemLine label="是否客户事项" :cont="orderDetail.customerId ? '是' : '否'"></ItemLine>
          <template v-if="orderDetail.customerId">
            <ItemLine label="服务网点" :cont="orderDetail.customerName"></ItemLine>
            <ItemLine label="联系人" :cont="orderDetail.contact"></ItemLine>
            <ItemLine label="联系人电话" :cont="orderDetail.contactTel"></ItemLine>
          </template>
          <ItemLine label="事项地址" :cont="orderDetail.address ? orderDetail.address.replace(/\$/g, '') : '--'">
            <el-button style="height: 30px" size="mini" v-hasPermission="'updateAddress'" @click="dialogVisible = true"
              >编辑地址</el-button
            >
          </ItemLine>
        </div>
      </div>
    </el-col>
    <el-col :span="12" class="info--container">
      <div class="repair-module-process-component detail-module">
        <div class="detail--title">完工信息</div>
        <div class="module-content">
          <ItemLine label="完工说明" :cont="orderDetail.finishDescription"></ItemLine>
          <ImageItemLine
            label="完工图片"
            :urls="(orderDetail.finishInfo && orderDetail.finishInfo.finishFiles) || []"
            :imageMarginLeft="100"
          ></ImageItemLine>
          <ItemLine customize label="完工附件">
            <span class="file common" v-if="lodash.get(orderDetail, 'finishInfo.attachmentFiles')" @click="downLoadBtn"
              >下载附件</span
            >
            <span v-else class="common">暂无附件</span>
          </ItemLine>
          <ItemLine label="工程师" :cont="orderDetail.engineerNames"></ItemLine>
          <ItemLine label="完工时间" :cont="orderDetail.finishTimeDesc"></ItemLine>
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
    <FileTableDialog ref="fileTableDialog" :attachmentFiles="lodash.get(orderDetail, 'finishInfo.attachmentFiles')" />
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

import FileTableDialog from '@/views/order/publicComponents/fileTableDialog/index.vue'
import ItemLine from '@/views/order/publicComponents/itemLine/index.vue'
import ImageItemLine from '@/views/order/publicComponents/itemLine/imageItemLine.vue'
import FlowInfo from '@/views/maintenanceServices/operationRepairOrderDetail/components/components/flowInfo'
import TemplateDialog from '@/views/eventOrder/components/templateDialog.vue'
import TemplateListDialog from '@/views/inspectionOrder/components/templateListDialog.vue'
import lodash from 'lodash'
export default {
  name: 'operationRepairModuleDetail',
  props: ['orderDetail'],
  components: {
    ItemLine,
    ImageItemLine,
    FlowInfo,
    TemplateDialog,
    TemplateListDialog,
    FileTableDialog,
    EditOrderDetailsAddress
  },
  data() {
    return {
      templateObj: {},
      templateListObj: {}, //巡检清单对象
      propertiesValue: 0, //摄像机时实际路数
      lodash,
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
  },
  methods: {
    downLoadBtn() {
      if (!lodash.get(this.orderDetail, 'finishInfo.attachmentFiles.length')) {
        return this.$message.info('该项目暂无附件')
      }
      this.$refs.fileTableDialog.show = true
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

.common {
  font-family: PingFangSC-Regular, PingFang SC;
  font-weight: 400;
  font-size: 14px;
}

.file {
  color: #218ef7;
  cursor: pointer;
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
  margin-left: 102px;
}

/deep/ .module-line .title {
  width: 84px !important;
  min-width: 100px !important;
}
</style>
