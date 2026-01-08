<template>
  <div class="project-outsource-component detail-module" v-cLoading="loading">
    <div class="mine-demand">
      <div class="module-title">我的需求</div>
      <div class="module-content">
        <div class="module-line"><span class="title">项目名称:</span> {{ orderDetail.name }}</div>
        <div class="module-line">
          <span class="title">项目报价:</span><span class="blue">￥{{ requirement.bidPrice | li2yuan }}</span>
        </div>
        <div class="module-line">
          <span class="title">计划工期:</span>
          {{ planStr }}
        </div>
        <div class="module-line"><span class="title">工程概况:</span>{{ requirement.desc }}</div>
        <div class="module-line"><span class="title">施工要求:</span>{{ requirement.require }}</div>
        <div class="module-line">
          <span class="title">报名期限:</span>截止 {{ requirement.validTime | timeFormat('MM月DD日') }}
        </div>
        <div class="module-line"><span class="title">相关文件:</span></div>
        <div class="module-table">
          <process-file :process-list="requirement.attachList" />
        </div>
      </div>
    </div>
    <div class="module-outsource">
      <div class="module-title">外包商</div>
      <div class="module-content">
        <div class="total-num blue">已报名{{ outsourceList.length }}家</div>
        <template v-for="(item, index) in outsourceList">
          <outsource-item :key="index" :outsource-info="item" :permission-operation="permissionOperation"
            :status-config="statusConfig" @dispatch="tapDispatch(item)" @reDispatch="tapReDispatch(item)" />
        </template>
      </div>
    </div>
  </div>
</template>

<script>
import ElfTable from '../../../components/elfTable'
import Utils from './../../../utils'
import OutsourceItem from './outsourceItem'
import ApiProject from '@/apis/project'
import ProcessFile from '../../../components/processFile/index'
import { OrderStatus, ProjectModules } from '../../../config/enums'

export default {
  name: 'projectModuleOutsource',
  components: { ProcessFile, OutsourceItem, ElfTable },
  data() {
    return {
      outsourceList: [],
      loading: false,
      requirement: {}
    }
  },
  props: {
    orderNo: String,
    orderDetail: {
      type: Object,
      default: () => ({})
    }
  },
  computed: {
    //操作权限  当 待派单  或者待接单有权限  其他无
    statusConfig() {
      return OrderStatus[this.orderDetail.status]
    },
    permissionOperation() {
      return this.statusConfig.modules.includes(ProjectModules.dispatch)
    },
    planStr() {
      const preDays = (this.requirement.endTime - this.requirement.startTime) / (1000 * 60 * 60 * 24)
      return `${Utils.timeFormat(this.requirement.startTime, 'YYYY-MM-DD')} 至
            ${Utils.timeFormat(this.requirement.endTime, 'YYYY-MM-DD')}
            (${preDays}天工期)`
    }
  },
  mounted() {
    this.queryOrderRequirement()
    this.queryBidList()
  },
  methods: {
    //获取工单需求信息
    queryOrderRequirement() {
      this.loading = true
      ApiProject.projectRequirement({
        orderNo: this.orderNo
      })
        .then((res) => {
          this.loading = false
          this.$log(res)
          this.requirement = res || {}
        })
        .catch((err) => {
          this.loading = false
          err.errMsg && this.$message.error(err.errMsg)
        })
    },

    queryBidList() {
      this.loading = true
      ApiProject.projectBidList({ orderNo: this.orderNo })
        .then((res) => {
          this.loading = false
          this.outsourceList = res.result || []
          this.$log('这个是竞标列表: ', res)
        })
        .catch((err) => {
          this.loading = false
          err.errMsg && this.$message.error(err.errMsg)
        })
    },
    tapReDispatch(item) {
      // reDispatchOutsourcer
      this.loading = true
      ApiProject.reDispatchOutsourcer({ orderNo: this.orderNo, bidRecordId: item.id })
        .then(() => {
          this.loading = false
          this.$message.success('改派成功')
          //貌似需求信息不用更新 但是需要 emit出去工单信息
          this.queryBidList()
          this.$emit('onFresh')
        })
        .catch((err) => {
          this.loading = false
          err.errMsg && this.$message.error(err.errMsg)
        })
    },
    tapDispatch(item) {
      this.$log('派单', item)
      this.loading = true
      ApiProject.dispatchOutsourcer({ orderNo: this.orderNo, bidRecordId: item.id })
        .then(() => {
          this.loading = false
          this.$message.success('派单成功')
          //貌似需求信息不用更新 但是需要 emit出去工单信息
          this.queryBidList()
          this.$emit('onFresh')
        })
        .catch((err) => {
          this.loading = false
          err.errMsg && this.$message.error(err.errMsg)
        })
    }
  }
}
</script>

<style scoped lang="scss">
@import './../style/orderDetailModule';
</style>
