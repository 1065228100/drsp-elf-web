<template>
  <div>
    <RepairOrderList :isCreator="true" />
    <!-- <operationRepairOrder :isCreator="true" /> -->
  </div>
</template>

<script>
import RepairOrderList from '@/views/maintenanceServices/components/orderList.vue'
import operationRepairOrder from '../operationRepairOrderList/index.vue'
export default {
  name: 'serviceStation',
  components: {
    RepairOrderList,
    operationRepairOrder
  },
  data() {
    return {}
  },
  computed: {},
  mounted() {},
  methods: {}
}
</script>

<style scoped lang="scss"></style>
