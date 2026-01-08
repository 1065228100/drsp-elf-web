<template>
  <div v-loading="pageLoading">
    <backToLastPage ref="backToLastPage" :title="pageTitle" :lastPageUrl="lastPageUrl" />
    <div class="app-container main-page create-page contentSetting">
      <el-form class="repairContainer" :model="form" ref="form" :rules="formRules" label-width="120px">
        <!-- 完工信息 -->
        <template v-if="!performanceRevise">
          <div class="repairContainer-titleBox fbc">
            <p class="repairContainer-title">完工信息</p>
          </div>
          <el-form-item label="巡检清单：" prop="templateList">
            <span class="templateList" @click="openTemplateListDialog()">编辑巡检清单</span>
          </el-form-item>
          <el-form-item
            prop="orderConfigList"
            v-if="form.orderConfigList && form.orderConfigList.length"
            label="巡检路数："
            required
          >
            <template v-for="item in form.orderConfigList">
              <el-input-number size="small" v-model="item.inputValue" :min="1" :max="item.propertiesValue" />
              <p class="propertiesValue-tip">{{ item.propertiesName }}实际{{ item.propertiesValue }}路</p>
            </template>
          </el-form-item>
          <el-form-item label="巡检建议：" prop="suggestion" style="width: 620px">
            <el-input
              type="textarea"
              v-model="form.suggestion"
              placeholder="请输入巡检建议"
              maxlength="120"
              show-word-limit
              :rows="6"
            />
          </el-form-item>
          <el-form-item label="巡检前：" prop="beforeFileUrls">
            <img-upload :file-list.sync="form.beforeFileUrls" :accept="accept" />
          </el-form-item>
          <el-form-item label="巡检后：" prop="afterFileUrls">
            <img-upload :file-list.sync="form.afterFileUrls" :accept="accept" />
          </el-form-item>
          <el-form-item label="凭证：" prop="voucherFileUrls">
            <img-upload :file-list.sync="form.voucherFileUrls" :accept="accept" />
          </el-form-item>
        </template>
        <!-- 器材信息 -->
        <AddEquipment
          v-show="!performanceRevise"
          ref="addEquipment"
          :orderDetail="orderDetail"
          :moduleConfig="orderDetail.moduleConfig"
          @equipmentChange="handleEquipmentChange"
        >
        </AddEquipment>
        <!-- 添加绩效信息 -->
        <AddPerformance
          v-show="isShowAll || performanceRevise"
          ref="addPerformance"
          :orderDetail="orderDetail"
          :orderType="3"
          :equipmentList="currentEquipmentList"
        ></AddPerformance>
        <!-- 绩效补贴 -->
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
                >退回</el-button
              >
              <el-button type="default" size="small" @click="$router.push(lastPageUrl)"> 取消</el-button>
            </el-form-item>
          </el-form>
        </div>
      </el-form>
    </div>
    <!-- 退回弹窗 -->
    <BackDialog ref="backDialog" type="3" :orderDetail="orderDetail"></BackDialog>
    <!-- 巡检清单弹窗 -->
    <TemplateListDialog
      title="编辑巡检清单"
      ref="templateListDialog"
      type="audit"
      :orderNo="orderNo"
      @qualifiedChange="qualifiedChange"
    />
  </div>
</template>

<script>
import ApiOrder from '@/apis/order'
import ApiInspection from '@/apis/inspection'
import ApiInformatization from '@/apis/informatization'
import { OrderStatus } from '@/config/enums'
import ImgUpload from '@/components/imgUpload/mutiple'
import backToLastPage from '@/components/backToLastPage/index'
import AddEquipment from '@/views/order/publicComponents/addEquipment/index.vue'
import AddPerformance from '@/views/order/publicComponents/addPerformance/index.vue'
import OrderTag from '@/views/order/components/orderTag.vue'
import BackDialog from '@/views/order/publicComponents/backDialog.vue'
import TemplateListDialog from '@/views/inspectionOrder/components/templateListDialog.vue'
import TrafficSubsidyInfo from '@/views/order/publicComponents/trafficSubsidyInfo.vue'

export default {
  name: 'handleWarningDialog',
  props: {},
  computed: {},
  components: {
    ImgUpload,
    backToLastPage,
    AddEquipment,
    AddPerformance,
    OrderTag,
    BackDialog,
    TemplateListDialog,
    TrafficSubsidyInfo
  },
  data() {
    return {
      //审核窗口表单
      pageLoading: false,
      form: {
        orderConfigList: [], //巡检路数
        suggestion: '',
        beforeFileUrls: [],
        afterFileUrls: [],
        voucherFileUrls: [],
        inspectChildOrderContentList: []
      },
      formRules: {},
      noSuggestionRules: {
        afterFileUrls: { required: true, message: '请上传巡检后图片', trigger: 'blur' },
        voucherFileUrls: { required: true, message: '请上传凭证图片', trigger: 'blur' }
      },
      performanceContents: [],
      basePerformanceContents: [],
      performanceRecords: [],
      selectPoints: [],
      selectContents: [],
      accept: '.jpeg, .gif, .jpg, .png',
      btnLoading: false,
      orderDetail: {},
      moduleConfig: [], //所配置的模块化列表
      isRevise: false, //当前页面
      currentEquipmentList: []
    }
  },
  mounted() {
    this.isRevise = this.$route.path === '/inspectionOrder/inspectionRevise'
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
      const path = '/inspectionOrder/inspectionOrderDetail'
      return `${path}?orderNo=${this.orderNo}`
    },
    totalPoint() {
      let result = 0
      this.performanceContents.forEach((x) => {
        result += x.calcScore
      })
      return this.turnToRightNumber(result)
    },
    //是否展示绩效信息  - 当前页面为审核工单 + 存在模块列表 + 模块授权存在‘PERFORMANCE’
    showPerformance() {
      const hasModuleConfig = this.orderDetail && this.orderDetail.moduleConfig
      return !this.isRevise && hasModuleConfig && this.orderDetail.moduleConfig.includes('PERFORMANCE')
    },
    // 是否为绩效修订
    performanceRevise() {
      return this.$route.query.performanceRevise
    },
    isShowAll() {
      return this.$route.query.isShowAll
    },
    // 是否显示退回按钮
    showReviseBack() {
      return this.orderDetail && this.orderDetail.extStatus === 'READY_REVISE_APPROVE'
    }
  },
  methods: {
    ///*************** 1. 进场请求***************
    //1.1 进场请求 - 获取巡检单详情
    async getOrderDetail() {
      try {
        this.pageLoading = true
        const data = await ApiInspection.getInspectOrderChildDetail({ orderNo: this.orderNo })
        // 格式化详情数据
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
      this.orderDetail = detail
      this.moduleConfig = detail.moduleConfig
      const { orderConfigList, checkList } = detail
      // 格式化巡检路数
      orderConfigList.forEach((v) => {
        v.inputValue = parseInt(v.inputValue)
        v.propertiesValue = parseInt(v.propertiesValue)
      })
      this.form.orderConfigList = orderConfigList
      // 填充基本信息,使用checkList.deviceGroupList判断回显
      console.log('checkList.deviceGroupList', checkList.deviceGroupList)
      if (checkList.deviceGroupList) {
        this.form.suggestion = checkList.suggestion
        const _beforeFileUrls = checkList.beforeFileUrls || []
        const _afterFileUrls = checkList.afterFileUrls || []
        const _voucherFileUrls = checkList.voucherFileUrls || []
        this.form.beforeFileUrls = _beforeFileUrls.map((v) => ({ url: v }))
        this.form.afterFileUrls = _afterFileUrls.map((v) => ({ url: v }))
        this.form.voucherFileUrls = _voucherFileUrls.map((v) => ({ url: v }))
      }
      //1.填充器材信息
      this.$refs.addEquipment.initParams(detail)
      //2.填充绩效信息
      this.$refs.addPerformance.initParams(detail)
      //格式化巡检清单数据，改变巡检建议
      this.$refs.templateListDialog.handleOrderTemp(detail.checkList)
    },

    //巡检清单内是否合格变动事件
    qualifiedChange(templateObj) {
      const allQualified = templateObj.deviceGroupList.every((v) => v.qualified)
      if (allQualified) {
        this.formRules = { ...this.noSuggestionRules }
      } else {
        this.formRules = {
          ...this.noSuggestionRules,
          suggestion: [{ required: true, message: '巡检清单中有不合格项，请输入巡检建议' }]
        }
      }
      this.form.inspectChildOrderContentList = []
      templateObj.deviceGroupList.forEach((v) => {
        this.form.inspectChildOrderContentList.push({
          contentId: v.id,
          qualified: v.qualified
        })
      })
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
          // 1.检查orderConfigList是否存在，若存在，则检查必填
          if (params.orderConfigList.length) {
            const _arr = params.orderConfigList.find((item) => !item.inputValue)
            if (_arr) return this.$message.error('巡检路数每项数量最少为1')
          }
          //2.使用addEquipment内的方法处理器材
          const equipmentsParams = await this.$refs.addEquipment.handleEquipments()
          params = { ...params, ...equipmentsParams }
          //3.使用addPerformance内的方法处理绩效结果
          const performanceParams = await this.$refs.addPerformance.handlePerformance()
          params = { ...params, ...performanceParams }
          //4.根据是否为修订工单 + 同步状态，进行文案更替，在进行提交工单
          let content = '确定提交该数据'
          console.log(!this.performanceRevise)
          if (this.isRevise && !this.performanceRevise) {
            content = '确定提交该修订数据'
            // this.orderDetail.syncStatus

            //   ? '以避免数据不一致，确定删除信息化系统中对应施工单?'
            //   : '确定提交该修订数据'
            await this.$esConfirm({ content })
          }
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
        // if (this.isRevise && this.orderDetail.syncStatus && !this.performanceRevise) {
        //   await ApiInformatization.deleteInformatizationOrder({ orderNo: this.orderNo })
        // }
        this.btnLoading = true
        if (this.isRevise) {
          console.log(params)
          if (this.performanceRevise) {
            console.log('绩效编辑接口')
            await ApiOrder.orderPerformanceUpdate(params)
          } else {
            // 工单修订接口
            console.log('工单修订接口')
            await ApiOrder.orderUpdate(params)
          }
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
      this.$router.replace({
        path: '/inspectionOrder/inspectionOrderDetail',
        query: {
          orderNo: this.orderNo,
          childOrderId: this.orderDetail.childOrderId
        }
      })
    },
    openTemplateListDialog() {
      this.$refs.templateListDialog.show = true
    },
    // 处理器材变化
    handleEquipmentChange(equipmentList) {
      this.currentEquipmentList = equipmentList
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

    .performance-confirm {
      font-size: 12px;
      padding: 0 10px;
      color: #fff;
      border-radius: 4px;
      display: inline;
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
