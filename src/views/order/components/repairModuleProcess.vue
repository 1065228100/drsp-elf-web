<template>
  <div class="repair-module-process-component detail-module page-content">
    <div class="process-table" style='background: #fff;'>
      <div class="module-title">跟踪流程</div>
      <div class="module-content">
        <elf-table :column-rules="processTableRules" :data="orderEventList" bold-head table-size="small" align="left">
          <template slot-scope="scope" slot="logo">
            <!-- <div class="dot"></div> -->
            <order-process-item :process="getProcess(scope.row.type, scope.index)" />
          </template>
          <template slot-scope="scope" slot="timelinessDesc">
            <div v-if="scope.row.timelinessDesc">
              <span v-if="'提前'.includes(scope.row.timelinessDesc)" style="color: green;">
                {{ scope.row.timelinessDesc }}
              </span>
              <span v-else>{{ scope.row.timelinessDesc }}</span>
            </div>
            <span v-else>--</span>
          </template>
        </elf-table>
      </div>
    </div>
  </div>
</template>

<script>
import ElfTable from '../../../components/elfTable'
import Utils from './../../../utils'
import { OrderEvents } from '../../../config/enums'
import OrderProcessItem from './orderProcessItem'
import OrderFollowItem from './orderFollowItem'
import OrderProgress from './orderProgress'

const processTableRules = [
  { label: '', prop: 'logo', slot: true, width: '80px' },
  { label: '流程节点', showOverflowTooltip: true, width: '100px', prop: 'type', render: (val) => OrderEvents[val] && OrderEvents[val].label },
  { label: '操作人', showOverflowTooltip: true, width: '100px', prop: 'operators', path: 'creatorUserInfo.name' },
  { label: '操作人电话', showOverflowTooltip: true, width: '120px', prop: 'operatorTel', path: 'creatorUserInfo.phone' },
  { label: '操作时间', showOverflowTooltip: true, width: '160px', prop: 'createTime', render: (val) => Utils.timeFormat(val, 'YYYY-MM-DD HH:mm') },
  // { label: '绩效信息', showOverflowTooltip: true, width: '160px', prop: 'createTime', render: (val) => Utils.timeFormat(val, 'YYYY-MM-DD HH:mm') },
  { label: '响应时间', width: '140px', prop: 'timelinessDesc', slot: true },
  { label: '签到结果', width: '100px', prop: 'signType', render: (val) => val || '--' },
  { label: '原因/备注', showOverflowTooltip: true, width: '300px', prop: 'memo', render: (val) => val || '--' }
]

export default {
  name: 'repairModuleProcess',
  components: { OrderProgress, OrderFollowItem, OrderProcessItem, ElfTable },
  data() {
    return {
      processTableRules
    }
  },
  props: {
    orderEventList: {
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
.repair-module-process-component, .detail-module, .page-content {
  padding-bottom: 0 !important;
}

// .dot {
//   position: relative;
//   width: 1px;
//   height: 40px;



//   &::before {
//     content: '';
//     position: absolute;
//     top: 0;
//     left: 3.5px;
//     width: 1px;
//     height: calc(100% - 18px);
//     // border-right: 1px dashed #E1E1E1;
//     border-right: 1px dashed red;
//     border-width: 1px;
//   }

//   &::after {
//     content: '';
//     position: absolute;
//     top: 18px;
//     left: 4px;
//     width: 15px;
//     height: 15px;
//     background-color: #fff;
//     border-radius: 50%;
//     border: 3px solid #0EACA1;
//     z-index: 2;
//   }

//   // &:nth-child(1) {
//   //   &::after {
//   //     border: 3px solid red;
//   //   }
//   // }

//   // &:nth-last-child(1) {
//   //   padding-bottom: 0;

//   //   &::before {
//   //     content: none;
//   //   }
//   // }

//   // &:nth-child(2n) {
//   //   &::after {
//   //     border: 3px solid #007BFF;
//   //   }
//   // }
// }
</style>
