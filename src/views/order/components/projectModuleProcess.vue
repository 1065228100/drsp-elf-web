<template>
  <div class="project-process-component detail-module page-content">
    <div class="project-process" style='background: #fff;'>
      <div class="module-title">跟踪流程</div>
      <div class="module-content" style='height: 320px;'>
        <elf-table :column-rules="processRules" procession :data="eventList" bold-head table-size="medium">
          <template slot="logo" slot-scope="scope">
            <order-process-item :process="getProcess(scope.row.type, scope.index)" />
          </template>
        </elf-table>
      </div>
    </div>
    <div class="project-follow">
      <div class="module-title">跟进</div>
      <div class="module-content">
        <div class="follow-module">
          <template v-for="(item, index) in followList">
            <order-follow-item
              :key="index"
              :follow-info="item"
              :follow-content="OrderEvents[item.type] && OrderEvents[item.type].content"
            />
          </template>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import ElfTable from '../../../components/elfTable'
import OrderFollowItem from './orderFollowItem'
import OrderProcessItem from './orderProcessItem'
import { OrderEvents } from '../../../config/enums'
import Utils from '@/utils'

const processRules = [
  { prop: 'logo', width: '80px', slot: true },
  { label: '流程节点', width: '80px', prop: 'type', showOverflowTooltip: true, render: (val) => OrderEvents[val] && OrderEvents[val].label },
  { label: '操作人', width: '100px', prop: 'operators', showOverflowTooltip: true, path: 'creatorUserInfo.name' },
  { label: '操作人电话', width: '120px', prop: 'operatorTel', showOverflowTooltip: true, path: 'creatorUserInfo.phone' },
  { label: '操作时间', width: '160px', prop: 'createTime', showOverflowTooltip: true, render: (val) => Utils.timeFormat(val, 'YYYY-MM-DD HH:mm') },
  { label: '结果/备注', width: '160px', prop: 'memo', showOverflowTooltip: true }
]

export default {
  name: 'projectModuleProcess',
  components: { OrderProcessItem, OrderFollowItem, ElfTable },
  data() {
    return {
      processRules,
      OrderEvents
    }
  },
  props: {
    orderDetail: {
      type: Object,
      default: () => ({})
    },
    eventList: {
      type: Array,
      //其实没必要
      default: () => []
    },
    followList: {
      type: Array,
      default: () => []
    }
  },
  methods: {
    getProcess(status, index) {
      if (index === 0 && status !== 'ACHIEVE') {
        return 'current'
      } else if (status === 'ACHIEVE') {
        return 'achieve'
      }
      return 'process'
    }
  }
}
</script>

<style scoped lang="scss">
@import './../style/orderDetailModule';
</style>
