<!-- 项目编号登记 -->
<template>
  <div class="app-container" v-loading="pageLoading">
    <!-- 抬头标题 -->
    <!-- <pageTitle title="项目编号登记" /> -->
    <el-page-header title="" content="项目信息" @back="goBack" />

    <el-divider></el-divider>
    <el-form ref="form" :model="form" :disabled="disabled" :rules="rules" label-width="140px" class="project-form">
      <!-- 项目名称 & 贯标编号 -->
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="项目名称" prop="projectName">
            <el-input clearable v-model="form.projectName" placeholder="请输入项目名称"></el-input>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="贯标编号" prop="informationCode">
            <el-input clearable v-model="form.informationCode" placeholder="请输入贯标编号"></el-input>
          </el-form-item>
        </el-col>
      </el-row>

      <!-- 项目类型 & 项目阶段 -->
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="项目类型" prop="projectTypeId">
            <el-select filterable clearable v-model="form.projectTypeId" placeholder="请选择" class="full-width">
              <el-option :label="item.enumName" :value="item.id" v-for="item in projectTypeList" :key="item.id" />
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="项目阶段" prop="projectStageId">
            <el-select filterable clearable v-model="form.projectStageId" placeholder="请选择" class="full-width">
              <el-option :label="item.enumName" :value="item.id" v-for="item in projectStageList" :key="item.id" />
            </el-select>
          </el-form-item>
        </el-col>
      </el-row>

      <!-- 项目简介 -->
      <el-form-item label="项目简介">
        <el-input
          clearable
          type="textarea"
          :rows="3"
          v-model="form.projectDesc"
          placeholder="请输入项目简介"
          class="full-width"
        ></el-input>
      </el-form-item>

      <!-- 项目周期 -->
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="项目周期开始日期" prop="circleStartTime">
            <el-date-picker
              clearable
              v-model="form.circleStartTime"
              type="date"
              placeholder="开始日期"
              value-format="timestamp"
              class="full-width"
              :picker-options="startDateOptions"
            ></el-date-picker>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="项目周期结束日期" prop="circleEndTime">
            <el-date-picker
              clearable
              v-model="form.circleEndTime"
              type="date"
              placeholder="结束日期"
              value-format="timestamp"
              class="full-width"
              :picker-options="endDateOptions"
            ></el-date-picker>
          </el-form-item>
        </el-col>
      </el-row>

      <!-- 所属业务分类 & 关联合同 -->
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="所属业务分类" prop="businessTypeId">
            <el-select filterable clearable v-model="form.businessTypeId" placeholder="请选择" class="full-width">
              <el-option :label="item.enumName" :value="item.id" v-for="item in businessTypeList" :key="item.id" />
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="关联合同" prop="contractId">
            <el-select filterable clearable v-model="form.contractId" placeholder="请选择关联合同" class="full-width">
              <el-option
                :label="item.contractName"
                :value="item.contractId"
                v-for="item in contractList"
                :key="item.contractId"
              />
            </el-select>
          </el-form-item>
        </el-col>
      </el-row>

      <!-- 服务客户商 & 服务机构范围 -->
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="服务客户商" prop="customerTenantId">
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
          <el-form-item label="服务机构范围" prop="applyOrgId">
            <div class="scope-selector">
              <el-cascader
                @change="selectScope"
                filterable
                ref="scopeSelector"
                clearable
                placeholder="请选择服务机构范围"
                style="width: 100%"
                v-model="form.applyOrgId"
                :options="customerTenantTree"
                :props="{
                  emitPath: false,
                  value: 'id',
                  label: 'name',
                  children: 'children',
                  checkStrictly: true
                }"
              ></el-cascader>
            </div>
          </el-form-item>
        </el-col>
      </el-row>
      <!-- 管理结算模板 -->
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="管理结算模板" prop="stTemplateId">
            <el-select
              clearable
              filterable
              v-model="form.stTemplateId"
              placeholder="请选择管理结算模板"
              class="full-width"
            >
              <el-option :label="item.name" :value="item.id" v-for="item in settlementTemplateList" :key="item.id" />
            </el-select>
          </el-form-item>
        </el-col>
      </el-row>
      <!-- 服务客户商联系人 & 联系人电话 -->
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="服务客户商联系人" prop="customerPerson">
            <el-input
              clearable
              v-model="form.customerPerson"
              placeholder="请输入联系人姓名"
              class="full-width"
            ></el-input>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="联系人电话" prop="customerPhone">
            <el-input clearable v-model="form.customerPhone" placeholder="请输入联系电话" class="full-width"></el-input>
          </el-form-item>
        </el-col>
      </el-row>

      <!-- 所属部门 & 交付服务站 -->
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="所属部门" prop="departmentId">
            <el-cascader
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
          <el-form-item label="交付服务站" prop="providerIds">
            <el-cascader
              clearable
              filterable
              @change="selectOrg"
              ref="departmentSelectRef"
              style="width: 100%"
              :show-all-levels="false"
              placeholder="请选择交付服务站"
              :options="providerTree"
              :props="{
                checkStrictly: true,
                value: 'id',
                label: 'name',
                multiple: true,
                emitPath: false
              }"
              :collapse-tags="true"
              v-model="form.providerIds"
            />
          </el-form-item>
        </el-col>
      </el-row>

      <!-- 业务负责人 & 电话 -->
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="业务负责人" prop="businessPerson">
            <el-input clearable v-model="form.businessPerson" placeholder="请输入业务负责人" />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="业务负责人电话" prop="businessPhone">
            <el-input clearable v-model="form.businessPhone" placeholder="请输入业务负责人电话" />
          </el-form-item>
        </el-col>
      </el-row>

      <!-- 交付负责人 & 电话 -->
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="交付负责人" prop="deliverPerson">
            <el-input clearable v-model="form.deliverPerson" placeholder="请输入交付负责人" />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="交付负责人电话" prop="deliveryPhone">
            <el-input clearable v-model="form.deliveryPhone" placeholder="请输入交付负责人电话" />
          </el-form-item>
        </el-col>
      </el-row>

      <!-- 附件上传 -->
      <el-form-item label="附件上传">
        <file-upload
          :limit="9"
          accept=".rar,.zip,.doc,.docx,.pdf,.jpg,.png"
          btnName="上传文件"
          :file-list.sync="form.attachmentFiles"
          type="default"
          icon="el-icon-upload2"
        />
      </el-form-item>

      <!-- 按钮 -->
    </el-form>
    <div class="form-buttons">
      <el-button @click="goBack" class="cancel-btn">取消</el-button>
      <el-button type="primary" v-show="disabled" v-hasPermission="'edit'" @click="disabled = false" class="confirm-btn"
        >编辑</el-button
      >
      <el-button type="primary" v-show="!disabled" @click="submitForm" class="confirm-btn">确定</el-button>
    </div>
  </div>
</template>

<script>
import ApiInspection from '@/apis/inspection'
import FileUpload from '@/views/inspectionOrder/inspectionProjects/component/fileUpload.vue'
import {
  departmentTree,
  contractList,
  getSettlementTemplateList,
  projectDetail,
  projectModify,
  projectCreate
} from '@/apis/settlementCenter'
import ApiServiceProvider from '@/apis/serviceProvider'
import ApiProvider from '@/apis/provider'

export default {
  name: 'projectCodeRegister',
  components: { FileUpload },
  data() {
    return {
      pageLoading: false,
      form: {
        projectName: '',
        informationCode: '',
        projectTypeId: '',
        projectStageId: '',
        projectDesc: '',
        circleStartTime: '',
        circleEndTime: '',
        contractId: '',
        applyOrgId: '',
        stTemplateId: '',
        businessTypeId: '',
        customerTenantId: '',
        customerPerson: '',
        customerPhone: '',
        departmentId: '',
        providerIds: [],
        businessPerson: '',
        businessPhone: '',
        deliverPerson: '',
        deliveryPhone: '',
        attachmentFiles: []
      },
      rules: {
        projectName: [{ required: true, message: '请输入项目名称', trigger: 'blur' }],
        // informationCode: [{ required: true, message: '请输入贯标编号', trigger: 'blur' }],
        projectTypeId: [{ required: true, message: '请选择项目类型', trigger: 'change' }],
        projectStageId: [{ required: true, message: '请选择项目阶段', trigger: 'change' }],
        circleStartTime: [{ required: true, message: '请选择项目周期开始日期', trigger: 'change' }],
        circleEndTime: [{ required: true, message: '请选择项目周期结束日期', trigger: 'change' }],
        contractId: [{ required: true, message: '请输入合同ID', trigger: 'blur' }],
        applyOrgId: [{ required: true, message: '请选择服务机构范围', trigger: 'change' }],
        stTemplateId: [{ required: true, message: '请选择结算模板', trigger: 'change' }],
        businessTypeId: [{ required: true, message: '请选择业务分类', trigger: 'change' }],
        customerTenantId: [{ required: true, message: '请选择客户商', trigger: 'change' }],
        customerPerson: [{ required: true, message: '请输入联系人', trigger: 'blur' }],
        customerPhone: [{ required: true, message: '请输入联系电话', trigger: 'blur' }],
        departmentId: [{ required: true, message: '请选择部门', trigger: 'blur' }],
        providerIds: [{ required: true, message: '请选择服务站', trigger: 'change' }],
        businessPerson: [{ required: true, message: '请输入业务负责人', trigger: 'blur' }],
        businessPhone: [{ required: true, message: '请输入业务负责人电话', trigger: 'blur' }],
        deliverPerson: [{ required: true, message: '请输入交付负责人', trigger: 'blur' }],
        deliveryPhone: [{ required: true, message: '请输入交付负责人电话', trigger: 'blur' }]
      },
      departmentTree: [],
      businessTypeList: [], // 业务类型
      projectTypeList: [], // 项目类型
      projectStageList: [], // 项目阶段
      contractList: [], // 合同列表
      settlementTemplateList: [], // 结算模板列表
      startDateOptions: {
        disabledDate: (time) => {
          if (this.form.circleEndTime) {
            // 不能选择比结束日期晚的
            return time.getTime() > new Date(this.form.circleEndTime).getTime()
          }
          return false
        }
      },
      endDateOptions: {
        disabledDate: (time) => {
          if (this.form.circleStartTime) {
            // 不能选择比开始日期早的
            return time.getTime() < new Date(this.form.circleStartTime).getTime()
          }
          return false
        }
      },
      customerTenantList: [], // 客户列表,
      providerTree: [], // 服务商树,
      disabled: false,
      customerTenantTree: [] // 客户列表
    }
  },
  created() {
    this.getDepartmentTree()
    this.getDictionaryValueList()
    this.getContractList()
    this.getCustomerServiceProviderList()
    this.getProviderTree()
  },
  watch: {
    'form.customerTenantId'(val) {
      if (val) {
        this.getSettlementTemplateList()
        this.getTreeWithCustomerTenant()
      }
    }
  },
  mounted() {
    this.projectId ? (this.disabled = true) : (this.disabled = false)
    this.getProjectDetail()
  },
  computed: {
    projectId() {
      this.$route.query.projectId ? (this.disabled = true) : (this.disabled = false)
      return this.$route.query.projectId || ''
    }
  },
  methods: {
    // 改变交付服务站
    selectOrg() {
      const node = this.$refs.departmentSelectRef.getCheckedNodes()
      if (Array.isArray(node) && node.length > 0) {
        this.form.deliverPerson = node.at(0).data.adminName || '' // 交付负责人
        this.form.deliveryPhone = node.at(0).data.adminContactTel || '' //  交付负责人电话
      } else {
        this.form.deliverPerson = '' // 交付负责人
        this.form.deliveryPhone = '' //  交付负责人电话
      }
    },
    // 改变服务机构范围
    selectScope() {
      const node = this.$refs.scopeSelector.getCheckedNodes()

      if (Array.isArray(node) && node.length > 0) {
        this.form.customerPerson = node.at(0).data.contact || '' // 服务机构联系人
        this.form.customerPhone = node.at(0).data.contactTel || '' // 服务机构联系人电话
      } else {
        this.form.customerPerson = '' // 服务机构联系人
        this.form.customerPhone = '' // 服务机构联系人电话
      }
    },
    async getTreeWithCustomerTenant() {
      try {
        const res = await ApiInspection.getTreeWithCustomerTenant({ customerTenantId: this.form.customerTenantId })
        this.customerTenantTree = res.result || []
      } catch (error) {
        error.errMsg && this.$message.error(error.errMsg)
      }
    },
    async getProviderTree() {
      try {
        const res = await ApiProvider.providerTree()
        this.providerTree = res.result || []
      } catch (error) {
        error.errMsg && this.$message.error(error.errMsg)
      }
    },
    goBack() {
      this.resetForm()
      this.$router.go(-1)
    },
    // 改变服务客户商
    changeCustomerTenantId() {
      this.form.stTemplateId = '' // 清空管理结算模板
      this.form.applyOrgId = '' // 清空服务机构范围
      this.form.customerPerson = '' // 服务机构联系人
      this.form.customerPhone = '' // 服务机构联系人电话
    },
    // 服务商
    async getCustomerServiceProviderList() {
      try {
        const { result } = await ApiInspection.getCustomerServiceProviderList({})
        this.customerTenantList = result
        // console.log('客户商', result)
      } catch (error) {
        this.$message.error(error.errMsg)
      }
    },
    // 获取合同列表
    async getContractList() {
      try {
        const data = await contractList()
        this.contractList = data || []
        console.log('获取合同列表', this.contractList)
      } catch (error) {
        error.errMsg && this.$message.error(error.errMsg)
      }
    },
    // 结算模板
    async getSettlementTemplateList() {
      try {
        const data = await getSettlementTemplateList()
        this.settlementTemplateList = data || []
        console.log('结算模板', this.settlementTemplateList)
      } catch (error) {
        error.errMsg && this.$message.error(error.errMsg)
      }
    },
    // 获取字典list
    async getDictionaryValueList() {
      try {
        const [businessTypeList, projectTypeList, projectStageList] = await Promise.all([
          ApiServiceProvider.getDictionaryValueList({ dictionaryCode: 'business_type' }),
          ApiServiceProvider.getDictionaryValueList({ dictionaryCode: 'project_type' }),
          ApiServiceProvider.getDictionaryValueList({ dictionaryCode: 'project_stage' })
        ])
        this.businessTypeList = businessTypeList || []
        this.projectTypeList = projectTypeList || []
        this.projectStageList = projectStageList || []
      } catch (error) {}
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
        console.log('提交数据', this.form)
        if (valid) {
          try {
            this.pageLoading = true
            this.projectId ? await projectModify({ ...this.form }) : await projectCreate({ ...this.form })
            this.$message.success(`${this.projectId ? '修改' : '新增'}成功！`)
            this.$perHistory.push({ key: this.$pathKeys.ProjectCodeList })
          } catch (error) {
            error.errMsg && this.$message.error(error.errMsg)
          } finally {
            this.pageLoading = false
          }
          // 这里可以调用接口提交数据
        }
      })
    },
    resetForm() {
      this.$refs.form.resetFields()
    },

    async getProjectDetail() {
      if (!this.projectId) return
      try {
        this.pageLoading = true
        const data = await projectDetail({ projectId: this.projectId })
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
  width: 80%;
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

/* 服务机构范围选择器 */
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

/* 响应式设计 */
@media (max-width: 1400px) {
  .main-page {
    max-width: 100%;
    padding: 0 20px;
  }
}

@media (max-width: 768px) {
  .app-container {
    padding: 15px;
  }

  .create-page {
    padding: 20px 15px;
  }

  .el-form-item {
    margin-bottom: 20px;
  }

  .form-buttons {
    margin-top: 30px;
    padding-top: 20px;
  }

  .cancel-btn,
  .confirm-btn {
    width: 100%;
    margin: 10px 0;
  }
}
</style>
