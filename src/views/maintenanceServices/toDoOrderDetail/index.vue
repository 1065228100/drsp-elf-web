<template>
  <div>
    <detail :backUrl='backUrl' :isReadyConfirm='true' />
  </div>
</template>

<script>
import detail from '../operationRepairOrderDetail/detail'
export default {
  name: 'serviceStation',
  components: { detail },
  data() {
    return {
      backUrl: '/repairOrder/toDoOrder'
    }
  },
  computed: {},
  mounted() { },
  methods: {
  }
}
</script>

<style scoped lang="scss"></style>
