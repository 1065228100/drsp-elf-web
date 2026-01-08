<!--
 * @Descripttion: 
 * @Author: hehua
 * @Date: 2024-01-22 18:33:19
 * @LastEditors: hehua
 * @LastEditTime: 2024-01-29 18:52:55
-->
<template>
  <div class="pageTitle fbc">
    <div class="title">{{ title }}</div>
    <div class="btn--box">
      <slot></slot>
    </div>
  </div>
</template>

<script>
export default {
  props: {
    title: {
      type: String,
      default: 'title'
    }
  },
  name: 'PageTitle',
  components: {},
  data() {
    return {}
  },
  methods: {},
  created() {},
  mounted() {}
}
</script>
<style lang="scss" scoped>
.pageTitle {
  width: 100%;
  box-sizing: border-box;
  // padding-bottom: 20px;

  .title {
    font-weight: bold;
    font-size: 16px;
    font-family: PingFangSC-Medium;
    color: rgba(0, 0, 0, 0.9);
    line-height: 32px;
    display: inline-block;
  }
}
.btn--box {
  float: right;
}

.el-button:not(.el-button--small):not(.el-button--mini):not(.el-button--text) {
  padding: 0 17px;
  line-height: 31px;
  height: 32px;
}
</style>
