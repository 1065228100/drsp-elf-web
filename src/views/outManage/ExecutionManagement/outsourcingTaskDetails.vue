<template>
  <div v-loading="loading">
    <BackToLastPage ref="backToLastPage" title="众包详情" :lastPageUrl="lastPageUrl" />
    <div class="outsourcingTaskDetails">
      <!-- 使用TaskHeader组件 -->
      <TaskHeader :orderNo="orderNo" :cooperateOrderStatus="cooperateOrderStatus">
        <template #actions>
          <!-- <el-button type="danger" size="small" @click="handleDelete">删除</el-button> -->
        </template>
      </TaskHeader>

      <!-- 基本信息部分 -->
      <div class="outsourcing">
        <div class="section-title">
          <div class="title-line"></div>
          <span>众包单申请详情</span>
          <!-- <el-button type="primary" size="small" class="edit-btn">编辑</el-button> -->
        </div>
        <div class="basic-info">
          <div class="info-row">
            <div class="info-item">
              <span class="label">众包工单名称：</span>
              <span class="value">{{ basicInfo.name || '--' }}</span>
            </div>
            <div class="info-item">
              <span class="label">关联工单：</span>
              <span class="value link-style">{{ basicInfo.associationOrderNo || '--' }}</span>
            </div>
            <div class="info-item">
              <!-- 添加空的item以保持布局一致 -->
            </div>
          </div>
          <div class="info-row">
            <div class="info-item">
              <span class="label">客户商名称：</span>
              <span class="value">{{ basicInfo.customerName || '--' }}</span>
            </div>
            <div class="info-item">
              <span class="label">网点名称：</span>
              <span class="value">{{ basicInfo.customerTenantName || '--' }}</span>
            </div>
            <div class="info-item">
              <span class="label">网点地址：</span>
              <span class="value">{{ basicInfo.customerAddress || '--' }}</span>
            </div>
          </div>
          <div class="info-row">
            <div class="info-item">
              <span class="label">申请提交服务站：</span>
              <span class="value">{{ basicInfo.providerName || '--' }}</span>
            </div>
            <div class="info-item">
              <span class="label">申请提交人：</span>
              <span class="value">{{ basicInfo.creatorName || '--' }}</span>
            </div>
            <div class="info-item">
              <span class="label">申请提交电话：</span>
              <span class="value">{{ basicInfo.contactTel || '--' }}</span>
            </div>
          </div>
          <div class="info-row">
            <div class="info-item">
              <span class="label">众包费用预算金额：</span>
              <span class="value amount-value">{{ basicInfo.crowdSourcingBudget || '--' }} 元</span>
            </div>
            <div class="info-item">
              <span class="label">工程总造价预算：</span>
              <span class="value amount-value">{{ basicInfo.engineeringBudget || '--' }} 元</span>
            </div>
            <div class="info-item">
              <span class="label">预计开完工日期：</span>
              <span class="value">{{ formatDateRange(basicInfo.startTime, basicInfo.endTime) || '--' }}</span>
            </div>
          </div>
          <!-- <div class="info-row">
            <div class="info-item full-width">
              <span class="label">施工说明：</span>
              <span class="value textarea-content">{{ basicInfo.constructionDesc || '--' }}</span>
            </div>
          </div>
          <div class="info-row">
            <div class="info-item full-width">
              <span class="label">施工质量要求：</span>
              <span class="value textarea-content">{{ basicInfo.constructionQuality || '--' }}</span>
            </div>
          </div>
          <div class="info-row">
            <div class="info-item full-width">
              <span class="label">分包内容：</span>
              <el-tag v-for="(type, index) in formattedPackageTypes" :key="index">
                {{ type }}
              </el-tag>
            </div>
          </div> -->
        </div>
      </div>

      <!-- Tabs部分 -->
      <div class="outsourcing">
        <el-tabs v-model="activeTab" class="custom-tabs" @tab-click="onTabChange">
          <el-tab-pane label="施工工单" name="constructionOrder">
            <el-table
              :data="constructionList"
              style="width: 100%"
              :header-cell-style="{ background: '#F5F7FA', color: '#303133' }"
            >
              <el-table-column prop="constructionDate" label="施工日期" align="center" width="120">
                <template #default="scope">
                  {{ scope.row.constructionDate | formatDate }}
                </template>
              </el-table-column>
              <el-table-column prop="providerName" label="服务站" align="center" />
              <el-table-column prop="creatorName" label="工程师" align="center" />
              <el-table-column prop="remark" label="施工描述" align="center" show-overflow-tooltip />
              <el-table-column label="操作" align="center" width="120">
                <template #default="scope">
                  <el-button type="text" size="small" @click="handleDetail(scope.row)"> 详情 </el-button>
                </template>
              </el-table-column>
            </el-table>
          </el-tab-pane>
          <el-tab-pane label="任务详情" name="taskDetails">
            <el-table
              :data="taskList"
              style="width: 100%"
              :header-cell-style="{ background: '#F5F7FA', color: '#303133' }"
            >
              <el-table-column prop="createTime" label="任务发布时间" align="center" width="120">
                <template #default="scope">
                  {{ scope.row.createTime | formatDate }}
                </template>
              </el-table-column>
              <el-table-column prop="name" label="任务名称" align="center" />
              <el-table-column prop="typeDesc" label="任务类型" align="center" />
              <el-table-column prop="endTime" label="任务截至日期" align="center" width="120">
                <template #default="scope">
                  {{ scope.row.endTime | formatDate }}
                </template>
              </el-table-column>
              <el-table-column prop="remark" label="任务描述" align="center" show-overflow-tooltip />
              <el-table-column prop="statusDesc" label="状态" align="center">
                <template #default="scope">
                  <el-tag :type="scope.row.statusDesc === '已完成' ? 'success' : 'warning'" size="small">
                    {{ scope.row.statusDesc }}
                  </el-tag>
                </template>
              </el-table-column>
              <el-table-column label="操作" align="center" width="150">
                <template #default="scope">
                  <el-button type="text" size="small" @click="handleTaskDetail(scope.row)"> 详情 </el-button>
                </template>
              </el-table-column>
            </el-table>
          </el-tab-pane>
          <el-tab-pane label="器材清单" name="materialList">
            <template v-if="materialLists.length > 0">
              <div v-for="(list, index) in materialLists" :key="index" class="material-list-item">
                <div class="material-list-header">
                  <div class="header-left">
                    <span class="list-title">器材清单{{ index + 1 }}</span>
                    <span class="source-order">来源工单：{{ list.orderNo }}</span>
                    <span class="status" :class="{ 'status-pending': list.status == '0' }">
                      状态：{{ list.statusDesc }}
                    </span>
                  </div>
                  <div class="header-right">
                    <span>发起人：{{ list.creatorName || '--' }}</span>
                    <span>{{ list.createTime | formatDate }}</span>
                    <template v-if="list.status == '1'">
                      <span>确认人：{{ list.modifierName || '--' }}</span>
                      <span>{{ list.modifyTime | formatDate }}</span>
                    </template>
                    <el-button type="primary" size="small" @click="handleExport(list)">导出</el-button>
                  </div>
                </div>
                <el-table
                  :data="list.equipments"
                  style="width: 100%"
                  :header-cell-style="{ background: '#F5F7FA', color: '#303133' }"
                >
                  <el-table-column type="index" label="序号" width="80" align="center" />
                  <el-table-column prop="name" label="器材名称" align="center" />
                  <el-table-column prop="brand" label="品牌" align="center" />
                  <el-table-column prop="modelNumber" label="型号" align="center" />
                  <el-table-column prop="installQuantity" label="数量" width="100" align="center" />
                  <el-table-column prop="type" label="来源" align="center">
                    <template #default="scope">
                      <!-- 器材类型 1:信息化器材 2:库存器材 3:其他结算器材	 -->
                      {{ scope.row.type == '1' ? '信息化器材' : scope.row.type == '2' ? '库存器材' : '其他结算器材' }}
                    </template>
                  </el-table-column>
                  <el-table-column prop="memo" label="备注" align="center" show-overflow-tooltip>
                    <template #default="scope">
                      {{ scope.row.memo || '--' }}
                    </template>
                  </el-table-column>
                </el-table>
              </div>
            </template>
            <div v-else>
              <el-empty description="暂无器材清单" />
            </div>
          </el-tab-pane>
          <el-tab-pane label="完工结算审核" name="auditInfo">
            <div class="audit-info">
              <div class="audit-title">
                <i class="el-icon-message"></i>
                <span>完工结算审核信息</span>
              </div>

              <!-- 完工信息 -->
              <div class="audit-section">
                <div class="section-header">
                  <i class="el-icon-document"></i>
                  <span>完工信息</span>
                </div>
                <div class="info-content">
                  <div class="info-row">
                    <div class="info-item">
                      <span class="label">完工提交人：</span>
                      <span class="value">{{ completionInfo.completeUserName || '--' }}</span>
                    </div>
                    <div class="info-item">
                      <span class="label">完工提交时间：</span>
                      <span class="value">{{ completionInfo.completeTime | formatDate }}</span>
                    </div>
                    <div class="info-item">
                      <span class="label">完成金额：</span>
                      <span class="value amount-value">{{ completionInfo.completeMoney || '--' }} 元</span>
                    </div>
                  </div>
                  <div class="info-row">
                    <div class="info-item full-width">
                      <span class="label">完工描述：</span>
                      <span class="value">{{ completionInfo.completeDesc || '--' }}</span>
                    </div>
                  </div>
                  <div class="info-row">
                    <div class="info-item full-width">
                      <span class="label">完工图片：</span>
                      <div class="image-list">
                        <template v-if="completionInfo.completeImgUrls && completionInfo.completeImgUrls.length > 0">
                          <div v-for="(img, index) in completionInfo.completeImgUrls" :key="index" class="image-item">
                            <el-image
                              :src="img"
                              fit="cover"
                              :preview-src-list="completionInfo.completeImgUrls"
                              :initial-index="index"
                              preview-teleported
                              class="preview-image"
                              :hide-on-click-modal="false"
                            >
                              <template #error>
                                <div class="image-error">
                                  <i class="el-icon-picture-outline"></i>
                                </div>
                              </template>
                            </el-image>
                          </div>
                        </template>
                        <div v-else class="empty-image">暂无图片</div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <!-- 完工审核信息 -->
              <div class="audit-section">
                <div class="section-header">
                  <i class="el-icon-document-checked"></i>
                  <span>完工审核信息</span>
                </div>
                <div class="info-content">
                  <div class="info-row">
                    <div class="info-item">
                      <span class="label">完工审核人：</span>
                      <span class="value">{{ completionInfo.completeApproveUserName || '--' }}</span>
                    </div>
                    <div class="info-item">
                      <span class="label">完工审核时间：</span>
                      <span class="value">{{ completionInfo.completeApproveTime | formatDate }}</span>
                    </div>
                    <div class="info-item">
                      <span class="label">完工审核金额：</span>
                      <span class="value amount-value">{{ completionInfo.completeApproveMoney || '--' }} 元</span>
                    </div>
                  </div>
                  <div class="info-row">
                    <div class="info-item full-width">
                      <span class="label">完工审核描述：</span>
                      <span class="value">{{ completionInfo.completeApproveDesc || '--' }}</span>
                    </div>
                  </div>
                  <div class="info-row">
                    <div class="info-item full-width">
                      <span class="label">完工审核图片：</span>
                      <div class="image-list">
                        <template
                          v-if="
                            completionInfo.completeApproveImgUrls && completionInfo.completeApproveImgUrls.length > 0
                          "
                        >
                          <div
                            v-for="(img, index) in completionInfo.completeApproveImgUrls"
                            :key="index"
                            class="image-item"
                          >
                            <el-image
                              :src="img"
                              fit="cover"
                              :preview-src-list="completionInfo.completeApproveImgUrls"
                              :initial-index="index"
                              preview-teleported
                              class="preview-image"
                              :hide-on-click-modal="false"
                            >
                              <template #error>
                                <div class="image-error">
                                  <i class="el-icon-picture-outline"></i>
                                </div>
                              </template>
                            </el-image>
                          </div>
                        </template>
                        <div v-else class="empty-image">暂无图片</div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <!-- 结算审核信息 -->
              <div class="audit-section">
                <div class="section-header">
                  <i class="el-icon-circle-check"></i>
                  <span>结算审核信息</span>
                </div>
                <div class="info-content">
                  <div class="info-row">
                    <div class="info-item">
                      <span class="label">结算审核人：</span>
                      <span class="value">{{ completionInfo.settleApproveUserName || '--' }}</span>
                    </div>
                    <div class="info-item">
                      <span class="label">结算审核时间：</span>
                      <span class="value">{{ completionInfo.settleApproveTime | formatDate }}</span>
                    </div>
                    <div class="info-item">
                      <span class="label">审定金额：</span>
                      <span class="value amount-value">{{ completionInfo.settleApproveMoney || '--' }} 元</span>
                    </div>
                  </div>
                  <div class="info-row">
                    <div class="info-item full-width">
                      <span class="label">结算审核描述：</span>
                      <span class="value">{{ completionInfo.settleApproveDesc || '--' }}</span>
                    </div>
                  </div>
                  <div class="info-row">
                    <div class="info-item full-width">
                      <span class="label">结算审核图片：</span>
                      <div class="image-list">
                        <template
                          v-if="completionInfo.settleApproveImgUrls && completionInfo.settleApproveImgUrls.length > 0"
                        >
                          <div
                            v-for="(img, index) in completionInfo.settleApproveImgUrls"
                            :key="index"
                            class="image-item"
                          >
                            <el-image
                              :src="img"
                              fit="cover"
                              :preview-src-list="completionInfo.settleApproveImgUrls"
                              :initial-index="index"
                              preview-teleported
                              class="preview-image"
                              :hide-on-click-modal="false"
                            >
                              <template #error>
                                <div class="image-error">
                                  <i class="el-icon-picture-outline"></i>
                                </div>
                              </template>
                            </el-image>
                          </div>
                        </template>
                        <div v-else class="empty-image">暂无图片</div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </el-tab-pane>
        </el-tabs>
        <Pagination
          v-if="activeTab === 'constructionOrder' || activeTab === 'taskDetails'"
          :total="total"
          :pageNo.sync="pageNo"
          :pageSize.sync="pageSize"
          @pageChange="onPageChange"
          padding="20px 20px 0 20px"
        />
      </div>
    </div>
    <!-- 添加ConstructionDetail组件 -->
    <ConstructionDetail :visible.sync="constructionDetailVisible" :detail-data="currentConstructionDetail" />
    <!-- 添加TaskDetail组件 -->
    <TaskDetail :visible.sync="taskDetailVisible" :detail-data="currentTaskDetail" />
  </div>
</template>

<script>
import Pagination from '@/components/pagination/index'
import BackToLastPage from '@/components/backToLastPage'
import TaskHeader from '@/views/outManage/MyPublishedTasks/components/TaskHeader.vue'
import ConstructionDetail from './components/ConstructionDetail.vue'
import TaskDetail from './components/TaskDetail.vue'
import downLoadFile from '@/utils/downLoadFile'

import {
  getCrowdSourcingOrderDetail,
  getCrowdSourcingConstructionList,
  getCrowdSourcingConstructionDetail,
  getCrowdSourcingTaskList,
  getCrowdSourcingTaskDetail,
  getCrowdSourcingOrderCompleteDetail,
  getCrowdSourcingEquipmentInfo
} from '@/apis/outManage'
import dayjs from 'dayjs'
const PACKAGE_TYPES = [
  { code: 'PIPELINE_LAYING', name: '管线敷设' },
  { code: 'INSTALL', name: '安装调试' },
  { code: 'NET_CHANGE', name: '网点改造' },
  { code: 'BATCH_CHANGE', name: '批量改造' }
]
export default {
  name: 'outsourcingTaskDetails',
  components: {
    BackToLastPage,
    TaskHeader,
    ConstructionDetail,
    TaskDetail,
    Pagination
  },
  data() {
    return {
      activeTab: 'constructionOrder',
      basicInfo: {}, // 众包单基本信息
      constructionList: [], // 施工列表
      taskList: [], // 任务列表
      materialLists: [], // 器材清单
      completionInfo: {}, // 完工信息
      constructionDetailVisible: false,
      currentConstructionDetail: {}, // 施工详情
      taskDetailVisible: false,
      currentTaskDetail: {}, // 任务详情
      pageNo: 1,
      pageSize: 10,
      total: 0,
      loading: false
    }
  },

  computed: {
    lastPageUrl() {
      return this.$route.query.back || ''
    },
    orderNo() {
      return this.$route.query.orderNo || ''
    },
    status() {
      return this.basicInfo.status || ''
    },
    cooperateOrderStatus() {
      return this.basicInfo.cooperateOrderStatus || ''
    },
    formattedPackageTypes() {
      const types = []
      if (this.basicInfo.packageTypes) {
        this.basicInfo.packageTypes.forEach((code) => {
          const type = PACKAGE_TYPES.find((t) => t.code === code)
          if (type) {
            types.push(type.name)
          }
        })
      }
      if (this.basicInfo.customType) {
        types.push(this.basicInfo.customType)
      }
      console.log(types)
      return types
    }
  },
  created() {
    // this.getCrowdSourcingOrderDetail()
    // this.fetchData()
  },
  filters: {
    formatDate(value, format = 'YYYY-MM-DD HH:mm:ss') {
      return value ? dayjs(Number(value)).format(format) : '--'
    }
  },
  activated() {
    this.getCrowdSourcingOrderDetail()
    this.fetchData()
  },
  methods: {
    onPageChange() {
      this.fetchData()
    },
    // 切换tab
    onTabChange(val) {
      this.pageNo = 1
      this.pageSize = 10
      this.fetchData()
    },
    // 获取数据
    fetchData(val = this.activeTab) {
      switch (val) {
        case 'constructionOrder':
          this.getCrowdSourcingConstructionList() // 施工列表
          break
        case 'taskDetails':
          this.getCrowdSourcingTaskList() // 任务列表
          break
        case 'materialList':
          this.getCrowdSourcingMaterialList() // 器材清单
          break
        case 'auditInfo':
          this.getCrowdSourcingAuditList() // 完工结算审核
          break
      }
    },
    // 获取众包设备信息
    async getCrowdSourcingMaterialList() {
      try {
        this.loading = true
        const { equipments } = await getCrowdSourcingEquipmentInfo({ orderNo: this.orderNo })
        this.materialLists = equipments || []
      } catch (error) {
        console.log('获取众包设备信息失败', error)
        error.errMsg && this.$message.error(error.errMsg)
      } finally {
        this.loading = false
      }
    },
    // 获取众包订单完成详情
    async getCrowdSourcingAuditList() {
      try {
        this.loading = true
        const res = await getCrowdSourcingOrderCompleteDetail({ orderNo: this.orderNo })
        this.completionInfo = res
      } catch (error) {
        console.log('获取众包订单完成详情失败', error)
        error.errMsg && this.$message.error(error.errMsg)
      } finally {
        this.loading = false
      }
    },
    // 获取众包任务列表
    async getCrowdSourcingTaskList() {
      try {
        this.loading = true
        const { result, total } = await getCrowdSourcingTaskList({
          orderNo: this.orderNo,
          pageNo: this.pageNo,
          pageSize: this.pageSize
        })
        this.taskList = result
        this.total = total
      } catch (error) {
        error.errMsg && this.$message.error(error.errMsg)
        console.log('获取众包任务列表失败', error)
      } finally {
        this.loading = false
      }
    },
    // 查看施工详情
    async handleDetail(item) {
      try {
        console.log('查看详情', item)
        const res = await getCrowdSourcingConstructionDetail({ orderNo: item.orderNo })
        this.currentConstructionDetail = res
        this.constructionDetailVisible = true
      } catch (error) {
        error.errMsg && this.$message.error(error.errMsg)
        console.log('查看详情失败', error)
      }
    },
    // 删除众包单
    handleDelete() {
      this.$confirm('确认删除该众包单?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      })
        .then(() => {
          console.log('删除众包单')
        })
        .catch(() => {})
    },
    // 查看任务详情
    async handleTaskDetail(row) {
      try {
        const res = await getCrowdSourcingTaskDetail({ orderNo: row.orderNo })
        this.currentTaskDetail = res
        this.taskDetailVisible = true
      } catch (error) {
        error.errMsg && this.$message.error(error.errMsg)
      }
    },
    handleTaskSettings(row) {
      console.log('任务设置', row)
    },
    handleExport({ orderNo }) {
      // 下载器材清单
      downLoadFile('/api/drsp_elf/order/equipment/export', '器材清单.xlsx', 'POST', {
        orderNo
      })
    },
    handleCompletionAudit() {
      console.log('处理完工审核')
    },
    handleSettlementAudit() {
      console.log('处理结算审核')
    },
    // 格式化日期范围
    formatDateRange(startTime, endTime) {
      if (!startTime || !endTime) return ''
      const start = dayjs(Number(startTime)).format('YYYY-MM-DD')
      const end = dayjs(Number(endTime)).format('YYYY-MM-DD')
      return `${start} ~ ${end}`
    },
    // 获取众包单详情
    async getCrowdSourcingOrderDetail() {
      try {
        const res = await getCrowdSourcingOrderDetail({ orderNo: this.orderNo })
        this.setFormDataFromAPI(res)
      } catch (error) {
        console.error('获取众包单详情失败', error)
        error.errMsg && this.$message.error(error.errMsg)
      }
    },
    // 新增处理回显的方法
    setFormDataFromAPI(apiData) {
      if (!apiData) return

      // 处理其他表单字段的回显
      // ...
      this.basicInfo = apiData
      // 时间
      const dateRange = [dayjs(+apiData.startTime).format('YYYY-MM-DD'), dayjs(+apiData.endTime).format('YYYY-MM-DD')]
      this.$set(this.basicInfo, 'dateRange', dateRange)
      // 处理附件的回显
      if (apiData.attachmentUrls) {
        this.basicInfo.attachmentUrls = apiData.attachmentUrls.map((item) => ({
          name: item.fileName,
          ...item
        }))
      }
      // 处理分包内容的回显
      if (apiData.subcontractingContent && Array.isArray(apiData.subcontractingContent)) {
        // 过滤标准枚举值
        const standardTypes = apiData.subcontractingContent.filter((item) =>
          PACKAGE_TYPES.some((type) => type.code === item)
        )

        // 查找可能的自定义内容
        const nonStandardTypes = apiData.subcontractingContent.filter(
          (item) => !PACKAGE_TYPES.some((type) => type.code === item)
        )
        // 设置标准分包内容
        this.$set(this.basicInfo, 'packageTypes', standardTypes)

        // 设置自定义分包内容（如果有）
        if (nonStandardTypes.length > 0) {
          // ￥set
          this.$set(this.basicInfo, 'customType', nonStandardTypes[0])
        }
      }
    },
    // 获取众包施工列表
    async getCrowdSourcingConstructionList() {
      try {
        this.loading = true
        const { result, total } = await getCrowdSourcingConstructionList({
          orderNo: this.orderNo,
          pageNo: this.pageNo,
          pageSize: this.pageSize
        })
        this.constructionList = result
        this.total = total
      } catch (error) {
        console.error('获取众包施工列表失败', error)
        error.errMsg && this.$message.error(error.errMsg)
      } finally {
        this.loading = false
      }
    }
  }
}
</script>

<style scoped>
.outsourcingTaskDetails {
  height: calc(100vh - 56px);
  overflow-y: auto;
  padding: 20px 0;
  box-sizing: border-box !important;
}
.outsourcing {
  background-color: #fff;
  margin: 20px;
  box-sizing: border-box;
  border-radius: 8px;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
}
.section-title {
  padding: 20px;
  border-bottom: 1px solid #ebeef5;
  display: flex;
  align-items: center;
}
.section-title i {
  color: #409eff;
  margin-right: 8px;
}
.section-title span {
  font-size: 16px;
  font-weight: bold;
  color: #303133;
}
.edit-btn {
  margin-left: auto;
}
.basic-info {
  padding: 20px;
}
.info-row {
  display: flex;
  margin-bottom: 24px;
}
.info-row:last-child {
  margin-bottom: 0;
}
.info-item {
  flex: 1;
  display: flex;
  /* align-items: center; */
}
.label {
  color: #606266;
  min-width: 140px;
  text-align: right;
  margin-right: 8px;
}
.required::before {
  content: '*';
  color: #f56c6c;
  margin-right: 4px;
}
.value {
  color: #303133;
  flex: 1;
}
.link-style {
  color: #409eff !important;
  cursor: pointer;
}
.link-style:hover {
  text-decoration: underline;
}

/* 自定义tabs样式 */
.custom-tabs {
  padding: 20px;
}

:deep(.el-tabs__header) {
  margin-bottom: 20px;
}

:deep(.el-tabs__nav-wrap::after) {
  height: 1px;
}

:deep(.el-tabs__item) {
  font-size: 14px;
  height: 40px;
  line-height: 40px;
  padding: 0 20px;
}

:deep(.el-tabs__item.is-active) {
  font-weight: bold;
}

/* 表格样式优化 */
:deep(.el-table) {
  border-radius: 4px;
}

:deep(.el-table th) {
  background-color: #f5f7fa !important;
  font-weight: 500;
  color: #303133;
  padding: 12px 0;
}

:deep(.el-table td) {
  padding: 12px 0;
}

:deep(.el-button--text) {
  color: #409eff;
  padding: 0;
}

:deep(.el-button--text:hover) {
  color: #66b1ff;
}

/* 任务列表样式补充 */
:deep(.el-tag--warning) {
  background-color: #fdf6ec;
  border-color: #faecd8;
  color: #e6a23c;
}

:deep(.el-tag--success) {
  background-color: #f0f9eb;
  border-color: #e1f3d8;
  color: #67c23a;
}

:deep(.el-button--text) {
  margin: 0 5px;
}

:deep(.el-icon) {
  vertical-align: middle;
}

/* 器材清单样式 */
.material-list-item {
  margin-bottom: 20px;
}

.material-list-item:last-child {
  margin-bottom: 0;
}

.material-list-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
  padding: 12px 16px;
  background-color: #f5f7fa;
  border-radius: 4px;
}

.header-left {
  display: flex;
  align-items: center;
  padding: 12px 16px;
  background: linear-gradient(to right, #f8f9fa, #ffffff);
  border-radius: 6px;
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.03);
  position: relative;
  border-left: 3px solid #409eff;
  transition: all 0.3s ease;
  gap: 16px;
}

.header-left:hover {
  background: linear-gradient(to right, #f3f6f9, #ffffff);
  transform: translateY(-1px);
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.05);
}

.header-left .list-title {
  font-size: 15px;
  font-weight: 600;
  color: #303133;
  letter-spacing: 0.3px;
}

.header-left .source-order {
  color: #606266;
  font-size: 14px;
  position: relative;
  padding-left: 12px;
}

.header-left .source-order::before {
  content: '';
  position: absolute;
  left: 0;
  top: 50%;
  transform: translateY(-50%);
  width: 1px;
  height: 14px;
  background: #dcdfe6;
}

.header-left .status {
  display: flex;
  align-items: center;
  color: #67c23a;
  font-size: 14px;
}

.header-left .status::before {
  content: '';
  display: inline-block;
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background-color: currentColor;
  margin-right: 6px;
}

.header-left .status-pending {
  color: #e6a23c;
}

.header-right {
  display: flex;
  align-items: center;
  gap: 24px;
}

.list-title {
  font-weight: bold;
  color: #303133;
}

.source-order {
  color: #606266;
}

.status {
  color: #67c23a;
}

.status-pending {
  color: #e6a23c;
}

:deep(.el-table) {
  margin-bottom: 20px;
}

:deep(.el-table:last-child) {
  margin-bottom: 0;
}

/* 审核信息样式更新 */
.audit-info {
  padding: 20px;
}

.audit-title {
  display: flex;
  align-items: center;
  margin-bottom: 20px;
  padding-bottom: 16px;
  border-bottom: 1px solid #ebeef5;
}

.audit-title i {
  color: #409eff;
  font-size: 20px;
  margin-right: 8px;
}

.audit-title span {
  font-size: 16px;
  font-weight: bold;
  color: #303133;
}

.audit-btn {
  margin-left: auto;
}

.status-tag {
  margin-left: auto;
}

.info-content {
  padding: 20px;
}

.info-row {
  display: flex;
  margin-bottom: 16px;
}

.info-row:last-child {
  margin-bottom: 0;
}

.info-item {
  flex: 1;
  display: flex;
}

.info-item.full-width {
  flex: 3;
}

.label {
  color: #606266;
  min-width: 120px;
  text-align: right;
  margin-right: 12px;
}

.value {
  color: #303133;
  flex: 1;
  line-height: 1.5;
}

.image-list {
  display: flex;
  gap: 12px;
  /* margin-top: 8px; */
}

.image-item {
  width: 100px;
  height: 100px;
  border-radius: 4px;
  overflow: hidden;
  border: 1px solid #ebeef5;
  cursor: pointer;
  transition: all 0.3s;
}

.image-item:hover {
  border-color: #409eff;
  transform: translateY(-2px);
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
}

.preview-image {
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
  text-align: center;
  font-size: 14px;
}

:deep(.el-image-viewer__wrapper) {
  background-color: rgba(0, 0, 0, 0.9);
}

:deep(.el-image-viewer__close) {
  color: #fff;
}

:deep(.el-image-viewer__actions) {
  opacity: 1;
  background: rgba(0, 0, 0, 0.7);
}

:deep(.el-image-viewer__prev, .el-image-viewer__next) {
  background-color: rgba(0, 0, 0, 0.3);
  color: #fff;
}

:deep(.el-image-viewer__mask) {
  opacity: 0.9;
}

.amount-value {
  color: #f56c6c !important;
  font-weight: 500;
  font-size: 15px;
}

.section-header {
  display: flex;
  align-items: center;
  padding: 16px 20px;
  margin-bottom: 20px;
  background: linear-gradient(to right, #f8f9fa, #ffffff);
  border-radius: 8px;
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.03);
  position: relative;
  border-left: 4px solid #409eff;
}

.section-header i {
  font-size: 18px;
  color: #409eff;
  margin-right: 12px;
  transition: all 0.3s ease;
}

.section-header span {
  font-size: 16px;
  font-weight: 600;
  color: #303133;
  letter-spacing: 0.5px;
}

.section-header:hover {
  background: linear-gradient(to right, #f3f6f9, #ffffff);
}

.section-header:hover i {
  transform: scale(1.1);
}

.section-header::after {
  content: '';
  position: absolute;
  bottom: -2px;
  left: 20px;
  right: 20px;
  height: 1px;
  background: linear-gradient(to right, rgba(64, 158, 255, 0.1), transparent);
}
.textarea-content {
  border-radius: 4px;
  color: #303133;
  white-space: pre-wrap;
}
</style>
