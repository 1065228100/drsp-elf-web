<!-- 众包审核发布信息 -->
<template>
  <div class="create-outsourcing" v-if="isShowPublishInfo" v-hasPermission="'publish'">
    <div class="form-header">众包审核发布信息</div>
    <el-form :model="auditFormData" ref="auditForm" label-width="150px">
      <el-form-item v-if="isShowProcessOptions" label="审核发布人：">
        <span>{{ publishInfo.creatorName || '--' }}</span>
      </el-form-item>
      <el-form-item v-if="isShowProcessOptions" label="审核发布时间：">
        <span>{{ publishInfo.publishDurationTime | filterTime }}</span>
      </el-form-item>
      <el-form-item label="审核备注：">
        <span v-if="isShowProcessOptions"> {{ auditFormData.remark || '--' }}</span>
        <el-input
          v-else
          type="textarea"
          :disabled="isShowProcessOptions"
          v-model="auditFormData.remark"
          :rows="4"
          :maxlength="120"
          show-word-limit
        ></el-input>
      </el-form-item>
      <el-form-item label="选择处理方式：">
        <div class="process-options" v-if="isShowProcessOptions">
          <div class="validity-info">
            <div class="validity-item">
              <span class="label">有效期天数：</span>
              <span class="value">{{ publishInfo.publishDuration || 0 }}</span>
            </div>
            <div class="validity-item">
              <span class="label">截止保留天数：</span>
              <span class="value">{{ publishInfo.reserveDuration || 0 }}</span>
            </div>
          </div>
          <div class="service-stations">
            <div class="station-label">
              <span class="required">*</span>
              <span>可见服务站选择：</span>
            </div>
            <div class="station-tags">
              <el-tag v-for="(station, index) in providers" :key="index" class="station-tag">
                {{ station.providerName }}
              </el-tag>
            </div>
          </div>
        </div>
        <div class="process-options" v-else>
          <!-- 原有的处理方式选项 -->
          <div class="process-row" v-hasPermission="'publish'">
            <div class="process-option">
              <div class="option-content">
                <span class="option-text">可选择可见服务商，进行发布至众包广场</span>
                <el-button type="primary" size="small" @click="handlePublish" v-hasPermission="'publish'"
                  >去发布</el-button
                >
              </div>
            </div>
            <div class="process-option" v-hasPermission="'directCooperation'">
              <div class="option-content">
                <span class="option-text">已有众包单位，跳过发布直接合作流程</span>
                <el-button
                  type="primary"
                  size="small"
                  @click="handleDirectCooperation"
                  v-hasPermission="'directCooperation'"
                  >直接派单</el-button
                >
              </div>
            </div>
          </div>
          <div class="process-row">
            <div class="process-option" v-hasPermission="'return'">
              <div class="option-content">
                <span class="option-text">退回至申请人</span>
                <el-button type="danger" size="small" @click="handleReturn" v-hasPermission="'return'">退回</el-button>
              </div>
            </div>
            <div class="process-option" v-hasPermission="'reject'">
              <div class="option-content">
                <span class="option-text">审核不通过，终止该众包单</span>
                <el-button type="danger" size="small" @click="handleReject" v-hasPermission="'reject'"
                  >不通过</el-button
                >
              </div>
            </div>
          </div>
        </div>
      </el-form-item>
    </el-form>
    <!-- 弹窗组件 -->
    <PublishDialog
      :orderNo="orderNo"
      :remark="auditFormData.remark"
      :visible.sync="publishDialogVisible"
      @confirm="handlePublishConfirm"
    />
    <select-service-station-dialog
      :orderNo="orderNo"
      :visible.sync="selectStationDialogVisible"
      @confirm="handlePublishConfirm"
    />
  </div>
</template>

<script>
import PublishDialog from '../components/PublishDialog.vue'
import SelectServiceStationDialog from '../components/SelectServiceStationDialog.vue'
import { rejectCrowdSourcingOrder, closeCrowdSourcingOrder, getCrowdSourcingOrderPublishInfo } from '@/apis/outManage'
import dayjs from 'dayjs'
export default {
  name: 'AuditPublishInfo',
  components: {
    PublishDialog,
    SelectServiceStationDialog
  },
  props: {
    status: {
      type: String,
      default: ''
    },
    orderNo: {
      type: String,
      default: ''
    }
  },
  data() {
    return {
      auditFormData: {
        remark: ''
      },
      publishDialogVisible: false,
      selectStationDialogVisible: false,
      publishInfo: {},
      isShowPublishInfo: true
    }
  },
  computed: {
    isShowProcessOptions() {
      return !['DRAFT', '', 'READY_APPROVE'].includes(this.status)
    },
    providers() {
      return this.publishInfo.providers || []
    }
  },
  filters: {
    filterTime(value) {
      return value ? dayjs(+value).format('YYYY-MM-DD') : '--'
    }
  },
  created() {
    this.getPublishInfo()
  },
  methods: {
    // 获取发布信息
    async getPublishInfo() {
      if (this.status === 'READY_APPROVE') {
        return
      }
      if (!this.orderNo && this.isShowProcessOptions) return
      const res = await getCrowdSourcingOrderPublishInfo({ orderNo: this.orderNo })
      console.log('发布信息：', res)
      if (!res) {
        // 如果发布信息为空，则不显示发布信息
        return (this.isShowPublishInfo = false)
      }
      console.log(this.isShowPublishInfo)
      this.publishInfo = res
      this.auditFormData.remark = res.remark
    },
    handlePublish() {
      this.publishDialogVisible = true
    },
    handlePublishConfirm(publishData) {
      // 处理发布确认
      // console.log('发布数据：', publishData)
      // this.$message.success('发布成功')
      this.$emit('publish-success', publishData)
      this.getPublishInfo()
    },
    handleDirectCooperation() {
      this.selectStationDialogVisible = true
    },
    async handleReturn() {
      await this.$confirm('是否确定退回至发起申请人', '驳回提示', {
        confirmButtonText: '驳回',
        cancelButtonText: '取消',
        type: 'warning'
      })
      try {
        await rejectCrowdSourcingOrder({ orderNo: this.orderNo })
        this.$message({
          type: 'success',
          message: '已退回至申请人'
        })
        this.$emit('return-success')
      } catch (error) {
        error.errMsg && this.$message.error(error.errMsg)
      }
    },
    async handleReject() {
      await this.$confirm('是否确定不通过审核,终止该众包工单', '不通过提示', {
        confirmButtonText: '不通过',
        cancelButtonText: '取消',
        type: 'warning'
      })
      try {
        await closeCrowdSourcingOrder({ orderNo: this.orderNo })
        this.$message({
          type: 'success',
          message: '已终止该众包工单'
        })
        this.$emit('reject-success')
      } catch (error) {
        error.errMsg && this.$message.error(error.errMsg)
      }
    }
  }
}
</script>

<style scoped>
.create-outsourcing {
  background-color: #fff;
  margin: 20px;
  box-sizing: border-box;
  padding: 20px;
  border-radius: 8px;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
}

.form-header {
  font-size: 18px;
  font-weight: bold;
  margin-bottom: 30px;
  padding: 15px;
  background-color: #f5f7fa;
  border-left: 4px solid #409eff;
  border-radius: 0 4px 4px 0;
}

.process-options {
  width: 100%;
  background-color: #f8f9fa;
  padding: 15px 20px;
  border-radius: 4px;
}

.process-row {
  display: flex;
  gap: 20px;
  margin-bottom: 20px;
}

.process-option {
  flex: 1;
  background-color: #f8f9fa;
  border: 1px solid #e4e7ed;
  border-radius: 4px;
  padding: 15px 20px;
  transition: all 0.3s;
}

.process-option:hover {
  border-color: #409eff;
  background-color: #ecf5ff;
}

.option-content {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.option-text {
  color: #606266;
  font-size: 14px;
}

.process-option:hover .option-text {
  color: #409eff;
}

.validity-info {
  display: flex;
  gap: 40px;
  margin-bottom: 20px;
}

.validity-item {
  display: flex;
  align-items: center;
}

.validity-item .label {
  color: #606266;
  margin-right: 5px;
}

.validity-item .value {
  color: #303133;
  font-weight: bold;
}

.service-stations {
  display: flex;
  align-items: flex-start;
}

.station-label {
  margin-bottom: 10px;
  width: 150px;
  flex-shrink: 0;
  color: #606266;
}

.station-label .required {
  color: #f56c6c;
  margin-right: 4px;
}

.station-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  padding-top: 10px;
}

.station-tag {
  margin-right: 0;
}

.form-row {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 20px;
  margin-bottom: 22px;
  width: 100%;
}
</style>
