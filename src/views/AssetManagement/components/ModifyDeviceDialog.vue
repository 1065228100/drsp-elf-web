<!-- 修改设备弹窗 -->
<template>
  <el-dialog
    title="修改设备"
    :visible.sync="dialogVisible"
    width="780px"
    :before-close="handleClose"
    :close-on-click-modal="false"
    custom-class="contentSettingDialog content modifyDeviceDialog"
    append-to-body
  >
    <div class="form-container">
      <el-form
        ref="form"
        :model="formData"
        :rules="rules"
        :label-width="formLabelWidth"
        size="small"
        @submit.native.prevent
        v-loading="isLoading"
      >
        <!-- 设备信息 -->
        <div class="section-title">设备信息</div>
        <el-form-item label="固定资产编号：" prop="fixedAssetNum">
          <el-input
            v-model="formData.fixedAssetNum"
            placeholder="请输入固定资产编号"
            :disabled="!isEditable('fixedAssetNum')"
          ></el-input>
        </el-form-item>
        <el-form-item label="设备名称：" prop="deviceName">
          <el-input
            v-model="formData.deviceName"
            placeholder="请输入设备名称"
            :disabled="!isEditable('deviceName')"
          ></el-input>
        </el-form-item>
        <el-form-item label="型号规格：" prop="specification">
          <el-input
            v-model="formData.specification"
            placeholder="请输入型号规格"
            :disabled="!isEditable('specification')"
          ></el-input>
        </el-form-item>
        <el-form-item label="设备编号：" prop="deviceSn">
          <el-input
            v-model.trim="formData.deviceSn"
            placeholder="请输入设备编号"
            :disabled="!isEditable('deviceSn')"
          ></el-input>
        </el-form-item>
        <el-form-item label="制造厂商：" prop="manufacturerId">
          <el-select class="full-width" v-model="formData.manufacturerId" placeholder="请选择制造厂商">
            <el-option
              v-for="item in manufacturerList"
              :key="item.manufacturerId"
              :label="item.manufacturerName"
              :value="item.manufacturerId"
            ></el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="产品名称：" prop="productId">
          <el-select class="full-width" v-model="formData.productId" placeholder="请选择产品名称">
            <el-option
              v-for="item in productList"
              :key="item.productId"
              :label="item.productName"
              :value="item.productId"
            ></el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="保质期(年)：" prop="shelfLifeYear">
          <el-input-number
            v-model="formData.shelfLifeYear"
            :min="0"
            :max="100"
            :step="1"
            :step-strictly="true"
            placeholder="请输入保质期"
            :disabled="!isEditable('shelfLifeYear')"
          ></el-input-number>
        </el-form-item>
        <el-form-item label="使用年限(年)：" prop="scrapLifeYear">
          <el-input-number
            :step="1"
            :step-strictly="true"
            v-model="formData.scrapLifeYear"
            :min="0"
            :max="100"
            placeholder="请输入使用年限"
            :disabled="!isEditable('scrapLifeYear')"
          ></el-input-number>
        </el-form-item>

        <!-- 安装信息 -->
        <div class="section-title">安装信息</div>
        <el-form-item label="安装区域：" prop="deviceInstallation.installationArea">
          <el-input
            v-model="formData.deviceInstallation.installationArea"
            placeholder="请输入安装区域"
            :disabled="!isEditable('installationArea')"
          ></el-input>
        </el-form-item>
        <el-form-item label="安装位置：" prop="deviceInstallation.installationLocation">
          <el-input
            v-model="formData.deviceInstallation.installationLocation"
            placeholder="请输入安装位置"
            :disabled="!isEditable('installationLocation')"
          ></el-input>
        </el-form-item>
        <el-form-item label="安装时间：" prop="deviceInstallation.installationTime">
          <el-date-picker
            value-format="timestamp"
            v-model="formData.deviceInstallation.installationTime"
            type="datetime"
            placeholder="请选择安装时间"
            :disabled="!isEditable('installationTime')"
          ></el-date-picker>
        </el-form-item>
        <el-form-item label="安装工程商：" prop="deviceInstallation.installationEngineer">
          <el-input
            v-model="formData.deviceInstallation.installationEngineer"
            placeholder="请输入安装工程商"
            :disabled="!isEditable('installationEngineer')"
          ></el-input>
        </el-form-item>
        <el-form-item label="安装人员：" prop="deviceInstallation.installer">
          <el-input
            v-model="formData.deviceInstallation.installer"
            placeholder="请输入安装人员"
            :disabled="!isEditable('installer')"
          ></el-input>
        </el-form-item>
        <el-form-item label="验收人员：" prop="deviceInstallation.acceptancePersonnel">
          <el-input
            v-model="formData.deviceInstallation.acceptancePersonnel"
            placeholder="请输入验收人员"
            :disabled="!isEditable('acceptancePersonnel')"
          ></el-input>
        </el-form-item>

        <!-- 联网信息 -->
        <div class="section-title">联网信息</div>
        <el-form-item label="IP：" prop="deviceInstallation.ip">
          <el-input
            v-model="formData.deviceInstallation.ip"
            placeholder="请输入IP地址"
            :disabled="!isEditable('ip')"
          ></el-input>
        </el-form-item>
        <el-form-item label="MAC：" prop="deviceInstallation.mac">
          <el-input
            v-model="formData.deviceInstallation.mac"
            placeholder="请输入MAC地址"
            :disabled="!isEditable('mac')"
          ></el-input>
        </el-form-item>
        <el-form-item label="通道：" prop="deviceInstallation.channel">
          <el-input
            v-model="formData.deviceInstallation.channel"
            placeholder="请输入通道"
            :disabled="!isEditable('channel')"
          ></el-input>
        </el-form-item>
        <el-form-item label="入网方式：" prop="deviceInstallation.networkType">
          <el-input
            v-model="formData.deviceInstallation.networkType"
            placeholder="请输入入网方式"
            :disabled="!isEditable('networkType')"
          ></el-input>
        </el-form-item>

        <!-- 所有者信息 -->
        <div class="section-title">所有者信息</div>
        <el-form-item label="所属机构：" prop="customerOrgName">
          <el-input
            v-model="formData.customerOrgName"
            placeholder="请输入所属机构"
            :disabled="!isEditable('customerOrgName')"
          ></el-input>
        </el-form-item>
        <el-form-item label="下单机构：" prop="customerOrderOrgName">
          <el-input
            v-model="formData.customerOrderOrgName"
            placeholder="请输入下单机构"
            :disabled="!isEditable('customerOrderOrgName')"
          ></el-input>
        </el-form-item>
        <el-form-item label="联系人员：" prop="customerContact">
          <el-input
            v-model="formData.customerContact"
            placeholder="请输入联系人员"
            :disabled="!isEditable('customerContact')"
          ></el-input>
        </el-form-item>
      </el-form>
    </div>
    <span slot="footer" class="dialog-footer">
      <el-button size="small" @click="handleClose">取 消</el-button>
      <el-button size="small" type="primary" @click="handleSubmit" :loading="loading">确 定</el-button>
    </span>
  </el-dialog>
</template>

<script>
import { modifyDevice, getDeviceDetail } from '@/apis/assetManagement'
import ApiDevice from '@/apis/device.js'
export default {
  name: 'ModifyDeviceDialog',
  props: {
    visible: {
      type: Boolean,
      default: false
    },
    deviceData: {
      type: Object,
      default: () => ({})
    }
  },
  data() {
    return {
      isLoading: false,
      dialogVisible: false,
      loading: false,
      formLabelWidth: '150px',
      formData: {
        deviceSn: '',
        deviceName: '',
        specification: '',
        fixedAssetNum: '',
        manufacturerId: '',
        productId: '',
        shelfLifeYear: null,
        scrapLifeYear: null,
        deviceInstallation: {
          installationArea: '',
          installationLocation: '',
          installationTime: '',
          installationEngineer: '',
          installer: '',
          acceptancePersonnel: '',
          ip: '',
          mac: '',
          channel: '',
          networkType: ''
        },
        customerOrgName: '',
        customerOrderOrgName: '',
        customerContact: ''
      },
      // 字段是否可编辑的映射
      editableFields: {
        deviceSn: true,
        deviceName: true,
        specification: true,
        fixedAssetNum: true,
        manufacturerId: true,
        productId: true,
        shelfLifeYear: true,
        scrapLifeYear: true,
        installationArea: true,
        installationLocation: true,
        installationTime: true,
        installationEngineer: true,
        installer: true,
        acceptancePersonnel: true,
        ip: true,
        mac: true,
        channel: true,
        networkType: true,
        customerOrgName: false,
        customerOrderOrgName: false,
        customerContact: true
      },
      rules: {
        deviceSn: [
          { required: true, message: '请输入设备编号', trigger: 'blur' },
          { min: 2, max: 50, message: '设备编号长度限制2~50个字符', trigger: 'blur' }
        ],
        deviceName: [
          { required: true, message: '请输入设备名称', trigger: 'blur' },
          { min: 2, max: 30, message: '设备名称长度限制2~30个字符', trigger: 'blur' }
        ],
        specification: [
          { required: true, message: '请输入型号规格', trigger: 'blur' },
          { min: 2, max: 30, message: '型号规格长度限制2~30个字符', trigger: 'blur' }
        ],
        fixedAssetNum: [{ required: true, message: '请输入固定资产编号', trigger: 'blur' }],
        manufacturerId: [{ required: true, message: '请输入制造厂商', trigger: 'blur' }],
        productId: [{ required: true, message: '请输入产品名称', trigger: 'blur' }],
        shelfLifeYear: [{ required: true, message: '请输入保质期', trigger: 'blur' }],
        scrapLifeYear: [{ required: true, message: '请输入使用年限', trigger: 'blur' }],
        // 'deviceInstallation.installationArea': [{ required: true, message: '请输入安装区域', trigger: 'blur' }],
        // 'deviceInstallation.installationLocation': [{ required: true, message: '请输入安装位置', trigger: 'blur' }],
        // 'deviceInstallation.installationTime': [{ required: true, message: '请选择安装时间', trigger: 'blur' }],
        // 'deviceInstallation.installationEngineer': [{ required: true, message: '请输入安装工程商', trigger: 'blur' }],
        // 'deviceInstallation.installer': [{ required: true, message: '请输入安装人员', trigger: 'blur' }],
        // 'deviceInstallation.acceptancePersonnel': [{ required: true, message: '请输入验收人员', trigger: 'blur' }],
        // 'deviceInstallation.ip': [{ required: true, message: '请输入IP地址', trigger: 'blur' }],
        // 'deviceInstallation.mac': [{ required: true, message: '请输入MAC地址', trigger: 'blur' }],
        // 'deviceInstallation.channel': [{ required: true, message: '请输入通道', trigger: 'blur' }],
        // 'deviceInstallation.networkType': [{ required: true, message: '请输入入网方式', trigger: 'blur' }],
        customerOrgName: [{ required: true, message: '请输入所属机构', trigger: 'blur' }],
        customerOrderOrgName: [{ required: true, message: '请输入下单机构', trigger: 'blur' }],
        customerContact: [{ required: true, message: '请输入联系人员', trigger: 'blur' }]
      },
      manufacturerList: [],
      productList: []
    }
  },
  watch: {
    visible(val) {
      this.dialogVisible = val
      if (val && this.deviceData.deviceId) {
        this.getDeviceInfo()
      }
    }
  },
  created() {
    this.getManufacturerList()
    this.getProductList()
  },
  methods: {
    async getProductList() {
      const res = await ApiDevice.productList()
      this.productList = res || []
      console.log(this.productList)
    },
    async getManufacturerList() {
      const res = await ApiDevice.manufacturerList()
      this.manufacturerList = res || []
    },
    isEditable(field) {
      return this.editableFields[field]
    },
    async getDeviceInfo() {
      try {
        this.isLoading = true
        const res = await getDeviceDetail({ deviceId: this.deviceData.deviceId })
        this.initFormData(res)
      } catch (error) {
        console.error('获取设备详情失败:', error)
        error.msg && this.$message.error(error.msg)
      } finally {
        this.isLoading = false
      }
    },
    initFormData(data = this.deviceData) {
      const installInfo = data.deviceInstallation || data.deviceInstallationInfo || {}
      this.formData = {
        ...data,
        deviceInstallation: {
          installationArea: installInfo.installationArea || '',
          installationLocation: installInfo.installationLocation || '',
          installationTime: installInfo.installationTime || '',
          installationEngineer: installInfo.installationEngineer || '',
          installer: installInfo.installer || '',
          acceptancePersonnel: installInfo.acceptancePersonnel || '',
          ip: installInfo.ip || '',
          mac: installInfo.mac || '',
          channel: installInfo.channel || '',
          networkType: installInfo.networkType || '',
          deviceId: data.deviceId || ''
        }
      }
    },
    handleClose() {
      if (this.$refs.form) {
        this.$refs.form.resetFields()
      }
      this.$emit('update:visible', false)
      this.$emit('close')
    },
    async handleSubmit() {
      if (!this.$refs.form) {
        return
      }

      try {
        await this.$refs.form.validate()
        this.loading = true
        await modifyDevice(this.formData)
        this.$message.success('修改成功')
        this.$emit('success')
        this.handleClose()
      } catch (error) {
        console.error('修改设备失败:', error)
        this.$message.error(error.message || '修改失败')
      } finally {
        this.loading = false
      }
    }
  }
}
</script>

<style lang="less" scoped>
.content {
  /deep/ .el-dialog__body {
  }

  /deep/ .el-dialog__footer {
    padding: 10px 20px 20px;
    border-top: 1px solid #e4e7ed;
  }

  .form-container {
    overflow-y: auto;

    &::-webkit-scrollbar {
      width: 6px;
    }

    &::-webkit-scrollbar-thumb {
      background-color: #909399;
      border-radius: 3px;
    }

    &::-webkit-scrollbar-track {
      background-color: #f5f7fa;
    }
  }

  .section-title {
    font-size: 16px;
    font-weight: bold;
    color: #303133;
    margin: 15px 0;
    padding-left: 10px;
    border-left: 4px solid #409eff;
    position: sticky;
    top: 0;
    background-color: #fff;
    z-index: 1;
  }

  .el-form {
    .el-form-item {
      margin-bottom: 20px;

      /deep/ .el-form-item__label {
        font-size: 14px;
        color: #354052;
        line-height: 32px;
      }

      /deep/ .el-form-item__content {
        line-height: 32px;
      }

      /deep/ .el-input__inner {
        height: 32px;
        line-height: 32px;
      }
    }
  }
}
.full-width {
  width: 100%;
}
</style>
