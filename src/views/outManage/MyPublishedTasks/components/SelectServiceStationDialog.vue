<template>
  <el-dialog
    title="选择服务站派单"
    :visible.sync="dialogVisible"
    width="1000px"
    :close-on-click-modal="false"
    custom-class="contentSettingDialog"
  >
    <div class="station-list">
      <el-table ref="stationTable" :data="stationList" style="width: 100%">
        <el-table-column width="50">
          <template slot-scope="scope">
            <el-radio v-model="selectedStationId" :label="scope.row.id" @change="handleRadioChange(scope.row)">
              <span></span>
            </el-radio>
          </template>
        </el-table-column>
        <el-table-column prop="name" label="众包服务站名称"></el-table-column>
        <el-table-column prop="parentName" label="上级机构">
          <template slot-scope="scope">
            <span>{{ scope.row.parentName || '--' }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="adminName" label="站点负责人">
          <template slot-scope="scope">
            <span>{{ scope.row.adminName || '--' }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="phone" label="联系电话">
          <template slot-scope="scope">
            <span>{{ scope.row.phone || '--' }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="address" label="详细地址" width="200" show-overflow-tooltip>
          <template slot-scope="scope">
            <span>{{ scope.row.address.replaceAll('$', '') || '--' }}</span>
          </template>
        </el-table-column>
      </el-table>

      <div class="selected-section">
        <div class="label">已选：</div>
        <div class="selected-tags">
          <el-tag v-if="selectedStation" closable @close="handleRemoveStation">
            {{ selectedStation.name }}
          </el-tag>
        </div>
      </div>
    </div>

    <div slot="footer" class="dialog-footer">
      <el-button @click="handleCancel">取消</el-button>
      <el-button type="primary" @click="handleConfirm">确认派单</el-button>
    </div>
  </el-dialog>
</template>

<script>
import { dispatchCrowdSourcingOrder, openCrowdSourcingServiceList } from '@/apis/outManage'
import { mapGetters } from 'vuex'
export default {
  name: 'SelectServiceStationDialog',
  props: {
    visible: {
      type: Boolean,
      default: false
    },
    orderNo: {
      type: String,
      default: ''
    }
  },
  data() {
    return {
      currentPage: 1,
      jumpPage: '',
      selectedStationId: '',
      stationList: [],
      selectedStation: null
    }
  },
  computed: {
    ...mapGetters(['orgNumId']),

    dialogVisible: {
      get() {
        return this.visible
      },
      set(val) {
        this.$emit('update:visible', val)
      }
    }
  },
  watch: {
    visible: {
      handler(val) {
        if (val) {
          this.getOpenCrowdSourcingServiceList()
        }
      }
    }
  },
  methods: {
    async getOpenCrowdSourcingServiceList() {
      try {
        this.loading = true
        const res = await openCrowdSourcingServiceList({
          queryAllFlag: true
        })
        this.stationList = res || []
      } catch (error) {
        error.errMsg && this.$message.error(error.errMsg)
      } finally {
        this.loading = false
      }
    },
    handleRadioChange(row) {
      console.log(row.id)
      this.selectedStation = row
      this.selectedStationId = row.id
    },

    handleRemoveStation() {
      this.selectedStation = null
      this.selectedStationId = ''
    },
    handleCancel() {
      this.dialogVisible = false
      this.selectedStation = null
      this.selectedStationId = ''
    },
    async handleConfirm() {
      if (!this.selectedStation) {
        this.$message.warning('请选择一个服务站')
        return
      }
      try {
        await this.$confirm('确认要派单给该服务站吗？', '提示', {
          confirmButtonText: '确定',
          cancelButtonText: '取消',
          type: 'warning'
        })

        await dispatchCrowdSourcingOrder({
          crowdSourcingOrderNo: this.orderNo,
          tenantId: this.selectedStation.tenantId,
          providerId: this.selectedStation.id
        })
        this.$message.success('派单成功')
        this.$emit('confirm')
        this.handleCancel()
      } catch (error) {
        error.errMsg && this.$message.error(error.errMsg)
      }
    }
  }
}
</script>

<style scoped>
.station-list {
  min-height: 400px;
}

.pagination-container {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin: 15px 0;
  padding: 10px 0;
}

.total {
  margin-left: 20px;
  color: #606266;
}

.page-size {
  margin-right: 20px;
  display: flex;
  align-items: center;
  gap: 10px;
  color: #606266;
}

.selected-section {
  margin-top: 20px;
  display: flex;
  align-items: flex-start;
}

.selected-section .label {
  margin-right: 10px;
  line-height: 32px;
}

.selected-tags {
  flex: 1;
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  min-height: 32px;
  padding: 5px;
}

:deep(.el-dialog__body) {
  padding: 20px;
}

:deep(.el-input__inner) {
  text-align: center;
}

:deep(.el-radio) {
  margin-right: 0;
}

:deep(.el-radio__label) {
  display: none;
}
</style>
