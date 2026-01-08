<template>
  <div class="project-module-detail-component detail-module">
    <div class="project-info">
      <div class="module-title">项目信息</div>
      <div class="module-content">
        <div class="module-line"><span class="title">项目名称: </span> {{ orderDetail.name }}</div>
        <div class="module-line"><span class="title">项目类型: </span> {{ orderDetail.typeName }}</div>
        <div class="module-line">
          <span class="title">项目负责人: </span>
          <span v-if="orderDetail.chargeUserInfo"> {{ orderDetail.chargeUserInfo.name }}</span>
        </div>
        <div class="module-line"><span class="title">工作概况: </span> {{ orderDetail.desc }}</div>
        <div class="module-line"><span class="title">上传材料:</span></div>
        <div class="module-table">
          <process-file :process-list="initProcessFiles" />
        </div>
      </div>
    </div>

    <div class="project-client">
      <div class="module-title">客户信息</div>
      <div class="module-content">
        <div class="module-line"><span class="title">客户名称:</span>{{ orderDetail.customerName }}</div>
        <div class="module-line"><span class="title">联系电话:</span>{{ orderDetail.customerContactTel }}</div>
        <div class="module-line"><span class="title">联系人:</span>{{ orderDetail.customerContactName }}</div>
        <div class="module-line"><span class="title">项目地址:</span>{{ orderDetail.address | getFullAddress }}</div>
      </div>
    </div>
    <project-material :order-no="orderNo" :status="orderDetail.status"
      v-if="statusModules.includes(ProjectModules.material)" />
    <project-cost-change :order-no="orderNo" :status="orderDetail.status"
      v-if="statusModules.includes(ProjectModules.feeChange)" />

    <div class="project-construction" v-if="statusModules.includes(ProjectModules.construction)">
      <div class="module-title">施工信息</div>
      <div class="module-content">
        <process-image :process-list="constructImages" />
      </div>
    </div>

    <project-acceptance v-if="statusModules.includes(ProjectModules.verify)" :order-detail="orderDetail"
      :fee-stat="feeStat" />
  </div>
</template>

<script>
import ElfTable from '../../../components/elfTable'
import ProjectMaterial from './projectMaterial'
import ProjectCostChange from './projectCostChange'
import ProjectAcceptance from './projectAcceptance'
import ProcessFile from '../../../components/processFile/index'
import { ProjectModules, ProcessProjectNodes, OrderStatus } from '@/config/enums'
import ProcessImage from '../../../components/processImage/index'

export default {
  name: 'projectModuleDetail',
  data() {
    return {
      ProjectModules
    }
  },
  props: {
    orderDetail: {
      type: Object,
      default: () => ({})
    },
    feeStat: {
      type: Object,
      default: () => ({})
    },
    orderNo: {
      type: String,
      required: true
    }
  },
  computed: {
    initProcessFiles() {
      if (this.orderDetail.attachMap && this.orderDetail.attachMap.PROJECT_INIT) {
        return this.orderDetail.attachMap.PROJECT_INIT
      }
      return []
    },
    statusConfig() {
      return OrderStatus[this.orderDetail.status]
    },
    statusModules() {
      return this.statusConfig.modules || []
    },
    constructImages() {
      if (this.orderDetail.attachMap) {
        return this.orderDetail.attachMap[ProcessProjectNodes.PROJECT_CONSTRUCT.key] || []
      }
      return []
    }
  },
  components: {
    ProcessImage,
    ProcessFile,
    ProjectAcceptance,
    ProjectCostChange,
    ProjectMaterial,
    ElfTable
  }
}
</script>

<style scoped lang="scss">
@import './../style/orderDetailModule';
</style>
