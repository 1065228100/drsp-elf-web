<!-- 任务头部组件 -->
<template>
  <div>
    <div class="task-header" v-if="orderNo">
      <div class="task-info">
        <span class="task-id">众包单编号：{{ orderNo }}</span>
        <FlowTag :status="orderStatus" :typeList="crowdSourcingOrderStatusMap" />
        <span class="process-btn" @click="$refs.flowInfo.initData()">跟踪流程</span>
      </div>
      <div class="task-actions">
        <slot name="actions"></slot>
      </div>
    </div>
    <FlowInfo ref="flowInfo" :orderNo="orderNo" :orderEvents="crowdSourcingOrderStatusMap" />
  </div>
</template>

<script>
import FlowInfo from '@/views/order/publicComponents/flowInfo.vue'
import { crowdSourcingOrderStatusMap } from '@/utils/enum'
import FlowTag from '@/views/warehouseConfiguration/collaborativeManagement/components/FlowTag.vue'
export default {
  name: 'TaskHeader',
  components: {
    FlowInfo,
    FlowTag
  },
  props: {
    orderNo: {
      type: String,
      required: true
    },
    status: {
      type: String,
      default: ''
    },
    cooperateOrderStatus: {
      type: String,
      default: ''
    }
  },
  data() {
    return {
      crowdSourcingOrderStatusMap
    }
  },
  computed: {
    orderStatus() {
      return this.cooperateOrderStatus || this.status
    }
  }
}
</script>

<style scoped>
.task-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 15px 20px;
  background-color: #fff;
  margin: 20px;
  margin-top: 0px;
  border-radius: 8px;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
}

.task-info {
  display: flex;
  align-items: center;
  gap: 20px;
}

.task-id {
  font-size: 16px;
  font-weight: bold;
  color: #303133;
}

.process-btn {
  color: #409eff;
  cursor: pointer;
}

.task-actions {
  display: flex;
  gap: 10px;
}
</style>
