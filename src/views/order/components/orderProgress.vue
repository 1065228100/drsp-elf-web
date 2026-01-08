<template>
  <el-progress :percentage="percentage" :color="customColorMethod(percentage)" />
</template>

<script>
export default {
  name: 'orderProgress',
  props: {
    percentage: {
      type: Number,
      default: 0
    }
  },
  methods: {
    customColorMethod(percentage) {
      if (percentage < 30) {
        return '#909399'
      } else if (percentage < 70) {
        return '#e6a23c'
      }
      return '#67c23a'
    }
  }
}
</script>

<style scoped></style>
