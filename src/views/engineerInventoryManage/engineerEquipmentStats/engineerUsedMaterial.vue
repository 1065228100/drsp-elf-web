<!-- 工程师使用货品 -->
<template>
  <engineerEquipmentStats queryFrom="engineerUsedMaterial" />
</template>

<script>
import engineerEquipmentStats from '@/views/engineerInventoryManage/engineerEquipmentStats/index.vue'

export default {
  name: 'engineerUsedMaterial',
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
