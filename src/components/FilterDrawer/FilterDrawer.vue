<template>
  <el-drawer id="filter-drawer" :size="size" direction="rtl" :visible.sync="isShow">
    <template #title>
      <div class="title">
        <img class="icon" src="@/assets/imgs/filter/default-filter.png" alt="" />
        <span>高级筛选</span>
      </div>
    </template>
    <slot></slot>
    <div class="footer">
      <el-button size="small" type="primary" @click="onConfirm">查询</el-button>
      <el-button size="small" @click="onReset">重置</el-button>
    </div>
  </el-drawer>
</template>

<script>
export default {
  name: 'FilterDrawer',
  props: {
    // 显示弹框
    visible: {
      type: Boolean,
      default: false
    },
    size: {
      type: String,
      default: '400px'
    }
  },
  computed: {
    isShow: {
      get() {
        return this.visible
      },
      set(value) {
        this.$emit('update:visible', value)
      }
    }
  },
  methods: {
    /**
     * 点击查询
     */
    onConfirm() {
      this.isShow = false
      this.$emit('confirm')
    },
    /**
     * 点击重置
     */
    onReset() {
      this.$emit('reset')
    }
  }
}
</script>

<style scoped lang="scss">
#filter-drawer {
  .icon {
    height: 18px;
    width: 20px;
    cursor: pointer;
    vertical-align: middle;
  }
  .footer {
    margin-top: 20px;
    text-align: center;
  }
}
</style>

<style lang="scss">
#filter-drawer {
  .title {
    padding-bottom: 10px;
  }
  .el-drawer__title {
    display: flex;
    justify-content: space-between;
    align-items: center;
  }
  .el-drawer__close-btn {
    transform: translateY(-10px);
  }
  .el-drawer__header {
    border-bottom: 1px solid #ebebeb;
    margin-bottom: 10px !important;
  }
}
</style>
