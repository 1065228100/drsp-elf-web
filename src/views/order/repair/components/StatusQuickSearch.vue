<template>
  <div class="page_title">
    <div class="rapid_screening">
      <h3>{{ title }}</h3>
      <el-radio-group
        style="white-space: nowrap"
        :value="providerMergeStatus"
        size="small"
        @input="handleProviderMergeStatusChange"
      >
        <el-radio-button v-for="item in statusList" :key="item.key" :label="item.key">
          {{ item.label }}
        </el-radio-button>
      </el-radio-group>
      <!-- <el-select
        size="small"
        :value="status"
        clearable
        collapse-tags
        style="margin-left: 20px"
        placeholder="请选择工单状态"
        @input="handleStatusChange"
      >
        <el-option v-for="item in repairStatusFilters" :key="item.key" :label="item.label" :value="item.key">
        </el-option>
      </el-select> -->
    </div>
    <div style="white-space: nowrap">
      <slot name="actions"></slot>
    </div>
  </div>
</template>

<script>
const defaultStatusList = [
  {
    label: '全部',
    key: null
  },
  {
    label: '服务中',
    key: 'IN_PROGRESS'
  },
  {
    label: '待审核',
    key: 'READY_APPROVE'
  },
  {
    label: '已完成',
    key: 'FINISH'
  },
  {
    label: '已终止',
    key: 'TERMINATION'
  }
]

export default {
  name: 'StatusQuickSearch',
  props: {
    providerMergeStatus: {
      type: String,
      default: null
    },
    status: {
      type: String,
      default: ''
    },
    statusList: {
      type: Array,
      default: () => defaultStatusList
    },
    repairStatusFilters: {
      type: Array
      // required: true
    },
    title: {
      type: String,
      default: '维修工单'
    }
  },
  methods: {
    handleProviderMergeStatusChange(val) {
      this.$emit('update:providerMergeStatus', val)
      this.$emit('update:status', '')
      this.$emit('success')
    },
    handleStatusChange(val) {
      this.$emit('update:status', val)
      this.$emit('update:providerMergeStatus', null)
      this.$emit('success')
    }
  }
}
</script>

<style scoped lang="scss">
.page_title {
  display: flex;
  align-items: center;
  justify-content: space-between;
  box-sizing: border-box;
  // padding: 20px 0;
  padding-bottom: 0;

  .rapid_screening {
    display: flex;
    align-items: center;

    h3 {
      font-weight: bold;
      font-size: 16px;
      font-family: PingFangSC-Medium;
      color: rgba(0, 0, 0, 0.9);
      line-height: 32px;
      display: inline-block;
      margin-right: 20px;
      white-space: nowrap;
    }
  }
}
</style>
