<template>
  <div>
    <RepairOrderList :isReadyConfirm='true' />
  </div>
</template>

<script>
import RepairOrderList from '@/views/maintenanceServices/components/orderList.vue'
export default {
  name: 'serviceStation',
  components: { RepairOrderList },
  data() {
    return {
    }
  },
  computed: {},
  mounted() { },
  methods: {
  }
}
</script>

<style scoped lang="scss"></style>
