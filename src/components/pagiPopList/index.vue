<template>
  <el-popover placement="bottom" trigger="click" width="200px" v-model="templateSelectorVisible" ref="pagiListPop">
    <el-table
      :data="list"
      :show-header="false"
      @row-click="handleOptionSelect"
      :max-height="250"
      row-class-name="template-row"
    >
      <el-table-column property="name" label="name" width="200px"></el-table-column>
    </el-table>
    <div class="load-more" v-if="loadMoreButtonVisible" @click="loadMore">点击加载更多...</div>
    <el-button slot="reference" v-popover:pagiListPop>{{ selectedOptionName }}</el-button>
  </el-popover>
</template>

<script>
export default {
  props: {
    list: Array
  },
  computed: {
    loadMoreButtonVisible() {
      return this.list.length < this.total
    },
    selectedOptionName() {
      return (this.selectedOption && this.selectedOption.name) || '请选择'
    }
  },
  data() {
    return {
      templateSelectorVisible: false,
      selectedOption: {}
    }
  },
  methods: {
    close() {
      this.$emit('close')
    },
    loadMore() {
      this.$emit('load-more')
    },
    handleOptionSelect(row) {
      this.$emit('row-click', row)
      this.selectedOption = row
      this.templateSelectorVisible = false
      this.close()
    }
  }
}
</script>
