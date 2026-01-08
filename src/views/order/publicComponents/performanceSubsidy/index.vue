<template>
  <div class="performance-subsidy" v-if="subsidyData && showSubsidy">
    <el-form label-width="120px" class="subsidy-form">
      <el-row>
        <el-col :span="8">
          <el-form-item label="补贴对象：">
            <span>
              {{ subsidyData.userName }}
            </span>
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item label="签到类型：">
            <el-tag v-if="signType.includes('现场')" type="success" effect="dark">{{ signType }}</el-tag>
            <el-tag type="warning" v-else effect="dark">{{ signType }}</el-tag>
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item label="补贴：">
            <span class="subsidy-info-item-value"> {{ subsidyData.subsidyScore }} 元 </span>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row>
        <el-col :span="24">
          <el-form-item label="起点：">
            <span>
              {{ subsidyData.extraInfo.startAddress || '-' }}
            </span>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row>
        <el-col :span="24">
          <el-form-item label="终点：">
            <span>
              {{ subsidyData.extraInfo.endAddress || '-' }}
            </span>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row>
        <el-col :span="6">
          <el-form-item label="工单公里数：">
            <span>
              {{ subsidyData.originalCount }}
              <span class="subsidy-info-item-unit">公里</span>
            </span>
          </el-form-item>
        </el-col>
        <el-col :span="6">
          <el-form-item label="起始公里数：">
            <span>
              {{ subsidyData.startingSubsidyCount }}
              <span class="subsidy-info-item-unit">公里</span>
            </span>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label-width="180px" label="公里数补贴单价(元)：">
            <span>
              {{ subsidyData.subsidyUnitScore }}
              <span class="subsidy-info-item-unit">元</span>
            </span>
          </el-form-item>
        </el-col>
      </el-row>
    </el-form>
  </div>
</template>

<script>
export default {
  name: 'PerformanceSubsidy',
  props: {
    orderDetail: {
      type: Object,
      default: () => ({})
    },
    showTitle: {
      type: Boolean,
      default: true
    }
  },
  computed: {
    // 签单类型
    signType() {
      return this.subsidyData.extraInfo && this.subsidyData.extraInfo.signType
    },
    showSubsidy() {
      return this.orderDetail.moduleConfig && this.orderDetail.moduleConfig.includes('SUBSIDY')
    },
    subsidyData() {
      if (
        !this.orderDetail ||
        !this.orderDetail.performance ||
        !this.orderDetail.performance.performanceSubsidyContents
      ) {
        return null
      }
      const subsidyContent = this.orderDetail.performance.performanceSubsidyContents.find(
        (item) => item.subsidyType === 'DISTANCE'
      )
      return subsidyContent || null
    }
  }
}
</script>

<style scoped lang="scss">
.performance-subsidy {
  margin-top: 18px;
  background: #ffffff;
  padding: 0 20px 10px;

  .repairContainer-titleBox {
    margin: 0;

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
    }
  }

  .subsidy-form {
    padding: 20px 0 0;

    /deep/ .el-form-item {
      margin-bottom: 10px;

      .el-form-item__label {
        color: rgb(0, 0, 0);
        padding-right: 16px;
        font-size: 15px;
        font-weight: 500;
        display: flex;
        align-items: center;
        font-weight: 500;
      }

      .el-form-item__content {
        color: rgba(0, 0, 0, 0.85);
        display: flex;
        align-items: center;
      }
    }
  }

  .subsidy-item-icon {
    margin-right: 8px;
    color: #4e7cff;
    font-size: 18px;
    opacity: 0.8;
    transform: translateY(-1px);
  }

  .subsidy-info-item-value {
    display: flex;
    align-items: center;
    font-weight: 700;
    font-size: 18px;
    color: #4e7cff;
    transition: color 0.3s;

    &:hover {
      color: #2c5aff;
    }
  }

  .subsidy-info-item-unit {
    margin-left: 6px;
    font-size: 14px;
    color: rgb(0, 0, 0);
  }

  // 响应式调整
  @media screen and (max-width: 768px) {
    padding: 0 16px 16px;

    .repairContainer-titleBox {
      padding: 16px 0;
    }

    .subsidy-form {
      padding: 16px 0 0;
    }
  }
}
</style>
