<!--
 * @Author: JPF 1065228100@qq.com
 * @Date: 2024-11-14 09:20:56
 * @LastEditors: JPF 
 * @LastEditTime: 2024-11-15 10:43:09
 * @Description: 货品列表管理-新增/编辑弹窗
-->
<template>
  <el-dialog
    custom-class="contentSettingDialog"
    :title="isEdit ? '编辑货品' : '新增货品'"
    :visible.sync="visible"
    :before-close="handleCancel"
    :close-on-click-modal="false"
    :close-on-press-escape="false"
    width="600px"
  >
    <el-form size="small" :model="form" ref="productForm" :rules="rules" :disabled="isdisable">
      <el-form-item label="货品名称：" :label-width="formLabelWidth" prop="name">
        <el-input clearable v-model="form.name" placeholder="请输入货品名称" maxlength="30" show-word-limit></el-input>
      </el-form-item>

      <el-form-item label="货品型号：" :label-width="formLabelWidth" prop="modelNumber">
        <el-input
          clearable
          v-model="form.modelNumber"
          placeholder="请输入货品型号"
          maxlength="30"
          show-word-limit
        ></el-input>
      </el-form-item>

      <el-form-item label="货品品牌：" :label-width="formLabelWidth" prop="brand">
        <el-select class="full-width" filterable clearable v-model="form.brand" placeholder="请选择货品品牌">
          <el-option
            :label="item.brandName"
            :value="item.brandName"
            v-for="item in brandList"
            :key="item.brandId"
          ></el-option>
        </el-select>
      </el-form-item>

      <el-form-item label="单位：" :label-width="formLabelWidth" prop="unit">
        <el-input clearable v-model="form.unit" placeholder="请输入单位" maxlength="4" show-word-limit></el-input>
      </el-form-item>

      <el-form-item label="所属设备类型：" :label-width="formLabelWidth" prop="groupId">
        <el-select
          :disabled="isEdit"
          class="full-width"
          clearable
          v-model="form.groupId"
          placeholder="请选择所属设备类型"
        >
          <el-option
            :label="item.groupName"
            :value="item.groupId"
            v-for="item in equipmentGroupList"
            :key="item.groupId"
          ></el-option>
        </el-select>
      </el-form-item>

      <el-form-item label="启用状态：" :label-width="formLabelWidth" prop="enableStatus">
        <el-switch v-model="form.enableStatus"></el-switch>
      </el-form-item>

      <!-- <el-form-item label="项目供货方式：" :label-width="formLabelWidth">
        <el-select
          class="full-width"
          clearable
          :disabled="isdisable"
          v-model="form.supplyMode"
          placeholder="请选择供货方式"
        >
          <el-option label="甲供" value="甲供"></el-option>
          <el-option label="乙供" value="乙供"></el-option>
        </el-select>
      </el-form-item> -->

      <!-- <el-form-item label="结算价格：" :label-width="formLabelWidth">
        <el-input-number
          :disabled="isdisable"
          class="input-number"
          v-model="form.settleUnitPrice"
          :min="0"
          :max="9999999999"
          :step="0.01"
          :precision="2"
          placeholder="请输入结算价格"
          controls-position="right"
        >
        </el-input-number>
        元
      </el-form-item> -->

      <el-form-item label="安装绩效值：" :label-width="formLabelWidth">
        <el-radio-group v-model="form.performanceType">
          <el-radio :label="0">使用类型绩效值</el-radio>
          <el-radio :label="1">使用货品绩效值</el-radio>
        </el-radio-group>
      </el-form-item>
      <el-form-item :label-width="formLabelWidth" v-if="form.performanceType == 1" label="安装绩效值：">
        <el-input-number
          class="full-width"
          v-model="form.performanceScore"
          :precision="2"
          :step="0.1"
          :min="0"
          controls-position="right"
        >
        </el-input-number>
      </el-form-item>

      <el-form-item label="序列号：" :label-width="formLabelWidth">
        <el-radio-group v-model="form.serialFlag">
          <el-radio :label="true">是</el-radio>
          <el-radio :label="false">否</el-radio>
        </el-radio-group>
      </el-form-item>
      <el-form-item label="安全库存：" :label-width="formLabelWidth">
        <el-input-number
          class="full-width"
          v-model="form.safetyStockQuantity"
          :precision="0"
          :step="1"
          :min="0"
          controls-position="right"
        />
      </el-form-item>
      <el-form-item prop="faultImgList" label="上传缩略图：" :label-width="formLabelWidth">
        <img-upload :file-list.sync="form.faultImgList" :limit="1" />
      </el-form-item>
      <el-form-item prop="projectIds" label="常用项目：" :label-width="formLabelWidth">
        <el-select filterable multiple clearable class="full-width" v-model="form.projectIds" placeholder="请选择">
          <el-option
            v-for="item in projectList"
            :key="item.projectId"
            :label="item.projectName"
            :value="item.projectId"
          >
          </el-option>
        </el-select>
      </el-form-item>
      <!-- <el-form-item label="采购供应商：" :label-width="formLabelWidth">
        <el-input
          clearable
          :disabled="isdisable"
          v-model="form.purchaseSupplier"
          placeholder="请输入采购供应商"
          maxlength="30"
          show-word-limit
        ></el-input>
      </el-form-item> -->

      <!-- <el-form-item label="采购成本：" :label-width="formLabelWidth">
        <el-input-number
          class="input-number"
          :disabled="isdisable"
          v-model="form.purchaseUnitPrice"
          :min="0"
          :max="9999999999"
          :step="0.01"
          :precision="2"
          placeholder="请输入采购成本"
          controls-position="right"
        >
        </el-input-number>
        元
      </el-form-item> -->

      <el-form-item label="备注：" :label-width="formLabelWidth">
        <el-input
          clearable
          type="textarea"
          maxlength="120"
          show-word-limit
          v-model="form.memo"
          placeholder="备注"
        ></el-input>
      </el-form-item>
    </el-form>

    <div slot="footer" class="dialog-footer" style="text-align: right">
      <template v-if="!isdisable">
        <el-button @click="handleCancel">取消</el-button>
        <el-button type="primary" @click="handleConfirm">确定</el-button>
      </template>
      <template v-else>
        <el-button type="primary" @click="isdisable = false" v-hasPermission="'edit'">编辑</el-button>
      </template>
    </div>
  </el-dialog>
</template>

<script>
import ImgUpload from '@/components/imgUpload/mutiple'
import { brandList, projectList } from '@/apis/settlementCenter'

import ApiSystem from '@/apis/system'
export default {
  name: 'ProductDialog',
  props: {
    visible: {
      type: Boolean,
      required: true
    },
    productData: {
      type: Object,
      default: () => ({})
    }
  },
  components: {
    ImgUpload
  },

  data() {
    return {
      formLabelWidth: '120px',
      equipmentGroupList: [],
      form: {
        name: '',
        modelNumber: '',
        brand: '',
        unit: '',
        enableStatus: false,
        groupId: '',
        // supplyMode: '',
        // settleUnitPrice: '',
        performanceScore: '',
        performanceType: 0,
        // purchaseSupplier: '',
        // purchaseUnitPrice: '',
        memo: '',
        projectIds: [],
        faultImgList: [],
        serialFlag: true,
        safetyStockQuantity: 1
      },
      rules: {
        name: [{ required: true, message: '请输入货品名称', trigger: 'blur' }],
        modelNumber: [{ required: true, message: '请输入货品型号', trigger: 'blur' }],
        brand: [{ required: true, message: '请输入货品品牌', trigger: 'blur' }],
        unit: [{ required: true, message: '请输入单位', trigger: 'blur' }],
        enableStatus: [{ required: true, message: '请选择启用状态', trigger: 'change' }],
        groupId: [{ required: true, message: '请选择所属设备类型', trigger: 'change' }]
      },
      isdisable: true,
      projectList: [],
      brandList: [] // 品牌列表
    }
  },
  computed: {
    isEdit() {
      return !!this.productData && Object.keys(this.productData).length > 0
    },
    groupPerformanceScore() {
      return this.equipmentGroupList.find((item) => item.groupId === this.form.groupId).performanceScore
    }
  },
  watch: {
    productData: {
      immediate: true,
      handler(newVal) {
        if (newVal) {
          this.form = { ...newVal }
        } else {
          this.resetForm()
        }
      }
    }
  },
  created() {
    this.getEquipmentGroupList()
    this.getBrandList()
    this.getProjectList()
  },
  methods: {
    async getProjectList() {
      try {
        const result = await projectList()
        this.projectList = result
      } catch (error) {
        error.errMsg && this.$message.error(error.errMsg)
      }
    },

    // 获取品牌列表
    async getBrandList() {
      try {
        const result = await brandList()
        this.brandList = result
      } catch (error) {
        error.errMsg && this.$message.error(error.errMsg)
      }
    },
    handleConfirm() {
      this.$refs.productForm.validate((valid) => {
        if (valid) {
          const performanceScore =
            this.form.performanceType == 0 ? this.groupPerformanceScore : this.form.performanceScore
          this.$emit('confirm', { ...this.form, performanceScore })
        }
      })
    },
    handleCancel() {
      this.$emit('close', false)
      this.resetForm()
    },
    resetForm() {
      this.form = {
        name: '',
        modelNumber: '',
        brand: '',
        unit: '',
        enableStatus: false,
        // supplyMode: '',
        // settleUnitPrice: '',
        performanceScore: '',
        performanceType: 0,
        // purchaseSupplier: '',
        // purchaseUnitPrice: '',
        memo: '',
        projectIds: [],
        faultImgList: [],
        serialFlag: true,
        safetyStockQuantity: 1
      }
      this.$refs.productForm && this.$refs.productForm.resetFields()
    },
    async getEquipmentGroupList() {
      try {
        const { result } = await ApiSystem.getEquipmentGroupList()
        this.equipmentGroupList = result
      } catch (error) {
        error.errMsg && this.$message.error(error.errMsg)
      }
    }
  }
}
</script>

<style scoped>
.dialog-footer {
  text-align: right;
}
.full-width {
  width: 100%;
}
.input-number {
  width: 95%;
}
</style>
