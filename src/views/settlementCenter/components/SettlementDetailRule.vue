<!-- 结算规则详情  -->
<template>
  <div class="settlement-detail-rule">
    <TableTitle title="结算规则详情" @click="onEdit" :is-show-btn="isEdit" />
    <EquipmentEquipmentSection
      :isShowAdd="true"
      :isShowZeroRed="false"
      :data.sync="tableData"
      :isLook="isEdit"
      @delete="onDelete"
      :has-delete="false"
      :editableArr="['settleUnitPrice']"
      :hasDelete="true"
    />
  </div>
</template>

<script>
import TableTitle from './TableTitle.vue'
import EquipmentEquipmentSection from './EquipmentEquipmentSection.vue'

export default {
  name: 'SettlementDetailRule',
  components: { EquipmentEquipmentSection, TableTitle },
  props: {
    data: {
      type: Array,
      default: () => []
    },
    isLook: {
      type: Boolean
    }
  },
  computed: {
    isEdit: {
      get() {
        return this.isLook
      },
      set() {
        return this.$emit('update:isLook')
      }
    },
    tableData: {
      get() {
        return this.data
      },
      set(value) {
        return this.$emit('update:data', value)
      }
    }
  },
  data() {
    return {}
  },
  methods: {
    /**
     * 点击编辑
     */
    onEdit() {
      this.isEdit = false
    },
    /**
     * 点击删除
     */
    async onDelete() {
      this.$emit('delete', 'EquipmentEquipmentSection')
    }
  }
}
</script>

<style scoped lang="scss">
.settlement-detail-rule {
}
</style>
