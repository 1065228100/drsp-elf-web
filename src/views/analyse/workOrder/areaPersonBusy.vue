<template>
  <div class="areaPersonBusy contentSetting">
    <OrderTitleLine title="服务站人员繁忙度" @changePickerDate="changePickerDate" @queryTimeTypeChange="queryTimeTypeChange"
      @onSearch="onSearch" from='areaPersonBusy' :backPath='backPath'>
      <el-button class="reset-btn" @click="onExport">导出</el-button>
    </OrderTitleLine>
    <TotalTable ref="TotalTable" from='areaPersonBusy' :title="title" :queryTimeTypeLabel="queryTimeTypeLabel">
    </TotalTable>
  </div>
</template>

<script>
import TotalTable from "../components/totalTable.vue"
import OrderTitleLine from "../components/orderTitleLine.vue"
import downLoadFile from '@/utils/downLoadFile'
import { queryTimeTypeList, keyToLabel } from "./formdes"
export default {
  name: 'areaPersonBusy',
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
    }
  },
  computed: {
    backPath() {
      return this.$route.query.backPath
    },
    timeObj() {
      return [this.params.beginTime, this.params.endTime]
    },
    title() {
      const label = keyToLabel(this.searchQueryTimeType, queryTimeTypeList)
      this.queryTimeTypeLabel = label
      return `“${this.$route.query.providerName || ''}”人员“${label}”概况`
    }
  },
  methods: {
    changePickerDate(e) {
      this.params.beginTime = e[0]
      this.params.endTime = e[1]
      this.params.providerIds = [this.$route.query.providerId || '']
    },
    queryTimeTypeChange(e) {
      this.params.queryTimeType = e
    },
    onSearch() {
      this.searchQueryTimeType = this.params.queryTimeType
      const _a = [this.params.beginTime, this.params.endTime, , this.params.queryTimeType]
      sessionStorage.setItem('areaPersonBusyTimeObj', JSON.stringify(_a))
      this.$nextTick(() => {
        this.$refs.TotalTable.getBusynessProviderUser(this.params, 'areaPersonBusy')
      })
    },
    onExport() {
      const params = {
        beginTime: this.params.beginTime,
        endTime: this.params.endTime,
        providerId: this.params.providerIds[0],
      }
      downLoadFile('/api/drsp_elf/order/stat/busyness/provider/user/export', '服务站人员工单导出报表.xlsx', 'POST', params)
    }
  },
}
</script>
<style lang='scss' scoped>
.areaPersonBusy {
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