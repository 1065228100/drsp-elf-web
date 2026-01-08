<!--
 * @Descripttion: 众包单同步弹窗
 * @Author: Claude
 * @Date: 2024-01-18
-->
<template>
  <el-dialog
    title="众包单选择"
    :visible.sync="visible"
    width="500px"
    custom-class="contentSettingDialog"
    :before-close="handleClose"
    class="crowdsourcing-dialog"
  >
    <el-form :model="form" ref="form" :rules="rules" label-width="140px">
      <el-form-item label="众包单号：" prop="crowdSourcingOrderNo">
        <el-input
          v-model.trim="form.crowdSourcingOrderNo"
          @blur="searchCrowdsourcingInfo"
          placeholder="请输入众包单号"
          class="input-with-search"
        >
          <el-button slot="append" icon="el-icon-search" @click="searchCrowdsourcingInfo"></el-button>
        </el-input>
      </el-form-item>
      <el-form-item label="众包单名称：" prop="crowdsourcingName">
        <el-input v-model="form.crowdsourcingName" disabled></el-input>
      </el-form-item>
      <el-form-item label="众包单所属服务站：" prop="providerName">
        <el-input v-model="form.providerName" disabled></el-input>
      </el-form-item>
      <el-form-item label="对应客户单位：" prop="customerTenantName">
        <el-input v-model="form.customerTenantName" disabled></el-input>
      </el-form-item>
      <el-form-item label="对应网点：" prop="customerName">
        <el-input v-model="form.customerName" disabled></el-input>
      </el-form-item>
    </el-form>
    <div slot="footer" class="dialog-footer">
      <el-button @click="handleClose">取消</el-button>
      <el-button type="primary" @click="handleConfirm" v-loading="loading">确定</el-button>
    </div>
  </el-dialog>
</template>

<script>
import { getCrowdSourcingOrderDetail, syncCrowdSourcingEquipment } from '@/apis/outManage'
export default {
  name: 'CrowdsourcingDialog',
  props: ['orderNo'],
  data() {
    return {
      visible: false,
      loading: false,
      form: {
        crowdSourcingOrderNo: '',
        crowdsourcingName: '',
        providerName: '',
        customerTenantName: '',
        customerName: ''
      },
      rules: {
        crowdSourcingOrderNo: [{ required: true, message: '请输入众包单号', trigger: 'blur' }]
      }
    }
  },
  methods: {
    // 打开弹窗
    open() {
      this.visible = true
    },
    // 关闭弹窗
    handleClose() {
      this.visible = false
      this.$refs.form.resetFields()
    },
    // 确认提交
    handleConfirm() {
      this.$refs.form.validate(async (valid) => {
        if (valid) {
          try {
            if (this.orderNo && this.form.providerId && this.form.crowdSourcingOrderNo) {
              await syncCrowdSourcingEquipment({
                orderNo: this.orderNo,
                crowdSourcingOrderNo: this.form.crowdSourcingOrderNo,
                providerId: this.form.providerId
              })
              this.$message.success('同步成功')
              this.$emit('confirm')
              this.handleClose()
            } else {
              this.$message.error('请先选择众包单')
            }
          } catch (error) {
            error.errMsg && this.$message.error(error.errMsg)
          }
        }
      })
    },
    // 搜索众包单信息
    async searchCrowdsourcingInfo() {
      // TODO: 调用接口获取众包单信息
      try {
        this.loading = true
        const { name, providerName, providerId, customerTenantName, customerTenantId, customerName } =
          await getCrowdSourcingOrderDetail({ orderNo: this.form.crowdSourcingOrderNo })
        const _form = {
          crowdsourcingName: name,
          providerName: providerName,
          customerTenantName: customerTenantName,
          providerId: providerId,
          customerTenantId: customerTenantId,
          customerName: customerName
        }
        this.form = { ...this.form, ..._form }
      } catch (error) {
        error.errMsg && this.$message.error(error.errMsg)
      } finally {
        this.loading = false
      }
    }
  }
}
</script>

<style lang="scss" scoped>
.crowdsourcing-dialog {
  .input-with-search {
    .el-input-group__append {
      background-color: #fff;
      border-left: none;
      padding: 0 10px;
    }
  }
}
</style>
