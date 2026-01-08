<template>
  <div class="base-info">
    <TableTitle title="结算模板基本信息" @click="onEdit" :is-show-btn="true" />
    <div class="content">
      <div class="label">结算模板编号</div>
      <div class="value">{{ data.number || '--' }}</div>
      <div class="label">结算模板名称</div>
      <div class="value">{{ data.name || '--' }}</div>
      <div class="label">状态</div>
      <div class="value">{{ getStatus(data.state) }}</div>
      <div class="label">适用客户商</div>
      <div class="value">{{ data.customerTenantName || '--' }}</div>
      <div class="label">机构范围</div>
      <div class="value">{{ data.customerOrgName || '--' }}</div>
      <div class="label">默认结算模板</div>
      <div class="value">{{ getDefault(data.defaulted) }}</div>
      <div class="label">备注</div>
      <div class="desc value">{{ data.memo || '--' }}</div>
      <div class="label">创建人</div>
      <div class="value">{{ data.createdBy || '--' }}</div>
      <div class="label">创建服务站</div>
      <div class="value">{{ data.orgName || '--' }}</div>
    </div>
    <settlement-template-management-dialog
      :visible.sync="isShowDialog"
      title="编辑结算模板基本信息"
      width="550px"
      :providerList="providerList"
      :id="id"
      @confirm="onConfirm"
      v-if="isShowDialog"
    />
  </div>
</template>

<script>
import TableTitle from './TableTitle.vue'
import SettlementTemplateManagementDialog from './SettlementTemplateManagementDialog.vue'
export default {
  name: 'BaseInfo',
  data() {
    return {
      isShowDialog: false
    }
  },
  components: {
    SettlementTemplateManagementDialog,
    TableTitle
  },
  props: {
    data: {
      type: Object,
      default: () => {}
    },
    id: {
      type: String
    },
    providerList: {
      type: Array,
      default: () => []
    }
  },
  methods: {
    /**
     * 点击编辑
     */
    onEdit() {
      this.isShowDialog = true
    },
    /**
     * 点击确定
     */
    onConfirm() {
      this.$emit('confirm')
    },
    /**
     * 获取状态
     */
    getStatus(status) {
      const map = {
        0: '停用',
        1: '正常'
      }
      return map[status] || '--'
    },
    /**
     * 默认设置：0-否1-是
     * @param status
     * @returns {*|string}
     */
    getDefault(status) {
      const map = {
        0: '否',
        1: '是'
      }
      return map[status] || '--'
    }
  }
}
</script>

<style scoped lang="scss">
.base-info {
  .content {
    display: grid;
    grid-template-columns: repeat(9, 1fr);
    grid-template-rows: minmax(34px, auto);
    justify-items: start;
    align-items: stretch; /* 所有项目拉伸以保持一致高度 */

    div {
      padding: 6px 12px;
      width: 100%;
      border: 1px solid #ebebeb;
    }
    .label {
      background-color: #f3f8ff;
    }
    .value {
      grid-column: span 2;
    }
    .desc {
      grid-column: span 2;
    }
  }
}
</style>
