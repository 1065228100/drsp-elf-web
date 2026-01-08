<template>
  <el-row class="repairContainer">
    <div class="repairContainer-titleBox fbc">
      <p class="repairContainer-title">设备列表</p>
    </div>
    <div style="padding-left: 20px; padding-right: 20px">
      <elf-table :column-rules="tableRules" bold-head :data="dataList" align="left">
        <template slot="createTime" slot-scope="{ row }">
          {{ getCreateTime(row) }}
        </template>
      </elf-table>
    </div>
  </el-row>
</template>

<script>
import ElfTable from '@/components/elfTable'
import { detailDeviceTableRules } from '@/views/Diagnosis/js/formdes.js'
import dayjs from 'dayjs'
export default {
  name: 'operationRepairModuleDetail',

  components: { ElfTable },
  props: {
    dataList: {
      type: Array,
      default: () => {
        return []
      }
    }
  },
  data() {
    return {
      tableRules: detailDeviceTableRules
    }
  },
  computed: {},
  methods: {
    getCreateTime(obj) {
      let createTime = `${obj.createTime || ''}`
      if (createTime.length == 0) {
        return '--'
      }
      return dayjs(createTime * 1).format('YYYY-MM-DD HH:mm:ss')
    }
  }
}
</script>

<style scoped lang="scss">
.repairContainer {
  margin-top: 18px;
  background: #ffffff;
  box-shadow: 0px 2px 10px 0px rgba(12, 31, 80, 0.08);
  border-radius: 4px;

  .repairContainer-titleBox {
    padding: 10px 0;
    margin: 0 20px;
    padding-left: 7px;
    border-bottom: 1px solid #e6eaef;
    margin-bottom: 10px;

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
  }
}
</style>
