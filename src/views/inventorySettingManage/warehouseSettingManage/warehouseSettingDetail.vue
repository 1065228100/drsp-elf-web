<!-- 仓库配置详情 -->

<template>
  <div v-loading="pageLoading">
    <div class="app-container">
      <!-- 抬头标题 -->
      <el-page-header title="" content="仓库配置详情" @back="goBack" />

      <el-divider></el-divider>
      <div class="flex-space-between mb14">
        <div class="flex-start">
          <h3 style="mr20">仓库配置详情</h3>
        </div>
        <div>
          <el-button v-if="disabled" type="primary" @click="disabled = false">编辑 </el-button>
          <el-button v-if="!disabled" type="primary" @click="handleSave">保存 </el-button>
        </div>
      </div>
      <el-form ref="form" :model="form" :rules="rules" :disabled="disabled" label-width="140px" class="project-form">
        <!-- 仓库名称 & 所属机构 & 仓库编号-->
        <el-row :gutter="24">
          <el-col :span="8">
            <el-form-item label="仓库名称" prop="warehouseName">
              <el-input clearable v-model="form.warehouseName" placeholder="请输入仓库名称"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="所属机构" prop="orgId">
              <provider-select
                :disabled="disabled"
                :provideData="true"
                ref="providerSelect"
                style="width: 100%"
                v-model="form.orgId"
                @change="changeProvider"
              />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="仓库编号" prop="warehouseCode">
              <el-input clearable disabled v-model="form.warehouseCode" placeholder="请输入仓库编号"></el-input>
            </el-form-item>
          </el-col>
        </el-row>
        <!-- 收货人 & 收货人电话 & 收货人地址-->
        <el-row :gutter="24">
          <el-col :span="8">
            <el-form-item label="收货人" prop="contact">
              <el-input clearable v-model="form.contact" placeholder="请输入收货人"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="收货人电话" prop="contactTel">
              <el-input clearable v-model="form.contactTel" placeholder="请输入收货人电话"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="收货人地址" prop="contactAddress">
              <el-input clearable v-model="form.contactAddress" placeholder="请输入收货人地址"></el-input>
            </el-form-item>
          </el-col>
        </el-row>

        <!-- 备注 -->
        <el-form-item label="备注">
          <el-input
            type="textarea"
            :rows="3"
            v-model="form.memo"
            placeholder="请输入备注"
            class="full-width"
          ></el-input>
        </el-form-item>

        <!-- 状态-->
        <el-row :gutter="24">
          <el-col :span="8">
            <el-form-item label="状态" prop="materialRequestNo">
              <el-select filterable v-model="form.status" placeholder="请选择状态">
                <el-option v-for="item in options" :key="item.value" :label="item.label" :value="item.value">
                </el-option>
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
    </div>

    <!-- 分配发货详情 -->
    <div class="app-container mt20 mb20">
      <div class="flex-space-between mb14">
        <div class="flex-start">
          <h3 style="mr20">仓库库存货品管理</h3>
        </div>
        <div>
          <el-button @click="handleBatchSetSafetyStock">批量设置安全库存 </el-button>
        </div>
      </div>
      <el-form size="small" :inline="true" :model="listQuery" class="form-inline">
        <el-form-item>
          <el-input clearable v-model="listQuery.equipmentName" placeholder="请输入名称"></el-input>
        </el-form-item>
        <el-form-item>
          <el-input clearable v-model="listQuery.modelNumber" placeholder="请输入型号"></el-input>
        </el-form-item>
        <el-form-item prop="brand">
          <el-input clearable v-model="listQuery.brand" placeholder="请输入品牌"></el-input>
        </el-form-item>
        <el-form-item prop="groupId">
          <el-select clearable filterable v-model="listQuery.groupId" placeholder="请选择货品类型">
            <el-option
              filterable
              clearable
              v-for="item in equipmentGroupList"
              :key="item.groupId"
              :label="item.groupName"
              :value="item.groupId"
            >
            </el-option>
          </el-select>
        </el-form-item>
        <!--  canUsedQueryFlag -->
        <el-form-item>
          <el-select v-model="listQuery.canUsedQueryFlag" clearable filterable placeholder="是否查询可用器材">
            <el-option label="可用" :value="true"> </el-option>
            <el-option label="所有器材" :value="false"> </el-option>
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="onSearch">查询</el-button>
          <el-button @click="onReset">重置</el-button>
        </el-form-item>
      </el-form>

      <el-table @selection-change="handleSelectionChange" :data="tableData" border>
        <el-table-column type="selection" width="55" label="选择" fixed="left" />
        <el-table-column type="index" label="序号" width="60" />

        <!-- <el-table-column prop="equipmentTypeId" label="货品编号" min-width="180" /> -->
        <el-table-column prop="groupName" label="货品类型" min-width="120" show-overflow-tooltip />
        <el-table-column prop="equipmentName" label="货品名称" min-width="120" show-overflow-tooltip />
        <el-table-column prop="modelNumber" label="货品型号" min-width="120" show-overflow-tooltip />
        <el-table-column prop="brand" label="货品品牌" min-width="120" show-overflow-tooltip />
        <el-table-column prop="unit" label="单位" min-width="80" show-overflow-tooltip />
        <el-table-column prop="serialFlag" label="是否有序列号" min-width="180" show-overflow-tooltip>
          <template slot-scope="{ row }">
            {{ row.serialFlag ? '是' : '否' }}
          </template>
        </el-table-column>
        <el-table-column prop="storeQuantity" label="当前库存数量" min-width="150" />
        <el-table-column prop="safetyStockQuantity" label="安全库存" min-width="150" />
      </el-table>
      <div class="pagination-wrapper">
        <div class="total-info">共{{ total }}条数据</div>
        <el-pagination
          background
          :current-page.sync="listQuery.pageNo"
          :page-size.sync="listQuery.pageSize"
          :total="total"
          :page-sizes="[10, 20, 50, 100]"
          layout="prev, pager, next, sizes, jumper"
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
        />
      </div>
      <!-- 按钮 -->
      <!-- <div class="form-buttons">
        <el-button @click="goBack" class="confirm-btn">返回</el-button>
       
      </div> -->
    </div>
    <el-dialog
      title="设置安全库存数量"
      custom-class="contentSettingDialog"
      :visible.sync="dialogVisible"
      width="30%"
      @close="dialogVisible = false"
    >
      <el-input-number
        style="width: 100%"
        v-model="safetyStockQuantity"
        controls-position="right"
        :min="0"
        :precision="0"
      />

      <span slot="footer" class="dialog-footer">
        <el-button @click="dialogVisible = false">取 消</el-button>
        <el-button type="primary" @click="handleConfirm">确 定</el-button>
      </span>
    </el-dialog>
  </div>
</template>

<script>
import ApiSystem from '@/apis/system'

// import ApiInspection from '@/apis/inspection'

// import ServiceScopeSelector from '@/views/businessCenter/projectCodeRegister/components/ServiceScopeSelector.vue'
// import FileUpload from '@/views/inspectionOrder/inspectionProjects/component/fileUpload.vue'
import { modifyWarehouseEquipment, getEquipmentStockPage, getWarehouseStockDetail } from '@/apis/settlementCenter'
// import OrderHeader from '@/views/materialRequestManage/materialRequestForm/components/OrderHeader.vue'
// import { crowdSourcingOrderStatusMap } from '@/utils/enum'
import ProviderSelect from '@/components/providerSelect/index.vue'

export default {
  name: 'warehouseSettingDetail',
  components: {
    ProviderSelect
    // FileUpload,
    // ServiceScopeSelector,
    // OrderHeader
  },
  data() {
    return {
      listQuery: {
        pageNo: 1,
        pageSize: 10,
        canUsedQueryFlag: false
      },
      total: 0,
      dialogVisible: false,
      //   crowdSourcingOrderStatusMap,
      form: {},
      rules: {
        warehouseName: [{ required: true, message: '请输入仓库名称', trigger: 'blur' }],
        orgId: [{ required: true, message: '请选择所属机构', trigger: 'change' }]
      },

      pageLoading: false,
      disabled: true,
      status: 'FINISH',

      tableData: [],
      options: [
        {
          value: 'NORMAL',
          label: '正常'
        },
        {
          value: 'DISABLE',
          label: '停用'
        },
        {
          value: 'LOCK',
          label: '锁定'
        }
      ],
      multipleSelection: [],
      safetyStockQuantity: 0,
      equipmentGroupList: []
    }
  },
  created() {
    this.getEquipmentGroupList()
  },
  mounted() {
    // this.warehouseId ? (this.disabled = true) : (this.disabled = false)
    this.getDetail()
    this.getEquipmentList()
  },
  computed: {
    // 合同id
    warehouseId() {
      return this.$route.query.warehouseId || ''
    },
    orderNo() {
      return this.$route.query.orderNo || ''
    },
    allpyTotal() {
      return this.tableData.reduce((total, item) => {
        return total + item.applyNum || 0
      }, 0)
    }
  },

  methods: {
    async getEquipmentGroupList(isRefrsh) {
      try {
        const { result } = await ApiSystem.getEquipmentGroupList()
        console.log(result)
        this.equipmentGroupList = [...result]
      } catch (error) {
        error.errMsg && this.$message.error(error.errMsg)
      }
    },
    onSearch() {
      this.listQuery.pageNo = 1
      this.getEquipmentList()
    },
    onReset() {
      this.listQuery = {
        pageNo: 1,
        pageSize: 10,
        canUsedQueryFlag: false
      }
      this.onSearch()
    },
    async handleConfirm() {
      try {
        await modifyWarehouseEquipment({
          equipmentTypeIds: this.multipleSelection.map((item) => item.equipmentTypeId),
          safetyStockQuantity: this.safetyStockQuantity,
          warehouseId: this.warehouseId
        })
        this.dialogVisible = false
        this.$message.success('设置成功')
        this.getEquipmentList()
      } catch (error) {
        this.$message.error(error.message)
      }
    },
    async handleBatchSetSafetyStock() {
      if (this.multipleSelection.length === 0) {
        this.$message.error('请选择货品')
        return
      }
      this.dialogVisible = true
    },
    async getEquipmentList() {
      try {
        this.pageLoading = true
        const { result, total } = await getEquipmentStockPage({
          warehouseId: this.warehouseId,
          ...this.listQuery
        })
        this.total = total
        this.tableData = result || []
      } catch (error) {
        error.errMsg && this.$message.error(error.errMsg)
      } finally {
        this.pageLoading = false
      }
    },
    // 切换所属机构
    changeProvider(id, item) {
      if (Object.keys(item).length !== 0) {
        this.$set(this.form, 'sceneId', '')
        this.$set(this.form, 'visibleTenantIds', [])
        this.$set(this.form, 'contactAddress', item.address.replaceAll('$', ''))
      }
    },
    async handleSave() {
      try {
        this.pageLoading = true
        await ApiSystem.warehouseModifyAPI(this.form) //新增仓库
        this.$message.success('保存成功')
        this.disabled = true
        this.getDetail()
      } catch (error) {
        error.errMsg && this.$message.error(error.errMsg)
      } finally {
        this.pageLoading = false
      }
    },

    handleSelectionChange(val) {
      this.multipleSelection = val
      console.log(this.multipleSelection)
    },
    // 分页大小改变
    handleSizeChange(val) {
      this.listQuery.pageSize = val
      this.listQuery.pageNo = 1
      this.getEquipmentList()
    },
    // 当前页改变
    handleCurrentChange(val) {
      this.listQuery.pageNo = val
      this.getEquipmentList()
    },
    // 改变什么数量 type：绑定的字段
    onChangeNum(row, type) {
      // 判断输入的值是不是有效数字且大于0
      if (!row.applyNum || isNaN(Number(row.applyNum)) || Number(row.applyNum) <= 0) {
        this.$set(row, type, 1)
        return
      }
      // 四舍五入并确保为数字类型
      this.$set(row, type, Math.round(Number(row.applyNum)))
    },
    handleExport() {},
    goBack() {
      this.resetForm()
      this.$router.go(-1)
    },

    submitForm() {
      this.$refs.form.validate(async (valid) => {
        if (valid) {
          // 这里可以调用接口提交数据
          try {
            this.pageLoading = true
            console.log(this.tableData)
            // this.warehouseId ? await contractModify({ ...this.form }) : await contractCreate({ ...this.form })
            // this.$message.success(`${this.warehouseId ? '修改' : '新增'}成功！`)
            // this.$perHistory.push({ key: this.$pathKeys.BusinessCenterContractList })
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

    async getDetail() {
      if (!this.warehouseId) return
      try {
        this.pageLoading = true
        const data = await getWarehouseStockDetail({ warehouseId: this.warehouseId })
        // data.attachmentFiles = data.attachmentFiles.map((item) => {
        //   return {
        //     ...item,
        //     name: item.fileName
        //   }
        // })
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
  /*  max-width: 1400px;*/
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
  /* text-align: center; */
  margin-top: 40px;
  /* padding-top: 30px;
  border-top: 1px solid #ebeef5; */
}

.confirm-btn {
  /* background: linear-gradient(135deg, #409eff, #66b1ff);
  border: none;
  padding: 12px 30px;
  font-size: 14px;
  border-radius: 6px; */
  transition: all 0.3s ease;
}

.confirm-btn:hover {
  /* background: linear-gradient(135deg, #66b1ff, #409eff); */
  transform: translateY(-1px);
  /* box-shadow: 0 4px 12px rgba(64, 158, 255, 0.3); */
}

/* 日期选择器样式 */
.el-date-editor {
  width: 100%;
}

.el-date-editor .el-range-separator {
  color: #909399;
}
.el-divider--horizontal {
  margin: 10px 0;
}

/* 分页组件左右分布样式 */
.pagination-wrapper {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 20px;
}

.total-info {
  color: #606266;
  font-size: 14px;
}
</style>
