<!-- 交付结算 -->
<template>
  <createOutsourcingTask :applyFlag="true" />
</template>

<script>
import createOutsourcingTask from '@/views/outManage/MyPublishedTasks/createOutsourcingTask.vue'
export default {
  name: 'myApplicationsDetail',
  components: {
    createOutsourcingTask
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
