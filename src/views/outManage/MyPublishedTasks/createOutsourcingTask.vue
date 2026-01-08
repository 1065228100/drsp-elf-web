<!-- 新建众包 -->
<template>
  <div v-loading="loading">
    <BackToLastPage ref="backToLastPage" :title="orderNo ? '众包详情' : '新建众包'" :lastPageUrl="lastPageUrl" />
    <div class="create-outsourcing-container">
      <TaskHeader v-if="orderNo" :orderNo="orderNo" :status="status">
        <template #actions>
          <el-button type="danger" @click="handleDelete" v-hasPermission="'delete'">删除</el-button>
          <el-button type="primary" v-if="!isShowAuditPublishInfo" @click="handleEdit" v-hasPermission="'edit'"
            >编辑</el-button
          >
        </template>
      </TaskHeader>
      <div class="create-outsourcing">
        <div class="form-header">{{ orderNo ? '众包信息' : '新建众包信息' }}</div>
        <task-read-only-info v-if="isShowAuditPublishInfo" :formData="formData" />
        <el-form v-else :model="formData" :rules="rules" ref="taskForm" label-width="150px" :disabled="!isEditable">
          <div class="form-row">
            <el-form-item label="众包工单名称：" prop="name">
              <el-input v-model="formData.name" placeholder="请输入"></el-input>
            </el-form-item>

            <el-form-item label="关联工单：" prop="associationOrderNo">
              <el-input @blur="validateWorkOrder" v-model.trim="formData.associationOrderNo" placeholder="请输入工单号">
                <el-button slot="append" type="primary" @click="validateWorkOrder">查询</el-button>
              </el-input>
            </el-form-item>
          </div>

          <div class="form-row">
            <el-form-item label="客户商名称：" prop="customerTenantName">
              <el-input v-model="formData.customerTenantName" placeholder="根据关联工单显示" disabled></el-input>
            </el-form-item>

            <el-form-item label="网点名称：" prop="customerName">
              <el-input v-model="formData.customerName" placeholder="根据关联工单显示" disabled></el-input>
            </el-form-item>

            <el-form-item label="网点地址：" prop="customerAddress">
              <el-input v-model="formData.customerAddress" placeholder="根据关联工单显示" disabled></el-input>
            </el-form-item>
          </div>
          <div class="form-row">
            <el-form-item label="众包费用预算金额：" prop="crowdSourcingBudget" required>
              <el-input-number
                class="full-width"
                v-model="formData.crowdSourcingBudget"
                controls-position="right"
                :min="1"
                :max="999999"
                :precision="2"
              />
            </el-form-item>

            <el-form-item label="工程总造价预算：" prop="engineeringBudget" required>
              <el-input-number
                class="full-width"
                v-model="formData.engineeringBudget"
                controls-position="right"
                :min="1"
                :max="999999"
                :precision="2"
              />
            </el-form-item>
          </div>
          <el-form-item label="预计开完工日期：" prop="dateRange">
            <el-date-picker
              v-model="formData.dateRange"
              type="daterange"
              range-separator="~"
              start-placeholder="开始日期"
              end-placeholder="结束日期"
              value-format="yyyy-MM-dd"
              @change="handleDateRangeChange"
            >
            </el-date-picker>
          </el-form-item>

          <el-form-item label="分包内容：" prop="packageTypes">
            <el-checkbox-group v-model="formData.packageTypes">
              <el-checkbox v-for="item in packageTypes" :key="item.code" :label="item.code">{{
                item.name
              }}</el-checkbox>
              <el-input
                v-model="formData.customType"
                placeholder="如有其他分包内容请输入"
                style="width: 220px"
              ></el-input>
            </el-checkbox-group>
          </el-form-item>

          <el-form-item label="工程量要素：" prop="orderConfigList">
            <div class="quantity-items">
              <div class="grid-container">
                <div v-for="(item, index) in orderConfigTypes" :key="item.propertiesCode" class="item">
                  <span>{{ item.propertiesName }}</span>
                  <el-form-item
                    :prop="'orderConfigList.' + index + '.inputValue'"
                    :rules="[
                      {
                        required: true,
                        message:
                          item.type === 'input' ? `请输入${item.propertiesName}数量` : `请选择${item.propertiesName}`,
                        trigger: 'change'
                      }
                    ]"
                  >
                    <el-input
                      type="number"
                      v-if="item.type === 'input'"
                      v-model.trim.number="formData.orderConfigList[index].inputValue"
                      :placeholder="'请输入' + item.propertiesName"
                      :min="0"
                    />
                    <el-select
                      v-else
                      v-model="formData.orderConfigList[index].inputValue"
                      :placeholder="'请选择' + item.propertiesName"
                    >
                      <el-option
                        v-for="option in yesNoOptions"
                        :key="option.value"
                        :label="option.label"
                        :value="option.value"
                      ></el-option>
                    </el-select>
                  </el-form-item>
                </div>
              </div>
            </div>
          </el-form-item>

          <el-form-item label="施工质量要求：" prop="constructionQuality">
            <el-input
              type="textarea"
              v-model="formData.constructionQuality"
              :rows="6"
              placeholder="1. 所有敷设的网络线路自安装固定，所有工部的绝缘及安装，要求200以下布架里径不低于1.0mm，200以上布架里径不低于1.2mm，300以上布架里径不低于1.5mm，KBG/JDG管壁厚度不小于1.0mm，PVC不低于中性管材（除建设方特殊要求采用外）。"
            ></el-input>
          </el-form-item>

          <el-form-item label="施工说明：" prop="constructionDesc">
            <el-input
              type="textarea"
              v-model="formData.constructionDesc"
              :rows="4"
              placeholder="工期由双方协商确定，原则时按照现场及设计要求或者项目经理要求。工程变更说明：根据施工现场的实际情况或变化情况在±10%以上时，由甲乙双方核算确定或项目经理确认后视公司审核，公司审核核准后可对原预算进行调整。"
            ></el-input>
          </el-form-item>

          <el-form-item label="附件：" prop="attachmentUrls" required>
            <file-upload :file-list.sync="formData.attachmentUrls" :limit="8" type="default" icon="el-icon-upload2">
            </file-upload>
          </el-form-item>

          <el-form-item label="申请备注：" prop="remark">
            <el-input
              :maxlength="120"
              type="textarea"
              v-model="formData.remark"
              :rows="4"
              placeholder="请输入备注信息"
            ></el-input>
          </el-form-item>

          <el-form-item v-if="isShowFromBtn">
            <div class="form-buttons">
              <el-button @click="resetForm">取消</el-button>
              <!-- <el-button type="primary" @click="saveForm" v-hasPermission="'save'">保存</el-button>
              <el-button type="primary" @click="submitForm" v-hasPermission="'submit'">提交申请</el-button> -->
              <el-button type="primary" @click="saveForm">保存</el-button>
              <el-button type="primary" @click="submitForm">提交申请</el-button>
            </div>
          </el-form-item>
        </el-form>
      </div>
      <!-- 众包审核发布信息 -->
      <AuditPublishInfo
        v-if="isShowAuditPublishInfo && !applyFlag"
        :status="status"
        :orderNo="orderNo"
        @publish-success="handlePublishSuccess"
        @return-success="handleReturnSuccess"
        @reject-success="handleRejectSuccess"
      />
      <!-- 合作信息 -->
      <CooperationInfo
        :applyFlag="applyFlag"
        :status="status"
        @success="fetchTaskDetail"
        :orderNo="orderNo"
        v-if="isShowCooperationInfo"
      />
    </div>
  </div>
</template>

<script>
import BackToLastPage from '@/components/backToLastPage/index'
import FileUpload from '@/components/fileUpload/indx.vue'
import CooperationInfo from './components/CooperationInfo.vue'
import TaskHeader from './components/TaskHeader.vue'
// import { receiptTypeFlowList } from '@/utils/enum'
import AuditPublishInfo from './components/AuditPublishInfo.vue'
import {
  getRepairOrderDetail,
  createCrowdSourcingOrder,
  getCrowdSourcingOrderDetail,
  removeCrowdSourcingOrder
} from '@/apis/outManage'
import { mapGetters } from 'vuex'
import dayjs from 'dayjs'
import TaskReadOnlyInfo from './components/TaskReadOnlyInfo.vue'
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

// 分包内容枚举
const PACKAGE_TYPES = [
  { code: 'PIPELINE_LAYING', name: '管线敷设' },
  { code: 'INSTALL', name: '安装调试' },
  { code: 'NET_CHANGE', name: '网点改造' },
  { code: 'BATCH_CHANGE', name: '批量改造' }
]

export default {
  name: 'createOutsourcingTask',
  components: {
    BackToLastPage,
    FileUpload,
    CooperationInfo,
    TaskHeader,
    AuditPublishInfo,
    TaskReadOnlyInfo
  },
  props: {
    applyFlag: {
      type: Boolean,
      default: false
    }
  },
  data() {
    return {
      orderConfigTypes: ORDER_CONFIG_TYPES,
      yesNoOptions: [
        { label: '是', value: '1' },
        { label: '否', value: '0' }
      ],
      packageTypes: PACKAGE_TYPES,
      formData: {
        name: '',
        associationOrderNo: '',
        customerTenantName: '',
        customerName: '',
        customerAddress: '',
        customerId: '',
        customerTenantId: '',
        crowdSourcingBudget: '',
        engineeringBudget: '',
        dateRange: [],
        startTime: '',
        endTime: '',
        packageTypes: [],
        customType: '',
        orderConfigList: ORDER_CONFIG_TYPES.map((item) => ({
          propertiesCode: item.propertiesCode,
          propertiesName: item.propertiesName,
          inputValue: item.type === 'input' ? 0 : '0'
        })),
        constructionQuality: `1、桥架敷设应横平竖直且安装稳固，桥架之间的跨接及接地，宽度200以下桥架壁厚不低于1.0mm，200以上桥架不低于1.2mm，300以上桥架壁厚不低于1.5mm；KBG/JDG管壁厚不小于1.0mm，PVC不低于中性管材（除建设方特殊要求除外）。
2、管线敷设应横平竖直且安装稳固，管线敷设应采用配套管件（直接、弯头、三通、过线盒等），管壁厚不小于1.0mm，PVC不低于中性管材。
3、出线盒应加盖板封堵，外露线缆穿套金属软管。
4、施工应符合《智能建筑工程施工规范》GB50606-2010要求以及施工现场监理及建设方的要求。`,
        constructionDesc:
          '工期进度安排：跟随现场装修进度或者项目经理要求。工程变更说明：根据施工现场的实际情况变更在±10%以上的，由经区域经理或项目经理核实后报公司审核，经公司审核通过后可按照调整后的价格结算。',
        remark: '',
        attachmentUrls: [],
        status: ''
      },
      fileList: [],
      rules: {
        name: [{ required: true, message: '请输入众包工单名称', trigger: 'blur' }],
        associationOrderNo: [{ required: true, message: '请输入关联工单号', trigger: 'blur' }],
        crowdSourcingBudget: [{ required: true, message: '请输入众包费用预算金额', trigger: 'blur' }],
        engineeringBudget: [{ required: true, message: '请输入工程总造价预算', trigger: 'blur' }],
        dateRange: [{ required: true, message: '请选择预计开完工日期', trigger: 'change' }],
        packageTypes: [{ type: 'array', required: true, message: '请至少选择一个分包内容', trigger: 'change' }],
        attachmentUrls: [{ type: 'array', required: true, message: '请上传附件', trigger: 'change' }],
        orderConfigList: [{ type: 'array', required: true, message: '请选择工程量要素', trigger: 'change' }]
      },
      isEdit: false,
      loading: false
    }
  },
  computed: {
    ...mapGetters(['orgNumId']),
    lastPageUrl() {
      return this.$route.query.back || '/myPublishedTasks'
    },
    orderNo() {
      console.log(this.$route.query.orderNo || this.formData.orderNo)
      return this.$route.query.orderNo || this.formData.orderNo || ''
    },
    isEditable() {
      // 这里可以根据实际业务逻辑来控制表单是否可编辑
      // 例如：新建状态可编辑，或者根据工单状态来判断
      return !this.orderNo || this.isEdit // 如果没有orderNo说明是新建，可以编辑
    },
    // 众包状态
    status() {
      return this.formData.status || '' //published
    },
    // 是否显示表单按钮
    isShowFromBtn() {
      return ['DRAFT', '', 'REJECTED'].includes(this.status)
    },
    // 是否显示合作信息
    isShowCooperationInfo() {
      return !['DRAFT', '', 'READY_APPROVE', 'REJECTED'].includes(this.status)
    },
    // 众包审核发布信息
    isShowAuditPublishInfo() {
      return !['DRAFT', '', 'REJECTED'].includes(this.status)
    }
  },
  created() {
    this.fetchTaskDetail()
  },
  activated() {},
  methods: {
    // 返回上一页
    goToBack() {
      this.$router.push(this.lastPageUrl)
    },
    // 编辑
    handleEdit() {
      this.isEdit = true
    },
    async validateWorkOrder() {
      // 实现工单验证逻辑
      try {
        this.loading = true
        const { address, customerId, customerName, customerTenantId, customerTenantName } = await getRepairOrderDetail({
          orderNo: this.formData.associationOrderNo
        })
        this.formData.customerAddress = address
        this.formData.customerId = customerId
        this.formData.customerName = customerName
        this.formData.customerTenantId = customerTenantId
        this.formData.customerTenantName = customerTenantName
      } catch (error) {
        error.errMsg && this.$message.error(error.errMsg)
      } finally {
        this.loading = false
      }
    },

    resetForm() {
      // this.$refs.taskForm.resetFields()
      // this.isEdit = false
      this.goToBack()
    },
    saveForm() {
      this.$refs.taskForm.validate(async (valid) => {
        if (valid) {
          try {
            this.loading = true
            const submitData = this.getSubmitData()

            const res = await createCrowdSourcingOrder(submitData)
            this.$set(this.formData, 'orderNo', res)

            this.$message.success('保存成功')
            this.goToBack()
          } catch (error) {
            error.errMsg && this.$message.error(error.errMsg)
            console.error('保存失败:', error)
          } finally {
            this.loading = false
          }
        }
      })
    },
    submitForm() {
      this.$refs.taskForm.validate(async (valid) => {
        if (valid) {
          try {
            this.loading = true
            const submitData = this.getSubmitData()
            const res = await createCrowdSourcingOrder({ ...submitData, applyFlag: true })
            this.$set(this.formData, 'orderNo', res)
            this.$message.success('提交成功')
            this.goToBack()
          } catch (error) {
            error.errMsg && this.$message.error(error.errMsg)
            console.error('提交失败:', error)
          } finally {
            this.loading = false
          }
        }
      })
    },
    // 获取提交数据
    getSubmitData() {
      // 构建分包内容数组
      const subcontractingContent = [...this.formData.packageTypes]
      if (this.formData.customType) {
        subcontractingContent.push(this.formData.customType)
      }

      return {
        associationOrderNo: this.formData.associationOrderNo,
        attachmentUrls: this.formData.attachmentUrls,
        constructionDesc: this.formData.constructionDesc,
        constructionQuality: this.formData.constructionQuality,
        crowdSourcingBudget: this.formData.crowdSourcingBudget,
        customerAddress: this.formData.customerAddress,
        customerId: this.formData.customerId,
        customerName: this.formData.customerName,
        customerTenantId: this.formData.customerTenantId,
        customerTenantName: this.formData.customerTenantName,
        endTime: this.formData.dateRange[1],
        engineeringBudget: this.formData.engineeringBudget,
        name: this.formData.name,
        orderConfigList: this.formData.orderConfigList,
        remark: this.formData.remark,
        startTime: this.formData.dateRange[0],
        subcontractingContent: subcontractingContent,
        providerId: this.orgNumId,
        orderNo: this.orderNo
      }
    },

    handleDelete() {
      this.$confirm('确认删除该众包单?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      })
        .then(async () => {
          try {
            await removeCrowdSourcingOrder({ orderNo: this.orderNo })
            this.$message.success('删除成功')
            // this.fetchTaskDetail()
            this.$router.push('/myPublishedTasks')
          } catch (error) {
            error.errMsg && this.$message.error(error.errMsg)
          }
          console.log('删除众包单')
        })
        .catch(() => {
          this.$message({
            type: 'info',
            message: '已取消删除'
          })
        })
    },
    handlePublishSuccess(publishData) {
      // 发布成功后更新状态
      // 模拟调用详情接口刷新数据
      // this.fetchTaskDetail()
      this.goToBack()
    },
    handleReturnSuccess() {
      // 退回成功后更新状态
      // this.formData.status = 'returned'
      // 模拟调用详情接口刷新数据
      // this.fetchTaskDetail()
      this.goToBack()
    },
    handleRejectSuccess() {
      // 拒绝成功后更新状态
      // this.formData.status = 'rejected'
      // 模拟调用详情接口刷新数据
      // this.fetchTaskDetail()
      this.goToBack()
    },
    // 新增处理回显的方法
    setFormDataFromAPI(apiData) {
      if (!apiData) return

      // 处理其他表单字段的回显
      // ...
      this.formData = apiData
      // 时间
      const dateRange = [dayjs(+apiData.startTime).format('YYYY-MM-DD'), dayjs(+apiData.endTime).format('YYYY-MM-DD')]
      this.$set(this.formData, 'dateRange', dateRange)
      // 处理附件的回显
      if (apiData.attachmentUrls) {
        this.formData.attachmentUrls = apiData.attachmentUrls.map((item) => ({
          name: item.fileName,
          ...item
        }))
      }
      // 处理分包内容的回显
      if (apiData.subcontractingContent && Array.isArray(apiData.subcontractingContent)) {
        // 过滤标准枚举值
        const standardTypes = apiData.subcontractingContent.filter((item) =>
          this.packageTypes.some((type) => type.code === item)
        )

        // 查找可能的自定义内容
        const nonStandardTypes = apiData.subcontractingContent.filter(
          (item) => !this.packageTypes.some((type) => type.code === item)
        )
        // 设置标准分包内容
        this.$set(this.formData, 'packageTypes', standardTypes)

        // 设置自定义分包内容（如果有）
        if (nonStandardTypes.length > 0) {
          // ￥set
          this.$set(this.formData, 'customType', nonStandardTypes[0])
        }
      }
    },
    // 模拟获取详情数据
    async fetchTaskDetail() {
      if (!this.orderNo) return

      try {
        this.loading = true
        console.log('刷新详情数据...')
        const res = await getCrowdSourcingOrderDetail({ orderNo: this.orderNo })

        this.setFormDataFromAPI(res)
      } catch (error) {
        error.errMsg && this.$message.error(error.errMsg)
      } finally {
        this.loading = false
      }
    },
    handleDateRangeChange(val) {
      if (val) {
        this.$set(this.formData, 'startTime', val[0])
        this.$set(this.formData, 'endTime', val[1])
      } else {
        this.$set(this.formData, 'startTime', '')
        this.$set(this.formData, 'endTime', '')
      }
    }
  }
}
</script>

<style scoped>
.create-outsourcing-container {
  /* background-color: #fff; */
  height: calc(100vh - 56px);
  overflow-y: auto;
  padding: 20px 0;
  box-sizing: border-box !important;
}
.create-outsourcing {
  background-color: #fff;
  /* height: v-bind('orderNo ? "calc(100vh - 176px)" : "calc(100vh - 96px)"'); */
  /* overflow-y: auto; */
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

.quantity-items {
  width: 100%;
  background-color: #f8f9fa;
  padding: 20px;
  border-radius: 4px;
}

.grid-container {
  text-align: right;
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  gap: 20px;
}

.quantity-items .item {
  display: flex;
  align-items: center;
}

.quantity-items .item span {
  min-width: 70px;
  margin-right: 10px;
  white-space: nowrap;
  color: #606266;
}

.quantity-items .item .el-input {
  flex: 1;
  flex-shrink: 0;
  min-width: 70px;
}

.form-buttons {
  display: flex;
  justify-content: center;
  gap: 20px;
  margin-top: 40px;
  padding-top: 20px;
  border-top: 1px solid #ebeef5;
}

.el-form-item.is-required .el-form-item__label:before {
  content: '*';
  color: #f56c6c;
  margin-right: 4px;
}

.custom-package {
  margin-top: 10px;
  padding-left: 25px;
}

.el-checkbox-group {
  display: flex;
  flex-wrap: wrap;
  gap: 20px;
}

.el-checkbox {
  margin-right: 0 !important;
}

:deep(.el-form-item) {
  margin-bottom: 25px;
}

.form-row {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 20px;
  margin-bottom: 22px;
  width: 100%;
}

.form-row .el-form-item {
  flex: 1;
  margin-bottom: 0;
}

/* 第一行表单项的特殊样式 */
.form-row:first-of-type {
  margin-bottom: 25px;
}

.form-row:first-of-type .el-form-item:first-child {
  flex: 1.2;
}

.form-row:first-of-type .el-form-item:last-child {
  flex: 0.8;
}

/* 优化查询按钮样式 */
:deep(.el-input-group__append) {
  background-color: transparent;
  padding: 0;
  border: none;
}

:deep(.el-input-group__append .el-button) {
  border-top-left-radius: 0;
  border-bottom-left-radius: 0;
  margin: 0;
  height: 100%;
  padding: 0 15px;
}

/* 确保表单项标签对齐 */
:deep(.el-form-item__label) {
  font-weight: normal;
  color: #606266;
  padding-right: 12px;
  box-sizing: border-box;
  line-height: 40px;
  height: 40px;
}

/* 调整输入框组件样式 */
:deep(.el-input__inner) {
  transition: all 0.3s;
  height: 40px;
  line-height: 40px;
}

:deep(.el-input__inner:hover) {
  border-color: #409eff;
}

:deep(.el-textarea__inner) {
  min-height: 120px !important;
  font-family: inherit;
}

.upload-demo {
  border: 1px dashed #d9d9d9;
  border-radius: 6px;
  padding: 20px;
  text-align: center;
  background-color: #fafafa;
}

.upload-demo:hover {
  border-color: #409eff;
}

.el-upload__tip {
  margin-top: 10px;
  color: #909399;
}

:deep(.el-input.is-disabled .el-input__inner) {
  background-color: #f5f7fa;
  border-color: #e4e7ed;
  color: #606266;
  cursor: not-allowed;
}

.task-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 15px 20px;
  background-color: #fff;
  margin: 20px;
  margin-top: 0px;
  border-radius: 8px;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
}

.task-info {
  display: flex;
  align-items: center;
  gap: 20px;
}

.task-id {
  font-size: 16px;
  font-weight: bold;
  color: #303133;
}

.process-btn {
  color: #409eff;
  cursor: pointer;
}

.task-actions {
  display: flex;
  gap: 10px;
}
.full-width {
  width: 100%;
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

.process-status {
  display: flex;
  align-items: center;
  margin-bottom: 15px;
}

.status-tag {
  display: flex;
  align-items: center;
  color: #409eff;
  font-size: 14px;
  margin-right: 20px;
}

.status-tag i {
  margin-right: 5px;
}

.status-link {
  color: #409eff;
  cursor: pointer;
  font-size: 14px;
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
}

.station-tag {
  margin-right: 0;
}
</style>
