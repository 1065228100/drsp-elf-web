<!--
 * @Descripttion: 
 * @Author: hehua
 * @Date: 2024-07-24 14:48:05
 * @LastEditors: hehua
 * @LastEditTime: 2024-07-24 14:50:27
-->
<template>
  <div class="module-line">
    <span class="title" :style="{ width: `${titleWidth}px` }">{{ label }}</span>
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
    },
    titleWidth: {
      default: 82
    }
  },
  name: '',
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
.module-line {
  padding: 6px 0;
  line-height: 18px;
  display: flex;

  .title {
    width: 82px;
    min-width: 82px;
  }

  .cont {
    flex: 1;
    word-break: break-all;
  }
}

.title {
  font-family: PingFangSC-Regular, PingFang SC;
  font-weight: 400;
  font-size: 14px;
  color: rgba(0, 0, 0, 0.65);
  line-height: 20px;
  text-align: left;
  font-style: normal;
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
