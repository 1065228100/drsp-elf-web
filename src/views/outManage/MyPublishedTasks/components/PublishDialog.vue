<!-- 众包规则发布弹窗 -->
<template>
  <el-dialog
    custom-class="contentSettingDialog"
    title="规则发布"
    :visible.sync="dialogVisible"
    width="1000px"
    :close-on-click-modal="false"
  >
    <el-form :model="formData" v-loading="loading" ref="publishForm" label-width="120px" :rules="rules">
      <div class="form-row">
        <el-form-item label="发布持续天数：" prop="publishDuration" required>
          <el-input-number v-model="formData.publishDuration" :min="1" :max="30" :precision="0"></el-input-number>
        </el-form-item>

        <el-form-item label="截止保留天数：" prop="reserveDuration" required>
          <el-input-number v-model="formData.reserveDuration" :min="1" :max="30" :precision="0"></el-input-number>
        </el-form-item>
      </div>

      <div class="station-section">
        <div class="section-header">
          <span class="required-label">*</span>
          可选服务站选择：
        </div>
        <div class="station-table">
          <el-table ref="stationTable" :data="stationList" height="300" @selection-change="handleSelectionChange">
            <el-table-column type="selection" width="55"></el-table-column>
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
          <!-- <div class="table-footer">
            <div class="total">共 {{ stationList.length }} 条</div>
            <el-pagination
              @current-change="handleCurrentChange"
              :current-page.sync="currentPage"
              :page-size="10"
              layout="sizes, prev, pager, next, jumper"
              :total="stationList.length"
            >
            </el-pagination>
          </div> -->
        </div>

        <div class="selected-tags">
          <div class="tags-header">
            <span>已选：</span>
          </div>
          <div class="tags-content">
            <el-tag v-for="station in selectedStations" :key="station.id" closable @close="removeStation(station)">
              {{ station.name }}
            </el-tag>
          </div>
        </div>
      </div>
    </el-form>
    <div slot="footer" class="dialog-footer">
      <el-button @click="handleCancel">取 消</el-button>
      <el-button type="primary" @click="handleConfirm">确认发布</el-button>
    </div>
  </el-dialog>
</template>

<script>
import { publishCrowdSourcingOrder, openCrowdSourcingServiceList } from '@/apis/outManage'
import { mapGetters } from 'vuex'

export default {
  name: 'PublishDialog',
  props: {
    visible: {
      type: Boolean,
      default: false
    },
    orderNo: {
      type: String,
      default: ''
    },
    remark: {
      type: String,
      default: ''
    }
  },
  data() {
    return {
      currentPage: 1,
      formData: {
        publishDuration: 7,
        reserveDuration: 3,
        selectedStations: []
      },
      rules: {
        publishDuration: [{ required: true, message: '请输入发布持续天数', trigger: 'change' }],
        reserveDuration: [{ required: true, message: '请输入截止保留天数', trigger: 'change' }]
      },
      stationList: [],
      selectedStations: [],
      loading: false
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
        if (!val) {
          this.resetForm()
        }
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
  created() {},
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
    // 重置表单
    resetForm() {
      this.formData = {
        publishDuration: 7,
        reserveDuration: 3,
        selectedStations: []
      }
      this.selectedStations = []
      this.$refs.stationTable && this.$refs.stationTable.clearSelection()
    },
    // 表格选择改变
    handleSelectionChange(selection) {
      this.selectedStations = selection
    },
    // 分页改变
    handleCurrentChange(page) {
      this.currentPage = page
    },
    // 清空选择
    clearSelection() {
      this.$refs.stationTable.clearSelection()
      this.selectedStations = []
    },
    // 移除已选服务站
    removeStation(station) {
      const index = this.selectedStations.findIndex((item) => item.id === station.id)
      if (index > -1) {
        this.selectedStations.splice(index, 1)
        // 同步取消表格中的选中状态
        this.$refs.stationTable.toggleRowSelection(station, false)
      }
    },
    // 取消
    handleCancel() {
      this.dialogVisible = false
    },
    // 确认发布
    handleConfirm() {
      this.$refs.publishForm.validate(async (valid) => {
        if (valid) {
          if (this.selectedStations.length === 0) {
            this.$message.warning('请至少选择一个服务站')
            return
          }
          const providers = this.selectedStations.map((item) => {
            return {
              providerId: item.id,
              tenantId: item.tenantId
            }
          })
          const publishData = {
            publishDuration: this.formData.publishDuration,
            reserveDuration: this.formData.reserveDuration,
            providers,
            remark: this.remark,
            orderNo: this.orderNo
          }

          try {
            this.loading = true
            const res = await publishCrowdSourcingOrder(publishData)
            this.$message.success('发布成功')
            this.$emit('confirm')
            this.dialogVisible = false
          } catch (error) {
            error.errMsg && this.$message.error(error.errMsg)
          } finally {
            this.loading = false
          }
        }
      })
    }
  }
}
</script>

<style scoped>
.station-section {
  margin-bottom: 22px;
}

.section-header {
  font-size: 14px;
  color: #606266;
  margin-bottom: 12px;
}

.required-label {
  color: #f56c6c;
  margin-right: 4px;
}

.station-table {
  border: 1px solid #ebeef5;
  border-radius: 4px;
  margin-bottom: 15px;
}

.form-row {
  display: flex;
  gap: 20px;
  margin-bottom: 22px;
}

.form-row .el-form-item {
  margin-bottom: 0;
  flex: 1;
}

:deep(.el-input-number) {
  width: 100%;
}

.table-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 10px 20px;
  background-color: #f5f7fa;
}

.total {
  color: #606266;
  font-size: 14px;
}

.selected-tags {
  margin-top: 15px;
}

.tags-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 10px;
}

.tags-content {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  min-height: 32px;
  padding: 5px;
}

.el-tag {
  margin-right: 0;
}

:deep(.el-dialog__body) {
  padding: 20px;
}
</style>
