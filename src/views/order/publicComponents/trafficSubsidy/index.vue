<template>
  <div class="addPerformance">
    <div class="repairContainer-titleBox fbc">
      <p class="repairContainer-title">交通补贴</p>
    </div>
    <!-- 下拉选择 -->
    <el-form-item label="交通补贴：" prop="trafficSubsidy">
      <el-select v-model="form.trafficSubsidy" placeholder="请选择交通补贴" @change="handleUserChange">
        <el-option
          v-for="(item, index) in signRecordList"
          :key="index"
          :label="item.creatorUserInfo.name"
          :value="item.creator"
        />
      </el-select>
      <div class="traffic-subsidy-value" v-if="subsidyInfo.subsidyScore">
        补贴：<span class="traffic-subsidy-value-num">{{ subsidyInfo.subsidyScore }}</span>
      </div>
    </el-form-item>
    <el-form-item style="margin-bottom: 0" label="起点：" prop="trafficSubsidy">
      {{ subsidyInfo.startAddress || '-' }}
    </el-form-item>
    <el-form-item style="margin-bottom: 0" label="终点：" prop="trafficSubsidy">
      {{ subsidyInfo.endAddress || '-' }}
    </el-form-item>
    <div class="traffic-info">
      <div class="traffic-info-item">
        <span class="traffic-info-item-label">工单公里数：</span>
        <span class="traffic-info-item-value">{{ subsidyInfo.originalCount || 0 }}公里</span>
      </div>
      <div class="traffic-info-item">
        <span class="traffic-info-item-label">起始公里数：</span>
        <span class="traffic-info-item-value">{{ subsidyInfo.startingSubsidyCount || 0 }}公里</span>
      </div>
      <div class="traffic-info-item">
        <span class="traffic-info-item-label">公里数补贴单价(元)：</span>
        <span class="traffic-info-item-value">{{ subsidyInfo.subsidyUnitScore || 0 }}</span>
      </div>
    </div>
  </div>
</template>

<script>
import ApiOrder from '@/apis/order'

export default {
  name: 'TrafficSubsidy',
  props: {
    orderDetail: {
      type: Object,
      default: () => ({})
    }
  },
  data() {
    return {
      form: {
        trafficSubsidy: ''
      },
      subsidyInfo: {
        endAddress: '',
        originalCount: 0,
        signType: '',
        startAddress: '',
        startingSubsidyCount: 0,
        subsidyCount: 0,
        subsidyScore: 0,
        subsidyType: '',
        subsidyTypeDesc: '',
        subsidyUnitScore: 0,
        userId: '',
        userName: ''
      }
    }
  },
  computed: {
    signRecordList() {
      return this.orderDetail.signRecordList || []
    }
  },
  watch: {
    signRecordList: {
      immediate: true,
      handler(val) {
        // 当只有一条记录时自动选中
        if (val && val.length === 1) {
          this.form.trafficSubsidy = val[0].creator
          this.getSubsidyInfo()
        }
      }
    }
  },
  methods: {
    // 初始化参数
    initParams(detail) {
      this.orderDetail = detail
      // 如果有默认选中的用户,则自动获取补贴信息
      if (this.form.trafficSubsidy) {
        this.getSubsidyInfo()
      }
    },
    // 处理交通补贴数据
    async handleTrafficSubsidy() {
      return {
        trafficSubsidy: this.form.trafficSubsidy,
        subsidyInfo: this.subsidyInfo
      }
    },
    // 获取补贴信息
    async getSubsidyInfo() {
      try {
        const params = {
          userId: this.form.trafficSubsidy,
          orderNo: this.orderDetail.orderNo,
          providerId: this.orderDetail.providerId,
          subsidyType: 'DISTANCE'
        }
        const res = await ApiOrder.getSubsidyInfoAPI(params)
        this.subsidyInfo = res
      } catch (err) {
        console.log(err)
        err.errMsg && this.$message.error(err.errMsg)
      }
    },
    // 用户切换
    handleUserChange(val) {
      if (val) {
        this.getSubsidyInfo()
      } else {
        this.subsidyInfo = {}
      }
    }
  }
}
</script>

<style scoped lang="scss">
.repairContainer-titleBox {
  padding: 20px 0;
  margin: 0 20px;
  padding-left: 7px;

  .repairContainer-title {
    width: 72px;
    height: 25px;
    font-weight: 600;
    font-size: 18px;
    color: rgba(0, 0, 0, 0.9);
    line-height: 25px;
    text-align: left;
    font-style: normal;
    position: relative;

    &::after {
      position: absolute;
      top: 5px;
      left: -10px;
      content: '';
      width: 4px;
      height: 16px;
      background-color: #317dff;
    }
  }
}

.traffic-info {
  display: flex;
  padding-left: 80px;
  margin-bottom: 20px;

  .traffic-info-item {
    margin-right: 20px;
    .traffic-info-item-value {
      font-weight: bold;
    }
  }
}

.traffic-subsidy-value {
  position: absolute;
  font-weight: bold;
  font-size: 16px;
  left: 390px;
  top: 0px;
}

.traffic-subsidy-value-num {
  font-weight: bold;
  font-size: 16px;
  color: #4e7cff;
}
</style>
