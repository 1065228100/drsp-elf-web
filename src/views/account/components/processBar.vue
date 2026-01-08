<template>
  <div class="process-bar-component">
    <el-steps
      :active="state"
      finish-status="success"
      process-status="finish"
      align-center
    >
      <template v-for="(item, key) in statusList">
        <el-step :key="key" :title="item" />
      </template>
    </el-steps>
  </div>
</template>

<script>
export default {
  name: 'processBar',
  data() {
    return {
      statusList: ['账号验证', '重置密码', '已完成']
    }
  },
  props: {
    state: Number //0 1 2
  }
}
</script>

<style scoped lang="scss">
.process-bar-component {
}
</style>
