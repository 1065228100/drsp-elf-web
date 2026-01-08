<template>
  <div class="titleBox fbc" v-if="title">
    <p class="title">{{ title }}</p>
  </div>
</template>

<script>
export default {
  name: '',
  components: {},
  props: {
    title: {
      default: ''
    }
  },
  data() {
    return {}
  },
  computed: {},
  watch: {},
  created() {},
  methods: {}
}
</script>

<style scoped lang="less">
.titleBox {
  padding: 10px 20px;
  background-color: #fff;
  // border-bottom: 1px solid #E6EAEF;
  border-radius: 4px;
  border: 1px solid #ebeef5;
  color: #303133;
  margin-bottom: 10px;
  .title {
    width: 72px;
    height: 25px;
    font-weight: 600;
    font-size: 18px;
    color: rgba(0, 0, 0, 0.9);
    line-height: 25px;
    text-align: left;
    font-style: normal;
    position: relative;

    &::after {
      position: absolute;
      top: 5px;
      left: -10px;
      content: '';
      width: 4px;
      height: 16px;
      background-color: #317dff;
    }
  }
}
</style>
