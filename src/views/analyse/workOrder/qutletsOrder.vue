<template>
  <div class="qutletsOrder contentSetting">
    <OrderTitleLine title="网点工单统计" @changePickerDate="changePickerDate" @onSearch="onSearch" :timeObj="timeObj"
      @queryTimeTypeChange="queryTimeTypeChange" from='qutletsOrder'  backPath='/analyse/workorder'>
    </OrderTitleLine>
    <TotalTable ref="TotalTable" :title="title" :queryTimeTypeLabel="queryTimeTypeLabel"></TotalTable>
  </div>
</template>

<script>
import TotalTable from "../components/totalTable.vue"
import OrderTitleLine from "../components/orderTitleLine.vue"
import { queryTimeTypeList, keyToLabel } from "./formdes"
export default {
  name: 'qutletsOrder',
  components: { OrderTitleLine, TotalTable },
  data() {
    return {
      params: {
        beginTime: '',
        endTime: '',
        queryTimeType: 6,
      },
      searchQueryTimeType: 6,
      queryTimeTypeLabel: '',
      load: 0
    }
  },
  computed: {
    timeObj() {
      return [this.params.beginTime, this.params.endTime]
    },
    title() {
      const label = keyToLabel(this.searchQueryTimeType, queryTimeTypeList)
      this.queryTimeTypeLabel = label
      const str = this.params.source === 'bank' ? '“金智云鼎客户”' : '“本地客户”'
      return `${str}“${label}量”概况`
    }
  },
  methods: {
    changePickerDate(e) {
      this.params.beginTime = e[0]
      this.params.endTime = e[1]
      this.params.source = this.$route.query.source || ''
      this.title = this.params.source === 'bank' ? '“金智云鼎客户”创建工单量概况' : '“本地客户”创建工单量概况'
    },
    queryTimeTypeChange(e) {
      this.params.queryTimeType = e
    },
    onSearch() {
      this.searchQueryTimeType = this.params.queryTimeType
      const _a = [this.params.beginTime, this.params.endTime, this.params.queryTimeType]
      sessionStorage.setItem('qutletsOrderTimeObj', JSON.stringify(_a))
      this.$nextTick(() => {
        this.$refs.TotalTable.getBusynessCustomer(this.params)
      })
    }
  },
}
</script>
<style lang='scss' scoped>
.qutletsOrder {
  // width: 100%;
  border-radius: 5px;
  background-color: #fff;
  box-sizing: border-box;
  padding: 20px 12px 0 20px;
}

/deep/ .el-table thead.is-group th.el-table__cell {
  background: #F1F3FB;
  color: #252B3A;
  border-bottom: 1px solid #E3E5ED;
  border-right: 1px solid #E3E5ED;
}
</style>