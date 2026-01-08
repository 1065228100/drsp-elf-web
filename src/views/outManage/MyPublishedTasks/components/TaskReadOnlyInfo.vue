<!-- 众包信息只读展示组件 -->
<template>
  <div class="info-content">
    <!-- 第一行 -->
    <div class="info-row">
      <div class="info-item">
        <span class="label">众包工单名称：</span>
        <span class="value">{{ formData.name }}</span>
      </div>
      <div class="info-item">
        <span class="label">关联工单：</span>
        <span class="value">{{ formData.associationOrderNo }}</span>
      </div>
      <!-- <div class="info-item">
        <span class="label">申请提交时间：</span>
        <span class="value">{{ formData.submitTime }}</span>
      </div> -->
    </div>

    <!-- 第二行 -->
    <div class="info-row">
      <div class="info-item">
        <span class="label">客户商名称：</span>
        <span class="value">{{ formData.customerTenantName }}</span>
      </div>
      <div class="info-item">
        <span class="label">网点名称：</span>
        <span class="value">{{ formData.customerName }}</span>
      </div>
      <div class="info-item">
        <span class="label">网点地址：</span>
        <span class="value">{{ formData.customerAddress }}</span>
      </div>
    </div>

    <!-- 第三行 -->
    <!-- <div class="info-row">
      <div class="info-item">
        <span class="label">申请提交服务站：</span>
        <span class="value">{{ formData.serviceStation }}</span>
      </div>
      <div class="info-item">
        <span class="label">申请提交人：</span>
        <span class="value">{{ formData.submitter }}</span>
      </div>
      <div class="info-item">
        <span class="label">申请提交人电话：</span>
        <span class="value">{{ formData.submitterPhone }}</span>
      </div>
    </div> -->

    <!-- 第四行 -->
    <div class="info-row">
      <div class="info-item">
        <span class="label required">众包费用预算金额：</span>
        <span class="value money-value">{{ formData.crowdSourcingBudget || '--' }}</span>
      </div>
      <div class="info-item">
        <span class="label required">工程总造价预算：</span>
        <span class="value money-value">{{ formData.engineeringBudget || '--' }}</span>
      </div>
    </div>

    <!-- 第五行 -->
    <div class="info-row">
      <div class="info-item full-width">
        <span class="label required">预计开完工日期：</span>
        <span class="value">{{ formatDateRange }}</span>
      </div>
    </div>

    <!-- 分包内容 -->
    <div class="info-row">
      <div class="info-item full-width">
        <span class="label required">分包内容：</span>
        <div class="value-content">
          <el-tag v-for="(type, index) in formattedPackageTypes" :key="index">
            {{ type }}
          </el-tag>
        </div>
      </div>
    </div>

    <!-- 工程量要素 -->
    <div class="info-row">
      <div class="info-item full-width">
        <span class="label required">工程量要素：</span>
        <div class="quantity-items">
          <div class="grid-container">
            <div v-for="item in formData.orderConfigList" :key="item.propertiesCode" class="quantity-item">
              <span class="quantity-label">{{ item.propertiesName }}：</span>
              <span class="quantity-value">{{ formatConfigValue(item) }}</span>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 施工质量要求 -->
    <div class="info-row">
      <div class="info-item full-width">
        <span class="label">施工质量要求：</span>
        <div class="textarea-content">{{ formData.constructionQuality || '--' }}</div>
      </div>
    </div>

    <!-- 施工说明 -->
    <div class="info-row">
      <div class="info-item full-width">
        <span class="label">施工说明：</span>
        <div class="textarea-content">{{ formData.constructionDesc || '--' }}</div>
      </div>
    </div>

    <!-- 附件 -->
    <div class="info-row">
      <div class="info-item full-width">
        <span class="label required">附件：</span>
        <div class="attachment-list">
          <template v-if="formData.attachmentUrls && formData.attachmentUrls.length">
            <div v-for="(file, index) in formData.attachmentUrls" :key="index" class="attachment-item">
              <i class="el-icon-document"></i>
              <a :href="file.url" target="_blank">{{ file.name }}</a>
            </div>
          </template>
          <span v-else>暂无附件</span>
        </div>
      </div>
    </div>

    <!-- 申请备注 -->
    <div class="info-row">
      <div class="info-item full-width">
        <span class="label">申请备注：</span>
        <div class="textarea-content">{{ formData.remark || '暂无备注' }}</div>
      </div>
    </div>
  </div>
</template>

<script>
import dayjs from 'dayjs'

const PACKAGE_TYPES = [
  { code: 'PIPELINE_LAYING', name: '管线敷设' },
  { code: 'INSTALL', name: '安装调试' },
  { code: 'NET_CHANGE', name: '网点改造' },
  { code: 'BATCH_CHANGE', name: '批量改造' }
]
// 工程量要素枚举
const ORDER_CONFIG_TYPES = [
  { propertiesCode: 'VIDEO', propertiesName: '视频数', type: 'input' },
  { propertiesCode: 'ALARM', propertiesName: '报警数', type: 'input' },
  { propertiesCode: 'ACCESS', propertiesName: '门禁数', type: 'input' },
  { propertiesCode: 'TALK', propertiesName: '对讲数', type: 'input' },
  { propertiesCode: 'OTHER', propertiesName: '其他', type: 'input' },
  { propertiesCode: 'NET', propertiesName: '网点数', type: 'input' },
  { propertiesCode: 'AREA', propertiesName: '面积', type: 'input' },
  { propertiesCode: 'FLOOR', propertiesName: '楼层数', type: 'input' },
  { propertiesCode: 'PIPELINE', propertiesName: '管线长度', type: 'input' },
  { propertiesCode: 'PVC', propertiesName: 'PVC管', type: 'select' },
  { propertiesCode: 'KBG', propertiesName: 'KBG管', type: 'select' },
  { propertiesCode: 'BRIDGE', propertiesName: '桥架', type: 'select' }
]
export default {
  name: 'TaskReadOnlyInfo',
  props: {
    formData: {
      type: Object,
      required: true
    }
  },
  computed: {
    formatDateRange() {
      if (this.formData.startTime && this.formData.endTime) {
        return `${dayjs(+this.formData.startTime).format('YYYY-MM-DD')} ~ ${dayjs(+this.formData.endTime).format(
          'YYYY-MM-DD'
        )}`
      }
      return ''
    },
    formattedPackageTypes() {
      const types = []
      if (this.formData.packageTypes) {
        this.formData.packageTypes.forEach((code) => {
          const type = PACKAGE_TYPES.find((t) => t.code === code)
          if (type) {
            types.push(type.name)
          }
        })
      }
      if (this.formData.customType) {
        types.push(this.formData.customType)
      }
      return types
    }
  },
  methods: {
    formatConfigValue(item) {
      const configType = ORDER_CONFIG_TYPES.find((t) => t.propertiesCode === item.propertiesCode)
      if (configType.type === 'select') {
        return item.inputValue == '1' ? '是' : '否'
      }
      return item.inputValue
    }
  }
}
</script>

<style scoped>
.info-content {
  padding: 20px;
  font-size: 18px;
}

.info-row {
  display: grid;
  /* 三列布局 */
  grid-template-columns: 1fr 1fr 1fr;
  margin-bottom: 16px;
  /* flex-wrap: wrap; */
}

.info-item {
  display: flex;
  align-items: flex-start;
  font-size: 18px;
  /* min-width: 400px; */
  margin-bottom: 8px;
}

.info-item.full-width {
  grid-column: 1 / 4; /* 从第1列到第4列 */
}

.label {
  color: #909399;
  min-width: 200px;
  text-align: right;
  margin-right: 12px;
  line-height: 20px;
}

.label.required::before {
  content: '*';
  color: #f56c6c;
  margin-right: 4px;
}

.value {
  color: #303133;
  flex: 1;
  line-height: 20px;
  word-break: break-all;
}

.value-content {
  flex: 1;
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.tag-item {
  background-color: #f0f2f5;
  padding: 2px 10px;
  border-radius: 4px;
  color: #606266;
  font-size: 16px;
}

.quantity-items {
  flex: 1;
  background-color: #f8f9fa;
  padding: 16px;
  border-radius: 4px;
  margin-top: 4px;
}

.grid-container {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  gap: 16px;
}

.quantity-item {
  display: flex;
  align-items: center;
}

.quantity-label {
  color: #909399;
  margin-right: 8px;
  text-align: right;
  min-width: 100px;
}

.quantity-value {
  color: #303133;
}

.textarea-content {
  flex: 1;
  padding: 12px;
  background-color: #f8f9fa;
  border-radius: 4px;
  line-height: 2;
  color: #303133;
  white-space: pre-wrap;
  font-size: 18px;
}

.attachment-list {
  flex: 1;
}

.attachment-item {
  display: flex;
  align-items: center;
  margin-bottom: 8px;
}

.attachment-item i {
  margin-right: 8px;
  color: #409eff;
}

.attachment-item a {
  color: #409eff;
  text-decoration: none;
  margin-right: 8px;
}

.attachment-item .file-size {
  color: #909399;
  font-size: 12px;
}

.attachment-item a:hover {
  text-decoration: underline;
}

.money-value {
  color: #f56c6c !important;
  font-weight: 500;
  font-size: 15px;
}
</style>
