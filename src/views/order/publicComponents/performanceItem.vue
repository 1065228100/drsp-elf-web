<!--
 * @Descripttion: 绩效信息项组件
 * @Author: AI Assistant
 * @Date: 2024-03-19
-->
<template>
  <div class="collapse-item" @click="contentShow = !contentShow">
    <div class="item-action fc">
      <i class="el-icon-caret-right" :class="{ 'el-icon-show': contentShow }"></i>
      <p class="item-action-title">{{ title }}</p>
      <span class="total-score">分项：{{ total }}</span>
    </div>
    <div @click.stop class="item-content" :class="{ 'item-content-show': contentShow }">
      <el-table :data="tableData">
        <el-table-column label="工作指标" prop="typeName" align="left" min-width="220">
          <template slot-scope="scope">
            {{ scope.row.typeName + scope.row.standard || '' }}
          </template>
        </el-table-column>
        <el-table-column label="服务站绩效基础值（分）" prop="providerScore" min-width="220" align="left" />
        <el-table-column label="比例值系数P" prop="scale" align="left" min-width="150" />
        <el-table-column label="数量（个）" prop="typeCount" align="left" min-width="100" />
        <el-table-column label="小计" prop="calcScore" align="left" min-width="100" />
      </el-table>
    </div>
  </div>
</template>

<script>
export default {
  name: 'PerformanceItem',
  props: {
    title: {
      type: String,
      required: true
    },
    tableData: {
      type: Array,
      default: () => []
    }
  },
  computed: {
    total() {
      let total = this.tableData.reduce((total, item) => total + item.calcScore, 0)
      // 保留两位小数
      total = Math.round(total * 100) / 100
      return total
    }
  },
  data() {
    return {
      contentShow: true
    }
  }
}
</script>

<style lang="scss" scoped>
.collapse-item {
  margin-bottom: 20px;
  cursor: pointer;
  width: 100%;
  background: linear-gradient(180deg, #f7f9fc 0%, rgba(247, 249, 252, 0) 100%);
  border-radius: 8px;
  border: 1px solid #dfe3ea;
  box-sizing: border-box;
  padding: 0 16px;
  transition: all 0.3s ease-in-out;

  &:nth-last-child(1) {
    margin-bottom: 0;
  }

  .item-action {
    height: 54px;

    .el-icon-caret-right {
      font-size: 16px;
      color: #9ea4ab;
      transition: all 0.3s ease-in-out;
    }

    .el-icon-show {
      transform: rotate(90deg);
    }

    .item-action-title {
      font-weight: 600;
      font-size: 16px;
      color: #000000;
      padding-left: 10px;
      user-select: none;
    }
    .total-score {
      margin-left: auto;
      color: #666;
      font-size: 14px;
    }
  }

  .item-content {
    height: 0;
    overflow: hidden;
  }

  .item-content-show {
    height: auto;
    margin-bottom: 12px;
    border: 1px solid #dfe3ea;
    border-bottom: none;
    border-radius: 5px;
  }
}
</style>
