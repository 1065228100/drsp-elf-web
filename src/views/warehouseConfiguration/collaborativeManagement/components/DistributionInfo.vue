<template>
  <div class="CirculationInfo">
    <warehouse-title style="border: unset" title="分配信息" />
    <div class="orderDetial">
      <el-row :gutter="20" class="orderDetails">
        <el-col :span="8" class="alignLabel">
          <label>分配人：</label> <span>{{ orderDetial.allocationUserName | filterStr }}</span>
        </el-col>
        <el-col :span="8" class="alignLabel">
          <label>机构网点：</label> <span>{{ orderDetial.customerName | filterStr }}</span>
        </el-col>
        <el-col :span="8" class="alignLabel">
          <label>分配时间：</label> <span>{{ orderDetial.assignTime | formatDateFilter }}</span>
        </el-col>

        <el-col :span="16" class="alignLabel">
          <label>分配备注：</label> <span>{{ orderDetial.assignMemo | filterStr }}</span>
        </el-col>
      </el-row>
      <el-row :gutter="20" class="orderDetails">
        <el-col :span="24" class="alignLabel">
          <label>分配附件：</label>
          <div
            class="attachment-list"
            v-if="orderDetial.allocationAttachmentFiles && orderDetial.allocationAttachmentFiles.length"
          >
            <el-image
              v-for="(image, index) in orderDetial.allocationAttachmentFiles"
              :key="index"
              class="attachment-image"
              :src="image"
              :preview-src-list="orderDetial.allocationAttachmentFiles.map((item) => item)"
              fit="cover"
            />
          </div>
          <span v-else>--</span>
        </el-col>
      </el-row>
    </div>
  </div>
</template>

<script>
import dayjs from 'dayjs'
import WarehouseTitle from '@/views/warehouseConfiguration/warehouseStock/components/WarehouseTitle.vue'
export default {
  name: 'CirculationInfo',
  components: { WarehouseTitle },
  props: {
    orderDetial: {
      type: Object,
      default: () => {}
    }
  },
  data() {
    return {}
  },
  filters: {
    // 时间格式化
    formatDateFilter(val) {
      return val ? dayjs(+val).format('YYYY-MM-DD HH:mm:ss') : '--'
    },

    filterStr(val) {
      return val ? val : '--'
    }
  },
  computed: {},
  watch: {},
  created() {},
  methods: {}
}
</script>

<style scoped lang="less">
.CirculationInfo {
  background-color: #fff;
  margin-bottom: 20px;
}
.orderDetial {
  margin-bottom: 20px;
  padding: 15px 20px;
  border-radius: 4px;
  background-color: #fff;

  .orderHeader {
    display: flex;
    justify-content: space-between;
    align-items: center;
    font-size: 16px;
    font-weight: bold;
    margin-bottom: 10px;

    .tagStyle {
      margin-left: 10px;
    }

    .linkStyle {
      margin-left: 20px;
    }

    .amountInfo {
      text-align: right;
      color: #ff6600;
      font-weight: bold;
      font-size: 18px;
    }
  }

  .alignLabel {
    display: flex;
    margin-bottom: 20px;
    label {
      min-width: 120px;
      font-weight: bold;
      text-align: right;
    }
  }
}

.attachment-list {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-top: 5px;
  margin-right: 10px;

  .attachment-image {
    width: 100px;
    height: 100px;
    border-radius: 4px;
    cursor: pointer;

    &:hover {
      opacity: 0.8;
    }
  }
}
</style>
