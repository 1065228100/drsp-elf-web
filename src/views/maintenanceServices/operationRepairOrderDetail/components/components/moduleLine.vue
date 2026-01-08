<template>
  <div class="module-line">
    <span class="title">{{ label }}</span>
    <span v-if="!customize" class="cont">{{ cont || '--' }}</span>
    <slot name="customize" v-else></slot>
    <slot></slot>
  </div>
</template>

<script>
export default {
  props: {
    label: String,
    cont: String,
    customize: {
      type: Boolean,
      default: false
    }
  },
  name: '',
  components: {},
  data() {
    return {}
  },
  methods: {},
  created() { },
  mounted() { }
}
</script>
<style lang='scss' scoped>
@import '../../../style/orderDetailModule.scss';

.title {
  font-family: PingFangSC-Regular, PingFang SC;
  font-weight: 400;
  font-size: 14px;
  color: rgba(0, 0, 0, 0.65);
  line-height: 20px;
  text-align: right;
  font-style: normal;
  margin-right: 24px;
}

.cont {
  font-family: PingFangSC-Regular, PingFang SC;
  font-weight: 400;
  font-size: 14px;
  color: rgba(0, 0, 0, 0.9);
  line-height: 20px;
  text-align: left;
  font-style: normal;
}
</style>