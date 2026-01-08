<template>
  <el-dialog
    title="详情"
    :visible="dialogVisible"
    @update:visible="updateVisible"
    width="600px"
    custom-class="contentSettingDialog"
    :close-on-click-modal="false"
  >
    <div class="detail-content">
      <div class="detail-item">
        <span class="label">申请服务站：</span>
        <span class="value">{{ detail.providerName || '--' }}</span>
      </div>
      <div class="detail-item">
        <span class="label">申请人：</span>
        <span class="value">{{ detail.userName || '--' }}</span>
      </div>
      <div class="detail-item">
        <span class="label">申请合作价格：</span>
        <span class="value price">{{ detail.cooperateBudget || 0 }} 元</span>
      </div>
      <div class="detail-item">
        <span class="label">电话：</span>
        <span class="value">{{ detail.contactTel || '--' }}</span>
      </div>
      <div class="detail-item">
        <span class="label">联系地址：</span>
        <span class="value">{{ detail.customerAddress || '--' }}</span>
      </div>
      <div class="detail-item">
        <span class="label">备注说明：</span>
        <span class="value">{{ detail.remark || '--' }}</span>
      </div>
      <div class="detail-item">
        <span class="label">相关附件：</span>
        <div class="attachment-list">
          <div class="attachment-item" v-for="(item, index) in detail.attachmentUrls" :key="index">
            <el-image :src="item" fit="cover" :preview-src-list="detail.attachmentUrls" :initial-index="index" />
          </div>
        </div>
      </div>
    </div>
    <div slot="footer" class="dialog-footer">
      <el-button @click="handleClose">取消</el-button>
      <el-button
        type="primary"
        v-hasPermission="'directCooperation'"
        v-if="cooperateStatus !== 'COOPERATION'"
        @click="handleConfirm"
        >去派单</el-button
      >
    </div>
  </el-dialog>
</template>

<script>
import { dispatchCrowdSourcingOrder } from '@/apis/outManage'
export default {
  name: 'CooperationDetail',
  props: {
    visible: {
      type: Boolean,
      default: false
    },
    detail: {
      type: Object,
      default: () => ({})
    }
  },
  computed: {
    dialogVisible: {
      get() {
        return this.visible
      },
      set(value) {
        this.updateVisible(value)
      }
    },
    cooperateStatus() {
      return this.detail.cooperateStatus
    }
  },
  methods: {
    updateVisible(value) {
      this.$emit('update:visible', value)
    },
    handleClose() {
      this.updateVisible(false)
    },
    async handleConfirm() {
      try {
        console.log(this.detail)
        await this.$confirm('确认要派单给该服务站吗？', '提示', {
          confirmButtonText: '确定',
          cancelButtonText: '取消',
          type: 'warning'
        })
        await dispatchCrowdSourcingOrder({
          orderNo: this.detail.orderNo,
          crowdSourcingOrderNo: this.detail.crowdSourcingOrderNo
        })
        this.$message.success('派单成功')
        this.$emit('success')
        this.handleClose()
      } catch (error) {
        console.log(error)
        error.errMsg && this.$message.error(error.errMsg)
      }
    }
  }
}
</script>

<style scoped>
/* 详情弹窗样式 */

.detail-content {
  padding: 20px;
}

.detail-item {
  margin-bottom: 20px;
  display: flex;
}

.detail-item .label {
  width: 120px;
  color: #606266;
  text-align: right;
  margin-right: 12px;
  flex-shrink: 0;
}

.detail-item .value {
  flex: 1;
  color: #303133;
}

.detail-item .value.price {
  color: #ff0000;
}

.attachment-list {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 12px;
  margin-top: 8px;
}

.attachment-item {
  width: 80px;
  height: 80px;
  border: 1px solid #e4e7ed;
  border-radius: 4px;
  overflow: hidden;
  cursor: pointer;
}

.attachment-item :deep(.el-image) {
  width: 100%;
  height: 100%;
}

.attachment-item :deep(.el-image img) {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.attachment-item:hover {
  border-color: #409eff;
}

:deep(.el-dialog__body) {
  padding: 0;
}

:deep(.el-dialog__header) {
  padding: 20px;
  border-bottom: 1px solid #e4e7ed;
}

:deep(.el-dialog__footer) {
  padding: 20px;
  border-top: 1px solid #e4e7ed;
}
</style>
