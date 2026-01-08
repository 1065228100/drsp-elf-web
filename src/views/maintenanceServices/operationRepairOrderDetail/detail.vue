<template>
  <div>
    <backToLastPage ref="backToLastPage" :lastPageUrl="backUrl" title="工单详情" />
    <div class="page--container">
      <!-- 单号信息 -->
      <headInfo
        class="orderDetailContainer"
        :orderDetail="orderDetail"
        :orderNo="orderNo"
        @queryOrderDetail="queryOrderDetail"
        @backToLastPage="backToLastPage"
        :isReadyConfirm="isReadyConfirm"
      />
      <!-- 订单信息 -->
      <el-row class="repairContainer">
        <div class="repairContainer-titleBox fbc">
          <p class="repairContainer-title">工单信息</p>
          <el-button class="followFlow" type="text" @click="followFlow()">跟踪流程</el-button>
        </div>
        <el-col :span="showMaintainInfo ? 12 : 24" class="info--container">
          <repairInfo :orderDetail="orderDetail" />
        </el-col>
        <div v-if="showMaintainInfo" class="divideLine"></div>
        <el-col :span="12" class="info--container maintainInfo--container" v-if="showMaintainInfo">
          <maintainInfo :orderDetail="orderDetail" />
        </el-col>
      </el-row>
      <!-- 器材清单 -->
      <EquipeList
        @refresh="queryOrderDetail"
        :customerQueryFlag="true"
        v-if="showEquipeList"
        :allEquipeList="allEquipeList"
      />
      <!-- 验收信息 -->
      <EvaluateInfo v-if="showEvaluateInfo" :orderDetail="orderDetail" />
      <!-- 跟踪流程 -->
      <flowInfo ref="flowInfo" :orderNo="orderNo" />
    </div>
  </div>
</template>

<script>
import backToLastPage from '@/components/backToLastPage/index'
import headInfo from './components/headInfo'
import flowInfo from './components/components/flowInfo'
import EvaluateInfo from './components/evaluateInfo'
import maintainInfo from './components/maintainInfo'
import repairInfo from './components/repairInfo'
import ApiRepair from '@/apis/repair'
import EquipeList from '@/views/order/publicComponents/equipeList.vue'

export default {
  name: 'operationRepairOrderDetail',
  components: {
    backToLastPage,
    headInfo,
    flowInfo,
    EvaluateInfo,
    maintainInfo,
    repairInfo,
    EquipeList
  },
  props: ['backUrl', 'isReadyConfirm'],
  data() {
    return {
      orderDetail: {}
    }
  },
  computed: {
    orderNo() {
      return this.$route.query.orderNo
    },
    showMaintainInfo() {
      if (this.orderDetail.customerOrderStatus == 'CLOSE' && this.orderDetail.finishInfo) {
        return true
      }
      return ['IN_HANDLE', 'READY_COMMENT', 'FINISH'].includes(this.orderDetail.customerOrderStatus)
    },
    showEvaluateInfo() {
      if (this.orderDetail.customerOrderStatus == 'CLOSE' && this.orderDetail.commentInfo) {
        return true
      }
      return ['FINISH'].includes(this.orderDetail.customerOrderStatus)
    },
    // 是否展示器材列表
    showEquipeList() {
      const { moduleConfig } = this.orderDetail
      if (moduleConfig) {
        const hasEquipment = moduleConfig.includes('EQUIPMENT') || moduleConfig.includes('INFORMATIZATION')
        const hasEquipments = this.allEquipeList && this.allEquipeList.length > 0
        return hasEquipment && hasEquipments
      } else {
        return false
      }
    },
    // 全部器材清单
    allEquipeList() {
      const auxiliaryEquipments = this.orderDetail.auxiliaryEquipments || []
      const equipmentContents = this.orderDetail.equipmentContents || []
      const otherSettleEquipments = this.orderDetail.otherSettleEquipments || []
      equipmentContents.forEach((v) => {
        v.name = v.name || v.equipmentName
        v.unit = v.measureUnit || v.unit || ''
      })
      const _auxiliaryEquipments = auxiliaryEquipments.filter((v) => v.settled)
      const _equipmentContents = equipmentContents.filter((v) => v.settled)
      return [..._equipmentContents, ..._auxiliaryEquipments, ...otherSettleEquipments]
    }
  },
  created() {
    this.queryOrderDetail()
  },
  mounted() {},
  methods: {
    backToLastPage() {
      this.$router.replace(this.backUrl)
    },
    queryOrderDetail() {
      this.pageLoading = true
      ApiRepair.orderDetail({ orderNo: this.orderNo })
        .then((result) => {
          this.pageLoading = false
          this.orderDetail = result
        })
        .catch((err) => {
          this.$log.error(err)
          this.pageLoading = false
          err.errMsg && this.$message.error(err.errMsg)
        })
    },
    followFlow() {
      this.$refs.flowInfo.initData()
    }
  }
}
</script>

<style scoped lang="scss">
.main-page {
  background-color: transparent;
  padding-top: 0;
}

.repairContainer {
  margin-top: 18px;
  background: #ffffff;
  box-shadow: 0px 2px 10px 0px rgba(12, 31, 80, 0.08);
  border-radius: 4px;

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
    border-bottom: 1px solid #e6eaef;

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

.orderDetailContainer {
  margin-top: 18px;
}

.back--container {
  background: #ffffff;
  box-shadow: 0px 2px 10px 0px rgba(12, 31, 80, 0.08);
  height: 56px;

  .backImg {
    width: 17px;
    display: inline-block;
    margin: 20px 0 0 20px;
    cursor: pointer;
  }

  .middleLine {
    width: 1px;
    height: 24px;
    background: #dedede;
    display: inline-block;
    margin: 0 8px;
    position: relative;
    top: 3px;
  }

  .order--detail {
    font-family: PingFangSC-Regular, PingFang SC;
    font-weight: 400;
    font-size: 16px;
    color: #222222;
    line-height: 22px;
    text-align: left;
    font-style: normal;
    display: inline-block;
    vertical-align: top;
    margin-top: 17px;
  }
}

.page--container {
  padding: 0 20px 20px;
  height: calc(100vh - 56px);
  overflow-y: auto;
}

.divideLine {
  height: calc(100% - 50px);
  margin-top: 24px;
  position: absolute;
  left: 50%;
  border-left: 1px solid #e6eaef;
}
</style>
