<!-- 交付结算 -->
<template>
  <div>
    <executionManagement :isCrowdSourcing="true" detailKey="DeliverySettlementDetails" />
  </div>
</template>

<script>
import executionManagement from '../ExecutionManagement/index.vue'
export default {
  name: 'deliverySettlement',
  components: {
    executionManagement
  },
  props: {},
  data() {
    return {}
  },
  computed: {},
  watch: {},
  created() {},
  methods: {}
}
</script>

<style scoped></style>
