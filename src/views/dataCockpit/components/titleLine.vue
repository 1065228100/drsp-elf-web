<template>
  <div class="titleLine">
    {{ title }}
    <el-divider></el-divider>
  </div>
</template>

<script>
export default {
  name: 'titleLine',
  components: {},
  props: {
    title: { type: String, required: true },
  },
  data() {
    return {}
  },
  computed: {},
  watch: {},
  created() {},
  methods: {},
}
</script>

<style scoped lang="scss">
.titleLine {
  //   background-color: pink;
  //   border-bottom: 1px solid #f0f2f5;

  font-family: PingFangSC, PingFang SC;
  font-weight: 600;
  font-size: 18px;
  color: #222222;

  text-align: left;
  font-style: normal;
  // height: 65px;
  //   padding: 0 10px;
}
.el-divider--horizontal {
  margin: 10px 0;
}
</style>
