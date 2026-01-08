<!-- 合同登记 -->
<template>
  <div class="app-container" v-loading="pageLoading">
    <!-- 抬头标题 -->
    <el-page-header title="" content="合同信息" @back="goBack" />

    <el-divider></el-divider>
    <el-form ref="form" :model="form" :rules="rules" :disabled="disabled" label-width="140px" class="project-form">
      <!-- 合同名称 & 贯标编号 -->
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="合同名称" prop="contractName">
            <el-input clearable v-model="form.contractName" placeholder="请输入合同名称"></el-input>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="贯标编号" prop="informationCode">
            <el-input clearable v-model="form.informationCode" placeholder="请输入贯标编号"></el-input>
          </el-form-item>
        </el-col>
      </el-row>

      <!-- 合同类型 & 合同金额 -->
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="合同类型" prop="contractTypeId">
            <el-select filterable clearable v-model="form.contractTypeId" placeholder="请选择" class="full-width">
              <el-option
                :label="item.contractTypeName"
                :value="item.contractTypeId"
                v-for="item in contractTypeList"
                :key="item.contractTypeId"
              />
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="合同金额" prop="contractAmount">
            <el-input-number
              controls-position="right"
              v-model="form.contractAmount"
              :min="1"
              :max="9999999"
              :precision="2"
              label="请输入合同金额"
            ></el-input-number>
          </el-form-item>
        </el-col>
      </el-row>
      <!-- 签订日期 -->
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="签订日期" prop="signDate">
            <el-date-picker
              v-model="form.signDate"
              type="date"
              placeholder="签订日期"
              value-format="timestamp"
              class="full-width"
            ></el-date-picker>
          </el-form-item>
        </el-col>
      </el-row>
      <!-- 合同周期 -->
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="合同周期开始日期" prop="contractStartTime">
            <el-date-picker
              v-model="form.contractStartTime"
              type="date"
              placeholder="开始日期"
              value-format="timestamp"
              class="full-width"
              :picker-options="startDateOptions"
            ></el-date-picker>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="合同周期结束日期" prop="contractEndTime">
            <el-date-picker
              v-model="form.contractEndTime"
              type="date"
              placeholder="结束日期"
              value-format="timestamp"
              class="full-width"
              :picker-options="endDateOptions"
            ></el-date-picker>
          </el-form-item>
        </el-col>
      </el-row>

      <!-- 合作租户 & 签订机构 -->
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="合作租户" prop="customerTenantId">
            <el-select
              clearable
              filterable
              v-model="form.customerTenantId"
              @change="changeCustomerTenantId"
              placeholder="请选择"
              class="full-width"
            >
              <el-option
                v-for="(item, index) in customerTenantList"
                :key="index"
                :label="item.name"
                :value="item.customerTenantId"
              />
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="签订机构" prop="signOrgIds">
            <div class="scope-selector">
              <el-link type="primary" :disabled="disabled" @click="selectScope" class="scope-link">{{
                form.signOrgIds.length ? `已选择${form.signOrgIds.length}个机构` : '选择机构'
              }}</el-link>
            </div>
          </el-form-item>
        </el-col>
      </el-row>

      <!-- 合同甲方 & 联系人电话 -->
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="合同甲方" prop="partyA">
            <el-input v-model="form.partyA" clearable placeholder="请输入联系人姓名" class="full-width"></el-input>
          </el-form-item>
        </el-col>
        <el-col :span="6">
          <el-form-item label="甲方联系人" prop="contactPersonA">
            <el-input
              v-model="form.contactPersonA"
              clearable
              placeholder="请输入联系人姓名"
              class="full-width"
            ></el-input>
          </el-form-item>
        </el-col>
        <el-col :span="6">
          <el-form-item label="甲方联系人电话" prop="phoneA">
            <el-input v-model="form.phoneA" clearable placeholder="请输入联系电话" class="full-width"></el-input>
          </el-form-item>
        </el-col>
      </el-row>
      <!-- 合同乙方 & 联系人电话 -->
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="合同乙方" prop="partyB">
            <el-input v-model="form.partyB" clearable placeholder="请输入联系人姓名" class="full-width"></el-input>
          </el-form-item>
        </el-col>
        <el-col :span="6">
          <el-form-item label="乙方联系人" prop="contactPersonB">
            <el-input
              v-model="form.contactPersonB"
              clearable
              placeholder="请输入联系人姓名"
              class="full-width"
            ></el-input>
          </el-form-item>
        </el-col>
        <el-col :span="6">
          <el-form-item label="乙方联系人电话" prop="phoneB">
            <el-input v-model="form.phoneB" clearable placeholder="请输入联系电话" class="full-width"></el-input>
          </el-form-item>
        </el-col>
      </el-row>
      <!-- 合同丙方 & 联系人电话 -->
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="合同丙方" prop="partyC">
            <el-input v-model="form.partyC" clearable placeholder="请输入联系人姓名" class="full-width"></el-input>
          </el-form-item>
        </el-col>
        <el-col :span="6">
          <el-form-item label="丙方联系人" prop="contactPersonC">
            <el-input
              v-model="form.contactPersonC"
              clearable
              placeholder="请输入联系人姓名"
              class="full-width"
            ></el-input>
          </el-form-item>
        </el-col>
        <el-col :span="6">
          <el-form-item label="丙方联系人电话" prop="phoneC">
            <el-input v-model="form.phoneC" clearable placeholder="请输入联系电话" class="full-width"></el-input>
          </el-form-item>
        </el-col>
      </el-row>

      <!-- 所属部门 & 份数 -->
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="所属部门" prop="departmentId">
            <el-cascader
              filterable
              clearable
              placeholder="请选择所属部门"
              style="width: 100%"
              v-model="form.departmentId"
              :options="departmentTree"
              :props="{
                emitPath: false,
                value: 'id',
                label: 'name',
                children: 'children',
                checkStrictly: true
              }"
            ></el-cascader>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="份数" prop="copies">
            <el-input-number
              controls-position="right"
              v-model="form.copies"
              :min="0"
              :max="9999999"
              :precision="0"
              label="请输入份数"
            ></el-input-number>
          </el-form-item>
        </el-col>
      </el-row>

      <!-- 合同简介 -->
      <el-form-item label="合同简介">
        <el-input
          type="textarea"
          :rows="3"
          v-model="form.contractDesc"
          placeholder="请输入合同简介"
          class="full-width"
        ></el-input>
      </el-form-item>
      <!-- 附件上传 -->
      <el-form-item label="附件上传" prop="attachmentFiles">
        <file-upload
          :limit="9"
          accept=".rar,.zip,.doc,.docx,.pdf,.jpg,.png"
          btnName="上传文件"
          :file-list.sync="form.attachmentFiles"
          type="default"
          icon="el-icon-upload2"
        />
      </el-form-item>
    </el-form>
    <!-- 按钮 -->
    <div class="form-buttons">
      <el-button @click="goBack" class="cancel-btn">取消</el-button>
      <el-button type="primary" v-if="disabled" v-hasPermission="'edit'" @click="disabled = false" class="confirm-btn"
        >编辑</el-button
      >
      <el-button type="primary" v-else @click="submitForm" class="confirm-btn">确定</el-button>
    </div>
    <ServiceScopeSelector ref="serviceScopeSelector" :customerTenantId.sync="form.signOrgIds" />
  </div>
</template>

<script>
import ApiInspection from '@/apis/inspection'

import ServiceScopeSelector from '@/views/businessCenter/projectCodeRegister/components/ServiceScopeSelector.vue'
import FileUpload from '@/views/inspectionOrder/inspectionProjects/component/fileUpload.vue'
import {
  departmentTree,
  contractCreate,
  contractTypeList,
  contractModify,
  contractDetail
} from '@/apis/settlementCenter'

export default {
  name: 'contractRegister',
  components: { FileUpload, ServiceScopeSelector },
  data() {
    return {
      form: {
        contractName: '',
        informationCode: '',
        contractTypeId: '',
        contractAmount: 1,
        signDate: '',
        contractStartTime: '',
        contractEndTime: '',
        signOrgIds: [],
        customerTenantId: '',
        departmentId: '',
        attachmentFiles: [],
        contractDesc: '',
        partyA: '',
        partyB: '',
        partyC: '',
        phoneA: '',
        phoneB: '',
        phoneC: '',
        contactPersonA: '',
        contactPersonB: '',
        contactPersonC: '',
        copies: 1
      },
      rules: {
        contractName: [{ required: true, message: '请输入合同名称', trigger: 'blur' }],
        // informationCode: [{ required: true, message: '请输入贯标编号', trigger: 'blur' }],
        contractTypeId: [{ required: true, message: '请选择合同类型', trigger: 'change' }],
        contractAmount: [{ required: true, message: '请选择合同金额', trigger: 'change' }],
        contractStartTime: [{ required: true, message: '请选择合同周期开始日期', trigger: 'change' }],
        contractEndTime: [{ required: true, message: '请选择合同周期结束日期', trigger: 'change' }],
        // signOrgIds: [{ required: true, message: '请选择签订机构', trigger: 'change' }],
        // customerTenantId: [{ required: true, message: '请选择客户商', trigger: 'change' }],
        departmentId: [{ required: true, message: '请选择部门', trigger: 'blur' }],
        copies: [{ required: true, message: '请输入份数', trigger: 'blur' }]
        // attachmentFiles: [{ required: true, message: '请上传附件', trigger: 'change' }]
      },
      departmentTree: [],
      contractTypeList: [], // 合同列表
      startDateOptions: {
        disabledDate: (time) => {
          if (this.form.contractEndTime) {
            // 不能选择比结束日期晚的
            return time.getTime() > new Date(this.form.contractEndTime).getTime()
          }
          return false
        }
      },
      endDateOptions: {
        disabledDate: (time) => {
          if (this.form.contractStartTime) {
            // 不能选择比开始日期早的
            return time.getTime() < new Date(this.form.contractStartTime).getTime()
          }
          return false
        }
      },
      customerTenantList: [], // 客户列表,
      providerTree: [], // 服务商树,
      pageLoading: false,
      disabled: false
    }
  },
  created() {
    this.getDepartmentTree()

    this.getContractTypeList()
    this.getCustomerServiceProviderList()
  },
  mounted() {
    this.contractId ? (this.disabled = true) : (this.disabled = false)
    this.getContractDetail()
  },
  computed: {
    // 合同id
    contractId() {
      return this.$route.query.contractId || ''
    }
  },

  methods: {
    goBack() {
      this.resetForm()
      this.$router.go(-1)
    },
    // 改变合作租户
    changeCustomerTenantId() {
      this.form.signOrgIds = [] // 清空签订机构
    },
    // 客户商树
    async getCustomerServiceProviderList() {
      try {
        const { result } = await ApiInspection.getCustomerServiceProviderList({})
        this.customerTenantList = result
      } catch (error) {
        this.$message.error(error.errMsg)
      }
    },
    // 获取合同列表
    async getContractTypeList() {
      try {
        const data = await contractTypeList()
        this.contractTypeList = data || []
      } catch (error) {
        error.errMsg && this.$message.error(error.errMsg)
      }
    },

    // 获取部门树
    async getDepartmentTree() {
      try {
        const data = await departmentTree()
        this.departmentTree = data || []
      } catch (error) {
        error.errMsg && this.$message.error(error.errMsg)
      }
    },
    submitForm() {
      this.$refs.form.validate(async (valid) => {
        if (valid) {
          // 这里可以调用接口提交数据
          try {
            this.pageLoading = true
            this.contractId ? await contractModify({ ...this.form }) : await contractCreate({ ...this.form })
            this.$message.success(`${this.contractId ? '修改' : '新增'}成功！`)
            this.$perHistory.push({ key: this.$pathKeys.BusinessCenterContractList })
          } catch (error) {
            error.errMsg && this.$message.error(error.errMsg)
          } finally {
            this.pageLoading = false
          }
        }
      })
    },
    resetForm() {
      this.$refs.form.resetFields()
    },
    selectScope() {
      if (!this.form.customerTenantId) return this.$message.error('请选择合作租户')
      this.$refs.serviceScopeSelector.init(this.form.customerTenantId, this.form.signOrgIds)
    },
    async getContractDetail() {
      if (!this.contractId) return
      try {
        this.pageLoading = true
        const data = await contractDetail({ contractId: this.contractId })
        data.attachmentFiles = data.attachmentFiles.map((item) => {
          return {
            ...item,
            name: item.fileName
          }
        })
        this.form = JSON.parse(JSON.stringify(data))
      } catch (error) {
        error.errMsg && this.$message.error(error.errMsg)
      } finally {
        this.pageLoading = false
      }
    }
  }
}
</script>

<style scoped>
.app-container {
  box-sizing: border-box;
  padding: 20px;
  background-color: #fff;
  border-radius: 20px;
  height: auto !important;
}

.create-page {
  background: #fff;
  padding: 30px 35px;
  border-radius: 12px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
  border: 1px solid #e8eaec;
  width: 100%;
}

.project-form {
  margin-top: 20px;
  /* width: 80%; */
  max-width: 1400px;
}

/* 表单整体行距 */
.el-form-item {
  margin-bottom: 24px;
}

/* 必填字段标识 */
.el-form-item.is-required .el-form-item__label::before {
  content: '*';
  color: #f56c6c;
  margin-right: 4px;
}

/* 输入框、下拉、日期统一高度和样式 */
.full-width {
  width: 100%;
}

.el-input,
.el-select,
.el-date-picker {
  width: 100%;
}

.el-input__inner,
.el-select .el-input__inner,
.el-date-editor .el-input__inner {
  height: 40px;
  line-height: 40px;
  border-radius: 6px;
  border: 1px solid #dcdfe6;
  transition: all 0.3s ease;
}

.el-input__inner:focus,
.el-select .el-input__inner:focus,
.el-date-editor .el-input__inner:focus {
  border-color: #409eff;
  box-shadow: 0 0 0 2px rgba(64, 158, 255, 0.2);
}

/* 搜索按钮样式 */
.search-btn {
  background-color: #f5f7fa;
  border-color: #dcdfe6;
  color: #606266;
  border-radius: 0 6px 6px 0;
}

.search-btn:hover {
  background-color: #e4e7ed;
  border-color: #c0c4cc;
}

/* 签订机构选择器 */
.scope-selector {
  position: relative;
  display: flex;
  align-items: center;
}

.scope-link {
  font-weight: 500;
  color: #409eff;
  cursor: pointer;
  transition: color 0.3s ease;
}

.scope-line {
  flex: 1;
  height: 2px;
  background: linear-gradient(90deg, #f56c6c, transparent);
  margin-left: 10px;
  border-radius: 1px;
}

/* 文本域样式 */
.el-textarea .el-textarea__inner {
  border-radius: 6px;
  border: 1px solid #dcdfe6;
  transition: all 0.3s ease;
  resize: vertical;
}

.el-textarea .el-textarea__inner:focus {
  border-color: #409eff;
  box-shadow: 0 0 0 2px rgba(64, 158, 255, 0.2);
}

/* 按钮区域 */
.form-buttons {
  text-align: center;
  margin-top: 40px;
  padding-top: 30px;
  border-top: 1px solid #ebeef5;
}

.cancel-btn {
  background-color: #f5f7fa;
  border-color: #dcdfe6;
  color: #606266;
  padding: 12px 30px;
  font-size: 14px;
  border-radius: 6px;
  margin-right: 15px;
  transition: all 0.3s ease;
}

.cancel-btn:hover {
  background-color: #e4e7ed;
  border-color: #c0c4cc;
  color: #303133;
}

.confirm-btn {
  background: linear-gradient(135deg, #409eff, #66b1ff);
  border: none;
  padding: 12px 30px;
  font-size: 14px;
  border-radius: 6px;
  transition: all 0.3s ease;
}

.confirm-btn:hover {
  background: linear-gradient(135deg, #66b1ff, #409eff);
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(64, 158, 255, 0.3);
}

/* 日期选择器样式 */
.el-date-editor {
  width: 100%;
}

.el-date-editor .el-range-separator {
  color: #909399;
}
</style>
