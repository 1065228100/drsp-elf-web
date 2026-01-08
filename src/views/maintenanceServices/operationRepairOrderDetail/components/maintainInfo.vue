<template>
  <div>
    <div class="repair-module-process-component detail-module">
      <div class="detail--title">维修信息</div>
      <div class="module-content">
        <template v-if="finishInfo">
          <!-- 2.8.1 -->
          <!-- <ItemLine
            label="服务场景"
            :cont="(orderDetail.sceneBriefResponse && orderDetail.sceneBriefResponse.sceneName) || '-'"
          /> -->
          <!-- 2.8.1 -->
          <ItemLine label="设备类型" :cont="orderDetail.deviceName" />
          <ItemLine label="故障类型" :cont="orderDetail.faultType" />
          <ItemLine label="设备名称" :cont="orderDetail.deviceAliasName" />
          <ItemLine label="维修车辆" :cont="orderDetail.repairCarNumber || '-'" />
          <ItemLine label="故障处理" :cont="finishInfo.handleDescription" />
        </template>
        <ImageItemLine label="修前图片" :isUrls="false" :urls="finishInfo.repairBeforeImg" />
        <ImageItemLine label="修后图片" :isUrls="false" :urls="finishInfo.repairAfterImg" />
        <ImageItemLine label="凭证图片" :isUrls="false" :urls="finishInfo.voucherImg" />
        <ItemLine label="工程师" :cont="orderDetail.engineerNames" />
        <ItemLine label="完工时间" :cont="orderDetail.finishTime ? timeFormat(orderDetail.finishTime) : '-'" />
        <ItemLine label="服务商" :cont="orderDetail.tenantName" />
        <ItemLine label="服务站点" :cont="orderDetail.providerName" />
        <ItemLine label="站点负责人" :cont="orderDetail.ownerUserName" />
        <ItemLine label="负责人电话" :cont="orderDetail.ownerUserTel" />
      </div>
    </div>
    <UseEquipe ref="useEquipe" :list="orderDetail.auxiliaryEquipments" />
  </div>
</template>

<script>
import ItemLine from '@/views/order/publicComponents/itemLine/index.vue'
import ImageItemLine from '@/views/order/publicComponents/itemLine/imageItemLine.vue'
import UseEquipe from './components/useEquipe'
import Utils from '@/utils'
export default {
  name: 'operationRepairModuleDetail',
  props: ['orderDetail'],
  components: {
    ItemLine,
    ImageItemLine,
    UseEquipe
  },
  computed: {
    finishInfo() {
      return (this.orderDetail && this.orderDetail.finishInfo) || {}
    }
  },
  methods: {
    timeFormat(val) {
      return Utils.timeFormat(val, 'YYYY-MM-DD HH:mm')
    },
    showUseEquip() {
      this.$refs.useEquipe.dialogVisible = true
    }
  }
}
</script>

<style scoped lang="scss">
@import '../../style/orderDetailModule';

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
  margin-bottom: 16px;
}

.module-content {
  padding: 0 !important;
}

.showUseEquip {
  padding: 0;
  position: relative;
  top: 0.5px;
}
</style>
