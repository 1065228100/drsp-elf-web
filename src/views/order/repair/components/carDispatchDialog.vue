<template>
  <el-dialog
    custom-class="contentSettingDialog"
    class="car-dispatch-dialog"
    :visible.sync="innerVisible"
    title="派单给车辆"
    width="860px"
    :close-on-click-modal="false"
    @close="handleClose"
  >
    <div class="dialog-body" v-loading="loading || inventoryLoading">
      <div class="vehicle-select-row">
        <span class="label">选择派单车辆：</span>
        <el-select class="vehicle-select" v-model="selectedVehicleId" placeholder="请选择车辆" filterable clearable>
          <el-option
            v-for="vehicle in vehicleList"
            :key="vehicle.carId"
            :label="vehicle.licensePlateNum"
            :value="vehicle.carId"
          />
        </el-select>
      </div>
      <div class="inventory-section">
        <div class="section-title">车辆库存</div>
        <div v-if="inventoryListWithPercent.length" class="inventory-grid">
          <div class="inventory-card" v-for="item in inventoryListWithPercent" :key="item.id">
            <div class="card-header">
              <div class="name">{{ item.goodsName }}</div>
              <div class="model">{{ item.model || '--' }}</div>
            </div>
            <div class="card-body">
              <div class="stock">当前库存：{{ item.stock }} / {{ item.initStock }}</div>
              <div class="percent" :class="{ 'danger-text': item.percent < 20 }">{{ item.percent }}%</div>
            </div>
          </div>
        </div>
        <el-empty v-else description="暂无库存数据" />
      </div>
    </div>
    <span slot="footer" class="dialog-footer">
      <el-button @click="handleCancel">取消</el-button>
      <el-button type="primary" :disabled="!selectedVehicleId" @click="handleConfirm">确认派单</el-button>
    </span>
  </el-dialog>
</template>

<script>
import { carList, carInventorySettingList } from '@/apis/asset'
import ApiOrder from '@/apis/order'
export default {
  name: 'CarDispatchDialog',
  props: {
    visible: {
      type: Boolean,
      default: false
    },
    // 工单号，用于调用派单/改派接口
    orderNo: {
      type: String,
      required: true
    },
    // 工单当前状态：'待派单' 使用 ApiOrder.orderPublicReDispatch；'退单' 使用 ApiOrder.orderPublicDispatch
    status: {
      type: String,
      default: ''
    },
    loading: {
      type: Boolean,
      default: false
    }
  },
  data() {
    return {
      innerVisible: false,
      selectedVehicleId: '',
      // 通过 carList 接口获取
      vehicleList: [],
      // 车辆库存列表
      inventoryList: [],
      // 查询库存时的加载状态
      inventoryLoading: false
    }
  },
  computed: {
    inventoryListWithPercent() {
      return this.inventoryList.map((item) => {
        const total = Number(item.initStock) || 0
        const current = Number(item.stock) || 0
        const percent = total > 0 ? Math.round((current / total) * 100) : 0
        return {
          ...item,
          percent
        }
      })
    }
  },
  watch: {
    visible: {
      immediate: true,
      handler(val) {
        this.innerVisible = val
        if (val) {
          this.fetchVehicleList()
          this.initSelectedVehicle()
        } else {
          // 关闭对话框时重置数据
          this.selectedVehicleId = ''
          this.inventoryList = []
        }
      }
    },
    innerVisible(val) {
      if (val !== this.visible) {
        this.$emit('update:visible', val)
      }
    },
    // 监听车辆选择变化，自动查询库存
    selectedVehicleId(newVal) {
      if (newVal) {
        this.fetchInventoryList(newVal)
      } else {
        this.inventoryList = []
      }
    }
  },
  methods: {
    fetchVehicleList() {
      const res = carList({})
        .then((list) => {
          // 期望字段：carId, licensePlateNum
          this.vehicleList = Array.isArray(list) ? list : []
          this.$nextTick(() => this.initSelectedVehicle())
        })
        .catch((err) => {
          err && err.errMsg && this.$message.error(err.errMsg)
          this.vehicleList = []
          this.selectedVehicleId = ''
        })
    },
    // 查询车辆库存信息
    fetchInventoryList(carId) {
      if (!carId) {
        this.inventoryList = []
        return
      }
      this.inventoryLoading = true
      carInventorySettingList({ carId })
        .then((data) => {
          // 接口返回的数据结构：{ code: 0, data: [...] }
          // 根据 ajax.js 的处理，成功时返回 res.data.data，即数组
          this.inventoryList = Array.isArray(data) ? data : []
        })
        .catch((err) => {
          err && err.errMsg && this.$message.error(err.errMsg)
          this.inventoryList = []
        })
        .finally(() => {
          this.inventoryLoading = false
        })
    },
    initSelectedVehicle() {
      if (!this.vehicleList || !this.vehicleList.length) {
        this.selectedVehicleId = ''
        return
      }
      const matched = this.vehicleList.find((item) => item.carId === this.selectedVehicleId)
      if (!matched) {
        const defaultVehicle = this.vehicleList[0]
        this.selectedVehicleId = defaultVehicle.carId
      } else if (this.selectedVehicleId) {
        // 如果已经有选中的车辆，手动触发一次库存查询
        this.fetchInventoryList(this.selectedVehicleId)
      }
    },
    handleConfirm() {
      const vehicle = this.vehicleList.find((item) => item.carId === this.selectedVehicleId) || null
      if (!vehicle) {
        this.$message.error('请选择派单车辆')
        return
      }
      const params = {
        orderNo: this.orderNo,
        // 使用接口字段，不做额外映射
        repairCarId: vehicle.carId,
        repairCarNumber: vehicle.licensePlateNum
      }
      // 根据状态选择接口：待派单→orderPublicReDispatch；退单→orderPublicDispatch
      const request = this.status === 'READY_DISPATCH' ? ApiOrder.orderPublicDispatch : ApiOrder.orderPublicReDispatch
      request(params)
        .then(() => {
          const isRe = this.status === 'READY_DISPATCH'
          this.$message.success(isRe ? '派单成功' : '改派成功')
          this.$emit('success')
          this.innerVisible = false
        })
        .catch((err) => {
          err && err.errMsg && this.$message.error(err.errMsg)
        })
    },
    handleCancel() {
      this.innerVisible = false
      this.$emit('cancel')
    },
    handleClose() {
      this.$emit('close')
    }
  }
}
</script>

<style scoped lang="scss">
.car-dispatch-dialog ::v-deep .el-dialog__body {
  padding: 20px 32px;
}

.dialog-body {
  min-height: 240px;
}

.vehicle-select-row {
  display: flex;
  align-items: center;
  margin-bottom: 24px;

  .label {
    font-size: 14px;
    color: rgba(0, 0, 0, 0.85);
    margin-right: 12px;
  }

  .vehicle-select {
    width: 280px;
  }

  .default-text {
    margin-left: 16px;
    font-size: 12px;
    color: #999;
  }
}

.inventory-section {
  min-height: 340px;
  .section-title {
    font-size: 16px;
    font-weight: 500;
    color: rgba(0, 0, 0, 0.85);
    margin-bottom: 16px;
  }

  .inventory-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
    grid-gap: 16px;
  }

  .inventory-card {
    border: 1px solid #f0f2f5;
    border-radius: 8px;
    padding: 16px;
    background: #fff;
    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05);

    .card-header {
      margin-bottom: 12px;

      .name {
        font-size: 16px;
        font-weight: 500;
        color: rgba(0, 0, 0, 0.85);
      }

      .model {
        font-size: 12px;
        color: rgba(0, 0, 0, 0.45);
        margin-top: 4px;
      }
    }

    .card-body {
      display: flex;
      align-items: center;
      justify-content: space-between;

      .stock {
        font-size: 14px;
        color: rgba(0, 0, 0, 0.65);
      }

      .percent {
        font-size: 18px;
        font-weight: 600;
        color: #1890ff;
      }

      .danger-text {
        color: #f5222d;
      }
    }
  }
}
</style>
