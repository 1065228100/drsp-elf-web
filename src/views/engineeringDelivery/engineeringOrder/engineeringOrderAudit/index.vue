<template>
  <div v-loading="pageLoading">
    <backToLastPage ref="backToLastPage" :title="pageTitle" :lastPageUrl="lastPageUrl" />
    <div class="app-container main-page create-page contentSetting">
      <el-form class="repairContainer" :model="form" ref="form" :rules="formRules" label-width="120px">
        <!-- 完工信息 -->
        <template>
          <div class="repairContainer-titleBox fbc">
            <p class="repairContainer-title">完工信息</p>
          </div>
          <FormSelect
            prop="stageId"
            style="width: 480px"
            title="工程阶段"
            v-model="form.stageId"
            @change="getMatterTypeList"
            :options="stageTypeList"
          />
          <FormSelect
            prop="taskTypeId"
            style="width: 480px"
            title="工程事项"
            v-model="form.taskTypeId"
            :options="taskTypeList"
          />
          <FormInput
            prop="description"
            style="width: 620px"
            type="textarea"
            :rows="6"
            maxlength="120"
            v-model="form.description"
            title="处理说明"
          />

          <el-form-item label="完工前：" prop="beforeFileUrls">
            <img-upload :file-list.sync="form.beforeFileUrls" :accept="accept" />
          </el-form-item>
          <el-form-item label="完工后：" prop="afterFileUrls">
            <img-upload :file-list.sync="form.afterFileUrls" :accept="accept" />
          </el-form-item>
          <el-form-item label="凭证图片：" prop="voucherFileUrls">
            <img-upload :file-list.sync="form.voucherFileUrls" :accept="accept" />
          </el-form-item>
        </template>
        <!-- 器材信息 -->
        <AddEquipment
          ref="addEquipment"
          :orderDetail="orderDetail"
          :moduleConfig="orderDetail.moduleConfig"
        ></AddEquipment>
        <!-- 添加参与人员信息 -->
        <AddParticipation
          ref="addParticipation"
          :orderDetail="orderDetail"
          :orderNo="orderNo"
          :moduleConfig="orderDetail.moduleConfig"
        />
        <!-- 交通补贴 -->
        <TrafficSubsidyInfo :orderDetail="orderDetail" />

        <!-- 按钮处理 -->
        <div class="btn--container">
          <el-form :model="form" ref="form" :rules="formRules" label-width="120px">
            <el-form-item class="footer">
              <!-- 修订退回 -->
              <el-button
                v-if="!performanceRevise && showReviseBack"
                :loading="btnLoading"
                type="danger"
                size="small"
                @click="reviseBack"
                >修订退回</el-button
              >

              <el-button :loading="btnLoading" size="small" type="primary" @click="tapSubmit()">
                {{ isRevise ? '确认修订' : '通过审核' }}
              </el-button>
              <el-button
                :loading="btnLoading"
                type="default"
                size="small"
                @click="$refs.backDialog.openDialog()"
                v-hasPermission="'reject'"
              >
                退回
              </el-button>
              <el-button v-if="isRevise" :loading="btnLoading" type="default" size="small" @click="cancle">
                取消
              </el-button>
            </el-form-item>
          </el-form>
        </div>
      </el-form>
    </div>
    <!-- 退回弹窗 -->
    <BackDialog ref="backDialog" type="2" :orderDetail="orderDetail" @success="cancle"></BackDialog>
  </div>
</template>

<script>
import TrafficSubsidyInfo from '@/views/order/publicComponents/trafficSubsidyInfo.vue'

import ApiOrder from '@/apis/order'
import ApiEngineeringOrder from '@/apis/engineeringDelivery/allEngineeringOrder'
import ApiInformatization from '@/apis/informatization'
import { OrderStatus } from '@/config/enums'
import ImgUpload from '@/components/imgUpload/mutiple'
import backToLastPage from '@/components/backToLastPage/index'
import AddEquipment from '@/views/order/publicComponents/addEquipment/index.vue'
import AddParticipation from '@/views/order/publicComponents/addParticipation/index.vue'
import OrderTag from '@/views/order/components/orderTag.vue'
import BackDialog from '@/views/order/publicComponents/backDialog.vue'
import { FormSelect, FormInput } from '@/components/form'

export default {
  name: 'handleWarningDialog',
  props: {},
  computed: {},
  components: {
    FormInput,
    FormSelect,
    ImgUpload,
    backToLastPage,
    AddEquipment,
    AddParticipation,
    OrderTag,
    BackDialog,
    TrafficSubsidyInfo
  },
  data() {
    return {
      //审核窗口表单
      pageLoading: false,
      form: {
        description: '',
        beforeFileUrls: [],
        afterFileUrls: [],
        voucherFileUrls: [],
        inspectChildOrderContentList: [],
        stageId: '',
        taskTypeId: ''
      },
      formRules: {
        taskTypeId: { required: true, message: '请选择工程阶段', trigger: 'blur' },
        stageId: { required: true, message: '请选择工程事项', trigger: 'blur' },
        description: { required: true, message: '请输入处理说明', trigger: 'blur' },
        afterFileUrls: { required: true, message: '请上传工程后图片', trigger: 'blur' }
      },
      engineerList: [], //工程师列表
      accept: '.jpeg, .gif, .jpg, .png',
      btnLoading: false,
      orderDetail: {},
      moduleConfig: [], //所配置的模块化列表
      isRevise: false, //当前页面
      stageTypeList: [],
      taskTypeList: []
    }
  },
  mounted() {
    this.isRevise = this.$route.path === '/engineeringOrder/engineeringOrderRevise'
    this.getOrderDetail()
  },
  computed: {
    orderStatusConfig() {
      if (!this.orderDetail.status) return {}
      return OrderStatus[this.orderDetail.status]
    },
    pageTitle() {
      return this.isRevise ? '工单修订' : '审核工单'
    },
    orderNo() {
      return this.$route.query.orderNo
    },
    lastPageUrl() {
      const path = '/engineeringOrder/engineeringOrderDetail'
      return `${path}?orderNo=${this.orderNo}`
    },
    // 是否显示退回按钮
    showReviseBack() {
      return this.orderDetail && this.orderDetail.extStatus === 'READY_REVISE_APPROVE'
    }
  },
  methods: {
    ///*************** 1. 进场请求***************
    //1.1 进场请求 - 获取工程单详情
    async getOrderDetail() {
      try {
        this.pageLoading = true
        const data = await ApiEngineeringOrder.getEngineeringDetail({ orderNo: this.orderNo })
        this.initData(data)
        this.pageLoading = false
      } catch (err) {
        this.$log.error(err)
        this.pageLoading = false
        err.errMsg && this.$message.error(err.errMsg)
      }
    },
    //1.2 进场请求 - 初始化详情内的数据
    initData(detail) {
      // projectCode 使用yidaProjectCode yidaProjectName
      const { finishInfo, yidaProjectCode, yidaProjectName } = detail
      detail.projectCode = yidaProjectCode
      detail.projectName = yidaProjectName
      this.orderDetail = detail
      this.form = { ...this.form, ...detail }
      this.moduleConfig = detail.moduleConfig
      //填充阶段和事项
      this.getStageTypeList()
      this.form.stageId = detail.stageId
      if (detail.taskTypeId) {
        this.getMatterTypeList(detail.stageId, detail.taskTypeId)
      }
      // 填充基本信息,使用finishInfo.deviceGroupList判断回显
      if (finishInfo.afterFileUrls && finishInfo.afterFileUrls.length) {
        this.form.beforeFileUrls = finishInfo.beforeFileUrls.map((v) => ({ url: v }))
        this.form.afterFileUrls = finishInfo.afterFileUrls.map((v) => ({ url: v }))
        this.form.voucherFileUrls = finishInfo.voucherFileUrls.map((v) => ({ url: v }))
        this.form.description = finishInfo.finishDescription
      }
      this.$nextTick(() => {
        //1.填充器材信息
        this.$refs.addEquipment.initParams(detail)
        //2.获取工程师列表，及参与人员列表
        this.$refs.addParticipation.init()
      })
    },
    //获取工程阶段长列表
    async getStageTypeList() {
      this.form.taskTypeId = ''
      const data = await ApiEngineeringOrder.getStageTypeList({ projectId: this.form.projectId })
      const stageTypeList = data || []
      stageTypeList.forEach((v) => {
        v.key = v.stageId
        v.label = v.stageName
      })
      this.stageTypeList = stageTypeList
    },
    //获取工程事项长列表
    async getMatterTypeList(stageId, taskTypeId) {
      if (stageId) {
        const data = await ApiEngineeringOrder.getMatterTypeList({ stageId, projectId: this.form.projectId })
        const taskTypeList = data || []
        taskTypeList.forEach((v) => {
          v.key = v.taskTypeId
          v.label = v.taskTypeName
        })
        this.form.taskTypeId = taskTypeId || ''
        this.taskTypeList = taskTypeList
      } else {
        this.form.stageId = ''
        this.form.taskTypeId = ''
      }
    },
    ///***************3. 确定事件***************
    //3.1 审核确认
    tapSubmit() {
      this.$refs['form'].validate(async (valid) => {
        try {
          if (!valid) return false
          //1.初始化params，增加对应参数
          let params = {
            orderNo: this.orderNo,
            childOrderId: this.orderDetail.childOrderId,
            ...this.form
          }
          params.beforeFileUrls = params.beforeFileUrls.map((i) => i.url)
          params.afterFileUrls = params.afterFileUrls.map((i) => i.url)
          params.voucherFileUrls = params.voucherFileUrls.map((i) => i.url)
          //2.若存在器材模块去处理数据，不存在则去掉该字段
          const equipmentsParams = await this.$refs.addEquipment.handleEquipments()
          params = { ...params, ...equipmentsParams }
          //3.根据是否为修订工单 + 同步状态，进行文案更替，在进行提交工单
          let content = '确定提交该数据'
          if (this.isRevise) {
            content = '确定提交该修订数据'
            // this.orderDetail.syncStatus
            //   ? '以避免数据不一致，确定删除信息化系统中对应施工单?'
            //   : '确定提交该修订数据'
          }
          //4.增加参与人员
          params.engineerUserNos = this.$refs.addParticipation.engineerIds
          //5.删除一些会影响结果的参数
          delete params.finishInfo
          delete params.finishDescription
          //6.提交
          await this.$esConfirm({ content })
          this.orderApprove(params)
        } catch (error) {
          error.custom && this.$message.error(error.msg)
        }
      })
    },
    //3.1.1 提交审核 捕获3910，对其进行提示
    async orderApprove(params) {
      try {
        this.pageLoading = true
        // if (this.isRevise && this.orderDetail.syncStatus) {
        //   await ApiInformatization.deleteInformatizationOrder({ orderNo: this.orderNo })
        // }
        this.btnLoading = true
        if (this.isRevise) {
          await ApiOrder.orderUpdate(params)
        } else {
          await ApiOrder.orderApprove(params)
        }
        this.$emit('success')
        const tip = this.isRevise ? '修订成功' : '审核成功'
        this.$message.success(tip)
        this.cancle()
        this.pageLoading = false
      } catch (err) {
        if (err.code != 3910) {
          this.btnLoading = false
          this.$confirm(err.errMsg, '提示', {
            confirmButtonText: '确定',
            cancelButtonText: '取消',
            type: 'warning'
          })
          this.getOrderDetail()
          this.pageLoading = false
        } else {
          this.getOrderDetail()
          this.pageLoading = false
        }
      }
    },
    //3.2 取消操作
    cancle() {
      this.btnLoading = false
      this.$router.replace(this.lastPageUrl)
    },
    //3.3 修订退回
    async reviseBack() {
      try {
        const memo = await this.$esPrompt({
          content: `确定退回当前工单？`,
          title: '提示',
          inputName: '',
          rules: { value: [{ required: true, message: '退回原因不能为空', trigger: 'blur' }] },
          maxlength: 120,
          labelWidth: '0px',
          inputType: 'textarea',
          placeholder: '请输入退回原因',
          isShowCustomizeTitle: true
        })
        await ApiOrder.orderPublicUpdateStatus({
          orderNo: this.orderNo,
          memo: memo,
          operationType: 'REJECT'
        })
        this.$message.success('退回成功')
        this.cancle()
      } catch (error) {
        error.errMsg && this.$message.error(error.errMsg)
      }
    }
  }
}
</script>

<style scoped lang="scss">
@import '@/views/order/style/orderCreate.scss';

.create-page {
  padding: 0 20px 20px;
  height: calc(100vh - 56px);
  overflow-y: auto;
  background-color: transparent;

  .repairContainer {
    margin-top: 18px;
    background: #ffffff;
    box-shadow: 0px 2px 10px 0px rgba(12, 31, 80, 0.08);
    border-radius: 4px;
    padding-right: 20px;
    padding-bottom: 10px;

    .maintainInfo--container {
      // border-left: 1px solid #e6eaef;
    }

    .info--container {
      margin-top: 25px;
    }

    .repairContainer-titleBox {
      padding: 20px 0;
      margin: 0 20px;
      padding-left: 7px;
      // border-bottom: 1px solid #E6EAEF;

      .repairContainer-title {
        width: 72px;
        height: 25px;
        font-weight: 600;
        font-size: 18px;
        color: rgba(0, 0, 0, 0.9);
        line-height: 25px;
        text-align: left;
        font-style: normal;
        position: relative;

        &::after {
          position: absolute;
          top: 5px;
          left: -10px;
          content: '';
          width: 4px;
          height: 16px;
          background-color: #317dff;
        }
      }
    }
  }
}

.form-container {
  .el-form-item {
    max-width: 800px;
  }

  .el-form-item.auto-item {
    max-width: none;

    .el-select {
    }
  }
}

.infoIcon {
  color: #317dff;
  font-size: 22px;
}

.close-comfirm {
  font-size: 14px;
  font-family: PingFangSC-Regular, PingFang SC;
  font-weight: 400;
  color: rgba(0, 0, 0, 0.65);
  margin-top: 12px;
  margin-left: 5px;
  line-height: 22px;
  vertical-align: top;
}

.baseItem,
.meritsItem {
  .item {
    background: #f4f7fd;
    border-radius: 5px;
    height: 40px;
    line-height: 40px;
    margin-top: 10px;
    font-size: 14px;
    white-space: nowrap;

    .itemTitle {
      margin-left: 20px;
      display: inline-block;
      width: 340px !important;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
      font-size: 14px;
      font-weight: 400;
      color: #333333;
    }

    .input {
      display: inline-block;
      vertical-align: top;
    }

    .itemInfo {
      display: inline-block;
      margin-left: 80px;
      vertical-align: top;
    }

    .score {
      font-weight: bold;
      font-size: 16px;
      color: #4e7cff;
    }

    .unit {
      font-size: 13px;
    }
  }
}

.select {
  width: 100%;
}

.contentSettingDialog .el-dialog__body {
  padding-top: 0;
  padding-bottom: 0;
}

.finishInfo-img {
  width: 80px;
  height: 80px;
  margin: 0 8px 8px 0;
  object-fit: cover;
}

/deep/ .content .el-dialog__body {
  padding-top: 0;

  .el-form-item {
    margin-bottom: 10px;
  }

  .el-form-item__label {
    padding-bottom: 0;
  }

  .el-form-item__content {
    line-height: 0;
  }
}

/deep/ .contentSettingDialog .el-textarea .el-textarea__inner {
  height: 100px;
}

.form--subTitle {
  margin-left: 16px;
  margin-bottom: 16px;
}

/deep/ .el-select .el-input__inner {
  height: 32px;
  width: 355px;
}

.order-detail-title-component {
  margin-top: 18px;
  padding: 24px 20px;
  background: #fff;
  height: 72px;
  background: #ffffff;
  box-shadow: 0px 0px 17px 0px rgba(12, 31, 80, 0.08);
  border-radius: 4px;
  font-size: 18px;
  font-family: PingFangSC-Medium;

  .order-icon {
    font-size: 20px;
    color: #0086fa;
    margin-right: 15px;
  }

  font-size: 18px;
  font-family: PingFangSC-Medium;

  .title-label {
    padding-right: 5px;
  }

  .icon {
    width: 24px;
    height: 24px;
    background: linear-gradient(162deg, #995df1 0%, #db94e6 100%);
    display: inline-block;
    font-family: PingFangSC-Medium;
    font-size: 12px;
    color: #ffffff;
    line-height: 24px;
    text-align: left;
    font-style: normal;
    text-align: center;
    border-radius: 50%;
    position: relative;
    top: -2px;

    .scale--item {
      transform: scale(0.66);
    }
  }

  .order--info {
    font-family: PingFangSC-Regular, PingFang SC;
    font-weight: 400;
    font-size: 14px;
    color: rgba(0, 0, 0, 0.9);
    line-height: 20px;
    text-align: left;
    font-style: normal;
    display: inline-block;
    vertical-align: top;
    margin-left: 4px;
    margin-top: 2px;
  }

  .order--tag {
    vertical-align: top;
    margin-left: 12px;
    margin-top: 2px;
  }

  .btn--container {
    display: inline-block;
    float: right;
    position: relative;
    top: -3px;
  }

  .el-button:not(.el-button--small):not(.el-button--mini):not(.el-button--text) {
    padding: 0 17px;
    line-height: 31px;
    height: 32px;
  }

  .order-detail-operates-component {
    margin: 0 !important;
  }
}

.propertiesValue-tip {
  font-size: 12px;
  color: #a5a5a5;
  line-height: 20px;
}

.templateList {
  color: #317dff;
  cursor: pointer;
}
</style>
