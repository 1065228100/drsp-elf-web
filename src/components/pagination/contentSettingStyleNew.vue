<template>
  <div :class="{ hidden: hidden }" class="pagination-container" :style="{ textAlign: align, padding: padding }">
    <div class="totalWord">共{{ total }}条数据</div>
    <div class="pageDiv">
      <el-pagination
        background
        :current-page.sync="currentPage"
        :page-size.sync="currentPageSize"
        :total="total"
        :page-sizes="pageSizes"
        v-bind="$attrs"
        :layout="layout"
        @size-change="handleSizeChange"
        @current-change="handleCurrentChange"
      />
    </div>
    <div style="clear: both"></div>
  </div>
</template>

<script>
export default {
  name: 'Pagination',
  props: {
    total: {
      required: true,
      type: Number
    },
    pageNo: { type: Number, default: 1 },
    pageSize: { type: Number, default: 10 },
    pageSizes: {
      type: Array,
      default: () => [10, 20, 50, 100, 200]
    },
    layout: {
      type: String,
      default: 'prev, pager, next, sizes, jumper'
    },
    hidden: { type: Boolean, default: false },
    small: Boolean,
    //只穿三个值 left right center
    align: { type: String, default: 'right' },
    padding: { type: String }
  },
  computed: {
    currentPage: {
      get() {
        return this.pageNo
      },
      set(val) {
        this.$emit('update:pageNo', val)
      }
    },
    currentPageSize: {
      get() {
        return this.pageSize
      },
      set(val) {
        this.$emit('update:pageSize', val)
      }
    }
  },
  methods: {
    handleSizeChange(val) {
      this.currentPageSize = val
      this.$nextTick(() => {
        this.$emit('pageChange', { pageNo: this.currentPage, pageSize: val })
      })
    },
    handleCurrentChange(val) {
      this.currentPage = val
      this.$nextTick(() => {
        this.$emit('pageChange', { pageNo: val, pageSize: this.currentPageSize })
      })
    }
  }
}
</script>

<style lang="scss" scoped>
.pagination-container {
  display: flex;
  flex-direction: row;
  width: 100%;
  align-items: center;
}
.totalWord {
  flex-grow: 1;
  text-align: left;
}
.pagination-container.hidden {
  display: none;
}
</style>
