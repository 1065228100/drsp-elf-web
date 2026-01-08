<template>
  <div class="no-data">
    <div class="chart-placeholder">
      <div class="chart-line"></div>
      <div class="chart-line"></div>
      <div class="chart-line"></div>
    </div>
    <i class="el-icon-data-line"></i>
    <p class="no-data-text">暂无图表数据</p>
    <p class="no-data-desc">当前暂无相关数据</p>
  </div>
</template>

<script>
export default {
  name: 'NoData',
  components: {},
  props: {},
  data() {
    return {}
  },
  computed: {},
  watch: {},
  created() {},
  methods: {}
}
</script>

<style scoped>
.no-data {
  height: 70%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  border-radius: 4px;
}

.chart-placeholder {
  width: 120px;
  height: 60px;
  margin-bottom: 16px;
  position: relative;
  opacity: 0.2;
}

.chart-line {
  position: absolute;
  background: #909399;
  border-radius: 2px;
}

.chart-line:nth-child(1) {
  width: 60%;
  height: 4px;
  bottom: 0;
  left: 0;
}

.chart-line:nth-child(2) {
  width: 80%;
  height: 4px;
  bottom: 20px;
  left: 10%;
}

.chart-line:nth-child(3) {
  width: 40%;
  height: 4px;
  bottom: 40px;
  left: 30%;
}

.el-icon-data-line {
  font-size: 32px;
  color: #909399;
  margin-bottom: 12px;
}

.no-data-text {
  font-size: 16px;
  color: #606266;
  margin: 0;
  line-height: 1.4;
  font-weight: 500;
}

.no-data-desc {
  font-size: 14px;
  color: #909399;
  margin: 8px 0 0;
  line-height: 1.4;
}
</style>
