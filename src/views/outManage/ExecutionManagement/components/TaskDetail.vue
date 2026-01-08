<template>
  <el-dialog
    title="详情"
    :visible="dialogVisible"
    width="800px"
    :close-on-click-modal="false"
    :close-on-press-escape="false"
    custom-class="contentSettingDialog"
    @close="handleClose"
  >
    <div class="detail-content">
      <!-- 任务信息部分 -->
      <div class="section-title">
        <div class="title-line"></div>
        <span>任务信息</span>
      </div>
      <div class="info-grid">
        <div class="info-item">
          <span class="label">任务名称：</span>
          <span class="value">{{ detailData.name }}</span>
        </div>
        <div class="info-item">
          <span class="label">任务类型：</span>
          <span class="value">{{ detailData.typeDesc }}</span>
        </div>
        <div class="info-item">
          <span class="label">任务截至日期：</span>
          <span class="value">{{ detailData.endTime | formatDate }}</span>
        </div>
        <div class="info-item">
          <span class="label">任务描述：</span>
          <span class="value description">{{ detailData.typeDesc }}</span>
        </div>
        <div class="info-item">
          <span class="label">任务要求图片：</span>
          <div class="image-list">
            <template v-if="detailData.taskImgUrls && detailData.taskImgUrls.length > 0">
              <el-image
                v-for="(img, index) in detailData.taskImgUrls"
                :key="'task-' + index"
                :src="img"
                fit="cover"
                :preview-src-list="detailData.taskImgUrls"
                :initial-index="index"
                class="preview-image"
              >
                <template #error>
                  <div class="image-error">
                    <i class="el-icon-picture-outline"></i>
                  </div>
                </template>
              </el-image>
            </template>
            <div v-else class="empty-image">暂无图片</div>
          </div>
        </div>
        <div class="info-item">
          <span class="label">任务发布时间：</span>
          <span class="value">{{ detailData.createTime | formatDate }}</span>
        </div>
        <div class="info-item">
          <span class="label">任务发起人：</span>
          <span class="value">{{ detailData.creatorName }}</span>
        </div>
        <div class="info-item">
          <span class="label">电话：</span>
          <span class="value">{{ detailData.creatorContactTel }}</span>
        </div>
      </div>

      <!-- 任务完成信息部分 -->
      <div class="section-title">
        <div class="title-line"></div>
        <span>任务完成信息</span>
      </div>
      <div class="info-grid">
        <div class="info-item">
          <span class="label">完成日期：</span>
          <span class="value">{{ detailData.completeTime | formatDate }}</span>
        </div>
        <div class="info-item">
          <span class="label">完成描述：</span>
          <span class="value description">{{ detailData.completeDesc || '--' }}</span>
        </div>
        <div class="info-item">
          <span class="label">任务完成图片：</span>
          <div class="image-list">
            <template v-if="detailData.taskCompleteImgUrls && detailData.taskCompleteImgUrls.length > 0">
              <el-image
                v-for="(img, index) in detailData.taskCompleteImgUrls"
                :key="'completion-' + index"
                :src="img"
                fit="cover"
                :preview-src-list="detailData.taskCompleteImgUrls"
                :initial-index="index"
                class="preview-image"
              >
                <template #error>
                  <div class="image-error">
                    <i class="el-icon-picture-outline"></i>
                  </div>
                </template>
              </el-image>
            </template>
            <div v-else class="empty-image">暂无图片</div>
          </div>
        </div>
        <div class="info-item">
          <span class="label">任务完成时间：</span>
          <span class="value">{{ detailData.completeTime | formatDate }}</span>
        </div>
        <div class="info-item">
          <span class="label">任务完成人：</span>
          <span class="value">{{ detailData.modifierName || '--' }}</span>
        </div>
        <div class="info-item">
          <span class="label">电话：</span>
          <span class="value">{{ detailData.modifierContactTel || '--' }}</span>
        </div>
      </div>
    </div>
    <template #footer>
      <div class="dialog-footer">
        <el-button type="primary" @click="handleClose">关闭</el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script>
import dayjs from 'dayjs'
export default {
  name: 'TaskDetail',
  props: {
    visible: {
      type: Boolean,
      default: false
    },
    detailData: {
      type: Object,
      default: () => ({
        taskName: '',
        taskType: '',
        deadline: '',
        description: '',
        taskImages: [],
        publishTime: '',
        initiator: '',
        phone: '',
        completionDate: '',
        completionDescription: '',
        completionImages: [],
        completionTime: '',
        completor: '',
        completorPhone: ''
      })
    }
  },
  computed: {
    dialogVisible: {
      get() {
        return this.visible
      },
      set(val) {
        this.$emit('update:visible', val)
      }
    }
  },
  filters: {
    formatDate(value, format = 'YYYY-MM-DD HH:mm:ss') {
      return value ? dayjs(Number(value)).format(format) : '--'
    }
  },
  methods: {
    handleClose() {
      this.dialogVisible = false
    }
  }
}
</script>

<style scoped>
.detail-content {
  padding: 20px;
}

.section-title {
  display: flex;
  align-items: center;
  margin-bottom: 20px;
  margin-top: 20px;
}

.section-title:first-child {
  margin-top: 0;
}

.title-line {
  width: 4px;
  height: 16px;
  background-color: #409eff;
  margin-right: 8px;
  border-radius: 2px;
}

.section-title span {
  font-size: 16px;
  font-weight: bold;
  color: #303133;
}

.info-grid {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding-left: 20px;
}

.info-item {
  display: flex;
  min-height: 32px;
  align-items: flex-start;
}

.label {
  color: #606266;
  min-width: 100px;
  text-align: right;
  margin-right: 12px;
  line-height: 32px;
}

.value {
  color: #303133;
  flex: 1;
  line-height: 32px;
}

.description {
  white-space: pre-wrap;
}

.image-list {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 12px;
}

.preview-image {
  width: 100px;
  height: 100px;
  border-radius: 4px;
  border: 1px solid #dcdfe6;
  overflow: hidden;
  cursor: pointer;
  transition: all 0.3s;
}

.preview-image:hover {
  border-color: #409eff;
  transform: scale(1.02);
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.preview-image :deep(img) {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.image-error {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: #f5f7fa;
  color: #909399;
}

.empty-image {
  font-size: 14px;
  padding: 8px 0;
}

.dialog-footer {
  text-align: center;
  padding: 10px 0;
}

:deep(.el-dialog__body) {
  padding: 0;
}

:deep(.el-dialog__header) {
  padding: 15px 20px;
  margin: 0;
  border-bottom: 1px solid #dcdfe6;
}

:deep(.el-dialog__footer) {
  border-top: 1px solid #dcdfe6;
  padding: 10px 20px;
}

:deep(.el-image-viewer__wrapper) {
  background-color: rgba(0, 0, 0, 0.8);
}

:deep(.el-image-viewer__btn) {
  color: #fff;
  opacity: 0.8;
}

:deep(.el-image-viewer__btn:hover) {
  opacity: 1;
}

:deep(.el-image-viewer__close) {
  top: 20px;
  right: 20px;
  width: 40px;
  height: 40px;
  font-size: 24px;
}

:deep(.el-image-viewer__canvas) {
  user-select: none;
}

:deep(.el-image-viewer__actions) {
  padding: 15px 0;
  opacity: 0.8;
}

:deep(.el-image-viewer__actions:hover) {
  opacity: 1;
}

:deep(.el-image-viewer__prev, .el-image-viewer__next) {
  top: 50%;
  transform: translateY(-50%);
  width: 44px;
  height: 44px;
  font-size: 24px;
  background-color: rgba(0, 0, 0, 0.3);
  border-radius: 50%;
}

:deep(.el-image-viewer__prev) {
  left: 20px;
}

:deep(.el-image-viewer__next) {
  right: 20px;
}
</style>
