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

          <el-form-item label="完工说明：" prop="description">
            <el-input
              type="textarea"
              v-model="form.description"
              placeholder="请输入完工说明"
              maxlength="120"
              show-word-limit
              :rows="6"
            />
          </el-form-item>
          <el-form-item label="完工图片：" prop="finishFiles">
            <img-upload :file-list.sync="form.finishFiles" :accept="accept" />
          </el-form-item>

          <el-form-item label="完工附件：" prop="attachmentFiles">
            <file-upload
              :file-list.sync="form.attachmentFiles"
              :limit="6"
              type="default"
              :accept="accept"
              icon="el-icon-upload2"
            />
          </el-form-item>
        </template>
        <!-- 添加绩效信息 -->
        <AddPerformance
          v-show="isShowAll || performanceRevise"
          ref="addPerformance"
          :orderDetail="orderDetail"
          :orderType="4"
        ></AddPerformance>
        <!-- 绩效补贴 -->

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
                v-if="!isRevise"
                :loading="btnLoading"
                size="small"
                @click="$refs.backDialog.show = true"
                v-hasPermission="'reject'"
              >
                退回
              </el-button>

              <el-button v-else :loading="btnLoading" size="small" @click="goBack">取消</el-button>
            </el-form-item>
          </el-form>
        </div>
      </el-form>
    </div>
    <!-- 退回弹窗 -->
    <BackDialog ref="backDialog" type="3" :orderDetail="orderDetail" @success="onSuccess"></BackDialog>
  </div>
</template>

<script>
import ApiOrder from '@/apis/order'
import Api from '@/apis/eventOrder'
import ApiInformatization from '@/apis/informatization'
import { OrderStatus } from '@/config/enums'
import ImgUpload from '@/components/imgUpload/mutiple'
import backToLastPage from '@/components/backToLastPage/index'
import BackDialog from '@/views/eventOrder/order/audit/backDialog.vue'
import FileUpload from '@/views/inspectionOrder/inspectionProjects/component/fileUpload.vue'
import AddPerformance from '@/views/order/publicComponents/addPerformance/index.vue'
import _ from 'lodash'
// import PerformanceSubsidy from '@/views/order/publicComponents/performanceSubsidy/index.vue'
import TrafficSubsidyInfo from '@/views/order/publicComponents/trafficSubsidyInfo.vue'

export default {
  name: 'handleWarningDialog',
  components: {
    FileUpload,
    ImgUpload,
    backToLastPage,
    BackDialog,
    AddPerformance,
    TrafficSubsidyInfo
  },
  data() {
    return {
      //审核窗口表单
      pageLoading: false,
      form: {
        description: '', // 完工说明
        finishFiles: [], // 完工图片
        attachmentFiles: []
      },
      formRules: {
        description: { required: true, message: '请输入完工说明', trigger: 'blur' },
        finishFiles: { required: true, message: '请上传完工图片', trigger: 'blur' }
      },
      accept: '.jpeg, .gif, .jpg, .png',
      btnLoading: false,
      orderDetail: {},
      moduleConfig: [], //所配置的模块化列表
      isRevise: false, // 当前页面是否是工单修订（审核：true,工单修订：false）
      totalPoint: 0
    }
  },
  mounted() {
    // 判断当前使审核还是修改工单
    this.isRevise = this.$route.query.isRevise === 'true'
    this.getOrderDetail()
  },
  computed: {
    orderStatusConfig() {
      if (!this.orderDetail.status) {
        return {}
      }
      return OrderStatus[this.orderDetail.status]
    },
    pageTitle() {
      return this.isRevise ? '工单修订' : '审核工单'
    },
    orderNo() {
      return this.$route.query.orderNo
    },
    lastPageUrl() {
      // 详情页面
      const path = this.$pathKeys.EventOrderDetail
      return `${path}?orderNo=${this.orderNo}`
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
  watch: {
    selectContents: {
      handler() {
        if (!this.selectContents.length) {
          this.totalPoint = 0
          return
        }
        let result = 0
        this.performanceContents.forEach((x) => {
          result += Number((x.score / x.scale) * x.typeCount)
        })
        this.totalPoint = this.turnToRightNumber(result)
      },
      deep: true
    },
    performanceContents: {
      handler() {
        if (!this.selectContents.length) {
          this.totalPoint = 0
          return
        }
        let result = 0
        this.performanceContents.forEach((x) => {
          result += Number((x.score / x.scale) * x.typeCount)
        })
        this.totalPoint = this.turnToRightNumber(result)
      },
      deep: true
    }
  },
  methods: {
    goBack() {
      this.$router.push({
        path: this.lastPageUrl
      })
    },
    ///*************** 1. 进场请求***************
    //1.1 进场请求 - 获取巡检单详情
    async getOrderDetail() {
      try {
        this.pageLoading = true
        const data = await Api.getItemSheetDetail({ orderNo: this.orderNo })
        this.form.description = data.finishDescription || ''
        this.form.finishFiles = (data.finishInfo.finishFiles || []).map((url) => ({ url, name: '' }))
        this.form.attachmentFiles = (data.finishInfo.attachmentFiles || []).map((item) => ({
          ...item,
          name: item.fileName
        }))
        // 格式化详情数据
        this.orderDetail = data
        this.moduleConfig = data.moduleConfig
        //2.填充绩效信息
        this.$refs.addPerformance.initParams(data)
        this.pageLoading = false
      } catch (err) {
        this.$log.error(err)
        this.pageLoading = false
        err.errMsg && this.$message.error(err.errMsg)
      }
    },
    ///***************3. 确定事件***************
    //3.1 审核确认
    tapSubmit() {
      this.$refs['form'].validate(async (valid) => {
        try {
          if (!valid) {
            return false
          }
          //1.初始化params，增加对应参数
          let params = {
            orderNo: this.orderNo,
            childOrderId: this.orderDetail.childOrderId,
            ...this.form
          }
          params.fileUrls = _.cloneDeep(params.finishFiles).map((i) => i.url)
          //2.使用addPerformance内的方法处理绩效结果
          const performanceParams = await this.$refs.addPerformance.handlePerformance()
          params = { ...params, ...performanceParams }
          console.log(!this.performanceRevise)
          //3.根据是否为修订工单 + 同步状态，进行文案更替，在进行提交工单
          if (this.isRevise && !this.performanceRevise) {
            let content = '确定提交该数据'
            // content = this.orderDetail.syncStatus
            //   ? '以避免数据不一致，确定删除信息化系统中对应施工单?'
            //   : '确定提交该修订数据'
            await this.$esConfirm({ content })
          }
          this.isRevise ? (params.updateEquipmentInfo = false) : '' // 只有事项单需要更新器材信息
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
          const cloneData = _.cloneDeep(params)
          const newParams = {
            ...cloneData,
            // fileUrls: params.finishFiles // 完工图片字段与审核时候不一样
            fileUrls: _.cloneDeep(params.finishFiles).map((i) => i.url)
          }
          // 删除之前的
          delete newParams.finishFiles
          // 绩效修订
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
        }
        this.getOrderDetail()
        this.pageLoading = false
      }
    },
    //3.2 取消操作
    cancle() {
      this.btnLoading = false
      this.$router.replace({
        path: this.$pathKeys.EventOrderDetail,
        query: {
          orderNo: this.orderNo,
          childOrderId: this.orderDetail.childOrderId
        }
      })
    },
    onSuccess() {
      this.cancle()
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

    .info--container {
      margin-top: 25px;
    }

    .repairContainer-titleBox {
      padding: 20px 0;
      margin: 0 20px;
      padding-left: 7px;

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

      .confirm {
        background-color: #218ef7;
        color: #fff;
        border-radius: 2px;
        padding-inline: 2px;
        width: 40px;
        text-align: center;
      }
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
  box-shadow: 0px 0px 17px 0px rgba(12, 31, 80, 0.08);
  border-radius: 4px;
  font-size: 18px;
  font-family: PingFangSC-Medium;

  .order-icon {
    font-size: 20px;
    color: #0086fa;
    margin-right: 15px;
  }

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
</style>
