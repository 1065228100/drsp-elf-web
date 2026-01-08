<template>
  <div>
    <el-dialog :close-on-click-modal="false" title="工程阶段及事项" :visible.sync="show" width="780px"
      :before-close="() => beforeClose()" custom-class="contentSettingDialog content" append-to-body>
      <div class="collapse">
        <div class="collapse-item" @click="item.outboundShow = !item.outboundShow" v-for="item in typeStageList"
          :key="item.stageId">
          <div class="item-action fc">
            <i class="el-icon-caret-right" :class="{ 'el-icon-show': item.outboundShow }"></i>
            <p class="item-action-title">{{ item.stageName }}</p>
          </div>
          <div @click.stop class="item-content" :class="{ 'item-content-show': item.outboundShow }">
            <elf-table v-loading="loading" is-sort :column-rules="tableRule" bold-head :data="item.taskTypeList"
              align="left"></elf-table>
          </div>
        </div>
      </div>
    </el-dialog>
  </div>
</template>

<script>
import { FormInput } from "@/components/form"
import ApiBaseConfig from '@/apis/engineeringDelivery/engineeringBaseConfig'
import ElfTable from '@/components/elfTable/index'
export default {
  name: 'AddTemDialog',
  components: { FormInput, ElfTable },
  data() {
    return {
      show: false,
      mattersShow: false,
      loading: false,
      tableRule: [
        { label: '工程事项', prop: 'taskTypeName', width: 180 },
        { label: '描述', prop: 'memo', width: 380 },
      ],
      typeStageList: [],//工程阶段事项列表
    }
  },
  methods: {
    async init(item) {
      this.show = true
      this.loading = true
      const { result } = await ApiBaseConfig.getTypeStageList({ typeId: item.typeId })
      const typeStageList = result || []
      typeStageList.forEach(v => {
        v.outboundShow = true
      })
      this.typeStageList = typeStageList
      this.loading = false
    },
    beforeClose() {
      this.loading = false
      this.show = false
    }
  },
}
</script>
<style lang='scss' scoped>
.collapse {
  padding: 0 20px;

  .collapse-item {
    margin-bottom: 20px;
    cursor: pointer;
    width: 100%;
    background: linear-gradient(180deg, #F7F9FC 0%, rgba(247, 249, 252, 0) 100%);
    border-radius: 8px;
    border: 1px solid #DFE3EA;
    box-sizing: border-box;
    padding: 0 16px;
    transition: all .3s ease-in-out;

    &:nth-last-child(1) {
      margin-bottom: 0;
    }

    .item-action {
      height: 54px;

      .el-icon-caret-right {
        font-size: 16px;
        color: #9EA4AB;
        transition: all .3s ease-in-out;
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
      border: 1px solid #DFE3EA;
      border-bottom: none;
      border-radius: 5px;
    }
  }
}
</style>