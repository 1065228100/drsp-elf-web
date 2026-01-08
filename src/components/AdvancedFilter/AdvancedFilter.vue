<!--  高级筛选文字和图片  -->
<template>
  <div class="advanced-filter">
    <img class="filter-icon" src="@/assets/imgs/filter/active-filter.png" alt="" @click="onClick" />
    <span class="font-text" :style="{ color: defaultColor }" @click="onClick">高级筛选</span>
  </div>
</template>

<script>
export default {
  name: 'AdvancedFilter',
  props: {
    defaultColor: {
      type: String,
      default: '#2195fc'
    }
  },
  methods: {
    /**
     * 点击
     */
    onClick() {
      this.$emit('click')
    }
  }
}
</script>

<style scoped lang="scss">
.advanced-filter {
  .filter-icon {
    height: 18px;
    width: 20px;
    cursor: pointer;
    vertical-align: middle;
  }
  .font-text {
    color: var(--color);
    cursor: pointer;
  }
}
</style>
