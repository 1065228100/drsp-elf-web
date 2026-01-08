<template>
  <div class="project-acceptance-component" v-cLoading="loading">
    <!--  这个是工单验收模块  -->
    <div class="project-accept">
      <div class="module-title">验收信息</div>
      <div class="module-content">
        <div class="module-line"><span class="title">初审意见:</span>同意验收</div>
        <process-image :process-list="attachList" />
        <div class="module-line"><span class="title">费用统计:</span></div>
        <div class="module-table">
          <elf-table align="left" :column-rules="feeStatisticRules" :data="feeStatisticList" bold-head
            table-size="medium" />
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import ElfTable from '../../../components/elfTable/index'
import { ProcessProjectNodes } from '../../../config/enums'
import Utils from '@/utils'
import ProcessImage from '../../../components/processImage/index'
const feeStatisticRules = [
  { label: '成交价', prop: 'bidPrice', render: (val) => '￥' + Utils.li2yuan(val) },
  { label: '费用追加', prop: 'appendCost', render: (val) => '￥' + Utils.li2yuan(val) },
  { label: '费用减少', prop: 'refundCost', render: (val) => '￥' + Utils.li2yuan(val) },
  { label: '材料费', prop: 'materialFee', render: (val) => '￥' + Utils.li2yuan(val) },
  { label: '其他', prop: 'otherFee', render: (val) => '￥' + Utils.li2yuan(val) },
  { label: '决算', prop: 'finalAccountFee', render: (val) => '￥' + Utils.li2yuan(val) }
]
export default {
  name: 'projectAcceptance',
  components: { ProcessImage, ElfTable },
  data() {
    return {
      feeStatisticRules,
      loading: false
    }
  },
  props: {
    feeStat: Object,
    orderDetail: Object
  },
  computed: {
    feeStatisticList() {
      return [this.feeStat]
    },
    attachList() {
      if (this.orderDetail.attachMap) {
        return this.orderDetail.attachMap[ProcessProjectNodes.PROJECT_VALIDATE.key] || []
      }
      return []
    }
  },
  methods: {}
}
</script>

<style scoped lang="scss">
@import './../style/orderDetailModule';
</style>
