<!--
 * @Descripttion: 器材清单
 * @Author: hehua
 * @Date: 2024-06-03 15:33:23
 * @LastEditors: hehua
 * @LastEditTime: 2024-07-25 21:56:08
-->
<template>
  <div>
    <el-row class="repairContainer" v-if="allEquipeList.length">
      <div class="repairContainer-titleBox fbc">
        <p class="repairContainer-title">器材信息</p>
        <!-- 同步信息化 -->
        <el-button
          type="primary"
          class="crowdsourcingOrder"
          v-hasPermission="'syncToCrowdsourcing'"
          size="small"
          @click="crowdsourcingOrder"
        >
          同步至众包单
        </el-button>
        <p @click="onExport" class="repairContainer-downLoadFile">下载</p>
      </div>
      <div class="collapse">
        <div class="collapse-item" @click="outboundShow = !outboundShow">
          <div class="item-action fc">
            <i class="el-icon-caret-right" :class="{ 'el-icon-show': outboundShow }"></i>
            <p class="item-action-title">器材清单</p>
          </div>
          <div @click.stop class="item-content" :class="{ 'item-content-show': outboundShow }">
            <elf-table is-sort :column-rules="tableRule" bold-head :data="mergeEquipments" align="left">
              <template slot="type" slot-scope="{ row }">{{
                row.type == 1
                  ? '信息化'
                  : row.type == 2
                  ? row.cooperateDataFlag
                    ? '协同库存'
                    : '我的库存'
                  : '其他结算'
              }}</template>
            </elf-table>
          </div>
        </div>
      </div>
    </el-row>
    <crowdsourcing-dialog :orderNo="orderNo" ref="crowdsourcingDialog" @confirm="handleCrowdsourcingConfirm" />
  </div>
</template>

<script>
import ElfTable from '@/components/elfTable'
import downLoadFile from '@/utils/downLoadFile'
import CrowdsourcingDialog from './crowdsourcingDialog.vue'

export default {
  name: 'useEquipe',
  components: { ElfTable, CrowdsourcingDialog },
  props: ['allEquipeList', 'isShowSettled', 'firstShowTableRules', 'customerQueryFlag'],
  data() {
    return {
      balanceTableRule: [
        { label: '器材名称', width: 200, prop: 'name' },
        { label: '品牌', width: 200, prop: 'brand' },
        { label: '型号', width: 200, prop: 'modelNumber' },
        { label: '数量', width: 90, prop: 'installQuantity' },
        { label: '仓库出库', width: 90, prop: 'outStoreQuantity' },
        { label: '虚拟出库', width: 90, prop: 'virtualOutStoreQuantity' },
        { label: '单位', width: 90, prop: 'unit' },
        {
          label: '来源',
          width: 90,
          prop: 'type',
          width: 90,
          slot: true
        },
        { label: '是否结算', prop: 'settled', width: 120, render: (val) => (val ? '是' : '否') },
        { label: '供给', prop: 'supplyMode', width: 120 }, //2.8.2 新增
        { label: '备注', width: 200, prop: 'memo' }
      ],
      notTypeTableRule: [
        { label: '器材名称', width: 200, prop: 'name' },
        { label: '品牌', width: 200, prop: 'brand' },
        { label: '型号', width: 200, prop: 'modelNumber' },
        { label: '数量', width: 90, prop: 'installQuantity' },
        { label: '单位', width: 90, prop: 'unit' },
        { label: '供给', prop: 'supplyMode', width: 120 }, //2.8.2 新增
        { label: '备注', width: 200, prop: 'memo' }
      ],
      outboundShow: true,
      crowdsourcingDialogRef: null
    }
  },
  computed: {
    // //当前详情是否为智能工单/巡检工单内的工单详情
    // isCleverWorkOrder() {
    //   const path = [
    //     '/repairOrder/repairOrderDetail',
    //     '/inspectionOrder/inspectionOrderDetail'
    //   ]
    //   return path.includes(this.$route.path)
    // },
    mergeEquipments() {
      const mergeEquipments = this.allEquipeList

      // 检查 mergeEquipments 是否为 undefined 或 null
      if (!mergeEquipments) {
        return []
      }

      // 确保 mergeEquipments 是一个数组
      if (!Array.isArray(mergeEquipments)) {
        console.error('mergeEquipments is not an array')
        return []
      }

      if (this.customerQueryFlag) {
        return mergeEquipments.filter((item) => item.settled === true)
      }

      return mergeEquipments
    },
    tableRule() {
      // 2.8.6 新增的表格规则
      if (Array.isArray(this.firstShowTableRules) && this.firstShowTableRules.length > 0)
        return this.firstShowTableRules
      return this.isShowSettled ? this.balanceTableRule : this.notTypeTableRule
    },
    orderNo() {
      return this.$route.query.orderNo
    }
  },
  methods: {
    // 同步至众包单
    crowdsourcingOrder() {
      this.$refs.crowdsourcingDialog.open()
    },
    handleCrowdsourcingConfirm(form) {
      // TODO: 处理同步逻辑
      console.log('同步众包单数据：', form)
      this.$emit('refresh')
    },
    // 下载器材清单
    onExport() {
      console.log('this.$route', this.$route)
      const url = this.isShowSettled ? '/order/equipment/export' : '/customer/order/equipment/export'
      console.log('url', url)
      downLoadFile('/api/drsp_elf' + url, '器材清单.xlsx', 'POST', {
        orderNo: this.orderNo,
        settled: this.customerQueryFlag ? true : null
      })
    }
  }
}
</script>
<style lang="scss" scoped>
.repairContainer {
  margin-top: 18px;
  background: #ffffff;
  box-shadow: 0px 2px 10px 0px rgba(12, 31, 80, 0.08);
  border-radius: 4px;
  padding-bottom: 20px;

  .repairContainer-titleBox {
    padding: 20px 0;
    margin: 0 20px;
    padding-left: 7px;

    .repairContainer-title {
      width: 72px;
      height: 25px;
      font-weight: 600;
      font-size: 18px;
      color: rgba(0, 0, 0, 0.9);
      line-height: 25px;
      text-align: left;
      font-style: normal;
      position: relative;

      &::after {
        position: absolute;
        top: 5px;
        left: -10px;
        content: '';
        width: 4px;
        height: 16px;
        background-color: #317dff;
      }
    }

    .repairContainer-downLoadFile {
      color: #317dff;
      cursor: pointer;
    }
  }

  .collapse {
    padding: 0 20px;

    .collapse-item {
      margin-bottom: 20px;
      cursor: pointer;
      width: 100%;
      background: linear-gradient(180deg, #f7f9fc 0%, rgba(247, 249, 252, 0) 100%);
      border-radius: 8px;
      border: 1px solid #dfe3ea;
      box-sizing: border-box;
      padding: 0 16px;
      transition: all 0.3s ease-in-out;

      &:nth-last-child(1) {
        margin-bottom: 0;
      }

      .item-action {
        height: 54px;

        .el-icon-caret-right {
          font-size: 16px;
          color: #9ea4ab;
          transition: all 0.3s ease-in-out;
        }

        .el-icon-show {
          transform: rotate(90deg);
        }

        .item-action-title {
          font-weight: 600;
          font-size: 16px;
          color: #000000;
          padding-left: 10px;
          user-select: none;
        }
      }

      .item-content {
        height: 0;
        overflow: hidden;
      }

      .item-content-show {
        height: auto;
        margin-bottom: 12px;
        border: 1px solid #dfe3ea;
        border-bottom: none;
        border-radius: 5px;
      }
    }
  }
}
.crowdsourcingOrder {
  margin-left: 66%;
}
</style>
