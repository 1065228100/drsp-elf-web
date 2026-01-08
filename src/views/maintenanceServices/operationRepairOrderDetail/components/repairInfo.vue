<template>
  <div>
    <div class="repair-module-process-component detail-module">
      <div class="detail--title">报修信息</div>
      <div class="module-content">
        <!-- 2.8.1 -->
        <ItemLine
          label="服务场景"
          :cont="(orderDetail.sceneBriefResponse && orderDetail.sceneBriefResponse.sceneName) || '-'"
        ></ItemLine>
        <!-- 2.8.1 -->
        <ItemLine label="设备类型" :cont="orderDetail.originalDeviceTypeName || '-'"></ItemLine>
        <ItemLine label="故障类型" :cont="orderDetail.originalFaultTypeName || '-'"></ItemLine>
        <ItemLine label="设备名称" :cont="orderDetail.originalDeviceAliasName || '-'"></ItemLine>
        <ItemLine label="故障描述" :cont="orderDetail.description || '-'"></ItemLine>
        <ImageItemLine label="故障图片" :urls="orderDetail.faultImgList"></ImageItemLine>
        <ItemLine label="报修时间" :cont="orderDetail.createTime | timeFormat('YYYY-MM-DD HH:mm')"></ItemLine>
        <ItemLine label="上门时间" :cont="orderDetail.visitTime | timeFormat('YYYY-MM-DD HH:mm')"></ItemLine>
        <ItemLine label="报修机构" :cont="orderDetail.customerName"></ItemLine>
        <ItemLine label="报修人" :cont="orderDetail.creatorName"></ItemLine>
        <ItemLine label="联系人" :cont="orderDetail.contact"></ItemLine>
        <ItemLine label="报修电话" :cont="orderDetail.contactTel"></ItemLine>
        <ItemLine label="报修地址" :cont="formatAddress(orderDetail.contactAddress)">
          <el-button style="height: 30px" size="mini" v-hasPermission="'updateAddress'" @click="dialogVisible = true"
            >编辑地址</el-button
          >
        </ItemLine>
      </div>
    </div>
    <EditOrderDetailsAddress
      :orderNo="orderDetail.orderNo"
      v-if="dialogVisible"
      :pointInfo="pointInfo"
      :dialogVisible.sync="dialogVisible"
      @success="$parent.$parent.$parent.queryOrderDetail"
    />
  </div>
</template>

<script>
import EditOrderDetailsAddress from '@/components/EditOrderDetailsAddress/index.vue'

import ItemLine from '@/views/order/publicComponents/itemLine/index.vue'
import ImageItemLine from '@/views/order/publicComponents/itemLine/imageItemLine.vue'
export default {
  name: 'operationRepairModuleDetail',
  props: ['orderDetail'],
  components: {
    ItemLine,
    ImageItemLine,
    EditOrderDetailsAddress
  },
  data() {
    return {
      dialogVisible: false
    }
  },
  computed: {
    pointInfo() {
      return this.orderDetail.pointInfo ? JSON.parse(this.orderDetail.pointInfo) : {}
    }
  },
  methods: {
    formatAddress(val) {
      return val ? val.replace(/\$/g, '') : ''
    }
  }
}
</script>

<style scoped lang="scss">
.detail-module {
  margin-left: 24px;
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

.module-content {
  padding: 0 !important;
}
</style>
