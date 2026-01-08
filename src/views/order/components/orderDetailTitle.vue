<template>
  <div class="order-detail-title-component">
    <i class="icon-dingdanguanli iconfont order-icon"></i>
    <span>
      <span class="title-label">单号:</span>
      {{ orderNo || '' }}
    </span>
    <order-tag
      style="position: relative;top: -3px;left: 10px"
      :order-status="orderStatusConfig"
      size="small"
    />
  </div>
</template>

<script>
import OrderTag from './orderTag'
export default {
  name: 'orderDetailTitle',
  components: { OrderTag },
  props: ['orderNo', 'orderStatusConfig']
}
</script>

<style scoped lang="scss">
.order-detail-title-component {
  padding: 15px 20px;
  background: #f4f7fd;
  .order-icon {
    font-size: 20px;
    color: #0086fa;
    margin-right: 15px;
  }
  font-size: 18px;
    font-family: PingFangSC-Medium;
  .title-label {
    padding-right: 5px;
  }
}
</style>
