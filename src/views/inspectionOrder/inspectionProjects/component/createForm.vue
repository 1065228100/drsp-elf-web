<template>
  <div class="monitor-process-create-component">
    <div class="form-container">
      <el-form label-width="160px" ref="monitorCreateRef" :model="params" :rules="formRules">
        <div class="create-order-content order-content">
          <FormInput prop="name" title="项目名称" placeholder="请输入巡检项目名称" v-model="params.name" maxlength="30" />
          <FormSelect prop="customerTenantId" title="客户商" placeholder="请选择所属客户商" v-model="params.customerTenantId"
            :options="providerList" @change="customerChange" />
          <!-- <FormSelect prop="customerId" title="合同方" v-model="params.customerId" :options="customerList" /> -->
          <el-form-item prop="customerId" label="合同方：">
            <el-cascader placeholder="请选择合同方" v-model="params.customerId" :options="customerList"
              :props="{ checkStrictly: true }" clearable>
            </el-cascader>
          </el-form-item>
          <FormSelect prop="frequency" title="巡检类型" v-model="params.frequency" :options="monitorTypeList"
            @change="timeToRange" />
          <FormDateRangePiceker prop="time" title="项目服务起止日期" v-model="params.time" />
          <el-form-item label="服务合同\协议等附件：">
            <FileUpload :file-list.sync="params.attachmentFiles" :limit="6" @uploadHandle="uploadHandle"/>
          </el-form-item>
          <FormInput type="textarea" :rows="4" title="备注" v-model="params.memo" maxlength="120" />
        </div>
      </el-form>
    </div>
  </div>
</template>
<script>
import ApiInspection from '@/apis/inspection'
import { FormSelect, FormInput, FormDateRangePiceker } from "@/components/form"
import { monitorTypeList, monitorCreateRules, timeToRange } from "../formdes"
import FileUpload from '@/views/inspectionOrder/inspectionProjects/component/fileUpload.vue'

export default {
  props: {
    modelList: {
      type: Array,
      default: () => []
    }
  },
  components: {
    FormSelect,
    FormInput,
    FormDateRangePiceker,
    FileUpload
  },
  data() {
    return {
      visible: false,
      monitorTypeList,
      params: {
        name: '',
        customerTenantId: '',
        customerId: '',
        frequency: '',
        time: [],
        attachmentFiles: [],
        memo: '',
      },
      formRules: monitorCreateRules,
      providerList: [],//客户商列表
      customerList: [],//合同方列表
      isCreate: false//当前是否为创建
    }
  },
  created() {
    this.getCustomerServiceProviderList()
  },
  methods: {
    //合并参数，给使用该组件的编辑弹窗使用
    initParams(info) {
      this.params = {
        ...this.params,
        ...info
      }
      this.isCreate = true
      this.getTreeWithCustomerTenant()
      this.params.time = [info.beginTimeDesc, info.endTimeDesc]

      // if (info.frequency == 5) {
      //   this.params.time = [info.beginTimeDesc, info.endTimeDesc]
      // } else {
      //   this.timeToRange(info.frequency)
      // }
    },
    //获取客户商列表
    async getCustomerServiceProviderList() {
      const res = await ApiInspection.getCustomerServiceProviderList({})
      const providerList = res.result || []
      providerList.forEach(v => {
        v.label = v.name
        v.key = v.customerTenantId
      })
      this.providerList = providerList
    },
    //获取合同方树
    async getTreeWithCustomerTenant() {
      const res = await ApiInspection.getTreeWithCustomerTenant({
        customerTenantId: this.params.customerTenantId
      })
      const customerList = res.result || []
      function handleData(tree) {
        tree.forEach(v => {
          v.label = v.name
          v.value = v.id
          delete v.disable
          v.disabled = !v.syncStatus
          if (v.children && v.children.length) {
            handleData(v.children)
          } else {
            v.children = null
          }
        })
        return tree
      }
      this.customerList = handleData(customerList)
    },
    //客户商改变事件
    customerChange(e) {
      this.params.customerId = ''
      this.getTreeWithCustomerTenant()
    },
    //巡检周期改变事件
    timeToRange(e) {
      // if (![0, 1, 2, 3, 4].includes(e)) return this.params.time = []
      // const range = timeToRange(e)
      // this.params.time = range
    },
    //上传时，告诉父组件正在上传中
    uploadHandle(isUp){
      this.$emit('uploadHandle',isUp)
    },
    create() {
      this.$refs['monitorCreateRef'].validate(async (valid) => {
        if (!valid) {
          this.$emit('onError')
          return false
        }
        const instance = this.$loading({
          text: "信息提交中，请稍等...",
          background: "rgba(0, 0, 0, 0.2)"
        })
        const params = { ...this.params }
        if (Array.isArray(params.customerId)) {
          params.customerId = params.customerId[params.customerId.length - 1]
        }
        params.beginTime = params.time[0]
        params.endTime = params.time[1]
        delete params.time
        try {
          if (this.isCreate) {
            await ApiInspection.InspectionProjectModify(params)
            this.$message.success('编辑成功')
          } else {
            await ApiInspection.InspectionProjectCreate(params)
            this.$message.success('添加成功')
          }
          this.onCancel()
          instance && instance.close()
          this.$emit('onSuccess')
        } catch (err) {
          this.$emit('onError')
          instance && instance.close()
          err.errMsg && this.$message.error(err.errMsg)
        }
      })
    },
    onCancel() {
      this.params = {
        name: '',
        templateId: null,
        frequency: '',
        customerName: '',
        time: []
      }
      this.visible = false
    }
  }
}
</script>

<style lang="scss" scoped>
.create-page {
  padding: 0 0 60px;

  .page-title {
    height: 50px;
    line-height: 30px;
    padding: 10px 20px;
    font-size: 15px;
    font-weight: bold;
    border-bottom: 1px solid #ddd;
  }

  .form-container {
    padding: 20px;

    .content-title {
      padding-bottom: 20px;
      font-size: 16px;
      font-weight: bold;
    }
  }
}

.form-container {
  .el-form-item {
    max-width: 600px;

    .el-date-editor.el-input,
    .el-cascader {
      width: 100%;
    }

    .el-select {
      width: 100%;
    }
  }

  .el-form-item.auto-item {
    max-width: none;

    .el-select {}
  }
}
</style>

<style lang="scss">
.monitor-process-create-component {
  padding-right: 40px;

  .el-date-editor.el-input {
    width: 100%;
  }

  .el-range-editor,
  .el-select {
    width: 100%;
  }

  .center-footer {
    text-align: right;
  }
}
</style>
