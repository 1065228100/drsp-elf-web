<template>
  <div class="equipment-wrap">
    <!-- <div class="head fcc"> -->
    <!-- <p class="head-title">器材列表</p> -->
    <!-- </div> -->
    <PageTitle :title="'器材列表'">
      <el-button
        type="primary"
        v-hasPermission="'syncToCrowdsourcing'"
        class="crowdsourcingOrder"
        size="small"
        @click="crowdsourcingOrder"
      >
        同步至众包单
      </el-button>
      <el-button :disabled="!allEquipeList.length" type="primary" @click="onExport()">下载</el-button>
    </PageTitle>
    <elf-table is-sort :column-rules="balanceTableRule" bold-head :data="allEquipeList" align="left"></elf-table>
    <crowdsourcing-dialog :orderNo="orderNo" ref="crowdsourcingDialog" @confirm="handleCrowdsourcingConfirm" />
  </div>
  <!-- <el-dialog title="器材清单" :visible.sync="show" width="800px" custom-class="contentSettingDialog"
    :close-on-click-modal="false"> -->
  <!-- </el-dialog> -->
</template>

<script>
import CrowdsourcingDialog from '@/views/order/publicComponents/crowdsourcingDialog.vue'
import ElfTable from '@/components/elfTable'
import downLoadFile from '@/utils/downLoadFile'
import PageTitle from '@/components/pageTitle'
export default {
  props: ['orderDetail'],
  name: 'EquipmentTable',
  components: { ElfTable, PageTitle, CrowdsourcingDialog },
  data() {
    return {
      // show: false,
      balanceTableRule: [
        { label: '器材名称', width: 200, prop: 'name' },
        { label: '品牌', width: 200, prop: 'brand' },
        { label: '型号', width: 200, prop: 'modelNumber' },
        { label: '数量', width: 90, prop: 'installQuantity' },
        { label: '仓库出库', width: 90, prop: 'outStoreQuantity' },
        { label: '虚拟出库', width: 90, prop: 'virtualOutStoreQuantity' },
        { label: '单位', width: 90, prop: 'unit' },
        /***** 2.9.0
         *  1、来源细分
         *  2、增加供应方式
         *  *******/

        {
          label: '来源',
          width: 90,
          prop: 'type',
          render: (val) => (val == 1 ? '信息化' : val == 2 ? '库存' : '其他结算')
        },
        { label: '是否结算', prop: 'settled', width: 120, render: (val) => (val ? '是' : '否') },
        { label: '备注', width: 200, prop: 'memo' }
      ]
    }
  },
  computed: {
    orderNo() {
      return this.$route.query.orderNo
    },
    // 全部器材清单
    allEquipeList() {
      const auxiliaryEquipments = this.orderDetail.auxiliaryEquipments || []
      const equipmentContents = this.orderDetail.equipmentContents || []
      equipmentContents.forEach((v) => {
        v.name = v.name || v.equipmentName
        v.unit = v.measureUnit || v.unit || ''
      })
      const otherSettleEquipments = this.orderDetail.otherSettleEquipments || []
      return [...equipmentContents, ...auxiliaryEquipments, ...otherSettleEquipments]
    }
  },
  methods: {
    handleCrowdsourcingConfirm(form) {
      // TODO: 处理同步逻辑
      console.log('同步众包单数据：', form)
      this.$emit('refresh')
    },
    // 同步至众包单
    crowdsourcingOrder() {
      this.$refs.crowdsourcingDialog.open()
    },
    // 下载器材清单
    onExport() {
      const url = '/order/equipment/export'
      downLoadFile('/api/drsp_elf' + url, '器材清单.xlsx', 'POST', { orderNo: this.orderNo })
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
