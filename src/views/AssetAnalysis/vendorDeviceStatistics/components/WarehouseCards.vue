<!-- 服务商仓库数据卡片 -->
<template>
  <div class="warehouse-cards">
    <div class="card" v-for="(item, index) in cardData" :key="index">
      <div class="card-header">
        <div class="title-wrapper">
          <div class="indicator"></div>
          <span class="title">{{ item.warehouseName }}</span>
        </div>
        <div class="count-wrapper">
          <i class="el-icon-box"></i>
          <span class="count">库存: {{ item.inventoryNum }}</span>
        </div>
      </div>
      <div class="card-content">
        <div class="data-row">
          <div class="data-item">
            <div class="label-wrapper">
              <i class="el-icon-top"></i>
              <span class="label">入库</span>
            </div>
            <span class="value in-value">{{ item.inNum }}</span>
          </div>
          <div class="data-item">
            <div class="label-wrapper">
              <i class="el-icon-bottom"></i>
              <span class="label">出库</span>
            </div>
            <span class="value out-value">{{ item.outNum }}</span>
          </div>
        </div>
        <div class="vendor-info">
          <i class="el-icon-office-building"></i>
          <span>{{ item.tenantName }}</span>
        </div>
        <div class="view-more">
          <a @click="viewDetails(item)">
            查看详细记录
            <i class="el-icon-arrow-right"></i>
          </a>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'WarehouseCards',
  props: {
    cardData: {
      type: Array,
      default: () => []
    }
  },
  data() {
    return {}
  },
  methods: {
    viewDetails(item) {
      this.$emit('view-details', item)
    }
  }
}
</script>

<style lang="scss" scoped>
.warehouse-cards {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 24px;
  margin: 24px 0;
  padding: 0 4px;

  .card {
    position: relative;
    background: #ffffff;
    border-radius: 12px;
    padding: 24px;
    transition: all 0.3s ease;
    border: 1px solid rgba(0, 0, 0, 0.05);

    &:hover {
      transform: translateY(-4px);
      box-shadow: 0 20px 40px rgba(0, 0, 0, 0.08);
      border-color: transparent;

      .card-header .title-wrapper .indicator {
        width: 10px;
        height: 20px;
        border-radius: 0 4px 4px 0;
      }

      .view-more a i {
        transform: translateX(4px);
      }
    }

    .card-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 24px;

      .title-wrapper {
        display: flex;
        align-items: center;
        gap: 12px;

        .indicator {
          width: 5px;
          height: 20px;
          background: linear-gradient(90deg, #377df5 0%, #2d6fe3 100%);
          border-radius: 2px;
          transition: all 0.3s ease;
        }

        .title {
          font-size: 16px;
          font-weight: 600;
          color: #1f2329;
          letter-spacing: 0.5px;
        }
      }

      .count-wrapper {
        display: flex;
        align-items: center;
        gap: 8px;
        padding: 6px 12px;
        background: rgba(55, 125, 245, 0.05);
        border-radius: 20px;

        i {
          color: #377df5;
          font-size: 14px;
        }

        .count {
          color: #377df5;
          font-size: 14px;
          font-weight: 500;
        }
      }
    }

    .card-content {
      .data-row {
        display: flex;
        justify-content: space-between;
        margin-bottom: 24px;
        padding: 16px;
        background: #f8fafc;
        border-radius: 8px;

        .data-item {
          flex: 1;
          display: flex;
          flex-direction: column;
          align-items: center;

          &:first-child {
            border-right: 1px solid rgba(0, 0, 0, 0.05);
          }

          .label-wrapper {
            display: flex;
            align-items: center;
            gap: 6px;
            margin-bottom: 12px;

            i {
              font-size: 14px;
              color: #666;
            }

            .label {
              font-size: 14px;
              color: #666;
            }
          }

          .value {
            font-size: 28px;
            font-weight: 600;
            line-height: 1;

            &.in-value {
              color: #67c23a;
              text-shadow: 0 2px 4px rgba(103, 194, 58, 0.2);
            }

            &.out-value {
              color: #f56c6c;
              text-shadow: 0 2px 4px rgba(245, 108, 108, 0.2);
            }
          }
        }
      }

      .vendor-info {
        display: flex;
        align-items: center;
        gap: 8px;
        margin-bottom: 20px;
        padding: 0 4px;

        i {
          color: #909399;
          font-size: 14px;
        }

        span {
          color: #606266;
          font-size: 14px;
        }
      }

      .view-more {
        text-align: right;
        padding: 4px;

        a {
          display: inline-flex;
          align-items: center;
          gap: 4px;
          color: #377df5;
          font-size: 14px;
          font-weight: 500;
          cursor: pointer;
          transition: all 0.3s ease;

          i {
            transition: transform 0.3s ease;
          }

          &:hover {
            color: #2d6fe3;
            text-shadow: 0 0 16px rgba(55, 125, 245, 0.2);
          }
        }
      }
    }
  }
}
</style>
