<!--
 * @Author: JPF 1065228100@qq.com
 * @Date: 2024-11-14 09:20:56
 * @LastEditors: JPF 
 * @LastEditTime: 2024-11-15 10:43:09
 * @Description: 产品列表管理-新增/编辑弹窗
-->
<template>
  <el-dialog
    custom-class="contentSettingDialog"
    :title="isEdit ? '编辑仓库基本信息' : '添加仓库基本信息'"
    :visible.sync="visible"
    :before-close="handleCancel"
    :close-on-click-modal="false"
    :close-on-press-escape="false"
    width="600px"
  >
    <el-form size="mini" :model="listQuery" ref="productForm" :rules="rules">
      <el-form-item label="仓库名称：" :label-width="formLabelWidth" prop="warehouseName">
        <el-input
          clearable
          :disabled="isdisable"
          v-model="listQuery.warehouseName"
          placeholder="请输入仓库名称"
        ></el-input>
      </el-form-item>

      <el-form-item label="仓库所属机构：" :label-width="formLabelWidth" prop="orgId">
        <provider-select
          :disabled="isdisable"
          :provideData="true"
          ref="providerSelect"
          style="width: 100%"
          v-model="listQuery.orgId"
          @change="changeProvider"
        />
      </el-form-item>

      <el-form-item label="责任角色：" :label-width="formLabelWidth" prop="roleId">
        <el-select
          class="full-width"
          clearable
          :disabled="isdisable"
          value-key="label"
          v-model="listQuery.roleId"
          placeholder="请选择责任角色"
        >
          <el-option v-for="item in roleList" :key="item.value" :label="item.label" :value="item.value"></el-option>
        </el-select>
      </el-form-item>
      <el-form-item label="设置默认：" :label-width="formLabelWidth" prop="defaultFlag">
        <el-switch :disabled="isdisable" v-model="listQuery.defaultFlag"></el-switch>
      </el-form-item>

      <el-form-item label="收货联系人：" :label-width="formLabelWidth" prop="contact">
        <el-input clearable :disabled="isdisable" v-model="listQuery.contact" placeholder="请输入收货联系人"></el-input>
      </el-form-item>

      <el-form-item label="收货联系人电话：" :label-width="formLabelWidth" prop="contactTel">
        <el-input
          clearable
          :disabled="isdisable"
          v-model.trim="listQuery.contactTel"
          placeholder="请输入收货联系人电话"
        ></el-input>
      </el-form-item>

      <el-form-item label="收货地址：" :label-width="formLabelWidth" prop="contactAddress">
        <el-input
          clearable
          :disabled="isdisable"
          v-model="listQuery.contactAddress"
          placeholder="请输入收货地址"
        ></el-input>
      </el-form-item>
      <el-form-item label="备注说明：" :label-width="formLabelWidth">
        <el-input
          clearable
          :disabled="isdisable"
          type="textarea"
          maxlength="120"
          show-word-limit
          v-model="listQuery.memo"
          placeholder="备注"
        ></el-input>
      </el-form-item>

      <el-form-item label="服务场景配置：" :label-width="formLabelWidth" prop="sceneId" v-if="isSpareParts">
        <el-select
          :disabled="isdisable"
          class="full-width"
          clearable
          v-model="listQuery.sceneId"
          placeholder="请选择服务场景"
          @change="changeServiceScene"
        >
          <el-option v-for="item in serviceSceneList" :key="item.value" :label="item.label" :value="item.value">
          </el-option>
        </el-select>
      </el-form-item>

      <el-form-item label="可见服务商：" :label-width="formLabelWidth" prop="visibleTenantIds" v-if="isSpareParts">
        <el-select
          multiple
          class="full-width"
          clearable
          :disabled="isdisable"
          value-key="key"
          v-model="listQuery.visibleTenantIds"
          placeholder="请选择可见服务商"
        >
          <el-option
            v-for="item in serviceProviderList"
            :key="item.value"
            :label="item.label"
            :value="item.value"
          ></el-option>
        </el-select>
      </el-form-item>
    </el-form>

    <div slot="footer" class="dialog-footer" style="text-align: right">
      <template v-if="!isdisable">
        <el-button @click="handleCancel">取消</el-button>
        <el-button type="primary" @click="handleConfirm">确定</el-button>
      </template>
      <template v-else>
        <el-button type="primary" @click="$emit('update:isdisable', false)" v-hasPermission="'edit'">编辑</el-button>
      </template>
    </div>
  </el-dialog>
</template>

<script>
import ApiBaseInfo from '@/apis/baseInfo'
import ProviderSelect from '@/components/providerSelect/index.vue'
import ApiFilingApply from '@/apis/filingApply'

import ApiSystem from '@/apis/system'
export default {
  name: 'ProductDialog',
  components: {
    ProviderSelect
  },
  props: {
    visible: {
      type: Boolean,
      required: true
    },
    productData: {
      type: Object,
      default: () => ({})
    },
    isdisable: {
      type: Boolean,
      default: true
    },
    chooseOrg: {
      default: {}
    },
    orgId: {
      type: String,
      default: ''
    }
  },
  data() {
    return {
      formLabelWidth: '140px',
      equipmentGroupList: [],
      listQuery: {
        defaultFlag: true,
        visibleTenantIds: [],
        roleId: '',
        sceneId: '',
        orgId: this.chooseOrg.orgId || '',
        contactAddress: '',
        warehouseName: '',
        contact: '',
        contactTel: '',
        memo: ''
      },
      rules: {
        warehouseName: [{ required: true, message: '请输入仓库名称', trigger: 'blur' }],
        orgId: [{ required: true, message: '请选择仓库所属机构', trigger: 'blur' }],
        roleId: [{ required: true, message: '请输选择责任角色', trigger: 'change' }],
        contactTel: [
          { required: false, message: '请输入收货联系人电话', trigger: 'blur' },
          {
            pattern: /^1[3-9]\d{9}$/, // 匹配中国大陆手机号码
            message: '请输入正确的电话号码',
            trigger: 'blur'
          }
        ],

        defaultFlag: [{ required: true, message: '请选择启用状态', trigger: 'change' }],
        sceneId: [{ required: true, message: '请输入服务场景配置', trigger: 'change' }],
        visibleTenantIds: [{ required: true, message: '请选择可见服务商', trigger: 'change', type: 'array' }]
      },
      serviceSceneList: [],
      serviceProviderList: [], //可见服务商列表
      roleList: []
    }
  },
  computed: {
    // 是否是备件服务
    isSpareParts() {
      const moduleId = localStorage.getItem('moduleId') || ''
      return moduleId == '8581085595497508864'
    },
    isEdit() {
      return !!this.productData && Object.keys(this.productData).length > 0
    }
  },
  watch: {
    productData: {
      immediate: true,
      handler(newVal) {
        if (Object.keys(newVal).length > 0) {
          this.listQuery = JSON.parse(JSON.stringify(newVal))
          newVal.visibleTenantIdList = newVal.visibleTenantIdList.map((item) => item + '')
          this.$set(this.listQuery, 'visibleTenantIds', newVal.visibleTenantIdList)
        } else {
          this.resetForm()
        }
      }
    },
    chooseOrg: {
      immediate: true,
      deep: true,
      handler(newVal) {
        if (Object.keys(newVal).length > 0) {
          this.$set(this.listQuery, 'contactAddress', newVal.address.replaceAll('$', ''))
          this.$set(this.listQuery, 'orgId', newVal.orgId)
        }
      }
    },
    'listQuery.orgId': {
      immediate: true,
      deep: true,
      handler(newVal) {
        if (newVal) this.queryServiceSceneList()
      }
    },
    'listQuery.sceneId': {
      immediate: true,
      deep: true,
      handler(newVal) {
        if (newVal) this.getExternalServiceProvider()
      }
    }
  },
  created() {
    this.getrRoleList() // 获取角色列表
  },
  methods: {
    changeServiceScene() {
      this.$set(this.listQuery, 'visibleTenantIds', [])
    },
    async getExternalServiceProvider() {
      const data = await ApiFilingApply.externalServiceProvider({
        orgId: this.listQuery.orgId || '',
        sceneId: this.listQuery.sceneId || ''
      })
      if (data && data.length) {
        this.serviceProviderList = data.map((v) => {
          return {
            value: v.providerTenantId || v.id,
            label: v.name
          }
        })
      }
    },
    // 切换所属机构
    changeProvider(id, item) {
      if (Object.keys(item).length !== 0) {
        this.$set(this.listQuery, 'sceneId', '')
        this.$set(this.listQuery, 'visibleTenantIds', [])
        this.$set(this.listQuery, 'contactAddress', item.address.replaceAll('$', ''))
      }
    },
    handleConfirm() {
      this.$refs.productForm.validate(async (valid) => {
        if (valid) {
          const params = { ...this.listQuery }
          // 备件服务
          if (!this.isSpareParts) {
            params.sceneId = '10000'
            params.visibleTenantIds = []
          }
          try {
            if (!this.isEdit) {
              await ApiSystem.warehouseCreateAPI(params) //新增仓库
              this.$message.success('新增成功')
            } else {
              await ApiSystem.warehouseModifyAPI(params) //修改仓库
              this.$message.success('修改成功')
            }
            this.$emit('update:visible', false)
            this.$emit('confirm')
          } catch (error) {
            error.errMsg && this.$message.error(error.errMsg)
          }
        }
      })
    },
    handleCancel() {
      this.$emit('update:visible', false)
      this.resetForm()
    },
    resetForm() {
      this.listQuery = {
        defaultFlag: true,
        visibleTenantIds: [],
        roleId: '',
        sceneId: '',
        orgId: this.chooseOrg.orgId || '',
        contactAddress: (this.chooseOrg.address && this.chooseOrg.address.replaceAll('$', '')) || '',
        warehouseName: '',
        contact: '',
        contactTel: '',
        memo: ''
      }
      this.$refs.productForm && this.$refs.productForm.resetFields()
    },

    // 获取服务场景list
    async queryServiceSceneList() {
      try {
        const res = await ApiBaseInfo.serviceSceneListAPI({
          orgId: this.listQuery.orgId || ''
        })
        this.serviceSceneList = res.map((item) => {
          return {
            label: item.sceneName,
            value: item.id
          }
        })
        if (this.serviceSceneList.length && this.serviceSceneList.length == 1) {
          this.listQuery.sceneId = this.serviceSceneList[0].value
        }
      } catch (error) {
        error.errMsg && this.$message.error(error.errMsg)
      }
    },
    // roleList
    async getrRoleList() {
      try {
        await ApiBaseInfo.roleList().then((res) => {
          this.roleList = res.map((item) => {
            return {
              label: item.roleName,
              value: item.roleId
            }
          })
        })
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
