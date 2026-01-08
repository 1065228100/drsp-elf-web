<template>
  <div class="allPersonBusy  contentSetting">
    <OrderTitleLine title="所有人员繁忙度" @changePickerDate="changePickerDate" @queryTimeTypeChange="queryTimeTypeChange"
      @onSearch="onSearch" :timeObj="timeObj" from="allPersonBusy" backPath='/analyse/workorder'>
      <el-button class="reset-btn" @click="onExport">导出</el-button>
    </OrderTitleLine>
    <TotalTable ref="TotalTable" from="allPersonBusy" :title="title" :queryTimeTypeLabel="queryTimeTypeLabel">
    </TotalTable>
  </div>
</template>

<script>
import TotalTable from "../components/totalTable.vue";
import OrderTitleLine from "../components/orderTitleLine.vue";
import downLoadFile from '@/utils/downLoadFile'
import { queryTimeTypeList, keyToLabel } from "./formdes"
export default {
  name: 'allPersonBusy',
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
      load: 0,
    };
  },
  computed: {
    timeObj() {
      return [this.params.beginTime, this.params.endTime]
    },
    title() {
      const label = keyToLabel(this.searchQueryTimeType, queryTimeTypeList)
      this.queryTimeTypeLabel = label
      return `所有人员“${label}”概况`
    }
  },
  methods: {
    changePickerDate(e) {
      this.params.beginTime = e[0]
      this.params.endTime = e[1]
    },
    queryTimeTypeChange(e) {
      this.params.queryTimeType = e
    },
    onSearch() {
      this.searchQueryTimeType = this.params.queryTimeType
      const _a = [this.params.beginTime, this.params.endTime, this.params.queryTimeType]
      sessionStorage.setItem('allPersonBusyTimeObj', JSON.stringify(_a))
      this.$nextTick(() => {
        this.$refs.TotalTable.getBusynessProviderUser(this.params)
      })
    },
    onExport() {
      downLoadFile('/api/drsp_elf/order/stat/busyness/provider/user/export', '服务站人员工单导出报表.xlsx', 'POST', { ...this.params })
    }
  },
}
</script>
<style lang='scss' scoped>
.allPersonBusy {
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