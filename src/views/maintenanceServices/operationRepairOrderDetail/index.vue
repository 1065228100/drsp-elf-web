<!--
 * @Descripttion: 
 * @Author: hehua
 * @Date: 2024-06-06 11:22:51
 * @LastEditors: hehua
 * @LastEditTime: 2024-07-25 09:50:44
-->
<template>
  <div>
    <detail />
  </div>
</template>

<script>
import detail from './detail'
export default {
  name: 'serviceStation',
  components: { detail },
  props: [],
  data() {
    return {
      backUrl: '/repairOrder/operationRepairOrder'
    }
  },
  computed: {},
  mounted() {},
  methods: {}
}
</script>

<style scoped lang="scss"></style>
