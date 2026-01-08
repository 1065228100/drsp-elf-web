<template>
  <div v-loading="pageLoading">
    <backToLastPage ref="backToLastPage" title="工程修订" :lastPageUrl="lastPageUrl" />
    <div class="app-container main-page create-page contentSetting">
      <el-form class="repairContainer" :model="form" ref="form" :rules="formRules" label-width="120px">
        <!-- 完工信息 -->
        <template v-if="!performanceRevise">
          <div class="repairContainer-titleBox fbc">
            <p class="repairContainer-title">完成信息{{ performanceRevise }}</p>
          </div>
          <el-form-item label="工程描述：" prop="description" style="width: 620px">
            <el-input
              type="textarea"
              v-model="form.description"
              placeholder="请输入工程描述"
              maxlength="120"
              show-word-limit
              :rows="6"
            />
          </el-form-item>
          <el-form-item label="施工前：" prop="beforeFileUrls">
            <img-upload :fileSizeLimit="3" :file-list.sync="form.beforeFileUrls" :limit="9" />
          </el-form-item>
          <el-form-item label="施工后：" prop="afterFileUrls">
            <img-upload :fileSizeLimit="3" :file-list.sync="form.afterFileUrls" :limit="9" />
          </el-form-item>
          <el-form-item label="凭证：" prop="voucherFileUrls">
            <img-upload :fileSizeLimit="3" :file-list.sync="form.voucherFileUrls" :limit="9" />
          </el-form-item>
        </template>
        <!-- 器材信息 -->
        <!-- <AddEquipment
          ref="addEquipment"
          :orderDetail="orderDetail"
          :moduleConfig="orderDetail.moduleConfig || ['EQUIPMENT', 'INFORMATIZATION']"
        > -->
        <AddEquipment
          v-show="!performanceRevise"
          ref="addEquipment"
          :orderDetail="orderDetail"
          :moduleConfig="orderDetail.moduleConfig || []"
          @equipmentChange="handleEquipmentChange"
        >
        </AddEquipment>

        <!-- 添加绩效信息 -->
        <AddPerformance
          v-show="performanceRevise"
          ref="addPerformance"
          :orderDetail="orderDetail"
          :orderType="2"
          :equipmentList="currentEquipmentList"
        ></AddPerformance>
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
              <el-button :loading="btnLoading" size="small" type="primary" @click="tapSubmit()"> 确定 </el-button>
              <el-button :loading="btnLoading" size="small" @click="$router.push(lastPageUrl)"> 取消 </el-button>
              <!-- <el-button
                :loading="btnLoading"
                type="default"
                size="small"
                @click="$refs.backDialog.openDialog()"
                v-hasPermission="'reject'"
                >退回</el-button
              > -->
            </el-form-item>
          </el-form>
        </div>
      </el-form>
    </div>
  </div>
</template>

<script>
import ApiOrder from '@/apis/order'
import { OrderStatus } from '@/config/enums'
import ImgUpload from '@/components/imgUpload/mutiple'
import backToLastPage from '@/components/backToLastPage/index'
import AddEquipment from '@/views/order/publicComponents/addEquipment/index.vue'
import ApiEngineering from '@/apis/engineering'
import ApiInformatization from '@/apis/informatization'
import AddPerformance from '@/views/order/publicComponents/addPerformance/index.vue'
export default {
  name: 'handleWarningDialog',
  props: {},
  computed: {},
  components: { ImgUpload, backToLastPage, AddEquipment, AddPerformance },
  data() {
    return {
      //审核窗口表单
      pageLoading: false,
      form: {
        beforeFileUrls: [],
        afterFileUrls: [],
        voucherFileUrls: []
      },
      formRules: {
        description: [{ required: true, message: '工程描述不能为空', trigger: 'blur' }],

        afterFileUrls: [{ required: true, message: '施工后图片不能为空' }],
        voucherFileUrls: [{ required: true, message: '凭证图片不能为空' }]
        // performanceRecords: [{ required: true, message: '绩效分配不能为空' }],
      },
      btnLoading: false,
      orderDetail: {},
      moduleConfig: [], //所配置的模块化列表
      path: '',
      currentEquipmentList: []
    }
  },
  mounted() {
    this.getOrderDetail()
  },
  computed: {
    orderNo() {
      return this.$route.query.orderNo
    },
    lastPageUrl() {
      const path = `/allEngineering/engineeringDetail?orderNo=${this.orderNo}`
      return this.$route.query.back || path
    },
    // 是否为绩效修订
    performanceRevise() {
      console.log(this.$route.query.performanceRevise)
      return this.$route.query.performanceRevise
    },
    // 是否显示退回按钮
    showReviseBack() {
      return this.orderDetail && this.orderDetail.extStatus === 'READY_REVISE_APPROVE'
    },
    /**
     * 待修订的额外状态
     */
    extStatus() {
      return this.$route.query.extStatus ? true : ''
    }
  },
  methods: {
    async reviseBack() {
      try {
        const memo = await this.$esPrompt({
          content: `确定退回当前工程？`,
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
        this.$router.push(this.lastPageUrl)
      } catch (error) {
        error.errMsg && this.$message.error(error.errMsg)
      }
    },
    // 处理器材变化
    handleEquipmentChange(equipmentList) {
      this.currentEquipmentList = equipmentList
    },
    ///*************** 1. 进场请求***************
    //1.1 进场请求 - 获取巡检单详情
    async getOrderDetail() {
      try {
        this.pageLoading = true
        const data = await ApiEngineering.engineeringProjectDetail({ orderNo: this.orderNo })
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
      const { finishInfo, finishDescription, yidaProjectCode, yidaProjectName } = detail
      detail.projectCode = yidaProjectCode
      detail.projectName = yidaProjectName
      //1.填充器材信息
      this.$refs.addEquipment.initParams(detail)
      //2.填充绩效信息
      this.$refs.addPerformance.initParams(detail)
      if (finishInfo) {
        const { afterFileUrls, beforeFileUrls, voucherFileUrls } = finishInfo
        this.form.afterFileUrls = afterFileUrls.map((v) => ({ url: v }))
        this.form.beforeFileUrls = beforeFileUrls.map((v) => ({ url: v }))
        this.form.voucherFileUrls = voucherFileUrls.map((v) => ({ url: v }))
      }
      // 描述
      this.$set(this.form, 'description', finishDescription)
    },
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
          //2.使用addEquipment内的方法处理器材
          const equipmentsParams = await this.$refs.addEquipment.handleEquipments()
          //3.使用addPerformance内的方法处理绩效结果
          const performanceParams = await this.$refs.addPerformance.handlePerformance()

          params = { ...params, ...equipmentsParams, ...performanceParams }
          //4.根据是否为修订工单 + 同步状态，进行文案更替，在进行提交工单
          // console.log(!this.performanceRevise)

          if (this.orderDetail.syncStatus && !this.performanceRevise) {
            let content = '确定提交该修订数据'
            // this.orderDetail.syncStatus
            //   ? '以避免数据不一致，确定删除信息化系统中对应施工单?'
            //   : '确定提交该修订数据'
            await this.$esConfirm({ content })
            // await ApiInformatization.deleteInformatizationOrder({ orderNo: this.orderNo })
          }
          this.orderApprove(params)
        } catch (error) {
          error.custom && this.$message.error(error.msg)
        }
      })
    },
    //3.1.1 提交审核 捕获3910，对其进行提示
    async orderApprove(params) {
      // console.log(params)

      try {
        this.pageLoading = true
        this.btnLoading = true
        if (this.performanceRevise) {
          console.log('绩效编辑接口')
          await ApiOrder.orderPerformanceUpdate(params)
        } else {
          if (this.extStatus) {
            //
            await ApiOrder.orderRevise(params)
          } else {
            // 工单修订接口
            // params.operationType = 'REVISE'
            console.log('工单修订接口')
            await ApiOrder.orderUpdate(params)
          }
        }

        this.$message.success('修订成功')
        this.$router.push(this.lastPageUrl)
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
