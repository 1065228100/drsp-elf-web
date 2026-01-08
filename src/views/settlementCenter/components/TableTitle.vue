<template>
  <div class="flex-space-between mb16 table-title">
    <h3 class="title">{{ title }}</h3>
    <slot style="height: 56px">
      <el-button type="primary" size="small" @click="onEdit" v-hasPermission="'edit'" v-if="isShow">编辑</el-button>
    </slot>
  </div>
</template>

<script>
export default {
  name: 'TableTitle',
  props: {
    title: {
      type: String
    },
    isShowBtn: {
      type: Boolean
    }
  },
  computed: {
    isShow: {
      get() {
        return this.isShowBtn
      },
      set() {
        return this.$emit('update:isShowBtn')
      }
    }
  },
  methods: {
    /**
     * 点击编辑表格
     */
    onEdit() {
      this.$emit('click')
    }
  }
}
</script>

<style scoped lang="scss">
.table-title {
  .title {
    position: relative;
  }
  .title::before {
    content: ''; /* 伪元素必须有内容 */
    position: absolute; /* 绝对定位 */
    left: -8px; /* 在左侧 */
    top: 50%; /* 垂直居中 */
    transform: translateY(-50%); /* 垂直居中 */
    width: 5px; /* 设置宽度 */
    height: 18px; /* 设置高度 */
    background-color: #1c78fc; /* 蓝色背景 */
    border-radius: 4px; /* 可选，给块加上圆角 */
  }
}
</style>
