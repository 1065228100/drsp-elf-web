<!-- 工程师持有货品 -->
<template>
  <engineerEquipmentStats queryFrom="engineerHeldMaterial" />
</template>

<script>
import engineerEquipmentStats from '@/views/engineerInventoryManage/engineerEquipmentStats/index.vue'
export default {
  name: 'ReturnHandoverDetail',
  components: { engineerEquipmentStats },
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
