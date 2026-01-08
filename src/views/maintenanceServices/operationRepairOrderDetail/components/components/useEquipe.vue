<template>
  <el-dialog
    title="器材清单"
    :visible.sync="dialogVisible"
    custom-class="contentSettingDialog"
    :close-on-click-modal="false"
    append-to-body
    width="800px"
  >
    <div class="tableContainer">
      <elf-table is-sort :column-rules="tableRule" bold-head :data="list" align="left"></elf-table>
    </div>
  </el-dialog>
</template>

<script>
import ElfTable from '@/components/elfTable'
export default {
  name: 'operationRepairModuleDetail',
  props: ['list'],
  components: {
    ElfTable
  },
  data() {
    return {
      dialogVisible: false,
      tableRule: [
        { label: '器材名称', width: 100, prop: 'name', showOverflowTooltip: true },
        { label: '品牌', width: 80, prop: 'brand' },
        { label: '型号', width: 100, prop: 'modelNumber', showOverflowTooltip: true },
        { label: '数量', prop: 'installQuantity', width: 50 },
        { label: '单位', prop: 'unit', width: 50 },
        { label: '备注', prop: 'memo', width: 100 }
      ]
    }
  },
  computed: {},
  methods: {
    initData() {}
  }
}
</script>

<style scoped lang="scss">
@import '../../../style/orderDetailModule';
</style>
