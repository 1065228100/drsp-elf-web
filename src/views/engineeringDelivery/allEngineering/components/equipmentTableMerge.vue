<template>
  <div class="equipment-wrap">
    <!-- <div class="head fcc">
      <p class="head-title">器材列表</p>
      <p class="head-down" @click="onExport()">下载</p>
    </div> -->
    <PageTitle :title="'器材列表'">
      <el-button :disabled="!allEquipeList.length" type="primary" @click="onExport()">下载</el-button>
    </PageTitle>
    <elf-table is-sort :column-rules="columnRules" bold-head :data="allEquipeList" align="left"></elf-table>
  </div>
  <!-- <el-dialog title="器材清单" :visible.sync="show" width="800px" custom-class="contentSettingDialog"
    :close-on-click-modal="false"> -->
  <!-- </el-dialog> -->
</template>

<script>
import ElfTable from '@/components/elfTable'
import downLoadFile from '@/utils/downLoadFile'
import ApiEngineeringDelivery from '@/apis/engineeringDelivery'
import PageTitle from '@/components/pageTitle'
export default {
  props: ['customerQueryFlag'],
  name: 'EquipmentTable',
  components: { ElfTable, PageTitle },
  created() {
    this.queryList()
  },
  data() {
    return {
      // allEquipeList: [],
      detailInfo: {},
      // show: false,
      balanceTableRule: [
        { label: '器材名称', width: 200, prop: 'name' },
        { label: '品牌', width: 200, prop: 'brand' },
        { label: '型号', width: 200, prop: 'modelNumber' },
        { label: '数量', width: 90, prop: 'installQuantity' },
        // { label: '单位', width: 90, prop: 'unit' },
        {
          label: '来源',
          width: 90,
          prop: 'type',
          render: (val) => (val == 1 ? '信息化' : val == 2 ? '库存' : '其他结算')
        },
        // { label: '是否结算', prop: 'settled', width: 120, render: (val) => (val ? '是' : '否') },
        { label: '备注', width: 200, prop: 'memo' }
      ],
      engineeringServicesBalanceTableRule: [
        { label: '器材名称', width: 200, prop: 'name' },
        { label: '品牌', width: 200, prop: 'brand' },
        { label: '型号', width: 200, prop: 'modelNumber' },
        { label: '数量', width: 90, prop: 'installQuantity' },

        { label: '是否甲供', prop: 'reused', width: 120, render: (val) => (val ? '是' : '否') }
      ]
    }
  },
  computed: {
    orderNo() {
      return this.$route.query.orderNo
    },
    // 全部器材清单
    allEquipeList() {
      const auxiliaryEquipments = this.detailInfo.auxiliaryEquipments || []
      const equipmentContents = this.detailInfo.equipmentContents || []
      equipmentContents.forEach((v) => {
        v.name = v.name || v.equipmentName
        v.unit = v.measureUnit || v.unit || ''
      })
      const otherSettleEquipments = this.detailInfo.otherSettleEquipments || []
      let list = [...equipmentContents, ...auxiliaryEquipments, ...otherSettleEquipments]
      list.forEach((v) => {
        v.installQuantity = v.installQuantity + v.unit
      })
      if (this.customerQueryFlag) {
        list = list.filter((v) => {
          return v.settled
        })
      }
      return list
    },
    columnRules() {
      if (this.customerQueryFlag) return this.engineeringServicesBalanceTableRule
      return this.balanceTableRule
    }
  },
  methods: {
    // 查询器材列表
    queryList() {
      ApiEngineeringDelivery.orderEquipmentContentInfo({
        orderNo: this.orderNo,
        summaryFlag: true,
        settled: this.customerQueryFlag
      }).then((res) => {
        this.detailInfo = res
        console.log('queryList-res', res)
      })
    },
    // 下载器材清单
    onExport() {
      const url = this.customerQueryFlag ? '/customer/order/equipment/export' : '/order/equipment/export'
      downLoadFile('/api/drsp_elf' + url, '器材清单.xlsx', 'POST', {
        orderNo: this.orderNo,
        summaryFlag: true,
        customerQueryFlag: this.customerQueryFlag, // 客户商
        settled: this.customerQueryFlag ? true : null // 客户商
      })
    }
  }
}
</script>
<style lang="scss" scoped>
.equipment-wrap {
  .head {
    width: 100%;
    height: 58px;
    line-height: 58px;
    font-family: PingFangSC-Medium;
    font-weight: 600;
    // background-color: #F6F7FA;
    position: relative;
    color: #000;
    font-size: 16px;

    .head-down {
      width: 80px;
      cursor: pointer;
      height: 58px;
      font-size: 14px;
      line-height: 58px;
      text-align: center;
      position: absolute;
      font-family: PingFangSC-Regular, PingFang SC;
      top: 0;
      right: 0;
      color: #317dff;
    }
  }
}
</style>
