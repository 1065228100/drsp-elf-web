<!--
 * @Descripttion: 器材清单弹窗
 * @Author: hehua
 * @Date: 2024-06-24 17:44:25
 * @LastEditors: hehua
 * @LastEditTime: 2024-06-29 19:34:10
-->
<template>
  <el-dialog
    title="器材清单"
    :visible.sync="show"
    width="800px"
    custom-class="contentSettingDialog"
    :close-on-click-modal="false"
  >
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
  props: ['orderDetail', 'customerQueryFlag'],
  name: 'EquipmentTableDialog',
  components: { ElfTable },
  data() {
    return {
      show: false
      // balanceTableRule: [
      //   { label: '器材名称', width: 200, prop: 'name' },
      //   { label: '品牌', width: 200, prop: 'brand' },
      //   { label: '型号', width: 200, prop: 'modelNumber' },
      //   { label: '数量', width: 90, prop: 'installQuantity' },
      //   { label: '单位', width: 90, prop: 'unit' },
      //   {
      //     label: '来源',
      //     width: 90,
      //     prop: 'type',
      //     render: (val) => (val == 1 ? '信息化' : val == 2 ? '库存' : '其他结算')
      //   },
      //   { label: '是否结算', prop: 'settled', width: 120, render: (val) => (val ? '是' : '否') },
      //   { label: '备注', width: 200, prop: 'memo' }
      // ]
    }
  },
  computed: {
    balanceTableRule() {
      // 公共列定义
      const baseColumns = [
        { label: '器材名称', width: 200, prop: 'name' },
        { label: '品牌', width: 200, prop: 'brand' },
        { label: '型号', width: 200, prop: 'modelNumber' },
        { label: '数量', width: 90, prop: 'installQuantity' },
        { label: '单位', width: 90, prop: 'unit' },
        {
          label: '来源',
          width: 90,
          prop: 'type',
          render: (val) => ({ 1: '信息化', 2: '库存' }[val] || '其他结算')
        },
        { label: '备注', width: 200, prop: 'memo' }
      ]

      return this.customerQueryFlag
        ? baseColumns // 直接返回完整公共列
        : [
            ...baseColumns.slice(0, -1), // 取公共列（不含备注）
            {
              label: '是否结算',
              prop: 'settled',
              width: 120,
              render: (val) => (val ? '是' : '否')
            },
            baseColumns[baseColumns.length - 1] // 追加备注列
          ]
    },
    orderNo() {
      return this.$route.query.orderNo
    },
    // 全部器材清单
    allEquipeList() {
      if (!this.orderDetail) {
        return []
      }

      const auxiliaryEquipments = this.orderDetail.auxiliaryEquipments || []
      const equipmentContents = this.orderDetail.equipmentContents || []
      const otherSettleEquipments = this.orderDetail.otherSettleEquipments || []

      // 设置默认值的辅助函数
      function setDefaultValues(item) {
        return {
          ...item,
          name: item.name || item.equipmentName || '',
          unit: item.measureUnit || item.unit || ''
        }
      }

      // 设置默认值
      const processedEquipmentContents = equipmentContents.map(setDefaultValues)

      const allEquipments = [...processedEquipmentContents, ...auxiliaryEquipments, ...otherSettleEquipments]

      if (this.customerQueryFlag) {
        return allEquipments.filter((item) => item.settled === true)
      }

      return allEquipments
    }
  },
  methods: {
    // 下载器材清单
    onExport() {
      const url = this.customerQueryFlag ? '/customer/order/equipment/export' : '/order/equipment/export'
      downLoadFile('/api/drsp_elf' + url, '器材清单.xlsx', 'POST', {
        orderNo: this.orderNo,
        settled: this.customerQueryFlag ? true : null
      })
    }
  }
}
</script>
<style lang="scss" scoped>
.head {
  width: 100%;
  height: 58px;
  line-height: 58px;
  font-family: PingFangSC-Medium;
  font-weight: 600;
  background-color: #f6f7fa;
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
</style>
