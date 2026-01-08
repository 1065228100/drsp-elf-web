<template>
  <div>
    <el-dialog
      title="器材单"
      :visible.sync="dialogVisible"
      width="600px"
      custom-class="contentSettingDialog"
      :close-on-click-modal="false"
    >
      <div class="baseItem">
        <div class="equipmentList-table">
          <table class="table">
            <tbody>
              <tr>
                <th>序号</th>
                <th>器材名称</th>
                <th>品牌</th>
                <th>型号</th>
                <th>单位</th>
                <th>数量</th>
              </tr>
              <template v-for="(item, index) in equipmentList">
                <tr :key="index">
                  <td>{{index + 1}}</td>
                  <td>{{item.equipmentName}}</td>
                  <td>{{item.brand}}</td>
                  <td>{{item.modelNumber}}</td>
                  <td>{{item.measureUnit}}</td>
                  <td>{{item.installQuantity}}</td>
                </tr>
              </template>
            </tbody>
          </table>
        </div>
      </div>
    </el-dialog>
  </div>
</template>

<script>
import ApiRepair from '@/apis/repair'
import ApiOrder from '@/apis/order'
import ApiInformatization from '@/apis/informatization'
export default {
  name: 'handleWarningDialog',
  props: {},
  data() {
    return {
      dialogVisible: false,
      equipmentList: []
    }
  },
  mounted() {
    // this.getBelongItemlist()
  },
  computed: {
    orderNo() {
      return this.$route.query.orderNo
    }
  },
  methods: {
    getEquipmentData(equipmentContents) {
      this.equipmentList = JSON.parse(JSON.stringify(equipmentContents))
    },
    cancle() {
      this.dialogVisible = false
    }
  }
}
</script>

<style scoped lang='scss'>
.equipmentList-table {
  .table {
    width: 100%;
    border-collapse: collapse;
    background-color: rgba(244, 247, 253, 1);
  }

  th {
    white-space: nowrap;
    text-align: center;
    text-align: center;
  }

  th,
  td {
    border: 0.01rem solid #999;
    padding: 0.3rem 0.1rem;
    color: #666;
  }
}

.itemTitle {
  display: inline-block;
  width: 150px !important;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.equipmentList-table {
  .table {
    width: 100%;
    border-collapse: collapse;
    background-color: rgba(244, 247, 253, 1);
  }

  td {
    border: 1px solid #999;
    padding: 5px;
    color: #666;
  }
}

.baseItem,
.meritsItem {
  .item {
    background: #f4f7fd;
    border-radius: 5px;
    height: 40px;
    line-height: 40px;
    margin-top: 10px;
    font-size: 14px;
    white-space: nowrap;
    .itemTitle {
      width: 80px;
      display: inline-block;
      margin-left: 20px;
    }
    .input {
      display: inline-block;
      vertical-align: top;
    }
    .itemInfo {
      display: inline-block;
      margin-left: 20px;
      vertical-align: top;
      width: 95px;
      text-align: right;
    }
    .score {
      font-weight: bold;
      font-size: 16px;
    }
    .unit {
      font-size: 13px;
    }
  }
}
</style>
