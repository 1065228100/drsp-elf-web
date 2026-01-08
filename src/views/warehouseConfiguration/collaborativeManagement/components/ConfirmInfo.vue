<template>
  <div class="CirculationInfo" v-if="show">
    <warehouse-title style="border: unset" title="确认信息" />
    <div class="orderDetial">
      <el-row :gutter="20" class="orderDetails">
        <el-col :span="8" class="alignLabel">
          <label>确认人：</label> <span>{{ orderDetial.confirmUserName | filterStr }}</span>
        </el-col>
        <el-col :span="8" class="alignLabel">
          <label>服务站点：</label> <span>{{ orderDetial.providerName | filterStr }}</span>
        </el-col>
        <el-col :span="8" class="alignLabel">
          <label>确认时间：</label> <span>{{ orderDetial.confirmTime | formatDateFilter }}</span>
        </el-col>

        <el-col :span="16" class="alignLabel">
          <label>确认备注：</label> <span>{{ orderDetial.confirmMemo | filterStr }}</span>
        </el-col>
      </el-row>
      <el-row :gutter="20" class="orderDetails">
        <el-col :span="24" class="alignLabel">
          <label>确认附件：</label>
          <div
            class="attachment-list"
            v-if="orderDetial.confirmAttachmentFiles && orderDetial.confirmAttachmentFiles.length"
          >
            <el-image
              v-for="(image, index) in orderDetial.confirmAttachmentFiles"
              :key="index"
              class="attachment-image"
              :src="image"
              :preview-src-list="orderDetial.confirmAttachmentFiles.map((item) => item)"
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
import WarehouseTitle from '@/views/warehouseConfiguration/warehouseStock/components/WarehouseTitle.vue'
import dayjs from 'dayjs'
export default {
  name: 'ConfirmInfo',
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
  computed: {
    flowType() {
      return this.orderDetial.flowType
    },
    status() {
      return this.orderDetial.status
    },
    show() {
      return this.flowType === 'RETURN_REQUEST'
    }
  },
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
