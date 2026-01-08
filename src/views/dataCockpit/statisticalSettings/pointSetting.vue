<template>
  <div class="app-container main-page monitor-process-page contentSetting pointSetting">
    <h1>全部地图点位</h1>
    <el-divider></el-divider>
    <el-table :data="tableData" style="width: 100%" height="600px">
      <el-table-column prop="date" label="机构类型" width="300"> </el-table-column>
      <el-table-column align="center" prop="name" label="是否在数据总览上显示统计数值">
        <!-- switch -->
        <template slot-scope="scope"> <el-switch v-model="scope.row.name"></el-switch>{{ scope.row.name }} </template>
      </el-table-column>
      <el-table-column align="center" prop="address" label="是否在地图上显示位置">
        <!-- switch -->
        <template slot-scope="scope">
          <el-switch v-model="scope.row.address"></el-switch>{{ scope.row.address }}
        </template>
      </el-table-column>
    </el-table>
  </div>
</template>

<script>
export default {
  name: 'pointSetting',
  components: {},
  props: {},
  data() {
    return {
      tableData: [
        {
          date: '2016-05-02',
          name: true,
          address: '上海市普陀区金沙江路 1518 弄',
        },
        {
          date: '2016-05-04',
          name: true,
          address: '上海市普陀区金沙江路 1517 弄',
        },
        {
          date: '2016-05-01',
          name: true,
          address: '上海市普陀区金沙江路 1519 弄',
        },
        {
          date: '2016-05-03',
          name: true,
          address: '上海市普陀区金沙江路 1516 弄',
        },
        {
          date: '2016-05-03',
          name: true,
          address: '上海市普陀区金沙江路 1516 弄',
        },
        {
          date: '2016-05-03',
          name: true,
          address: '上海市普陀区金沙江路 1516 弄',
        },
        {
          date: '2016-05-03',
          name: true,
          address: '上海市普陀区金沙江路 1516 弄',
        },
        {
          date: '2016-05-03',
          name: true,
          address: '上海市普陀区金沙江路 1516 弄',
        },
        {
          date: '2016-05-03',
          name: true,
          address: '上海市普陀区金沙江路 1516 弄',
        },
        {
          date: '2016-05-03',
          name: true,
          address: '上海市普陀区金沙江路 1516 弄',
        },
        {
          date: '2016-05-03',
          name: true,
          address: '上海市普陀区金沙江路 1516 弄',
        },
        {
          date: '2016-05-03',
          name: true,
          address: '上海市普陀区金沙江路 1516 弄',
        },
        {
          date: '2016-05-03',
          name: true,
          address: '上海市普陀区金沙江路 1516 弄',
        },
        {
          date: '2016-05-03',
          name: true,
          address: '上海市普陀区金沙江路 1516 弄',
        },
        {
          date: '2016-05-03',
          name: true,
          address: '上海市普陀区金沙江路 1516 弄',
        },
        {
          date: '2016-05-03',
          name: true,
          address: '上海市普陀区金沙江路 1516 弄',
        },
        {
          date: '2016-05-03',
          name: true,
          address: '上海市普陀区金沙江路 1516 弄',
        },
        {
          date: '2016-05-03',
          name: true,
          address: '上海市普陀区金沙江路 1516 弄',
        },
        {
          date: '2016-05-03',
          name: true,
          address: '上海市普陀区金沙江路 1516 弄',
        },
      ],
    }
  },
  computed: {},
  watch: {},
  created() {},
  methods: {},
}
</script>

<style scoped lang="scss">
.pointSetting {
  h1 {
    font-family: PingFangSC, PingFang SC;
    font-weight: 600;
    font-size: 18px;
    color: #222222;
    line-height: 25px;
    text-align: left;
    font-style: normal;
  }
  .el-divider--horizontal {
    margin: 9px 0;
  }
}
</style>
