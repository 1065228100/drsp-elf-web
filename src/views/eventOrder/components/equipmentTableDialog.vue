<!--
 * @Descripttion: 器材清单弹窗
 * @Author: hehua
 * @Date: 2024-06-24 17:44:25
 * @LastEditors: hehua
 * @LastEditTime: 2024-06-27 19:41:05
-->
<template>
  <el-dialog title="器材清单" :visible.sync="show" width="800px" custom-class="contentSettingDialog"
    :close-on-click-modal="false">
    <div class="head fcc">
      <p class="head-title">器材清单</p>
      <p class="head-down" @click="onExport()">下载</p>
    </div>
    <elf-table is-sort :column-rules="balanceTableRule" bold-head :data="allEquipeList" align="left"></elf-table>
  </el-dialog>
</template>

<script>
import ElfTable from '@/components/elfTable'
import downLoadFile from '@/utils/downLoadFile'
export default {
  props: ["orderDetail"],
  name: 'EquipmentTableDialog',
  components: { ElfTable },
  data() {
    return {
      show: false,
      balanceTableRule: [
        { label: '器材名称', width: 200, prop: 'name' },
        { label: '品牌', width: 200, prop: 'brand' },
        { label: '型号', width: 200, prop: 'modelNumber' },
        { label: '数量', width: 90, prop: 'installQuantity' },
        { label: '单位', width: 90, prop: 'unit' },
        { label: '来源', width: 90, prop: 'type', render: (val) => val == 1 ? '信息化' : val == 2 ? '库存' : '其他结算' },
        { label: '是否结算', prop: 'settled', width: 120, render: (val) => val ? '是' : '否' },
        { label: '备注', width: 200, prop: 'memo' }
      ],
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
      equipmentContents.forEach(v => {
        v.name = v.name || v.equipmentName
      })
      const otherSettleEquipments = this.orderDetail.otherSettleEquipments || []
      return [...equipmentContents, ...auxiliaryEquipments, ...otherSettleEquipments]
    },
  },
  methods: {
    // 下载器材清单
    onExport() {
      const url = '/order/equipment/export'
      downLoadFile(
        '/api/drsp_elf' + url,
        '器材清单.xlsx',
        'POST',
        { orderNo: this.orderNo }
      )
    }
  },
}
</script>
<style lang='scss' scoped>
.head {
  width: 100%;
  height: 58px;
  line-height: 58px;
  font-family: PingFangSC-Medium;
  font-weight: 600;
  background-color: #F6F7FA;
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
    color: #317DFF;
  }
}
</style>