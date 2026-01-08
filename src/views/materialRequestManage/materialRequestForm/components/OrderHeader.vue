<!-- 任务头部组件 -->
<template>
  <div>
    <div class="order-header" v-if="orderNo">
      <div class="order-info">
        <span class="order-id">{{ title }}：{{ orderNo }}</span>
        <FlowTag :status="orderStatus" :typeList="statusMap" />
        <slot name="statusTag"></slot>
        <span class="process-btn" @click="$refs.flowInfo.initData()">跟踪流程</span>
      </div>
      <div class="order-actions">
        <slot name="actions"></slot>
      </div>
    </div>
    <FlowInfo ref="flowInfo" :orderNo="orderNo" :orderEvents="statusMap" />
  </div>
</template>

<script>
import FlowInfo from '@/views/order/publicComponents/flowInfo.vue'
import FlowTag from '@/views/warehouseConfiguration/collaborativeManagement/components/FlowTag.vue'
export default {
  name: 'orderHeader',
  components: {
    FlowInfo,
    FlowTag
  },
  props: {
    title: {
      // 标题
      type: String,
      required: true
    },
    orderNo: {
      // 订单编号
      type: String,
      required: true
    },
    status: {
      // 订单状态
      type: String,
      default: ''
    },
    cooperateOrderStatus: {
      // 协作订单状态
      type: String,
      default: ''
    },
    statusMap: {
      // 状态映射

      type: Object,
      required: true
    }
  },
  data() {
    return {}
  },
  computed: {
    orderStatus() {
      return this.cooperateOrderStatus || this.status
    }
  }
}
</script>

<style scoped>
.order-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 15px 20px;
  /* margin: 20px; */
  margin-top: 0px;
  border-radius: 8px;
  /* box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1); */
}

.order-info {
  display: flex;
  align-items: center;
  gap: 20px;
}

.order-id {
  font-size: 16px;
  font-weight: bold;
  color: #303133;
}

.process-btn {
  color: #409eff;
  cursor: pointer;
}

.order-actions {
  display: flex;
  gap: 10px;
}
</style>
